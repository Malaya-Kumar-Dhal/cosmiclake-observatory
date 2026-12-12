"""Validated, read-only astronomy and engineering endpoints."""

import json
import hashlib
import math
import time
from collections import Counter
from datetime import date
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .cache import TTLCache
from .config import APP_ROOT, REPO_ROOT, Settings
from .database import DataUnavailable, Lakehouse
from .queries import DATA


class Filters(BaseModel):
    page: int = Field(1, ge=1, le=1500)
    limit: int = Field(30, ge=1, le=250)
    q: str = Field("", max_length=90)
    host: str = Field("", max_length=90)
    collection: str = Field("", max_length=60)
    sort: str = Field("", max_length=45)
    descending: bool = False
    start: date | None = None
    end: date | None = None
    year_from: int | None = Field(None, ge=1700, le=2200)
    year_to: int | None = Field(None, ge=1700, le=2200)
    minimum: float | None = Field(None, allow_inf_nan=False)
    maximum: float | None = Field(None, allow_inf_nan=False)
    diameter_min: float | None = Field(None, ge=0, allow_inf_nan=False)
    diameter_max: float | None = Field(None, ge=0, allow_inf_nan=False)
    period_min: float | None = Field(None, ge=0, allow_inf_nan=False)
    period_max: float | None = Field(None, ge=0, allow_inf_nan=False)
    parallax_min: float | None = Field(None, allow_inf_nan=False)
    parallax_max: float | None = Field(None, allow_inf_nan=False)
    hazardous: bool | None = None
    refresh: bool = False


def numeric(value):
    try:
        v = float(value)
        return v if math.isfinite(v) else None
    except (TypeError, ValueError, OverflowError):
        return None


def histogram(rows, key, step):
    bins = Counter(math.floor(v / step) * step for row in rows if (v := numeric(row.get(key))) is not None)
    return [{"bin": x, "count": n} for x, n in sorted(bins.items())]


def band(row, key, low, high):
    value = numeric(row.get(key))
    return ((low is None and high is None) or
            (value is not None and (low is None or value >= low) and (high is None or value <= high)))


def select_rows(key, rows, params, *, unpaged=False):
    spec = DATA[key]
    allowed = spec.sorts
    if params.sort and params.sort not in allowed:
        raise HTTPException(422, "Unsupported sort field for this dataset")
    fields = (
        (params.start, params.end, bool(spec.date)),
        (params.minimum, params.maximum, bool(spec.value)),
        (params.year_from, params.year_to, key == "planets"),
        (params.period_min, params.period_max, key == "planets"),
        (params.parallax_min, params.parallax_max, key == "stars"),
        (params.diameter_min, params.diameter_max, key == "asteroids"),
    )
    if any((lo is not None or hi is not None) and not supported for lo,hi,supported in fields):
        raise HTTPException(422, "Unsupported range filter for this dataset")
    if any(lo is not None and hi is not None and lo > hi for lo,hi,_ in fields):
        raise HTTPException(422, "Range start must not exceed range end")
    if ((params.hazardous is not None and key not in ("asteroids","approaches"))
            or (params.host and key != "planets") or (params.collection and key != "observations")
            or (params.q and not spec.search)):
        raise HTTPException(422, "Unsupported filter for this dataset")
    found = []
    for row in rows:
        if params.q and not any(params.q.casefold() in str(row.get(f) or "").casefold() for f in spec.search):
            continue
        if params.host and params.host.casefold() not in (row.get("host_star") or "").casefold():
            continue
        if params.collection and params.collection.casefold() != (row.get("observatory_collection") or "").casefold():
            continue
        if params.hazardous is not None and row.get("potentially_hazardous") != params.hazardous:
            continue
        if params.start or params.end:
            day = str(row.get(spec.date) or "")[:10]
            if not day or (params.start and day < params.start.isoformat()) or (params.end and day > params.end.isoformat()):
                continue
        if not all((band(row,spec.value,params.minimum,params.maximum),
                    band(row,"discovery_year",params.year_from,params.year_to),
                    band(row,"orbital_period_days",params.period_min,params.period_max),
                    band(row,"diameter_max_km",params.diameter_min,params.diameter_max),
                    band(row,"parallax_mas",params.parallax_min,params.parallax_max))):
            continue
        found.append(row)
    sort = params.sort or (allowed[0] if allowed else "")
    if sort:
        numbers = {"diameter_max_km","miss_distance_km","velocity_km_s","discovery_year","radius_earth",
                   "orbital_period_days","duration_seconds","mean_speed_km_s","speed_km_s","max_kp","kp_index",
                   "g_magnitude","parallax_mas","span_seconds","raw_scientific_records","record_count"}
        values = [row for row in found if row.get(sort) is not None]
        nulls = [row for row in found if row.get(sort) is None]
        found = sorted(values, key=lambda r: numeric(r[sort]) if sort in numbers else str(r[sort]).casefold(),
                       reverse=params.descending) + nulls
    offset=(params.page-1)*params.limit
    return {"items":found if unpaged else found[offset:offset+params.limit],
            "total":len(found),"page":params.page,"limit":params.limit}


class Observatory:
    def __init__(self, settings, lake=None):
        self.settings = settings
        self.lake = (lake or Lakehouse(settings)) if settings.mode == "live" else None
        self.cache = TTLCache()
        self.snapshot = None
        self.snapshot_version = None
        if settings.mode == "snapshot":
            try:
                payload = settings.snapshot.read_bytes()
                self.snapshot = json.loads(payload)
                self.snapshot_version = self.snapshot.get("snapshot_version") or "legacy-" + hashlib.sha256(payload).hexdigest()[:16]
            except (OSError,ValueError):
                pass
            if settings.public and (not isinstance(self.snapshot, dict) or not all(
                isinstance(self.snapshot.get("datasets", {}).get(key), list)
                for key, spec in DATA.items() if spec.public_snapshot
            )):
                raise RuntimeError("The bundled public snapshot is missing or incomplete")

    def read(self,key,refresh=False):
        if self.settings.mode == "live":
            return self.cache.get(key,DATA[key].ttl,lambda:self.lake.read(key),refresh=refresh)
        if not DATA[key].public_snapshot or not self.snapshot or key not in self.snapshot.get("datasets",{}):
            raise DataUnavailable("Dataset unavailable in the historical snapshot")
        return self.snapshot["datasets"][key]

    def meta(self):
        return {"mode":self.settings.mode,"snapshot_at":(self.snapshot or {}).get("exported_at"),
                "snapshot_version":self.snapshot_version}


def create_app(settings=None,lake=None,*,serve_frontend=True):
    service = Observatory(settings or Settings.from_env(),lake)
    app = FastAPI(title="CosmicLake Observatory", version="2.0")
    app.state.observatory = service
    app.add_middleware(CORSMiddleware,allow_origins=list(service.settings.origins),
                       allow_methods=["GET"],allow_headers=["Accept"])
    pending = {}
    if not service.settings.public:
        try:
            pilot=json.loads((REPO_ROOT/"reports/historical_ingestion_summary.json").read_text())
            pending={r["source_id"]:r["pending_tasks"] for r in pilot["sources"]}
        except (OSError,ValueError,KeyError):
            pass

    @app.exception_handler(DataUnavailable)
    async def unavailable(request,error):
        from fastapi.responses import JSONResponse
        return JSONResponse(status_code=503,content={"detail":str(error),"mode":"unavailable"})

    @app.get("/api/health",tags=["System"])
    def health():
        return {"status":"ok","warehouse_queries":getattr(service.lake,"query_count",0),**service.meta()}

    @app.get("/api/freshness",tags=["System"])
    def freshness():
        if service.settings.mode != "snapshot":
            raise HTTPException(404,"Snapshot freshness is available in snapshot mode")
        snapshot=service.snapshot or {}
        approved={
            "asteroids": (24,"NASA/JPL-Caltech CNEOS",None),
            "approaches": (24,"NASA/JPL-Caltech CNEOS","approach_time"),
            "planets": (168,"NASA Exoplanet Archive","source_updated_on"),
            "discoveries": (168,"NASA Exoplanet Archive","discovery_year"),
            "weather": (24,"NOAA SWPC","observed_at"),
            "stars": (720,"ESA/Gaia/DPAC",None),
            "observations": (168,"STScI MAST","observation_start_utc"),
        }
        from datetime import datetime, timezone

        datasets=[]
        for key,(hours,provider,date_key) in approved.items():
            rows=service.read(key)
            values=sorted(str(row[date_key]) for row in rows if date_key and row.get(date_key) is not None)
            # Source-update timestamps and scientific observation dates have different meanings.
            datasets.append({"key":key,"provider":provider,"count":len(rows),"proposed_interval_hours":hours,
                             "coverage_start":values[0] if values else None,"coverage_end":values[-1] if values else None})
        last_ingestion=(snapshot.get("last_successful_ingestion") or {}).get("noaa_swpc_measurements")
        weather=next(row for row in datasets if row["key"]=="weather")
        latest=weather["coverage_end"]
        stale=None
        if latest:
            observed=datetime.fromisoformat(latest)
            stale=(datetime.now(timezone.utc)-observed).total_seconds()>48*3600 if observed.utcoffset() is not None else None
        for row in datasets:
            row["freshness"]="stale" if row["key"]=="weather" and stale else "historical"
        return {**service.meta(),"datasets":datasets,"last_successful_ingestion":last_ingestion,
                "refresh_status":"historical","next_expected_refresh":None,"stale":stale}

    @app.get("/api/status",tags=["System"])
    def status():
        coverage=service.read("coverage")
        return {"status":"connected" if service.settings.mode=="live" else "snapshot",
                "last_ingested_at":max((r["last_ingested_at"] for r in coverage if r.get("last_ingested_at")),default=None),
                **service.meta()}

    @app.get("/api/overview",tags=["System"])
    def overview(refresh:bool=False):
        coverage=service.read("coverage",refresh)
        metrics=service.read("ops",refresh)[0]
        return {"metrics":metrics,"coverage":coverage,
                "records":sum(int(r["raw_scientific_records"]) for r in coverage),
                "payloads":sum(r["unique_payloads"] for r in coverage),
                "manifests":sum(r["manifests"] for r in coverage),
                "pending_tasks":sum(pending.values()) if pending else None,**service.meta()}

    def register_list(path,key):
        def endpoint(params:Filters=Query()):
            response=select_rows(key,service.read(key,params.refresh),params)
            if key=="coverage":
                response["items"]=[{**r,"pending_tasks":pending.get(r["source_id"])} for r in response["items"]]
            return {**response,**service.meta()}
        app.add_api_route("/api/"+path,endpoint,methods=["GET"],name=path.replace("/","_"),tags=[path.split("/")[0]])

    for path,key in {
        "asteroids":"asteroids","asteroids/approaches":"approaches","exoplanets":"planets",
        "exoplanets/discoveries":"discoveries","solar/weather":"weather",
        "stars":"stars","observations":"observations",
        "engineering/data-quality":"quality","engineering/coverage":"coverage",
    }.items():
        if not service.settings.public or DATA[key].public_snapshot:
            register_list(path,key)

    @app.get("/api/asteroids/summary",tags=["asteroids"])
    def asteroids_summary():
        asteroids, approaches=service.read("asteroids"),service.read("approaches")
        return {"total":len(asteroids),"hazardous":sum(r["potentially_hazardous"] is True for r in asteroids),
                "closest_km":min((v for r in approaches if (v:=numeric(r["miss_distance_km"])) is not None),default=None),
                "fastest_km_s":max((v for r in approaches if (v:=numeric(r["velocity_km_s"])) is not None),default=None),
                "distance_bins":histogram(approaches,"miss_distance_km",1_000_000),
                "speed_bins":histogram(approaches,"velocity_km_s",5),
                "diameter_bins":histogram(asteroids,"diameter_max_km",0.25),
                "timeline":[{"date":day,"count":count} for day,count in sorted(Counter(
                    r["approach_time"][:10] for r in approaches if r.get("approach_time")).items())]}

    @app.get("/api/exoplanets/summary",tags=["exoplanets"])
    def planets_summary():
        planets=service.read("planets")
        return {"total":len(planets),"hosts":len({r["host_star"] for r in planets if r["host_star"]}),
                "measured_radii":sum(r["radius_earth"] is not None for r in planets),
                "radius_bins":histogram(planets,"radius_earth",1),
                "period_bins":histogram([{"log":math.log10(v)} for r in planets
                          if (v:=numeric(r.get("orbital_period_days"))) is not None and v>0],"log",1)}

    @app.get("/api/solar/summary",tags=["solar"])
    def solar_summary():
        weather = service.read("weather")
        dates = sorted(row["observed_at"] for row in weather if row.get("observed_at"))
        return {
            "donki_available": False,
            "sources": {"weather": {"count": len(weather),
                                    "start": dates[0] if dates else None,
                                    "end": dates[-1] if dates else None}},
        }

    @app.get("/api/stars/sky-map",tags=["stars"])
    def sky_map(q:str=Query("",max_length=90), minimum:float|None=Query(None,allow_inf_nan=False),
                maximum:float|None=Query(None,allow_inf_nan=False),
                parallax_min:float|None=Query(None,allow_inf_nan=False),
                parallax_max:float|None=Query(None,allow_inf_nan=False)):
        rows=service.read("stars")
        params=Filters(q=q,minimum=minimum,maximum=maximum,parallax_min=parallax_min,parallax_max=parallax_max,limit=250)
        selected=[r for r in select_rows("stars",rows,params,unpaged=True)["items"]
                  if r["ra_deg"] is not None and r["dec_deg"] is not None]
        return {"items":selected,"total":len(selected),**service.meta()}

    @app.get("/api/stars/summary",tags=["stars"])
    def star_summary():
        rows=service.read("stars")
        return {"total":len(rows),"magnitude_bins":histogram(rows,"g_magnitude",1),
                "parallax_bins":histogram(rows,"parallax_mas",0.5)}

    @app.get("/api/observations/summary",tags=["observations"])
    def observation_summary():
        rows=service.read("observations")
        groups=Counter(r["observatory_collection"] or "Unknown" for r in rows)
        dates=Counter(r["observation_start_utc"][:10] for r in rows if r["observation_start_utc"])
        return {"total":len(rows),"bronze_occurrences":next((r["raw_scientific_records"] for r in
            service.read("coverage") if r["source_id"]=="mast_telescope_observations"),None),
            "collections":[{"collection":key,"count":n} for key,n in sorted(groups.items())],
            "timeline":[{"date":key,"count":n} for key,n in sorted(dates.items())]}

    @app.get("/api/engineering/overview",tags=["engineering"])
    def engineering_overview():
        return overview()

    def register_detail(path,key,identifier,related=None):
        def detail(identifier_value:str):
            if not 1<=len(identifier_value)<=120:
                raise HTTPException(422,"Invalid identifier")
            row=next((item for item in service.read(key) if str(item[identifier])==identifier_value),None)
            if row is None:
                raise HTTPException(404,"Record not found")
            if related:
                row={**row,"approaches":[r for r in service.read(related) if r[identifier]==identifier_value]}
            return row
        app.add_api_route("/api/"+path+"/{identifier_value}",detail,methods=["GET"],name=key+"_detail",tags=[path])

    register_detail("asteroids","asteroids","asteroid_id","approaches")
    register_detail("exoplanets","planets","planet_name")
    register_detail("stars","stars","gaia_source_id")
    register_detail("observations","observations","archive_observation_id")

    dist=APP_ROOT/"frontend/dist"
    if serve_frontend and (dist/"index.html").is_file():
        from fastapi.responses import FileResponse
        app.mount("/assets",StaticFiles(directory=dist/"assets"),name="assets")
        @app.get("/{path:path}",include_in_schema=False)
        def frontend(path:str):
            if path=="api" or path.startswith("api/"):
                raise HTTPException(404,"API endpoint not found")
            return FileResponse(dist/"index.html")
    return app


app=create_app()

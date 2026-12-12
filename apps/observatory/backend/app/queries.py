"""Fixed read-only projections reviewed against deployed Unity Catalog schemas."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Dataset:
    sql: str
    limit: int
    search: tuple[str, ...] = ()
    sorts: tuple[str, ...] = ()
    date: str = ""
    value: str = ""
    ttl: int = 900
    public_snapshot: bool = True


def scientific(table, columns, limit, search=(), sorts=(), date="", value="", schema="silver"):
    return Dataset(f"SELECT {columns} FROM cosmiclake.{schema}.{table}", limit, search, sorts, date, value)


DATA = {
    "asteroids": scientific("asteroids", "asteroid_id,object_name,absolute_magnitude,diameter_min_km,diameter_max_km,potentially_hazardous,sentry_object", 1500, ("asteroid_id","object_name"), ("object_name","diameter_max_km"), value="diameter_max_km"),
    "approaches": scientific("fact_asteroid_close_approaches", "business_key,asteroid_id,approach_time,miss_distance_km,velocity_km_s,orbiting_body,potentially_hazardous", 2500, ("asteroid_id",), ("approach_time","miss_distance_km","velocity_km_s"), "approach_time", "miss_distance_km", "gold"),
    "planets": scientific("exoplanets", "planet_name,host_star,discovery_year,radius_earth,orbital_period_days,source_updated_on", 12000, ("planet_name","host_star"), ("planet_name","discovery_year","radius_earth","orbital_period_days"), value="radius_earth"),
    "discoveries": scientific("exoplanet_discovery_trends","discovery_year,discoveries,mean_radius_earth,mean_orbital_period_days",300,sorts=("discovery_year",),schema="gold"),
    "weather": scientific("space_weather_measurements","observed_at,kp_index,a_running,station_count",2000,sorts=("observed_at","kp_index"),date="observed_at",value="kp_index"),
    "stars": scientific("stars","CAST(gaia_source_id AS STRING) AS gaia_source_id,ra_deg,dec_deg,parallax_mas,reference_epoch,g_magnitude",2000,("gaia_source_id",),("gaia_source_id","g_magnitude","parallax_mas"),value="g_magnitude"),
    "observations": scientific("telescope_observations","CAST(archive_observation_id AS STRING) AS archive_observation_id,observation_id,observatory_collection,start_mjd,end_mjd,observation_start_utc,observation_end_utc,ra_deg,dec_deg,span_seconds",2000,("observation_id","archive_observation_id","observatory_collection"),("observation_start_utc","span_seconds"),"observation_start_utc"),
    "coverage": scientific("source_data_coverage","source_id,unique_payloads,raw_scientific_records,manifests,first_ingested_at,last_ingested_at",40,("source_id",),("source_id","raw_scientific_records"),schema="gold"),
    "ops": Dataset("""SELECT
        (SELECT count(*) FROM cosmiclake.metadata.source_config) AS registered_sources,
        (SELECT count_if(is_active) FROM cosmiclake.metadata.source_config) AS active_sources,
        (SELECT count_if(is_active) FROM cosmiclake.metadata.data_quality_rules) AS quality_rules,
        (SELECT count(*) FROM cosmiclake.silver.quarantine_records) AS quarantine,
        (SELECT count(*) FROM cosmiclake.metadata.downstream_progress) AS checkpoints,
        (SELECT count(*) FROM cosmiclake.information_schema.tables WHERE table_type='MANAGED') AS managed_tables,
        (SELECT count(*) FROM cosmiclake.information_schema.tables WHERE table_type='MANAGED' AND table_schema='bronze') AS bronze_tables,
        (SELECT count(*) FROM cosmiclake.information_schema.tables WHERE table_type='MANAGED' AND table_schema='silver') AS silver_tables,
        (SELECT count(*) FROM cosmiclake.information_schema.tables WHERE table_type='MANAGED' AND table_schema='gold') AS gold_tables,
        (SELECT count(*) FROM cosmiclake.information_schema.tables WHERE table_type='MANAGED' AND table_schema='metadata') AS metadata_tables,
        (SELECT count(*) FROM cosmiclake.silver.asteroids) AS asteroid_records,
        (SELECT count(*) FROM cosmiclake.silver.exoplanets) AS exoplanet_records,
        (SELECT count(*) FROM cosmiclake.silver.stars) AS star_records,
        (SELECT count(*) FROM cosmiclake.silver.telescope_observations) AS observation_records,
        (SELECT max(end_time) FROM cosmiclake.metadata.pipeline_runs WHERE status='SUCCESS') AS last_success""",1,ttl=120),
    "quality": Dataset("""WITH last_run AS (
        SELECT pipeline_run_id FROM cosmiclake.metadata.data_quality_results GROUP BY pipeline_run_id
        ORDER BY max(detected_at) DESC LIMIT 1
        )
        SELECT source_id,sum(passed_count) AS passed,sum(failed_count) AS failures,sum(warning_count) AS warnings
        FROM cosmiclake.metadata.data_quality_results JOIN last_run USING(pipeline_run_id)
        WHERE record_id IS NULL GROUP BY source_id""",40,ttl=120),
}

import os
from dataclasses import dataclass, field
from pathlib import Path
from urllib.parse import urlsplit

from dotenv import dotenv_values


APP_ROOT = Path(__file__).resolve().parents[2]
REPO_ROOT = APP_ROOT.parents[1]


@dataclass(frozen=True)
class Settings:
    mode: str = "live"
    host: str = field(default="", repr=False)
    token: str = field(default="", repr=False)
    warehouse_id: str = ""
    origins: tuple[str, ...] = ("http://localhost:5173", "http://127.0.0.1:5173")
    snapshot: Path = APP_ROOT / "data" / "snapshot.json"
    public: bool = False

    @classmethod
    def from_env(cls):
        if os.environ.get("OBS_PUBLIC") == "1":
            return cls(mode="snapshot", origins=(), public=True)

        values = dotenv_values(REPO_ROOT / ".env", interpolate=False) | dict(os.environ)
        mode = values.get("OBS_MODE", "live")
        if mode not in ("live", "snapshot"):
            raise ValueError("OBS_MODE must be live or snapshot")
        host = (values.get("DATABRICKS_HOST") or "").strip().rstrip("/")
        if mode == "live" and host:
            parsed = urlsplit(host)
            if (parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password
                    or parsed.query or parsed.fragment or parsed.path):
                raise ValueError("Invalid Databricks workspace origin")
        origins = tuple(item.strip() for item in values.get(
            "OBS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",") if item.strip() and item.strip() != "*")
        return cls(mode, host, (values.get("DATABRICKS_TOKEN") or "").strip(),
                   values.get("OBS_WAREHOUSE_ID", ""), origins,
                   Path(values.get("OBS_SNAPSHOT", str(APP_ROOT / "data/snapshot.json"))))

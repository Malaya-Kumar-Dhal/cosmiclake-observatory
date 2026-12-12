import logging
import math
from datetime import date, datetime, timezone
from decimal import Decimal
from threading import BoundedSemaphore, Lock
from urllib.parse import urlsplit

from .queries import DATA


log = logging.getLogger("observatory")


class DataUnavailable(Exception):
    pass


def json_value(value):
    if isinstance(value, datetime):
        return (value.replace(tzinfo=value.tzinfo or timezone.utc).astimezone(timezone.utc)
                .isoformat().replace("+00:00", "Z"))
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, Decimal):
        return str(value) if value.is_finite() else None
    if isinstance(value, float) and not math.isfinite(value):
        return None
    return value


class Lakehouse:
    def __init__(self, settings, connection_factory=None):
        self.settings = settings
        self.connect = connection_factory
        self.slots = BoundedSemaphore(2)
        self.guard = Lock()
        self.endpoint = None
        self.query_count = 0

    def discover(self):
        with self.guard:
            if self.endpoint:
                return self.endpoint
            if not self.settings.token or not self.settings.host:
                raise DataUnavailable("Databricks configuration is missing")
            from databricks.sdk import WorkspaceClient
            from databricks.sdk.config import Config

            w = WorkspaceClient(config=Config(host=self.settings.host, token=self.settings.token,
                auth_type="pat", debug_headers=False, http_timeout_seconds=10, retry_timeout_seconds=5))
            if self.settings.warehouse_id:
                warehouse = w.warehouses.get(self.settings.warehouse_id)
            else:
                choices = [row for row in w.warehouses.list() if row.enable_serverless_compute]
                if len(choices) != 1:
                    raise DataUnavailable("Select one authorized serverless warehouse")
                warehouse = choices[0]
                if not warehouse.odbc_params or not warehouse.odbc_params.path:
                    warehouse = w.warehouses.get(warehouse.id)
            if not warehouse.enable_serverless_compute or not warehouse.odbc_params or not warehouse.odbc_params.path:
                raise DataUnavailable("Serverless SQL endpoint unavailable")
            self.endpoint = (urlsplit(self.settings.host).hostname, warehouse.odbc_params.path)
            return self.endpoint

    def read(self, key):
        from databricks import sql
        from databricks.sql.exc import OperationalError

        connect = self.connect or sql.connect
        dataset = DATA[key]
        if not self.slots.acquire(timeout=8):
            raise DataUnavailable("Warehouse request capacity is busy")
        try:
            host, path = self.discover()
            for attempt in range(2):
                try:
                    with connect(server_hostname=host, http_path=path,
                        access_token=self.settings.token, _socket_timeout=30,
                        _retry_stop_after_attempts_count=1,
                        session_configuration={"TIMEZONE": "UTC", "STATEMENT_TIMEOUT": "30"}) as conn:
                        with conn.cursor() as cursor:
                            with self.guard:
                                self.query_count += 1
                            cursor.execute(dataset.sql + " LIMIT ?", (dataset.limit + 1,))
                            rows = cursor.fetchall()
                            if len(rows) > dataset.limit:
                                raise DataUnavailable("Dataset exceeded its configured read bound")
                            return [{key: json_value(value) for key, value in row.asDict().items()} for row in rows]
                except OperationalError as exc:
                    transient = any(word in str(exc).lower() for word in
                                    ("timeout","timed out","temporarily","connection reset","503","502"))
                    if attempt or not transient:
                        raise
        except DataUnavailable:
            raise
        except Exception as exc:
            log.warning("lakehouse_read_failed dataset=%s error_type=%s", key, type(exc).__name__)
            raise DataUnavailable("Databricks read unavailable") from None
        finally:
            self.slots.release()

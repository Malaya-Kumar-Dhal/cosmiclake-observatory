FROM node:24-bookworm-slim AS frontend
WORKDIR /build
COPY apps/observatory/frontend/package.json apps/observatory/frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY apps/observatory/frontend/ ./
RUN npm run build

FROM python:3.12-slim-bookworm
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /opt/cosmiclake/apps/observatory/backend
COPY apps/observatory/backend/requirements-public.txt ./
RUN pip install --no-cache-dir -r requirements-public.txt
COPY apps/observatory/backend/app/ ./app/
COPY --from=frontend /build/dist ../frontend/dist/
COPY apps/observatory/data/snapshot.json ../data/snapshot.json
USER 10001:10001
EXPOSE 10000
CMD ["sh", "-c", "OBS_PUBLIC=1 exec python -m uvicorn app.main:app --host 0.0.0.0 --port \"${PORT:-10000}\" --workers 1 --limit-concurrency 64 --no-proxy-headers"]

# 🌌 CosmicLake — Astronomical Intelligence Platform


<img width="1896" height="866" alt="image" src="https://github.com/user-attachments/assets/8256369f-172e-4bde-9592-be22d8db7e2b" />


An end-to-end astronomical data engineering and interactive analytics platform built using Databricks, Delta Lake, FastAPI, React and Three.js.

![Databricks](https://img.shields.io/badge/Databricks-Lakehouse-FF3621?logo=databricks)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python)
![React](https://img.shields.io/badge/React-TypeScript-61DAFB?logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi)
![Docker](https://img.shields.io/badge/Docker-Containerized-2496ED?logo=docker)
![Render](https://img.shields.io/badge/Render-Deployed-46E3B7?logo=render)
![Status](https://img.shields.io/badge/Status-Live-brightgreen)

## 🌐 Live Demonstration

**[Launch CosmicLake Observatory](https://cosmiclake-observatory.onrender.com)**

- [Backend Health](https://cosmiclake-observatory.onrender.com/api/health)
- [API Documentation Schema](https://cosmiclake-observatory.onrender.com/openapi.json)
- [Data Freshness](https://cosmiclake-observatory.onrender.com/api/freshness)

The public application is hosted on Render Free. Initial loading may take longer when the service is waking from inactivity.

---

## 📖 Overview

CosmicLake bridges astronomical research data and modern data engineering by integrating scientific datasets from multiple astronomical archives and space agencies into a unified lakehouse architecture.

The platform collects, processes, validates and transforms raw scientific data into structured analytical datasets, which are presented through an interactive web observatory.

The project demonstrates the complete data engineering lifecycle:

- Multi-source API ingestion
- Metadata-driven pipeline execution
- Medallion architecture
- Incremental data processing
- Data quality and governance
- Analytical data modeling
- Interactive scientific visualization
- Secure cloud deployment
- Cloud automation and observability

---

## 📊 Project at a Glance

| Metric | Value |
|---|---:|
| Registered ingestion sources | 8 |
| Public data collections | 5 |
| Public Bronze source records | 8,001 |
| Delta Lake tables | 44 |
| Gold analytical views | 8 |
| Approved public data projections | 10 |
| Data quality rules | 37 |
| Latest verified quality evaluations | 26,105 |
| Latest quality failures | 0 |
| Public API endpoints | 24 |
| Interactive website pages | 9 |
| Interactive 3D scene types | 5 |
| Distinct NOAA observations | 65 |
| Distinct HST observations | 377 |
| Passing Python tests | 68 |
| Passing frontend tests | 5 |
| Latest verified Medallion execution | 4m 54s |

Metrics describe the latest verified project and public release, rather than continuously updated live counters.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[NASA APIs] --> E
    B[NOAA SWPC] --> E
    C[ESA Gaia Archive] --> E
    D[MAST Archive] --> E

    E[Metadata-Driven Ingestion]
    E --> F[Raw Payloads and Manifests]
    F --> G[Bronze Delta Tables]
    G --> H[Silver Transformation]
    H --> I{Data Quality Gate}
    I -->|Invalid| J[Quarantine]
    I -->|Valid| K[Silver Publication]
    K --> L[Gold Analytical Models]
    L --> M[Sanitized Snapshot Export]
    M --> N[Public GitHub Repository]
    N --> O[Docker Deployment on Render]
    O --> P[FastAPI Backend]
    P --> Q[React and Three.js Observatory]

    R[Private GitHub Actions Automation] -.-> E
    S[Unity Catalog Governance] -.-> G
    S -.-> K
    S -.-> L
```

The private lakehouse and public application are deliberately isolated. Public visitors never execute queries against the Databricks warehouse.

---

## ⚙️ Data Engineering Architecture

### Bronze Layer — Raw Data

- Multi-source scientific API ingestion
- Raw JSON and CSV payload preservation
- Ingestion timestamps and source metadata
- Payload checksums
- Manifest-based ingestion
- Idempotent replay
- Duplicate prevention

### Silver Layer — Validated Scientific Data

- Schema normalization
- Data type enforcement
- Scientific unit preservation
- Missing-value handling
- Record deduplication
- Incremental Delta MERGE operations
- Data quality validation
- Quarantine of invalid records
- Historical change tracking

### Gold Layer — Analytical Models

- Fact and dimension tables
- Scientific analytical views
- Asteroid close-approach analytics
- Exoplanet population analysis
- Space-weather measurements
- Stellar catalog analytics
- Telescope observation summaries
- Pipeline monitoring metrics

### Metadata and Governance

- Source registry
- Ingestion watermarks
- Pipeline execution history
- Data quality rules and results
- Processing checkpoints
- Unity Catalog permissions
- Source attribution
- Publication allowlists

---

## 🪐 Observatory Features

| Module | Description |
|---|---|
| Mission Overview | Scientific dataset summaries and platform metrics |
| Solar System | Interactive illustrative planetary visualization |
| Asteroid Tracker | Near-Earth object and close-approach analysis |
| Exoplanet Explorer | Confirmed exoplanet analytics |
| Solar Observatory | Solar visualization and approved space-weather measurements |
| Stellar Atlas | Interactive Gaia DR3 stellar sample visualization |
| Telescope Archive | Historical Hubble observation metadata |
| Engineering Command Center | Public data coverage, quality and freshness indicators |
| About | Architecture, scientific sources and project information |

Scientific visualizations distinguish measured data from illustrative representations. Historical observations are not presented as real-time measurements.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Data ingestion | Python, REST APIs, Requests |
| Data processing | PySpark, SQL, Databricks |
| Storage | Delta Lake, Unity Catalog |
| Data architecture | Medallion Architecture |
| Orchestration | Databricks Jobs, Declarative Automation Bundles |
| Backend | FastAPI, Uvicorn, Python 3.12 |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| 3D visualization | Three.js, React Three Fiber |
| Analytical visualization | Plotly |
| Cloud automation | GitHub Actions |
| Authentication | OAuth 2.0 M2M, GitHub App |
| Containerization | Docker |
| Cloud hosting | Render |
| Testing | Pytest, frontend tests, Chromium |

---

## 🔄 Incremental Processing and Automation

CosmicLake implements a guarded incremental refresh architecture designed to collect, process and publish updated astronomical datasets without exposing private infrastructure.

```mermaid
flowchart TD
    A[GitHub Actions Trigger] --> B[Determine Due Sources]
    B --> C[Bounded NOAA Ingestion]
    C --> D[Databricks Medallion Workflow]
    D --> E{Data Quality Passed?}
    E -->|No| F[Preserve Previous Snapshot]
    E -->|Yes| G[Export Approved Snapshot]
    G --> H[Security and Schema Validation]
    H --> I{Scientific Content Changed?}
    I -->|No| J[Skip Publication]
    I -->|Yes| K[Approved Publication]
    K --> L[Render Deployment]
    L --> M[Verify Public Snapshot Version]
```

### Current Automation Status

| Capability | Status |
|---|---|
| Incremental NOAA ingestion | Implemented and live-pilot verified |
| Databricks workflow orchestration | Verified |
| Snapshot validation and export | Verified |
| GitHub-hosted OAuth M2M authentication | Verified |
| Repository-scoped publisher authentication | Verified |
| Render deployment integration | Configured |
| Hosted end-to-end refresh | Pending final verification |
| Recurring daily refresh | Not activated |

The proposed automatic refresh schedule is 06:00 AM IST daily.

NOAA is currently the only implemented unattended ingestion adapter. Additional provider refresh strategies are planned.

Until recurring automation is activated, public snapshot updates require manual approval.

---

## 🔐 Security and Data Governance

CosmicLake uses a security-conscious architecture that separates private data engineering infrastructure from public scientific visualization.

Key controls include:

- Dedicated Databricks service principal
- OAuth machine-to-machine authentication
- Least-privilege Unity Catalog permissions
- Repository-scoped GitHub App authentication
- Encrypted GitHub Actions secrets
- Public dataset and field allowlists
- Credential scanning before publication
- Restricted scientific data exclusion
- Snapshot schema validation
- Scientific content hashing
- Atomic snapshot replacement
- Last-known-good snapshot preservation
- Non-root Docker runtime

The public application installs no Databricks SDK or SQL connector and requires no astronomical API credentials.

The production container forces public snapshot mode and ignores private live configuration.

---

## 📡 Public API

The FastAPI backend exposes 24 verified public read-only endpoints supporting scientific analytics, dataset exploration and freshness monitoring.

| Endpoint | Purpose |
|---|---|
| `/api/health` | Application health and snapshot version |
| `/api/freshness` | Dataset coverage and refresh information |
| `/openapi.json` | Public API schema |

Expected production health properties:

```json
{
  "mode": "snapshot",
  "warehouse_queries": 0
}
```

Restricted internal engineering routes and excluded DONKI event routes are unavailable in the public deployment.

---

## 📦 Public Snapshot

| Property | Value |
|---|---|
| Snapshot version | `v1-ce10defa7793dfea` |
| Export timestamp | `2026-12-12T06:02:40.036375Z` |
| Public Bronze source records | 8,001 |
| Distinct NOAA observations | 65 |
| Distinct HST observations | 377 |
| Approved projections | 10 |
| Deployment mode | Historical snapshot |
| Public warehouse queries | 0 |

[View Snapshot Publication Manifest](apps/observatory/data/snapshot.manifest.json)

The Engineering Command Center distinguishes recorded dataset coverage, snapshot generation time and confirmed NOAA ingestion time.

The next scheduled refresh remains unset while recurring automation is inactive.

---

## 🚀 Getting Started

### Prerequisites

- Git
- Docker

### Clone the Repository

```bash
git clone https://github.com/Malaya-Kumar-Dhal/cosmiclake-observatory.git
cd cosmiclake-observatory
```

### Build the Docker Image

```bash
docker build --tag cosmiclake-observatory:public .
```

### Run the Application

```bash
docker run --rm --name cosmiclake-observatory --memory 512m -p 127.0.0.1:8080:10000 cosmiclake-observatory:public
```

Open:

- Observatory: http://127.0.0.1:8080/
- Health endpoint: http://127.0.0.1:8080/api/health

The Docker image uses Node 24 during the frontend build and Python 3.12 at runtime.

One FastAPI process serves both the React application and its bundled historical snapshot using a single Uvicorn worker.

No API keys, Databricks credentials or additional environment variables are required.

---

## ☁️ Cloud Deployment

CosmicLake is deployed using a Docker-based Render Free web service.

| Configuration | Value |
|---|---|
| Service | cosmiclake-observatory |
| Hosting provider | Render |
| Runtime | Docker |
| Branch | main |
| Dockerfile | Repository root |
| Health check | `/api/health` |
| Default container port | 10000 |
| Automatic deployment | Disabled |
| Public runtime | Snapshot mode |

### Deploy an Approved Release

1. Open the existing CosmicLake service in the Render dashboard.
2. Navigate to Deploys.
3. Select Manual Deploy → Deploy a specific commit.
4. Select the approved commit on `main`.
5. Deploy once.
6. Verify the snapshot version and application health.
7. Confirm that `warehouse_queries` remains zero.

[Render deployment documentation](https://render.com/docs/deploys#deploying-a-specific-commit)

### Recovery

If a deployment fails, restore the previous successful release using Render deployment history.

Previous snapshots and application releases are also preserved in Git.

[Render rollback documentation](https://render.com/docs/rollbacks)

---

## 🧪 Testing and Validation

The latest verified release passed:

- 68 Python tests
- 5 frontend tests
- 9 public website routes
- 24 public API endpoints
- 5 interactive 3D scene types
- 9 restricted endpoint exclusion checks
- Public release credential scans
- Served-content credential scans
- Snapshot schema and scientific content validation

The latest NOAA pilot completed the existing Medallion workflow in 4 minutes and 54 seconds.

All 26,105 data quality evaluations passed, with zero hard failures or warnings.

---

## 📚 Scientific Data Sources and Attribution

CosmicLake uses selected factual scientific measurements and catalog metadata from publicly accessible astronomical archives.

### NASA Near-Earth Object Web Service

Attribution: NASA/JPL-Caltech Center for Near-Earth Object Studies.

The snapshot contains selected factual object identifiers and close-approach measurements. It excludes original JPL imagery, articles and unmodified service responses.

- [CNEOS](https://cneos.jpl.nasa.gov/about/cneos.html)
- [NASA Science Data Licensing](https://science.data.nasa.gov/about/license)

### NASA Exoplanet Archive

Operated by Caltech for NASA's Exoplanet Exploration Program.

The release contains selected confirmed-planet fields and excludes original publications and source product files.

The archive should be acknowledged, including Christiansen et al. (2025). WASP entries should credit the WASP collaboration and the public release described by Butters et al. (2010).

- [Archive Acknowledgment and WASP Citation](https://exoplanetarchive.ipac.caltech.edu/docs/acknowledge.html)
- [Archive Reuse FAQ](https://exoplanetarchive.ipac.caltech.edu/docs/faq.html)

### NOAA Space Weather Prediction Center

Attribution: NOAA National Weather Service Space Weather Prediction Center.

The snapshot includes numeric planetary K-index estimates and station-count measurements.

- [Planetary K-index](https://www.swpc.noaa.gov/products/planetary-k-index)
- [NWS Public-Domain Notice](https://www.weather.gov/disclaimer)

### ESA Gaia DR3

Attribution: ESA/Gaia/DPAC.

National institutions, including those participating in the Gaia Multilateral Agreement, funded DPAC.

The stellar atlas uses a bounded Gaia DR3 sample, not the complete Gaia catalog. Research use should cite the appropriate Gaia mission and DR3 overview papers.

- [Gaia DR3 Credit and Citation Instructions](https://gea.esac.esa.int/archive/documentation/GDR3/Miscellaneous/sec_credit_and_citation_instructions/)

### Mikulski Archive for Space Telescopes

Attribution: MAST at the Space Telescope Science Institute.

Only selected public Hubble observation catalog fields are included. Separate terms may apply to community products.

- [MAST Data Use Policy](https://archive.stsci.edu/publishing/data-use)

### NASA DONKI — Public Redistribution Excluded

DONKI solar flares, coronal mass ejections, geomagnetic storms and dependent summaries are intentionally excluded from the public release because redistribution permission has not been established.

NOAA's independently sourced K-index measurements remain available.

- [DONKI Provider Notice](https://kauai.ccmc.gsfc.nasa.gov/DONKI/view/Alert/19414/1)
- [CCMC Publication Policy](https://ccmc.gsfc.nasa.gov/publication-policy/)

Scientific data remains subject to the respective providers' attribution requirements and applicable reuse terms.

---

## 📁 Repository Scope

This repository contains the audited public Observatory application and its approved scientific snapshot.

The private data engineering framework, Databricks infrastructure configuration, automation credentials, raw payloads and internal operational reports are intentionally excluded.

The public repository is designed to run independently without access to private cloud infrastructure.

---



## ⭐ Acknowledgments

Thanks to NASA, NOAA, ESA, Caltech, STScI and the scientific communities that make astronomical datasets publicly accessible.

CosmicLake is an independent educational and engineering portfolio project.

---

**CosmicLake — Transforming astronomical data into actionable scientific intelligence.**

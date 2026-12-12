# CosmicLake public deployment

[Live CosmicLake Observatory](https://cosmiclake-observatory.onrender.com)

The Docker image serves the existing Observatory and its bundled historical snapshot through one FastAPI process. The browser uses same-origin API paths and can open any of the nine React routes directly. The image uses Node 24 during the build and Python 3.12 at runtime. It runs with one Uvicorn worker as a non-root user and installs no Databricks SDK or connector. The container command forces public mode, which ignores the live configuration and dotenv file. The health endpoint reports the snapshot mode and warehouse query count.

## Scientific data and attribution

This release contains historical snapshot `v1-ce10defa7793dfea`, exported at `2026-12-12T06:02:40.036375Z` after a successful NOAA pilot. It contains ten approved projections and represents 8,001 Bronze source records across five providers, including 65 distinct NOAA observations and 377 distinct HST observations. [Snapshot publication manifest](apps/observatory/data/snapshot.manifest.json)

Refreshes are manually approved. The Engineering Command Center distinguishes recorded dataset coverage, snapshot generation, and confirmed NOAA ingestion. It shows proposed refresh intervals and leaves the next scheduled refresh unset while recurring automation is inactive. The live service's `/api/health` reports the version currently deployed.

| Collection | Attribution and reuse evidence |
| --- | --- |
| NeoWs | NASA/JPL-Caltech Center for Near-Earth Object Studies. The snapshot republishes a small selection of factual object identifiers and close-approach measurements. The NASA policy defaults eligible NASA-led mission data to CC0. The subset contains no JPL imagery, articles or service responses in their original format. [CNEOS](https://cneos.jpl.nasa.gov/about/cneos.html) · [NASA science data licensing](https://science.data.nasa.gov/about/license) |
| DONKI solar flares, CMEs and geomagnetic storms | Excluded. NASA CCMC's notice says use grants no license under NASA intellectual property and disclaims responsibility for third-party material. The release omits the events, CME analyses, storm Kp, the mixed solar timeline, and DONKI coverage and quality rows. NOAA's independently sourced Kp measurements remain available. [Provider notice reproduced on DONKI](https://kauai.ccmc.gsfc.nasa.gov/DONKI/view/Alert/19414/1) · [CCMC publication policy](https://ccmc.gsfc.nasa.gov/publication-policy/) |
| Confirmed exoplanets | NASA Exoplanet Archive, operated by Caltech for NASA's Exoplanet Exploration Program. The archive permits use of its published data with appropriate acknowledgments. This release uses selected factual confirmed-planet fields and excludes publications and source product files. It includes WASP entries. Acknowledge the archive, cite Christiansen et al. (2025), and credit the WASP collaboration and the public release described by Butters et al. (2010). Original literature references remain available from the archive. [Archive acknowledgment and WASP citation](https://exoplanetarchive.ipac.caltech.edu/docs/acknowledge.html) · [Archive reuse FAQ](https://exoplanetarchive.ipac.caltech.edu/docs/faq.html) |
| Planetary K-index | NOAA National Weather Service Space Weather Prediction Center. The snapshot contains the numeric estimates and station-count measurements. [SWPC data description](https://www.swpc.noaa.gov/products/planetary-k-index) · [NWS public-domain notice](https://www.weather.gov/disclaimer) |
| Gaia DR3 | ESA/Gaia/DPAC. National institutions, including those in the Gaia Multilateral Agreement, funded DPAC. ESA makes the Gaia data open for reuse with credit. Cite the Gaia mission and DR3 overview papers for research use. [DR3 credit and terms](https://gea.esac.esa.int/archive/documentation/GDR3/Miscellaneous/sec_credit_and_citation_instructions/) |
| HST observation metadata | Mikulski Archive for Space Telescopes at the Space Telescope Science Institute. Only public catalog fields are present. MAST specifies separate terms for some community products. [MAST data-use policy](https://archive.stsci.edu/publishing/data-use) |

## Build and run locally

Run from this release repository root with Docker running.

```powershell
docker build --tag cosmiclake-observatory:public .
docker run --rm --name cosmiclake-observatory --memory 512m -p 127.0.0.1:8080:10000 cosmiclake-observatory:public
```

Open [the Observatory](http://127.0.0.1:8080/) and [the health response](http://127.0.0.1:8080/api/health). The health response should report `mode: snapshot` and `warehouse_queries: 0`. Render supplies `PORT` automatically and the container defaults to `10000`. No environment values are required from the operator. Local live mode uses the existing Windows startup script in the main project.

## Deploy a verified release to the existing service

From the Render dashboard, open **cosmiclake-observatory → Deploys → Manual Deploy → Deploy a specific commit**. Select the approved commit on `main` and select **Deploy Commit** once. The service uses the Free Docker plan, the root Dockerfile, and `/api/health`. The hosted snapshot requires no NASA or Databricks credentials. [Render manual deploy instructions](https://render.com/docs/deploys#deploying-a-specific-commit)

After Render shows the deployment as live, check `/api/health` for the release version, `mode: snapshot`, and `warehouse_queries: 0`. Check `/api/freshness` for the ingestion time, archival coverage, and the unset next-refresh window. The 23 existing read-only routes and the freshness route are listed in `/openapi.json`. DONKI event lists and internal engineering routes return 404.

If a release fails after deployment, the previous successful build remains the recovery target in the service's Deploys history. The previous snapshot and app are also preserved in Git. [Render rollback instructions](https://render.com/docs/rollbacks)

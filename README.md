# CosmicLake public deployment

The Docker image serves the existing Observatory and its bundled historical snapshot through one FastAPI process. The browser uses same-origin API paths and can open any of the nine React routes directly. The image uses Node 24 during the build and Python 3.12 at runtime. It runs with one Uvicorn worker as a non-root user and installs no Databricks SDK or connector. The container command forces public mode, which ignores the live configuration and dotenv file. The health endpoint reports the snapshot mode and warehouse query count.

## Scientific data and attribution

The bundled snapshot was exported on 11 December 2026 at 16:47:59 UTC. The public subset is 1,392,062 bytes in Git and contains 10 data projections. Source coverage totals 7,978 original Bronze record identities across five included sources. That figure counts source records, including the original MAST observations before deduplication. The public table serves 377 distinct HST observations. It contains HST observation metadata from MAST and no image products. The About page credits the providers.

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

## Push the audited release after approval

Create a **private, empty** GitHub repository named `cosmiclake-observatory`. Leave README, license, and Git ignore initialization unchecked. Send the repository's HTTPS URL and explicit approval to push. From this release repository root, use the actual URL in place of the placeholder. [GitHub guide](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)

```powershell
git status --short
git log -1 --oneline
git remote add origin https://github.com/YOUR-OWNER/cosmiclake-observatory.git
git push -u origin main
```

## Deploy with Render after approval

1. In the Render Dashboard select **New → Blueprint** and connect GitHub. Grant access to the private release repository.
2. Select the repository and its `main` branch. Set the Blueprint path to `render.yaml` at the repository root.
3. Review the single service against the settings below and deploy after approval.
4. Open the Render service URL, check `/api/health`, and open `/solar-system` and `/stars` directly to verify deep links. Confirm the Historical Databricks Snapshot banner and a warehouse query count of zero.

| Setting | Value |
| --- | --- |
| Name | `cosmiclake-observatory` |
| Resource | Web Service |
| Runtime | Docker |
| Instance | Free |
| Branch | `main` |
| Root directory and Docker context | Repository root |
| Dockerfile | `./Dockerfile` |
| Docker command | Image default, binding to `0.0.0.0:$PORT` |
| Health check | `/api/health` |
| Automatic deployments | Off |
| User-supplied environment variables | None |

Render's free instance can spin down after inactivity. The bundled snapshot is read from the image, so it remains available after restarts without a persistent disk. [Render Blueprint specification](https://render.com/docs/blueprint-spec) · [Render free services](https://render.com/docs/free) · [Render port configuration](https://render.com/docs/web-services#port-binding)

## Public deployment checks

After Render supplies the service URL, confirm that `/api/health` returns `mode: snapshot` and `warehouse_queries: 0`. Use `/openapi.json` to enumerate the public routes. Expected behavior is HTTP 200 for the 23 read-only routes when path identifiers are supplied from their corresponding catalogs, and HTTP 404 for DONKI event lists and internal engineering routes. Directly open `/`, `/solar-system`, `/asteroids`, `/exoplanets`, `/solar`, `/stars`, `/observations`, `/engineering`, and `/about`. Check the public snapshot banner and the DONKI unavailable state on the Solar Observatory page.

Docker and public deployment verification are pending.

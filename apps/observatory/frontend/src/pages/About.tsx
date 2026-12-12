import { Header,Panel } from '../components';
import { Link } from 'react-router-dom';
export default function About(){
 return <><Header eyebrow="ABOUT THE OBSERVATORY" title="Science with provenance" subtitle="CosmicLake explores historical astronomy observations assembled in Databricks."/>
 <div className="grid-two">
 <Panel title="From source files to the observatory"><div className="prose"><p>Provider archives feed checksum-verified Unity Catalog volumes. Bronze preserves scientific records and file identities; Silver types measured values; Gold publishes aggregates built from those observations.</p><Link className="text-link" to="/engineering">Explore the data pipeline →</Link></div></Panel>
 <Panel title="Scientific limitations"><div className="prose"><p>Coverage is a bounded historical pilot. Orbital scenes show reference models or measured distance shells. They are not ephemerides, impact forecasts, or observed appearances.</p><p>Gaia directions lie on a unit sphere. Absent exoplanet masses, discovery methods, telescope instruments and exposure values remain unavailable.</p></div></Panel>
 <Panel title="Data providers"><div className="prose"><ul>
   <li><a href="https://cneos.jpl.nasa.gov/about/cneos.html">NASA NeoWs · NASA/JPL-Caltech CNEOS</a></li>
   <li><a href="https://ccmc.gsfc.nasa.gov/tools/DONKI/">NASA Goddard CCMC · DONKI</a> event datasets are excluded from this public snapshot.</li>
   <li><a href="https://exoplanetarchive.ipac.caltech.edu/docs/acknowledge.html">NASA Exoplanet Archive</a>, operated by Caltech for NASA’s Exoplanet Exploration Program</li>
   <li><a href="https://www.swpc.noaa.gov/products/planetary-k-index">NOAA Space Weather Prediction Center · Planetary K-index</a></li>
   <li><a href="https://gea.esac.esa.int/archive/documentation/GDR3/Miscellaneous/sec_credit_and_citation_instructions/">ESA/Gaia/DPAC · Gaia DR3</a>, funded by national institutions participating in the Gaia Multilateral Agreement</li>
   <li><a href="https://archive.stsci.edu/publishing/data-use">STScI · Mikulski Archive for Space Telescopes</a> observation metadata</li>
  </ul><p><a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/">NASA Planetary Fact Sheet</a> · Source for illustrative Solar System reference values.</p></div></Panel>
 <Panel title="Access and data modes"><div className="prose"><p>Live mode reads the existing Databricks warehouse through FastAPI. Explicit snapshot mode serves exported scientific projections and safe aggregate metrics. Credentials remain on the local backend.</p><a href="/api/health">Read-only health endpoint →</a></div></Panel>
 </div></>;
}

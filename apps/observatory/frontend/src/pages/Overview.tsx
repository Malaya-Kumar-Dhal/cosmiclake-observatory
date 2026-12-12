import { ArrowRight, Database, Globe2, Layers3, Orbit, RefreshCw, Sparkles, Telescope } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import Chart from '../Chart';
import { ErrorState, Loading, Metric, Panel, Table, col, dateCol } from '../components';
import { type Listing, type Overview as OverviewData, type Row, api, num, numberText, useApi } from '../services';

export const sourceLabel:Record<string,string>={
 nasa_neows_neo:'NASA NeoWs', nasa_donki_solar_flares:'DONKI Flares', nasa_donki_cme:'DONKI CME',
 nasa_donki_geomagnetic_storms:'DONKI Storms', nasa_exoplanet_confirmed:'Exoplanet Archive',
 noaa_swpc_measurements:'NOAA SWPC',esa_gaia_stellar:'ESA Gaia',mast_telescope_observations:'MAST',
};
const dots=Array.from({length:85},(_,i)=>({x:(i*137.53)%100,y:(i*73.97)%100,s:i%11===0?2:1,o:.18+(i%8)*.085}));

export default function Overview(){
 const overview=useApi<OverviewData>('overview'), discoveries=useApi<Listing>('exoplanets/discoveries?limit=100');
 const spaceWeather=useApi<Listing>('solar/weather?limit=150'), asteroid=useApi<{closest_km:number,fastest_km_s:number,timeline:Row[]}>('asteroids/summary');
 const stats=overview.data;
 const client=useQueryClient();
 const [lastRefresh,setLastRefresh]=useState(0),[refreshing,setRefreshing]=useState(false),[refreshError,setRefreshError]=useState('');
 async function refresh(){
    if(refreshing||Date.now()-lastRefresh<20000)return;
    setLastRefresh(Date.now());setRefreshing(true);setRefreshError('');
    try{const value=await api<OverviewData>('overview?refresh=true');client.setQueryData(['overview'],value);}
    catch(error){setRefreshError(error instanceof Error?error.message:'Refresh unavailable.');}
    finally{setRefreshing(false);}
 }
 return <div>
  <section className="hero">
    <div className="hero-stars" aria-hidden="true">{dots.map((d,i)=><i key={i} style={{left:d.x+'%',top:d.y+'%',width:d.s,height:d.s,opacity:d.o}}/>)}</div>
    <div className="hero-orbit orbit-one" aria-hidden="true"/><div className="hero-orbit orbit-two" aria-hidden="true"/><div className="hero-ring" aria-hidden="true"/>
    <div className="hero-planet" aria-hidden="true"><div/></div>
    <div className="hero-content"><div className="mission-tag"><i/> MISSION OVERVIEW</div>
      <h1>Astronomical Intelligence <em>Observatory</em></h1>
      <p>Explore archived worlds, near-Earth objects and stellar observations from the CosmicLake lakehouse.</p>
      <div className="hero-actions"><Link className="button primary" to="/solar-system"><Orbit size={17}/> Explore solar system <ArrowRight size={16}/></Link>
        <Link className="button secondary" to="/engineering"><ActivityIcon/> View pipeline</Link></div>
    </div>
    <div className="hero-caption">ILLUSTRATIVE PLANET</div>
  </section>
  {overview.isError?<ErrorState message={overview.error.message} onRetry={()=>void overview.refetch()}/>:overview.isPending?<Loading/>:
   <div className="metrics-grid four">
    <Metric label="Scientific records" value={stats?.records} hint="Unique Bronze record identities" icon={<Database size={17}/>}/>
    <Metric label="Data sources" value={stats?.metrics.registered_sources} hint="Sources in the public snapshot" icon={<Layers3 size={17}/>}/>
    <Metric label="Confirmed exoplanets" value={stats?.metrics.exoplanet_records} hint="Planetary Systems default rows" icon={<Globe2 size={17}/>}/>
    <Metric label="Telescope observations" value={stats?.metrics.observation_records} hint="Distinct MAST observations" icon={<Telescope size={17}/>}/>
   </div>}
  <div className="section-label"><span><Sparkles size={15}/> OBSERVATION INTELLIGENCE</span><span>Historical archive · timestamps in UTC</span></div>
  <div className="overview-grid">
   {discoveries.isPending?<Loading/>:discoveries.isError?<ErrorState message={discoveries.error.message}/>:<Chart title="Exoplanet discoveries" note="Confirmed planets by discovery year" xLabel="Discovery year" yLabel="Planets" traces={[{x:discoveries.data.items.map(r=>r.discovery_year),y:discoveries.data.items.map(r=>num(r.discoveries)),type:'bar',name:'Discoveries'}]}/>}
   <Panel title="Source distribution" note={stats?numberText(stats.records)+' records':undefined}>
    {stats?<div className="source-bars">{[...stats.coverage].sort((a,b)=>Number(b.raw_scientific_records)-Number(a.raw_scientific_records)).map(r=><div key={String(r.source_id)} className="source-row"><div><span>{sourceLabel[String(r.source_id)]||r.source_id}</span><strong>{numberText(r.raw_scientific_records)}</strong></div><div className="bar-track"><i style={{width:100*Number(r.raw_scientific_records)/stats.records+'%'}}/></div></div>)}</div>:<Loading/>}
   </Panel>
  </div>
  <div className="grid-two lower"><Chart title="NOAA planetary Kp" note="Historical space weather measurements" xLabel="UTC time" yLabel="Estimated Kp" traces={[{x:(spaceWeather.data?.items||[]).map(r=>r.observed_at),y:(spaceWeather.data?.items||[]).map(r=>num(r.kp_index))}]}/>
   <Panel title="Near-Earth approaches" note="Recorded encounters"><div className="compact-metrics">
    <Metric label="Closest miss distance" value={asteroid.data?.closest_km} unit="km"/><Metric label="Fastest recorded velocity" value={asteroid.data?.fastest_km_s} unit="km/s"/>
   </div><Link className="text-link" to="/asteroids">Open asteroid tracker <ArrowRight size={15}/></Link></Panel></div>
  <Panel title="Collection freshness" note="Published sources only">
    <button className="button" onClick={()=>void refresh()} disabled={refreshing}><RefreshCw size={14}/>{refreshing?'Refreshing…':'Refresh metrics'}</button>
    {refreshError&&<ErrorState message={refreshError}/>}
    {stats?<Table rows={stats.coverage} columns={[col('source_id','Source'),col('unique_payloads','Payloads',''),col('manifests','Manifests',''),dateCol('last_ingested_at','Last ingested (UTC)')]}/>:<Loading/>}
  </Panel>
 </div>;
}
function ActivityIcon(){return <Layers3 size={16}/>;}

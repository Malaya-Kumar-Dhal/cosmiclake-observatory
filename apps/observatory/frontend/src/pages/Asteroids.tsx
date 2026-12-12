import { lazy, Suspense, useState } from 'react';
import { type Listing, type Row, useApi, text, num, queryString } from '../services';
import { Header, Metric, RecordBrowser, Detail, DetailFields, Table, col, dateCol, Loading, Panel, ErrorState } from '../components';
import Chart from '../Chart';
const Scene=lazy(()=>import('../scenes/Scene'));
const columns=[col('object_name','Asteroid'),col('asteroid_id','Identifier'),col('potentially_hazardous','Hazardous'),col('diameter_min_km','Min diameter','km'),col('diameter_max_km','Max diameter','km'),col('absolute_magnitude','Absolute magnitude','')];
const approachCols=[col('asteroid_id','Asteroid ID'),dateCol('approach_time','Approach date (UTC)'),col('miss_distance_km','Miss distance','km'),col('velocity_km_s','Relative speed','km/s'),col('orbiting_body','Orbiting body')];
type Summary={total:number,hazardous:number,closest_km:number,fastest_km_s:number,distance_bins:Row[],speed_bins:Row[],diameter_bins:Row[],timeline:Row[]};

export default function Asteroids(){
 const [id,setId]=useState(''),[approach,setApproach]=useState<Row|null>(null);
 const summary=useApi<Summary>('asteroids/summary');
 const detail=useApi<Row & {approaches?:Row[]}>('asteroids/'+encodeURIComponent(id),!!id);
 const data=summary.data;
 const chart=(title:string,series:Row[]|undefined,key:string,x:string)=><Chart title={title} xLabel={x} yLabel="Count" traces={[{x:(series||[]).map(r=>r[key]),y:(series||[]).map(r=>num(r.count)),type:'bar'}]}/>;
 return <><Header title="Asteroid Tracker" subtitle="Recorded NASA NeoWs objects and close approaches. Hazardous classification is an object category; it is not a collision forecast." eyebrow="NEAR-EARTH OBJECTS"/>
 {summary.isError&&<ErrorState message={summary.error.message}/>}<div className="metrics-grid four"><Metric label="Asteroid records" value={data?.total}/><Metric label="Hazardous classification" value={data?.hazardous}/><Metric label="Closest observed approach" value={data?.closest_km} unit="km"/><Metric label="Maximum relative speed" value={data?.fastest_km_s} unit="km/s"/></div>
 <div className="grid-two">{chart('Observed close approaches',data?.timeline,'date','UTC date')}{chart('Miss-distance distribution',data?.distance_bins,'bin','Distance bin (km)')}{chart('Relative-velocity distribution',data?.speed_bins,'bin','Speed bin (km/s)')}{chart('Measured maximum diameters',data?.diameter_bins,'bin','Diameter bin (km)')}</div>
 <RecordBrowser path="asteroids" title="Asteroid catalog" columns={columns} search="Asteroid name or ID" sorts={[['object_name','Object name'],['diameter_max_km','Maximum diameter']]} filters={[{key:'hazardous',label:'Hazardous',options:[['true','Yes'],['false','No']]},{key:'diameter_min',label:'Min diameter (km)',type:'number'},{key:'diameter_max',label:'Max diameter (km)',type:'number'}]} onSelect={r=>{setId(String(r.asteroid_id));setApproach(null);}}/>
 <RecordBrowser path="asteroids/approaches" title="Recorded close approaches" columns={approachCols} search="Asteroid identifier" sorts={[['approach_time','Approach date'],['miss_distance_km','Distance'],['velocity_km_s','Relative speed']]} filters={[{key:'start',label:'From UTC',type:'date'},{key:'end',label:'Through UTC',type:'date'},{key:'minimum',label:'Min distance (km)',type:'number'},{key:'maximum',label:'Max distance (km)',type:'number'}]} onSelect={r=>{setId(String(r.asteroid_id));setApproach(r);}}/>
 {id&&<Detail title={'Asteroid '+id} onClose={()=>{setId('');setApproach(null);}}>
  {detail.isPending?<Loading/>:detail.isError?<ErrorState message={detail.error.message}/>:<>
   <DetailFields row={detail.data} columns={[...columns,col('sentry_object','Sentry object')]}/>
   <Table rows={detail.data.approaches||[]} columns={approachCols} onSelect={setApproach}/>
   <Panel title="Measured distance shell" note="Illustrative geometry, logarithmic distance scale">
     <p className="support">The shell represents a recorded separation. Direction and trajectory are unavailable.</p>
     <Suspense fallback={<Loading/>}><Scene kind="earth" distance={num((approach||detail.data.approaches?.[0])?.miss_distance_km)}/></Suspense>
   </Panel>
  </>}
 </Detail>}
 </>;
}

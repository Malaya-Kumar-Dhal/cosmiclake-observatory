import { useState } from 'react';
import { type Listing,type Row,num,useApi } from '../services';
import { Header,Metric,RecordBrowser,Detail,DetailFields,Loading,ErrorState,col,dateCol } from '../components';
import Chart from '../Chart';
const columns=[col('observation_id','Observation ID'),col('observatory_collection','Collection'),dateCol('observation_start_utc','Observed (UTC)'),col('ra_deg','RA','°'),col('dec_deg','Dec','°'),col('span_seconds','Recorded span','s')];
type Summary={total:number,bronze_occurrences:number,collections:Row[],timeline:Row[]};
export default function Observations(){
 const [id,setId]=useState('');
 const summary=useApi<Summary>('observations/summary');
 const detail=useApi<Row>('observations/'+encodeURIComponent(id),!!id);
 const coordinate=useApi<Listing>('observations?limit=250'),data=summary.data;
 const points=coordinate.data?.items||[];
 return <><Header eyebrow="MAST HISTORICAL ARCHIVE" title="Telescope Archive" subtitle="Metadata-only access to observed HST records. Recorded span is derived from start and end times and does not represent exposure duration."/>
 <div className="metrics-grid three"><Metric label="Distinct archive records" value={data?.total}/><Metric label="Bronze occurrences" value={data?.bronze_occurrences}/><Metric label="Collections" value={data?.collections.length}/></div>
 <div className="grid-two"><Chart title="Observation timeline" xLabel="UTC date" yLabel="Observations" traces={[{x:(data?.timeline||[]).map(r=>r.date),y:(data?.timeline||[]).map(r=>num(r.count)),type:'bar'}]}/>
 <Chart title="Collection distribution" xLabel="Collection" yLabel="Observations" traces={[{x:(data?.collections||[]).map(r=>r.collection),y:(data?.collections||[]).map(r=>num(r.count)),type:'bar'}]}/></div>
 <Chart title="Observed celestial coordinates" note="First page · up to 250 points" xLabel="Right ascension (°)" yLabel="Declination (°)" traces={[{x:points.map(r=>num(r.ra_deg)),y:points.map(r=>num(r.dec_deg)),mode:'markers'}]}/>
 <p className="support">Target names, product classifications, telescope instruments, calibration and image products are absent from the uploaded projection.</p>
 <RecordBrowser path="observations" title="Observation catalog" columns={columns} search="Observation identifier or collection"
 sorts={[['observation_start_utc','Start time'],['span_seconds','Recorded span']]}
 filters={[{key:'start',label:'From UTC',type:'date'},{key:'end',label:'Through UTC',type:'date'},
 {key:'collection',label:'Collection',options:(data?.collections||[]).map(r=>[String(r.collection),String(r.collection)])}]}
 onSelect={r=>setId(String(r.archive_observation_id))}/>
 {id&&<Detail title={'Archive observation '+id} onClose={()=>setId('')}>{detail.isPending?<Loading/>:detail.isError?<ErrorState message={detail.error.message}/>:<DetailFields row={detail.data} columns={[...columns,col('observation_start_utc','Start UTC'),col('observation_end_utc','End UTC'),col('start_mjd','Start MJD','days'),col('end_mjd','End MJD','days')]}/>}</Detail>}
 </>;
}

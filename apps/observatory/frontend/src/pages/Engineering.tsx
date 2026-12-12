import { useState } from 'react';
import { ArrowDown, ArrowRight, Box, Database, Globe, ShieldCheck, Workflow } from 'lucide-react';
import Chart from '../Chart';
import { Header,Metric,Panel,RecordBrowser,Loading,ErrorState,Empty,Table,col,dateCol } from '../components';
import { type Listing,type Overview,type Status,num,useApi } from '../services';
import { sourceLabel } from './Overview';

const stages=[
 {name:'Astronomical archives',desc:'NASA, NOAA, ESA and STScI provide the verified historical projections.',icon:Globe},
 {name:'Metadata-driven ingestion',desc:'The source registry controls how the local platform collects and validates historical observations.',icon:Workflow},
 {name:'Unity Catalog volumes',desc:'Content hashes identify physical payloads. Each manifest preserves its logical collection event.',icon:Box},
 {name:'Bronze',desc:'Bronze tables retain original scientific records, ordinals and source-file checksums.',icon:Database},
 {name:'Silver',desc:'Typed models preserve units and scientific keys. Quality checks retain quarantine lineage for failed candidates.',icon:ShieldCheck},
 {name:'Gold',desc:'Analytics views expose observed trends, coverage and pipeline health.',icon:Database},
 {name:'Observatory application',desc:'FastAPI serves bounded, read-only query results and React renders the scientific views.',icon:Globe},
];
type Freshness = {
  snapshot_at: string | null;
  snapshot_version: string | null;
  last_successful_ingestion: string | null;
  next_expected_refresh: string | null;
  datasets: Record<string, string | number | null>[];
  stale: boolean | null;
};
const quality=[col('source_id','Source'),col('passed','Passed',''),col('failures','Hard failures',''),col('warnings','Warnings','')];
const coverage=[col('source_id','Source'),col('unique_payloads','Files',''),col('raw_scientific_records','Records',''),col('manifests','Manifests',''),col('pending_tasks','Pending tasks',''),dateCol('first_ingested_at','First received'),dateCol('last_ingested_at','Last received')];

export default function Engineering(){
 const [active,setActive]=useState(0),overview=useApi<Overview>('engineering/overview');
 const status=useApi<Status>('status');
 const checks=useApi<Listing>('engineering/data-quality?limit=40');
 const live=status.data?.mode==='live';
 const freshness=useApi<Freshness>('freshness',status.data?.mode==='snapshot');
 const state=useApi<Listing>('engineering/sources?limit=40',live);
 const current=stages[active],stats=overview.data;
 const ruleRows=checks.data?.items||[];
 const total=(key:string)=>checks.data?ruleRows.reduce((a,r)=>a+(num(r[key])||0),0):undefined;
 return <><Header title="Engineering Command Center" eyebrow="PLATFORM OPERATIONS" subtitle="Read-only inspection of CosmicLake lineage, source coverage, pipeline runs and scientific quality results."/>
 {overview.isError&&<ErrorState message={overview.error.message}/>}
 <div className="metrics-grid two">
   <Metric label="Published sources" value={stats?.metrics.registered_sources}/>
   <Metric label="Scientific records" value={stats?.records} hint={(stats?.payloads??'—')+' payloads · '+(stats?.manifests??'—')+' manifests'}/>
 </div>
 {freshness.data&&<Panel title="Public snapshot freshness">
   <div className="metrics-grid three">
     <Metric label="Published snapshot" value={freshness.data.snapshot_at ?? 'Unavailable'}/>
     <Metric label="Snapshot version" value={freshness.data.snapshot_version ?? 'Unavailable'}/>
     <Metric label="Last confirmed NOAA ingestion" value={freshness.data.last_successful_ingestion ?? 'Unavailable'}/>
   </div>
   <p>{freshness.data.stale?'NOAA observations in this historical archive are older than 48 hours. ':''}
      {freshness.data.next_expected_refresh?'Next expected refresh '+freshness.data.next_expected_refresh:'Recurring refresh is pending activation.'}</p>
   <Table rows={freshness.data.datasets} columns={[col('key','Dataset'),col('provider','Provider'),col('count','Rows'),
     col('coverage_start','Earliest archived value'),col('coverage_end','Latest archived value'),
     col('freshness','Freshness'),col('proposed_interval_hours','Proposed interval (hours)')]}/>
 </Panel>}
 <Panel title="Data architecture" note="Select a stage">
   <div className="architecture">{stages.map((item,i)=><div key={item.name}>
      <button className="button" aria-pressed={active===i} onClick={()=>setActive(i)}><item.icon size={17}/>{item.name}</button>
      {i<stages.length-1&&<span className="architecture-arrow"><ArrowRight size={14}/><ArrowDown size={14}/></span>}
   </div>)}</div>
   <div className="architecture-info"><strong>{current.name}</strong><p>{current.desc}</p></div>
 </Panel>
 <div className="metrics-grid four"><Metric label="Passed evaluations" value={total('passed')}/><Metric label="Hard failures" value={total('failures')}/><Metric label="Warnings" value={total('warnings')}/></div>
 <div className="grid-two"><Chart title="Quality checks by source" yLabel="Passed rule evaluations" traces={[{x:ruleRows.map(r=>sourceLabel[String(r.source_id)]||r.source_id),y:ruleRows.map(r=>num(r.passed)),type:'bar'}]}/>
 <Panel title="Published-source quality results">{checks.isPending?<Loading/>:checks.isError?<ErrorState message={checks.error.message}/>:<Table rows={ruleRows} columns={quality}/>}</Panel></div>
 {live&&<RecordBrowser path="engineering/pipeline-runs" title="Pipeline execution history" columns={[col('run_reference','Run reference'),col('pipeline_stage','Stage'),col('status','Status'),col('error_summary','Error summary'),col('start_time','Started (UTC)'),col('duration_seconds','Duration','s'),col('records_read','Records read',''),col('records_written','Records written',''),col('records_rejected','Rejected','')]} hideSearch sorts={[['start_time','Start'],['duration_seconds','Duration']]} initial={{descending:true}} filters={[{key:'start',label:'From UTC',type:'date'},{key:'end',label:'Through UTC',type:'date'}]}/>}
 {status.isPending?<Panel title="Pipeline errors"><Loading/></Panel>:!live?
 <Panel title="Pipeline errors"><Empty message="Pipeline error details are available in Databricks live mode."/></Panel>:
 <RecordBrowser path="engineering/pipeline-errors" title="Pipeline errors"
   columns={[col('run_reference','Run reference'),col('occurred_at','Occurred (UTC)'),col('pipeline_stage','Stage'),
     col('error_category','Category'),col('error_summary','Sanitized detail'),col('http_status_code','HTTP status'),
     col('retry_attempt','Retry attempt'),{key:'is_retryable',label:'Retryable',format:value=>value==null?'—':value?'Yes':'No'}]}
   search="Run reference, stage or category" sorts={[['occurred_at','Occurred'],['error_category','Category']]}
   initial={{descending:true}} filters={[{key:'start',label:'From UTC',type:'date'},{key:'end',label:'Through UTC',type:'date'}]}
   emptyMessage="No pipeline errors match this view."/>}
 <RecordBrowser path="engineering/coverage" title="Historical source coverage" columns={coverage} search="Source ID" sorts={[['source_id','Source ID'],['raw_scientific_records','Record count']]}/>
 {live&&<><Panel title="Source mapping and downstream checkpoints">{state.isPending?<Loading/>:state.isError?<ErrorState message={state.error.message}/>:<Table rows={state.data.items} columns={[col('source_name','Source'),col('provider','Provider'),col('validation_status','Validation'),col('is_active','Scheduled'),col('target_table','Bronze target'),dateCol('silver_checkpoint','Silver checkpoint'),dateCol('gold_checkpoint','Gold checkpoint')]}/>}</Panel>
 <RecordBrowser path="engineering/lineage" title="Manifest and payload lineage" columns={[col('source_id','Source'),col('source_file_path','Payload path'),col('manifest_path','Manifest path'),col('source_file_checksum','SHA-256'),col('bronze_record_id','First Bronze record'),col('record_count','Scientific rows',''),dateCol('source_ingested_at','Ingested UTC')]} search="Source ID" sorts={[['source_ingested_at','Ingestion time'],['record_count','Records']]}/></>}
 {status.data?.mode==='snapshot'&&<Panel title="Live operational details"><Empty message="Run history, source configuration and payload lineage are available in Databricks live mode."/></Panel>}
 </>;
}

import { lazy,Suspense,useState } from 'react';
import { type Listing,type Row,useApi,num,text } from '../services';
import { Header,Metric,RecordBrowser,Detail,DetailFields,Panel,Loading,ErrorState,Empty,col,dateCol } from '../components';
import Chart from '../Chart';
const Scene=lazy(()=>import('../scenes/Scene'));
const columns=[col('planet_name','Planet'),col('host_star','Host star'),col('discovery_year','Discovery year'),col('radius_earth','Radius','R⊕'),col('orbital_period_days','Orbital period','days'),dateCol('source_updated_on','Source updated')];
type Summary={total:number,hosts:number,measured_radii:number,radius_bins:Row[],period_bins:Row[]};
export default function Planets(){
 const [name,setName]=useState(''),[chosen,setChosen]=useState<Row[]>([]);
 const summary=useApi<Summary>('exoplanets/summary'), history=useApi<Listing>('exoplanets/discoveries?limit=100');
 const detail=useApi<Row>('exoplanets/'+encodeURIComponent(name),!!name);
 const data=summary.data;
 const bins=(title:string,rows:Row[]|undefined,x:string)=><Chart title={title} xLabel={x} yLabel="Planets" traces={[{x:(rows||[]).map(r=>r.bin),y:(rows||[]).map(r=>num(r.count)),type:'bar'}]}/>;
 return <><Header eyebrow="PLANETARY SYSTEMS" title="Exoplanet Explorer" subtitle="Confirmed-planet default rows from NASA’s Exoplanet Archive. Compare reported sizes, periods and discovery years."/>
 {summary.isError&&<ErrorState message={summary.error.message}/>}<div className="metrics-grid three"><Metric label="Recorded planets" value={data?.total}/><Metric label="Known host stars" value={data?.hosts}/><Metric label="Measured radii" value={data?.measured_radii}/></div>
 <Chart title="Discoveries by year" xLabel="Year" yLabel="Planets" traces={[{x:(history.data?.items||[]).map(r=>r.discovery_year),y:(history.data?.items||[]).map(r=>num(r.discoveries)),type:'bar'}]}/>
 <div className="grid-two">{bins('Planetary radius',data?.radius_bins,'Earth radii (R⊕)')}{bins('Orbital period distribution',data?.period_bins,'log₁₀(days)')}</div>
 <p className="support">Discovery method, mass, equilibrium temperature, and eccentricity are absent from this projection.</p>
 <RecordBrowser path="exoplanets" title="Confirmed planet catalog" columns={columns} search="Planet name or host" sorts={[['planet_name','Name'],['discovery_year','Discovery year'],['radius_earth','Radius'],['orbital_period_days','Orbital period']]} filters={[
 {key:'host',label:'Host star'},{key:'year_from',label:'From year',type:'number'},{key:'year_to',label:'Through year',type:'number'},
 {key:'minimum',label:'Min radius (R⊕)',type:'number'},{key:'maximum',label:'Max radius (R⊕)',type:'number'},
 {key:'period_min',label:'Min period (days)',type:'number'},{key:'period_max',label:'Max period (days)',type:'number'}]}
 onSelect={r=>setName(String(r.planet_name))}/>
 <Panel title="Planetary comparison" note="Up to four planets · measured radii only">
  {chosen.length?<><div className="chip-row">{chosen.map(r=><button className="button" key={String(r.planet_name)} onClick={()=>setChosen(list=>list.filter(x=>x!==r))}>{text(r.planet_name)} ×</button>)}</div>
    <p className="support">Procedural surfaces are illustrative. The scene uses relative measured radii. {chosen.filter(r=>num(r.radius_earth)===null).map(r=>r.planet_name).join(', ')||'All selected planets'}{chosen.some(r=>num(r.radius_earth)===null)?' unavailable in radius view.':'.'}</p>
    {chosen.some(r=>num(r.radius_earth)!==null)?<Suspense fallback={<Loading/>}><Scene kind="compare" planets={chosen}/></Suspense>:<Empty message="No selected planet has a measured radius."/>}
  </>:<Empty message="Open a planet from the catalog and add it to the comparison."/>}
 </Panel>
 {name&&<Detail title={name} onClose={()=>setName('')}>{detail.isPending?<Loading/>:detail.isError?<ErrorState message={detail.error.message}/>:<>
  <DetailFields row={detail.data} columns={columns}/>
  <button className="button primary" disabled={chosen.length>=4||chosen.some(r=>r.planet_name===name)} onClick={()=>setChosen(list=>[...list,detail.data])}>Add to comparison</button>
 </>}</Detail>}
 </>;
}

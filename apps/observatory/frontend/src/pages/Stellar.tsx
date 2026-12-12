import { lazy,Suspense,useState } from 'react';
import { type Listing,type Row, queryString,useApi,num } from '../services';
import { Header,Metric,Panel,Loading,Detail,DetailFields,RecordBrowser,col,ErrorState,Empty,useDebounce } from '../components';
import Chart from '../Chart';
const Scene=lazy(()=>import('../scenes/Scene'));
const columns=[col('gaia_source_id','Gaia DR3 identifier'),col('ra_deg','Right ascension','°'),col('dec_deg','Declination','°'),col('g_magnitude','G magnitude','mag'),col('parallax_mas','Parallax','mas'),col('reference_epoch','Reference epoch','yr')];
type Summary={total:number,magnitude_bins:Row[],parallax_bins:Row[]};
export default function Stellar(){
 const [selected,setSelected]=useState(''),[q,setQ]=useState(''),[magnitude,setMagnitude]=useState(''),[parallax,setParallax]=useState('');
 const filters=useDebounce({q,maximum:magnitude,parallax_min:parallax});
 const sky=useApi<Listing>('stars/sky-map'+queryString(filters)),summary=useApi<Summary>('stars/summary');
 const detail=useApi<Row>('stars/'+encodeURIComponent(selected),!!selected);
 const bins=(title:string,rows:Row[],label:string)=><Chart title={title} xLabel={label} yLabel="Stars" traces={[{x:rows.map(r=>r.bin),y:rows.map(r=>num(r.count)),type:'bar'}]}/>;
 return <><Header eyebrow="GAIA DATA RELEASE 3" title="Stellar Atlas" subtitle="A limited Gaia DR3 sample on a celestial unit sphere. Positions are directions; parallax is displayed as measured and is not inverted into distances."/>
 <div className="metrics-grid two"><Metric label="Stars in the archive" value={summary.data?.total}/><Metric label="Matching sky points" value={sky.data?.total}/></div>
 <Panel title="Celestial sphere" note="ICRS right ascension and declination">
   <div className="filters"><label><span>Gaia identifier</span><input placeholder="Find Gaia identifier" value={q} onChange={e=>setQ(e.target.value.slice(0,90))}/></label>
   <label><span>Max G magnitude (mag)</span><input type="number" step="any" value={magnitude} onChange={e=>setMagnitude(e.target.value)}/></label>
   <label><span>Min parallax (mas)</span><input type="number" step="any" value={parallax} onChange={e=>setParallax(e.target.value)}/></label></div>
   {sky.isPending?<Loading/>:sky.isError?<ErrorState message={sky.error.message}/>:!sky.data.total?<Empty/>:
    <Suspense fallback={<Loading/>}><Scene kind="stars" stars={sky.data.items} onStar={setSelected}/></Suspense>}
 </Panel>
 <div className="grid-two">{bins('G magnitude distribution',summary.data?.magnitude_bins||[],'G magnitude (mag)')}{bins('Parallax distribution',summary.data?.parallax_bins||[],'Parallax (mas)')}</div>
 <RecordBrowser path="stars" title="Stellar measurements" columns={columns} search="Gaia source identifier"
 sorts={[['gaia_source_id','Source ID'],['g_magnitude','G magnitude'],['parallax_mas','Parallax']]}
 filters={[{key:'minimum',label:'Min G magnitude',type:'number'},{key:'maximum',label:'Max G magnitude',type:'number'},{key:'parallax_min',label:'Min parallax (mas)',type:'number'},{key:'parallax_max',label:'Max parallax (mas)',type:'number'}]} onSelect={r=>setSelected(String(r.gaia_source_id))}/>
 {selected&&<Detail title={'Gaia DR3 '+selected} onClose={()=>setSelected('')}>{detail.isPending?<Loading/>:detail.isError?<ErrorState message={detail.error.message}/>:<DetailFields row={detail.data} columns={columns}/>}</Detail>}
 </>;
}

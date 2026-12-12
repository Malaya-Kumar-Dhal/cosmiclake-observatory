import { Component, type ReactNode, useEffect, useRef, useState } from 'react';
import { AlertCircle, ChevronLeft, ChevronRight, Database, RefreshCw, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useSearchParams } from 'react-router-dom';
import { type Listing, type QueryValues, type Row, type Value, dayText, numberText, queryString, text, useApi } from './services';

export function Loading(){ return <div className="loading-stack" role="status" aria-label="Loading data"><i/><i/><i/></div>; }
export function ErrorState({message,onRetry}:{message:string,onRetry?:()=>void}){
  return <div className="error-state" role="alert"><AlertCircle size={19}/><span>{message}</span>{onRetry&&<button className="button" onClick={onRetry}><RefreshCw size={14}/> Retry</button>}</div>;
}
export function Empty({message='No observations match these filters.'}:{message?:string}){
  return <div className="empty"><Database size={22}/><p>{message}</p></div>;
}
export class Boundary extends Component<{children:ReactNode,reset:string},{error:boolean}>{
  state={error:false};
  static getDerivedStateFromError(){return{error:true}}
  componentDidUpdate(previous:Readonly<{reset:string}>){if(previous.reset!==this.props.reset&&this.state.error)this.setState({error:false});}
  render(){return this.state.error?<ErrorState message="This view could not be rendered." onRetry={()=>this.setState({error:false})}/>:this.props.children;}
}
export function Header({title,subtitle,eyebrow}:{title:string,subtitle:string,eyebrow:string}){
  return <motion.div initial={{opacity:0,y:7}} animate={{opacity:1,y:0}} className="page-heading">
    <span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p>
  </motion.div>;
}
export function Panel({title,note,children,className=''}:{title:string,note?:string,children:ReactNode,className?:string}){
  return <section className={'panel '+className}><div className="panel-heading"><h2>{title}</h2>{note&&<span>{note}</span>}</div>{children}</section>
}
export function Metric({label,value,unit,hint,icon}:{label:string,value:Value|undefined,unit?:string,hint?:string,icon?:ReactNode}){
  return <div className="metric"><span className="metric-label">{label}{icon&&<i>{icon}</i>}</span>
     <strong>{typeof value==='string'&&isNaN(Number(value))?value:numberText(value,unit)}</strong>{hint&&<small>{hint}</small>}</div>
}
export type Column={key:string,label:string,format?:(v:Value|undefined)=>string};
export const col=(key:string,label:string,unit?:string):Column=>({key,label,format:unit===undefined?undefined:v=>numberText(v,unit)});
export const dateCol=(key:string,label:string):Column=>({key,label,format:dayText});
export function Table({rows,columns,onSelect,selected,emptyMessage}:{rows:Row[],columns:Column[],onSelect?:(r:Row)=>void,selected?:string[],emptyMessage?:string}){
  if(!rows.length)return <Empty message={emptyMessage}/>;
  return <div className="table-scroll"><table><thead><tr>{columns.map(c=><th key={c.key}>{c.label}</th>)}{onSelect&&<th><span className="sr-only">Open</span></th>}</tr></thead>
    <tbody>{rows.map((row,i)=><tr key={i}>{columns.map((c,index)=><td key={c.key}>{onSelect&&index===0?
      <button className="link-button" onClick={()=>onSelect(row)}>{c.format?c.format(row[c.key]):text(row[c.key])}</button>:
      c.format?c.format(row[c.key]):text(row[c.key])}</td>)}{onSelect&&<td><button className="icon-button" aria-label={'Inspect '+text(row[columns[0].key])} onClick={()=>onSelect(row)}>
        <ChevronRight size={16}/></button>{selected?.includes(String(row[columns[0].key]))&&<span className="sr-only">Selected</span>}</td>}</tr>)}</tbody>
  </table></div>;
}
export function Detail({title,onClose,children}:{title:string,onClose:()=>void,children:ReactNode}){
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const element=dialog.current;element?.showModal();return()=>element?.close();},[]);
  return <dialog ref={dialog} className="detail-dialog" aria-label={title} onCancel={onClose}>
    <div className="detail-title"><h2>{title}</h2><button className="icon-button" aria-label="Close details" onClick={onClose}><X size={20}/></button></div>{children}
  </dialog>;
}
export function DetailFields({row,columns}:{row:Row,columns:Column[]}){
  return <dl className="detail-fields">{columns.map(c=><div key={c.key}><dt>{c.label}</dt><dd>{c.format?c.format(row[c.key]):text(row[c.key])}</dd></div>)}</dl>;
}
export function useDebounce<T>(value:T,delay=280){
  const [debounced,set]=useState(value);useEffect(()=>{const timeout=setTimeout(()=>set(value),delay);return()=>clearTimeout(timeout);},[value,delay]);return debounced;
}

export type Filter={key:string,label:string,type?:'number'|'date', options?:[string,string][], step?:string};
export function RecordBrowser({path,title,columns,filters=[],sorts=[],onSelect,search='Search records',initial={},hideSearch=false,emptyMessage}:{
 path:string,title:string,columns:Column[],filters?:Filter[],sorts?:[string,string][],onSelect?:(row:Row)=>void,search?:string,initial?:QueryValues,hideSearch?:boolean,emptyMessage?:string
}){
  const [url]=useSearchParams();
  const [q,setQ]=useState(url.get('q')||'');
  const [values,setValues]=useState<QueryValues>({});
  const [page,setPage]=useState(1);
  const [lastRefresh,setLastRefresh]=useState(0);
  const dq=useDebounce(q);
  const filterValues=useDebounce(values);
  useEffect(()=>{setQ(url.get('q')||'');setPage(1);},[url]);
  const args={...initial,...filterValues,q:dq,page,limit:20};
  const endpoint=path+queryString(args);
  const result=useApi<Listing>(endpoint);
  const set=(key:string,value:string|boolean)=>{setValues(v=>({...v,[key]:value}));setPage(1);};
  return <Panel title={title} note={result.data?numberText(result.data.total)+' records':undefined}>
    <div className="filters">
      {!hideSearch&&<label className="search-field"><span>{search}</span><input placeholder={search} value={q} maxLength={90} onChange={e=>{setQ(e.target.value);setPage(1);}}/></label>}
      {filters.map(f=><label key={f.key}><span>{f.label}</span>{f.options?
        <select value={String(values[f.key]??'')} onChange={e=>set(f.key,e.target.value)}><option value="">All</option>{f.options.map(([v,t])=><option value={v} key={v}>{t}</option>)}</select>:
        <input type={f.type||'text'} step={f.step||'any'} value={String(values[f.key]??'')} onChange={e=>set(f.key,e.target.value)}/>}</label>)}
      {!!sorts.length&&<><label><span>Sort by</span><select value={String(values.sort??'')} onChange={e=>set('sort',e.target.value)}><option value="">Default</option>{sorts.map(([v,t])=><option value={v} key={v}>{t}</option>)}</select></label>
        <label><span>Order</span><select value={(values.descending??initial.descending)?'desc':'asc'} onChange={e=>set('descending',e.target.value==='desc')}><option value="asc">Ascending</option><option value="desc">Descending</option></select></label></>}
    </div>
    {result.isPending?<Loading/>:result.isError?<ErrorState message={result.error.message} onRetry={()=>{if(Date.now()-lastRefresh>3000){setLastRefresh(Date.now());void result.refetch();}}}/>:<Table rows={result.data.items} columns={columns} onSelect={onSelect} emptyMessage={emptyMessage}/>}
    {result.data&&<div className="pagination"><button className="button" aria-label="Previous page" disabled={page<=1} onClick={()=>setPage(page-1)}><ChevronLeft size={15}/> Previous</button>
      <span>Page {page} of {Math.max(1,Math.ceil(result.data.total/20))}</span>
      <button className="button" aria-label="Next page" disabled={page*20>=result.data.total} onClick={()=>setPage(page+1)}>Next <ChevronRight size={15}/></button></div>}
  </Panel>;
}

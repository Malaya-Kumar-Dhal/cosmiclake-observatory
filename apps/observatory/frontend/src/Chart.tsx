import { useEffect,useRef,useState } from 'react';
import { Empty, ErrorState, Panel } from './components';

type Trace = { x: unknown[], y: unknown[], name?:string, type?:'bar'|'scatter', mode?:string, color?:string };

export default function Chart({title,note,traces,xLabel='',yLabel='',height=245}:{
 title:string,note?:string,traces:Trace[],xLabel?:string,yLabel?:string,height?:number,
}){
 const ref=useRef<HTMLDivElement>(null),[error,setError]=useState(false);
 const ready=traces.some(t=>t.x.length&&t.y.some(v=>v!=null));
 const signature=JSON.stringify(traces);
 useEffect(()=>{
   const element=ref.current;
   if(!element||!ready)return;
   let active=true, resize:ResizeObserver|undefined, purge:(()=>void)|undefined;
   let rendered=false;
   void import('plotly.js-basic-dist-min').then(({default:p})=>{
     if(!active)return;
     const colors=['#38bdf8','#a78bfa','#2dd4bf','#fbbf24'];
     const chart=JSON.parse(signature) as Trace[];
     purge=()=>p.purge(element);
     return p.react(element,chart.map((t,i)=>{const color=t.color||colors[i%colors.length];return{
       ...t,type:t.type||'scatter',mode:t.mode||'lines+markers',marker:{color,size:5},line:{color,width:2},
       connectgaps:false,hovertemplate:'%{x}<br>%{y}<extra>%{fullData.name}</extra>',
     }}),{
       autosize:true,height,paper_bgcolor:'transparent',plot_bgcolor:'transparent',
       margin:{l:53,r:16,t:12,b:xLabel?52:38},font:{color:'#9aabc2',family:'system-ui',size:11},
       xaxis:{title:{text:xLabel,standoff:10},gridcolor:'#1d2c43',zeroline:false,automargin:true},
       yaxis:{title:{text:yLabel,standoff:8},gridcolor:'#1d2c43',zeroline:false,automargin:true},
       showlegend:chart.length>1,legend:{orientation:'h',x:0,y:1.15},
       hoverlabel:{bgcolor:'#101a2c',bordercolor:'#38bdf8'},bargap:.25,
     },{displayModeBar:false,responsive:false}).then(()=>{
       rendered=true;
       if(!active){purge?.();return;}
       resize=new ResizeObserver(()=>{if(active&&element.isConnected)void p.Plots.resize(element)});resize.observe(element);
     });
   }).catch(()=>{if(active)setError(true)});
   return()=>{active=false;resize?.disconnect();if(rendered)purge?.()};
 },[signature,ready,height,xLabel,yLabel]);
 return <Panel title={title} note={note}>{error?<ErrorState message="Chart rendering unavailable."/>:
 ready?<div key={signature} aria-label={title+' chart'} role="img" className="plot" style={{minHeight:height}} ref={ref}/>:
 <Empty message="No measured values in this view."/>}</Panel>;
}

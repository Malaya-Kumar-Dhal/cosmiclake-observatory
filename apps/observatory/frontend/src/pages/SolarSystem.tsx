import { lazy,Suspense,useState } from 'react';
import { Header,Panel,Loading,DetailFields,col } from '../components';
import { bodies,referenceUrl } from '../scenes/reference';
const Scene=lazy(()=>import('../scenes/Scene'));

export default function SolarSystem(){
 const [planet,setPlanet]=useState<string|undefined>();
 const reference=bodies.find(b=>b.name===planet)||bodies[3];
 return <><Header title="Solar System Explorer" eyebrow="INTERACTIVE REFERENCE MODEL" subtitle="Illustrative solar system — distances, sizes and orbital positions may not be to scale."/>
 <div className="solar-grid">
 <Panel title="Solar system" note="Orbit, pan and zoom"><Suspense fallback={<Loading/>}><Scene kind="system" selected={planet} onSelect={setPlanet}/></Suspense>
 <div className="chip-row">{bodies.map(body=><button key={body.name} className="button" aria-pressed={reference.name===body.name} onClick={()=>setPlanet(body.name)}>
 <i className="planet-color" style={{background:body.color}}/>{body.name}</button>)}</div></Panel>
 <Panel title={reference.name} note="Reference values">
 <div className="body-disc" aria-hidden="true" style={{background:'radial-gradient(circle at 34% 32%, '+reference.color+', #111d36 75%)'}}/>
 <DetailFields row={{radius:reference.radius,orbit:reference.days||null,rotation:reference.hours,distance:reference.distance||null}} columns={[
 col('radius','Equatorial radius (approx.)','km'),col('distance',reference.name==='Moon'?'Mean distance from Earth':'Mean distance from Sun','million km'),col('orbit','Orbital period','days'),col('rotation','Rotation period','hours')
 ]}/>
 <p className="support">An illustrative orbit model, independent of CosmicLake records and the current planetary positions. Negative rotation is retrograde. <a href={referenceUrl}>NASA reference</a></p>
 </Panel></div></>
}

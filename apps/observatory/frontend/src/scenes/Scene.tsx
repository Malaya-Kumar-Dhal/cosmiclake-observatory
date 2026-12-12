import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, Group, SRGBColorSpace, Vector3 } from 'three';
import { CircleHelp, Expand, Eye, EyeOff, Pause, Play, RotateCcw } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { type Row, celest, num, numberText, text } from '../services';
import { Boundary, Empty } from '../components';
import { bodies } from './reference';

type Kind='system'|'earth'|'compare'|'sun'|'stars';
type Props={kind:Kind,selected?:string,onSelect?:(id:string)=>void,distance?:number|null,planets?:Row[],stars?:Row[],onStar?:(id:string)=>void};

function available(){
 try{
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl2');
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return !!gl;
 }catch{return false;}
}

function textureData(color:string, seed:number, bands:boolean){
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=64;
 const context=canvas.getContext('2d')!;
 const data=context.createImageData(128,64);
 const c=new Color(color).convertLinearToSRGB();
 for(let y=0;y<64;y++)for(let x=0;x<128;x++){
   const i=(y*128+x)*4, theta=x*Math.PI/64;
   const roll=Math.sin(theta*5+y*.18+seed)*.2 + Math.cos(theta*9-y*.32+seed)*.13 + Math.sin(y*(bands?.67:.27)+Math.sin(theta*4)*.6)*.21;
   const noise=Math.sin((x+1)*12.9898+(y+1)*78.233+seed)*43758.5453;
   const strength=.76+roll*.58+(noise-Math.floor(noise))*.2;
   const land=seed===3&&roll>.20;
   data.data[i]=255*(land?.17:c.r)*strength;
   data.data[i+1]=255*(land?.56:c.g)*strength;
   data.data[i+2]=255*(land?.39:c.b)*strength;
   data.data[i+3]=255;
 }
 context.putImageData(data,0,0);
 const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;return map;
}

function Globe({radius,color,seed=0,star=false,moving=false,onClick}:{radius:number,color:string,seed?:number,star?:boolean,moving?:boolean,onClick?:()=>void}){
 const map=useMemo(()=>textureData(color,seed,seed===5||seed===6),[color,seed]);
 useEffect(()=>()=>map.dispose(),[map]);
 const group=useRef<Group>(null);
 useFrame((_,dt)=>{if(group.current&&moving)group.current.rotation.y+=Math.min(dt,.04)*(star?.13:.24)});
 return <group ref={group}>
   <mesh onClick={onClick?e=>{e.stopPropagation();onClick()}:undefined}>
     <sphereGeometry args={[radius,32,22]}/>
     {star?<meshBasicMaterial map={map}/>:<meshStandardMaterial map={map} roughness={.92}/>}
   </mesh>
 </group>;
}

function Label({position, label, highlighted=false}:{
 position:[number,number,number], label:string, highlighted?:boolean,
}){
 const {map, aspect}=useMemo(()=>{
   const canvas=document.createElement('canvas');
   const context=canvas.getContext('2d')!;
   const font='600 26px system-ui, sans-serif';
   context.font=font;
   canvas.width=Math.ceil(context.measureText(label).width+28);
   canvas.height=44;
   context.fillStyle=highlighted?'#153b59':'#101a32';
   context.fillRect(0,0,canvas.width,canvas.height);
   context.strokeStyle=highlighted?'#67d3ff':'#587090';
   context.strokeRect(1,1,canvas.width-2,canvas.height-2);
   context.font=font;
   context.textAlign='center';
   context.textBaseline='middle';
   context.fillStyle='#e2efff';
   context.fillText(label,canvas.width/2,canvas.height/2);
   const map=new CanvasTexture(canvas);
   map.colorSpace=SRGBColorSpace;
   return {map,aspect:canvas.width/canvas.height};
 },[label,highlighted]);
 useEffect(()=>()=>map.dispose(),[map]);
 return <sprite position={position} scale={[aspect*.32,.32,1]} renderOrder={2}>
   <spriteMaterial map={map} transparent depthWrite={false} depthTest={false} toneMapped={false}/>
 </sprite>;
}

function Ring({size,color='#536d90',opacity=.65}:{size:number,color?:string,opacity?:number}){
 return <mesh rotation={[-Math.PI/2,0,0]}><ringGeometry args={[Math.max(0,size-.014),size,100]}/>
  <meshBasicMaterial color={color} transparent opacity={opacity} side={DoubleSide} depthWrite={false}/></mesh>;
}
function System({moving,speed,orbits,selected,onSelect,positions}:{moving:boolean,speed:number,orbits:boolean,selected?:string,onSelect?:(s:string)=>void,positions:React.RefObject<Record<string,Group>>}){
 const elapsed=useRef(0);
 useFrame((_,delta)=>{
   if(moving)elapsed.current+=Math.min(delta,.05)*speed*24;
   bodies.forEach((b,i)=>{
     if(!positions.current[b.name])return;
     if(!b.orbit)return;
     let angle=i*.94+elapsed.current/b.days;
     const x=b.orbit*Math.cos(angle),z=b.orbit*Math.sin(angle);
     const core=b.name==='Moon'?positions.current.Earth?.position:undefined;
     positions.current[b.name].position.set(x+(core?.x||0),0,z+(core?.z||0));
   });
 });
 return <>
  {bodies.filter(b=>b.orbit>1).map(b=>orbits&&<Ring key={b.name} size={b.orbit}/>)}
  {bodies.map((b,i)=><group key={b.name} ref={g=>{if(g)positions.current[b.name]=g}}
     position={b.name==='Moon'?[5.15,0,0]:[b.orbit*Math.cos(i*.94),0,b.orbit*Math.sin(i*.94)]}>
    <Globe radius={b.r} color={b.color} seed={i} star={i===0} moving={moving} onClick={()=>onSelect?.(b.name)}/>
    {b.name==='Saturn'&&<mesh rotation={[-1.22,0,.13]}><ringGeometry args={[.88,1.24,80]}/><meshStandardMaterial color="#dfbf85" side={DoubleSide} transparent opacity={.68}/></mesh>}
    {b.name==='Earth'&&orbits&&<Ring size={.62} opacity={.37}/>}
    {orbits&&<Label position={[0,b.r+.20,0]} label={b.name} highlighted={selected===b.name}/>}
  </group>)}
 </>;
}

function PointField({data,select}:{data:Row[],select?:(id:string)=>void}){
 const geometry=useMemo(()=>{
   const g=new BufferGeometry(), xyz=new Float32Array(data.length*3), colors=new Float32Array(data.length*3);
   data.forEach((row,i)=>{
      const direction=celest(Number(row.ra_deg),Number(row.dec_deg));
      xyz.set(direction.map(v=>v*3),i*3);
      const magnitude=num(row.g_magnitude);
      const brightness=magnitude===null?.61:Math.max(.34,Math.min(1,1-(magnitude-7)*.04));
      colors.set([brightness*.67,brightness*.87,brightness],i*3);
   });
   g.setAttribute('position',new BufferAttribute(xyz,3));g.setAttribute('color',new BufferAttribute(colors,3));return g;
 },[data]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <>
  <Ring size={3} opacity={.42}/><group rotation={[0,0,Math.PI/2]}><Ring size={3} opacity={.42}/></group>
  <group rotation={[Math.PI/2,0,0]}><Ring size={3} opacity={.42}/></group>
  {[0,90,180,270].map(ra=><Label key={ra} position={celest(ra,0).map(v=>v*3.24) as [number,number,number]} label={ra+'° RA'}/>)}
  <Label position={[0,3.27,0]} label="+90° Dec"/>
  <Label position={[0,-3.27,0]} label="−90° Dec"/>
  <points geometry={geometry} onPointerDown={(event:ThreeEvent<PointerEvent>)=>{if(event.index!==undefined){event.stopPropagation();select?.(String(data[event.index].gaia_source_id));}}}>
   <pointsMaterial size={.055} vertexColors sizeAttenuation transparent opacity={.96}/>
  </points>
 </>;
}

function View({kind,selected,onSelect,distance,planets,stars,onStar,moving,speed,orbits,reset}:{moving:boolean,speed:number,orbits:boolean,reset:number}&Props){
 const {camera,raycaster,invalidate}=useThree();
 const positions=useRef<Record<string,Group>>({});
 const controls=useRef<any>(null);
 const activeFocus=useRef(false), focus=new Vector3(), destination=new Vector3();
 const initial=kind==='system'?[18,16,22]:[0,3,9];
 useEffect(()=>{raycaster.params.Points={threshold:.055};},[raycaster]);
 useEffect(()=>{activeFocus.current=kind==='system'&&!!selected;invalidate();},[selected,kind,invalidate]);
 useEffect(()=>{activeFocus.current=false;camera.position.set(initial[0],initial[1],initial[2]);controls.current?.target.set(0,0,0);controls.current?.update();invalidate();},[reset]); // selected world stays selected when view resets
 useFrame(()=>{
   if(!activeFocus.current||!selected||!controls.current||!positions.current[selected])return;
   focus.copy(positions.current[selected].position);
   const size=bodies.find(b=>b.name===selected)?.r||.5;
   destination.copy(focus).add(new Vector3(1.6,1.28,2.85).multiplyScalar(Math.max(1,size*1.6)));
   controls.current.target.lerp(focus,.12);camera.position.lerp(destination,.11);controls.current.update();
   if(camera.position.distanceTo(destination)<.10)activeFocus.current=false;
   else invalidate();
 });
 const measured=(planets||[]).filter(p=>num(p.radius_earth)!==null);
 const max=Math.max(1,...measured.map(p=>Number(p.radius_earth)));
 return <>
   <color attach="background" args={['#060b18']}/><ambientLight intensity={.66}/><directionalLight position={[3,7,5]} intensity={2.2}/>
   <Stars radius={55} depth={22} count={1100} factor={2.1} saturation={0} fade={false} speed={0}/>
   <OrbitControls ref={controls} makeDefault enablePan enableZoom enableRotate minDistance={.8} maxDistance={55}/>
   {kind==='system'&&<System moving={moving} speed={speed} orbits={orbits} selected={selected} onSelect={onSelect} positions={positions}/>}
   {kind==='sun'&&<><Globe radius={2.55} color="#ffae31" star moving={moving} seed={2}/>
    <mesh><sphereGeometry args={[2.67,26,18]}/><meshBasicMaterial color="#ea6320" transparent opacity={.11} side={DoubleSide}/></mesh></>}
   {kind==='earth'&&<><Globe radius={.75} color="#4198eb" seed={3} moving={moving}/>
     {distance!=null&&distance>0&&<group rotation={[.2,0,.13]}>{[0,.7,1.4].map(rotation=><group key={rotation} rotation={[rotation,0,0]}><Ring size={.85+.50*Math.log10(1+distance/6378)} color="#61d7ff" opacity={.8}/></group>)}</group>}</>}
   {kind==='compare'&&measured.map((planet,i)=><group key={String(planet.planet_name)} position={[(i-(measured.length-1)/2)*2.55,0,0]}>
    <Globe radius={1.13*Number(planet.radius_earth)/max} color={['#b2c4de','#c8ab99','#839cf3','#a7bfae'][i]} seed={i+7} moving={moving}/>
    <Label position={[0,-1.55,0]} label={text(planet.planet_name)}/>
   </group>)}
   {kind==='stars'&&<PointField data={stars||[]} select={onStar}/>}
 </>;
}

export default function Scene(props:Props){
 const reduce=useReducedMotion();
 const [webgl]=useState(available);
 const [playing,setPlaying]=useState(!reduce),[orbits,setOrbits]=useState(true),[speed,setSpeed]=useState(1),[reset,setReset]=useState(0),[low,setLow]=useState(false);
 const host=useRef<HTMLDivElement>(null), [visible,setVisible]=useState(!document.hidden);
 useEffect(()=>{const listener=()=>setVisible(!document.hidden);document.addEventListener('visibilitychange',listener);return()=>document.removeEventListener('visibilitychange',listener);},[]);
 useEffect(()=>{if(reduce)setPlaying(false);},[reduce]);
 const motionSupported=props.kind!=='stars';
 const paused=!motionSupported||!playing||!visible||low;
 const initial=props.kind==='system'?[18,16,22]:[0,3,9];
 const fullscreen=()=>{const action=document.fullscreenElement?document.exitFullscreen():host.current?.requestFullscreen?.();if(action)void action.catch(()=>{});};
 return <div className={'scene-shell '+(props.kind==='system'?'system':'')} ref={host}>
  {!webgl?<Empty message="WebGL 2 is unavailable here. Use the measurements and planetary controls alongside this view."/>:
   <Boundary reset={props.kind}><Canvas camera={{position:initial as [number,number,number],fov:props.kind==='system'?48:53}}
      dpr={low?1:[1,1.35]} gl={{antialias:!low,powerPreference:'low-power'}} frameloop={paused?'demand':'always'}
      fallback={<Empty message="The 3D scene could not initialize."/>}>
      <Suspense fallback={null}><View {...props} moving={!paused} speed={speed} orbits={orbits} reset={reset}/></Suspense>
   </Canvas></Boundary>}
  {props.kind==='earth'&&<span className="scene-badge">{props.distance==null?'Distance unavailable':numberText(props.distance,'km')+' observed'}</span>}
  {webgl&&<div className="scene-controls" role="group" aria-label="3D scene controls">
   {motionSupported&&<button className="button" aria-label={playing?'Pause animation':'Play animation'} onClick={()=>setPlaying(!playing)}>{playing?<Pause size={15}/>:<Play size={15}/>}<span>{playing?'Pause':'Play'}</span></button>}
   {props.kind==='system'&&<><button className="button" aria-pressed={orbits} aria-label="Show orbits and labels" onClick={()=>setOrbits(!orbits)}>{orbits?<Eye size={15}/>:<EyeOff size={15}/>}<span>Orbits</span></button>
    <label className="speed"><span>Speed</span><select aria-label="Animation speed" value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value=".25">0.25×</option><option value="1">1×</option><option value="4">4×</option><option value="20">20×</option></select></label></>}
   <button className="button" aria-label="Reset camera" title="Reset camera" onClick={()=>setReset(n=>n+1)}><RotateCcw size={15}/></button>
   <button className="button" aria-label="Toggle fullscreen" title="Fullscreen" onClick={fullscreen}><Expand size={15}/></button>
   <button className="button" aria-pressed={low} aria-label="Low performance rendering" onClick={()=>setLow(!low)}><span>Eco</span></button>
   <span title="Drag to rotate, right-drag to pan, scroll to zoom" className="scene-help"><CircleHelp size={16}/></span>
  </div>}
 </div>;
}

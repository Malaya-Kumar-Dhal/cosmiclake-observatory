import React, { Suspense, lazy, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Activity, ArrowDownRight, Atom, CircleDot, Compass, Database, Globe2, Info,
  LayoutDashboard, Menu, Orbit, PanelLeftClose, Search, Stars, Sun, Telescope, X } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { type Status, dayText, useApi } from './services';
import { Boundary, Loading } from './components';
import './styles.css';

const links = [
  ['/', 'Mission Overview', LayoutDashboard], ['/solar-system','Solar System',Orbit],
  ['/asteroids','Asteroid Tracker',Compass], ['/exoplanets','Exoplanet Explorer',Globe2],
  ['/solar','Solar Observatory',Sun], ['/stars','Stellar Atlas',Stars],
  ['/observations','Telescope Archive',Telescope], ['/engineering','Engineering Command Center',Database],
  ['/about','About CosmicLake',Info],
] as const;

const Overview = lazy(() => import('./pages/Overview'));
const SolarSystem = lazy(() => import('./pages/SolarSystem'));
const Asteroids = lazy(() => import('./pages/Asteroids'));
const Planets = lazy(() => import('./pages/Planets'));
const Solar = lazy(() => import('./pages/Solar'));
const Stellar = lazy(() => import('./pages/Stellar'));
const Observations = lazy(() => import('./pages/Observations'));
const Engineering = lazy(() => import('./pages/Engineering'));
const About = lazy(() => import('./pages/About'));

function Shell() {
  const [collapsed,setCollapsed] = useState(false);
  const [mobile,setMobile] = useState(false);
  const [query,setQuery] = useState('');
  const [searchScope,setSearchScope] = useState('/exoplanets');
  const location=useLocation(), navigate=useNavigate();
  const status=useApi<Status>('status');
  const current=links.find(([path])=>path===location.pathname)?.[1] || 'Observatory';
  const mode=status.isError ? 'Backend unavailable' : status.data?.mode==='snapshot' ? 'Historical Databricks Snapshot' :
    status.data?.status==='connected' ? 'Databricks connected' : 'Checking connection';
  return <div className={'shell '+(collapsed?'collapsed':'')+(mobile?' mobile-open':'')}>
    <a href="#main-content" className="skip">Skip to content</a>
    {mobile && <button className="scrim" aria-label="Close navigation" onClick={()=>setMobile(false)}/>}
    <aside className="sidebar">
      <NavLink to="/" className="brand" onClick={()=>setMobile(false)}><span className="brand-icon"><Orbit size={23}/></span><span className="brand-copy"><strong>CosmicLake</strong><small>OBSERVATORY</small></span></NavLink>
      <nav aria-label="Main navigation">
        <span className="nav-heading">WORKSPACE</span>
        {links.map(([path,label,Icon],i)=><React.Fragment key={path}>
          {i===7&&<span className="nav-heading section-break">PLATFORM</span>}
          <NavLink end={path==='/'} to={path} title={label} onClick={()=>setMobile(false)}>
            <Icon size={17}/><span>{label}</span>
          </NavLink>
        </React.Fragment>)}
      </nav>
      <div className="sidebar-foot"><div className="archive-chip"><CircleDot size={15}/><span>Historical archive</span></div><button type="button" title={collapsed?'Expand navigation':'Collapse navigation'} aria-label={collapsed?'Expand navigation':'Collapse navigation'} onClick={()=>setCollapsed(!collapsed)}><PanelLeftClose size={17}/></button></div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <button className="mobile-toggle icon-button" aria-label={mobile?'Close navigation':'Open navigation'} onClick={()=>setMobile(!mobile)}>{mobile?<X size={20}/>:<Menu size={20}/>}</button>
        <div className="breadcrumb"><span>Observatory</span><ArrowDownRight size={12}/><strong>{current}</strong></div>
        <form className="global-search" role="search" aria-label="Search datasets" onSubmit={event=>{event.preventDefault(); if(query.trim()) navigate(searchScope+'?q='+encodeURIComponent(query.trim()));}}>
          <Search size={16}/><input aria-label="Search the archive" placeholder="Search the archive…" value={query} onChange={e=>setQuery(e.target.value)} maxLength={90}/>
          <select aria-label="Search dataset" value={searchScope} onChange={e=>setSearchScope(e.target.value)}><option value="/exoplanets">Planets</option><option value="/asteroids">Asteroids</option><option value="/stars">Stars</option><option value="/observations">MAST</option></select>
        </form>
        <div className={'connection '+(status.isError?'unavailable':'')} title={status.data?.last_ingested_at?'Last ingested '+dayText(status.data.last_ingested_at)+' UTC':mode}><i/>{mode}</div>
      </header>
      <main id="main-content">
        {status.data?.mode==='snapshot' && <div className="mode-banner"><Activity size={15}/> Historical Databricks Snapshot · {dayText(status.data.snapshot_at)} UTC</div>}
        <Boundary reset={location.pathname}><Suspense fallback={<Loading/>}>
          <Routes>
            <Route path="/" element={<Overview/>}/><Route path="/solar-system" element={<SolarSystem/>}/>
            <Route path="/asteroids" element={<Asteroids/>}/><Route path="/exoplanets" element={<Planets/>}/>
            <Route path="/solar" element={<Solar/>}/><Route path="/stars" element={<Stellar/>}/>
            <Route path="/observations" element={<Observations/>}/><Route path="/engineering" element={<Engineering/>}/>
            <Route path="/about" element={<About/>}/><Route path="*" element={<About/>}/>
          </Routes>
        </Suspense></Boundary>
        <footer><Atom size={14}/> CosmicLake <span>Research archive · UTC timestamps</span></footer>
      </main>
    </div>
  </div>
}
const client = new QueryClient();
createRoot(document.getElementById('root')!).render(<BrowserRouter><QueryClientProvider client={client}>
  <MotionConfig reducedMotion="user"><Shell/></MotionConfig>
</QueryClientProvider></BrowserRouter>);

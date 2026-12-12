import { lazy, Suspense, useState } from 'react';
import { Header, Metric, Panel, RecordBrowser, Detail, DetailFields, Loading, ErrorState, Empty, col, dateCol } from '../components';
import { type Listing, type Row, dayText, num, useApi } from '../services';
import Chart from '../Chart';

const Scene = lazy(() => import('../scenes/Scene'));
const columns = [
  dateCol('observed_at','Observed (UTC)'), col('kp_index','Kp',''),
  col('a_running','Running A · provider scale',''), col('station_count','Stations',''),
];
type Summary = { sources: { weather: { count: number, start: string | null, end: string | null } } };

export default function Solar() {
  const [chosen, setChosen] = useState<Row | null>(null);
  const summary = useApi<Summary>('solar/summary');
  const weather = useApi<Listing>('solar/weather?limit=150');
  const coverage = summary.data?.sources.weather;
  const rows = weather.data?.items || [];

  return <>
    <Header eyebrow="SOLAR AND SPACE WEATHER" title="Solar Observatory" subtitle="Historical NOAA planetary Kp measurements from the public snapshot."/>
    {summary.isError && <ErrorState message={summary.error.message}/>}
    <div className="metrics-grid two">
      <Metric label="NOAA measurements" value={coverage?.count}/>
      <Metric label="Observation dates" value={coverage && [dayText(coverage.start),dayText(coverage.end)].join(' – ')} hint="UTC"/>
    </div>
    <div className="grid-two">
      <Panel title="Illustrative Sun" note="Procedural surface · no event positions">
        <Suspense fallback={<Loading/>}><Scene kind="sun"/></Suspense>
      </Panel>
      {weather.isPending ? <Loading/> : weather.isError ? <ErrorState message={weather.error.message}/> :
        <Chart title="NOAA planetary Kp" xLabel="UTC time" yLabel="Estimated Kp"
          traces={[{x:rows.map(row => row.observed_at),y:rows.map(row => num(row.kp_index))}]}/>}
    </div>
    <Panel title="DONKI event data">
      <Empty message="Solar flares, coronal mass ejections and geomagnetic storms are unavailable in the public snapshot."/>
    </Panel>
    <RecordBrowser path="solar/weather" title="NOAA estimated planetary Kp" columns={columns}
      sorts={ [['observed_at','Observation time']] } hideSearch
      filters={[{key:'start',label:'From UTC',type:'date'},{key:'end',label:'Through UTC',type:'date'}]} onSelect={setChosen}/>
    {chosen && <Detail title={String(chosen.observed_at)} onClose={() => setChosen(null)}>
      <DetailFields row={chosen} columns={[col('observed_at','Recorded UTC time'),...columns.slice(1)]}/>
    </Detail>}
  </>;
}

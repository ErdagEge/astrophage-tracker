import Replay from './Replay';
import { Session } from '../session';
import { wavesFor } from '../replay';
import { useEffect, useState } from 'react';
import { useReadings } from '../useReadings';
import Network, { NetworkProps } from './Network';

import { alignReadings, displayDate, percentText, weeklyChange } from '../solar';
import IrradianceGraph from './IrradianceGraph';
import ObservationPanel from './ObservationPanel';
import {
  Activity,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Database,
  Sun,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';

interface Props {
  latitude: number;
  longitude: number;
  network?: NetworkProps;
  shared?: Session;
  fiction?: boolean;
}

function SolarMetricsPanel({ shared, latitude, longitude, network, fiction = true }: Props) {
  const {
    rows: series,
    status,
    retry,
    start: windowStart,
  } = useReadings(latitude, longitude, shared?.window);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(shared?.speed ?? 1);
  const duration = 1000 / speed;
  const comparison = network?.comparison;
  const other = useReadings(comparison?.lat, comparison?.lon, shared?.window);
  const aligned = alignReadings(series, other.rows);
  const [range, setRange] = useState(shared?.range ?? 30);
  const [cursor, setCursor] = useState<string | null>(shared?.date ?? null);
  const start = Math.max(0, series.length - range);
  const selected = series.findIndex((row) => row.date === cursor);
  const index = selected >= start ? selected : series.length - 1;
  const reading = series[index];
  const change = weeklyChange(series, index);
  const Trend = change && change.percent < 0 ? TrendingDown : TrendingUp;
  const isLatest = index === series.length - 1;

  const waves =
    fiction && network && reading
      ? [
          ...wavesFor(network.station, series, reading.date),
          ...(comparison ? wavesFor(comparison, other.rows, reading.date) : []),
        ]
      : [];
  useEffect(() => {
    setPlaying(false);
  }, [latitude, longitude, comparison?.lat, comparison?.lon]);
  useEffect(() => {
    if (!playing) return;
    if (isLatest || !reading) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setCursor(series[index + 1].date), duration);
    return () => window.clearTimeout(timer);
  }, [playing, series, index, isLatest, reading, duration]);

  function select(index: number) {
    setPlaying(false);
    if (index < start) setRange(Infinity);
    setCursor(series[index].date);
  }

  const second = aligned[index];
  const fallback = other.rows[other.rows.length - 1];
  const metrics = (
    <>
      {status ? (
        <div role="status">
          {status}
          {!status.startsWith('Loading') && (
            <>
              <button onClick={retry}>Retry</button>
              {comparison && fallback && (
                <p>
                  {comparison.name} · {displayDate(fallback.date, true)} ·{' '}
                  {fallback.value?.toFixed(2)} kWh/m²/day. Swap stations to view this chart.
                </p>
              )}
            </>
          )}
        </div>
      ) : (
        reading && (
          <>
            <div className="metrics" aria-live={playing ? 'off' : 'polite'}>
              <div>
                <div className="eyebrow">
                  <Sun />
                  {comparison ? network?.station.name : 'Solar irradiance'}
                </div>
                <div className="score">
                  {reading.value?.toFixed(2) ?? '—'} <span>kWh/m²/day</span>
                </div>
              </div>
              <div>
                {comparison ? (
                  <>
                    <div className="eyebrow second">
                      <Sun />
                      {comparison.name}
                    </div>
                    <div className="score second">
                      {second?.toFixed(2) ?? '—'} <span>kWh/m²/day</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="eyebrow">
                      <Trend />
                      7-day change
                    </div>
                    <div className="delta">
                      {change ? percentText(change.percent) : 'Unavailable'}
                    </div>
                  </>
                )}
              </div>
            </div>
            {comparison && (
              <div className="difference" aria-live={playing ? 'off' : 'polite'}>
                {other.status ? (
                  <>
                    {other.status}
                    {!other.status.startsWith('Loading') && (
                      <button onClick={other.retry}>Retry comparison</button>
                    )}
                  </>
                ) : second == null || reading.value == null ? (
                  'No matching reading for this date.'
                ) : (
                  <>
                    {comparison.name} − {network?.station.name} ·{' '}
                    <b>
                      {second > reading.value ? '+' : ''}
                      {(second - reading.value).toFixed(2)} kWh/m²/day
                    </b>
                  </>
                )}
              </div>
            )}
            <div className="date">
              <CalendarDays />
              {isLatest ? 'Latest reading' : 'Selected reading'} · {displayDate(reading.date, true)}
              <span>NASA POWER</span>
            </div>
          </>
        )
      )}
    </>
  );
  return (
    <>
      {network ? (
        <Network
          network={network}
          frame={reading && fiction ? { waves, playing, duration, date: reading.date } : undefined}
        >
          {metrics}
        </Network>
      ) : (
        metrics
      )}
      {!status && reading && (
        <>
          {network && (
            <Replay
              rows={series}
              start={start}
              index={index}
              playing={playing}
              setPlaying={setPlaying}
              choose={select}
              setSpeed={setSpeed}
              count={waves.length}
              session={{
                station: network.station,
                comparison,
                fiction,
                range,
                speed,
                date: reading.date,
                window: {
                  start: windowStart,
                  end: series[series.length - 1].date.replace(/-/g, ''),
                },
              }}
            />
          )}
          {cursor && selected < 0 && (
            <p role="status">Selected day unavailable. Showing the latest available reading.</p>
          )}
          <div className="grid">
            <section className="panel chart">
              <div className="heading">
                <h2>
                  <Activity />
                  Solar telemetry
                </h2>
                <div className="switch ranges">
                  {[
                    [7, '7D'],
                    [30, '30D'],
                    [Infinity, '3M'],
                  ].map(([n, label]) => (
                    <button
                      key={label}
                      aria-pressed={range === n}
                      onClick={() => {
                        setPlaying(false);
                        setRange(Number(n));
                        if (index < series.length - Number(n)) setCursor(null);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="units">
                {comparison ? (
                  <>
                    <span className="legend">{network?.station.name}</span>
                    <span className="legend second">{comparison.name}</span>kWh/m²/day
                  </>
                ) : (
                  'Daily irradiance · kWh/m²/day'
                )}
              </p>
              <IrradianceGraph
                primary={network?.station.name}
                comparison={
                  comparison && !other.status
                    ? { name: comparison.name, values: aligned.slice(start) }
                    : undefined
                }
                rows={series.slice(start)}
                selected={index - start}
                choose={(i) => select(i + start)}
                fiction={fiction}
              />
              <div className="scrub">
                <button
                  disabled={index === start}
                  aria-label="Previous day"
                  onClick={() => select(index - 1)}
                >
                  <ChevronLeft />
                </button>
                <time>{displayDate(reading.date, true)}</time>
                <button disabled={isLatest} aria-label="Next day" onClick={() => select(index + 1)}>
                  <ChevronRight />
                </button>
                <button disabled={isLatest} onClick={() => select(series.length - 1)}>
                  Latest
                </button>
                <span>{reading.value?.toFixed(2) ?? '—'} kWh/m²/day</span>
              </div>
            </section>
            <ObservationPanel
              rows={series}
              start={start}
              index={index}
              choose={select}
              fiction={fiction}
              station={comparison ? network?.station.name : undefined}
            />
          </div>
          <details className="panel history">
            <summary>
              <Database />
              Daily readings <span>{series.length} days</span>
            </summary>
            {comparison && (
              <p className="units">
                {network?.station.name} / {comparison.name} · kWh/m²/day
              </p>
            )}
            <div>
              {series
                .map((row, i) => (
                  <button
                    key={row.date}
                    aria-pressed={i === index}
                    onClick={() => {
                      select(i);
                      document.querySelector('.hero')?.scrollIntoView();
                    }}
                  >
                    {displayDate(row.date, true)}{' '}
                    <span>
                      {row.value?.toFixed(2) ?? '—'}{' '}
                      {comparison ? ' / ' + (aligned[i]?.toFixed(2) ?? '—') : 'kWh/m²/day'}
                    </span>
                  </button>
                ))
                .reverse()}
            </div>
          </details>
        </>
      )}
    </>
  );
}

export default SolarMetricsPanel;

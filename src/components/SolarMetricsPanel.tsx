import { useEffect, useState } from 'react';
import { fetchSolarIrradiance } from '../services/nasaPowerService';
import {
  dailySeries,
  Reading,
  requestRange,
  displayDate,
  percentText,
  weeklyChange,
} from '../solar';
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
  picker?: React.ReactNode;
  fiction?: boolean;
}

function SolarMetricsPanel({ latitude, longitude, picker, fiction = true }: Props) {
  const [series, setSeries] = useState<Reading[]>([]);
  const [status, setStatus] = useState('Loading NASA POWER data…');

  const [attempt, retry] = useState(0);
  const [range, setRange] = useState(30);
  const [cursor, setCursor] = useState<number | null>(null);

  useEffect(() => {
    setCursor(null);
    const { start, end } = requestRange(new Date());
    const controller = new AbortController();
    const { signal } = controller;

    setStatus('Loading NASA POWER data…');
    fetchSolarIrradiance(latitude, longitude, start, end, signal)
      .then((data) => {
        if (signal.aborted) return;
        const readings = dailySeries(data.properties.parameter.ALLSKY_SFC_SW_DWN);
        setSeries(readings);
        setStatus(readings.length ? '' : 'No readings available for this period.');
      })
      .catch(() => {
        if (!signal.aborted) setStatus('Could not load NASA POWER data.');
      });
    return () => controller.abort();
  }, [latitude, longitude, attempt]);

  const start = Math.max(0, series.length - range);
  const index = cursor ?? series.length - 1;
  const reading = series[index];
  const change = weeklyChange(series, index);
  const Trend = change && change.percent < 0 ? TrendingDown : TrendingUp;
  const isLatest = index === series.length - 1;

  function select(index: number) {
    if (index < start) setRange(Infinity);
    setCursor(index);
  }

  return (
    <>
      <section className="hero">
        {picker}
        {status ? (
          <div role="status">
            {status}
            {!status.startsWith('Loading') && (
              <button onClick={() => retry(attempt + 1)}>Retry</button>
            )}
          </div>
        ) : (
          reading && (
            <>
              <div className="metrics" aria-live="polite">
                <div>
                  <div className="eyebrow">
                    <Sun />
                    Solar irradiance
                  </div>
                  <div className="score">
                    {reading.value?.toFixed(2) ?? '—'} <span>kWh/m²/day</span>
                  </div>
                </div>
                <div>
                  <div className="eyebrow">
                    <Trend />
                    7-day change
                  </div>
                  <div className="delta">
                    {change ? percentText(change.percent) : 'Unavailable'}
                  </div>
                </div>
              </div>
              <div className="date">
                <CalendarDays />
                {isLatest ? 'Latest reading' : 'Selected reading'} ·{' '}
                {displayDate(reading.date, true)}
                <span>NASA POWER</span>
              </div>
            </>
          )
        )}
      </section>
      {!status && reading && (
        <>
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
                        setRange(Number(n));
                        if (index < series.length - Number(n)) setCursor(null);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="units">Daily irradiance · kWh/m²/day</p>
              <IrradianceGraph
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
                <button disabled={isLatest} onClick={() => setCursor(null)}>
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
            />
          </div>
          <details className="panel history">
            <summary>
              <Database />
              Daily readings <span>{series.length} days</span>
            </summary>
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
                    <span>{row.value?.toFixed(2) ?? '—'} kWh/m²/day</span>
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

import { useRef } from 'react';
import { Activity, BookOpen, ChevronRight, ShieldAlert, ShieldCheck } from 'lucide-react';
import { containment, displayDate, percentText, Reading, weeklyChange } from '../solar';

interface Props {
  station?: string;
  rows: Reading[];
  start: number;
  index: number;
  choose: (index: number) => void;
  fiction: boolean;
}

export default function ObservationPanel({ station, rows, start, index, choose, fiction }: Props) {
  const comparison = useRef<HTMLDetailsElement>(null);
  const change = weeklyChange(rows, index);
  const state = containment(change?.percent);
  const Icon = state.tone === 'stable' ? ShieldCheck : ShieldAlert;
  const baseline = rows[index - 7];
  const values = rows
    .slice(start)
    .map((row) => row.value)
    .filter((n): n is number => n !== null);
  const events = rows
    .slice(0, index + 1)
    .map((row, i) => ({ ...row, i, delta: weeklyChange(rows, i)?.percent }))
    .reverse()
    .filter((event) => event.delta !== undefined)
    .slice(0, 4);

  return (
    <aside className="panel">
      {station && <div className="eyebrow primaryName">{station} · Primary</div>}
      {fiction ? (
        <>
          <div className="heading">
            <h2>
              <BookOpen />
              Mission log
            </h2>
            <small className="tag">Simulation</small>
          </div>
          <div className={'status ' + state.tone}>
            <Icon />
            <div>
              <strong>{state.label}</strong>
              <p>
                {displayDate(rows[index].date)} · {state.rule}
              </p>
            </div>
          </div>
          <div className="eyebrow">Recent reports</div>
          {events.length ? (
            events.map((event) => {
              const report = containment(event.delta);
              return (
                <button
                  className={'event ' + report.tone}
                  key={event.date}
                  aria-pressed={event.i === index}
                  onClick={() => {
                    choose(event.i);
                    if (comparison.current) comparison.current.open = true;
                  }}
                >
                  <i />
                  <time>{displayDate(event.date)}</time>
                  {report.label}
                  <ChevronRight />
                </button>
              );
            })
          ) : (
            <p>No comparable days in this period.</p>
          )}
          <p className="note">
            Fictional alerts based on local changes. Weather and seasons affect these readings.
          </p>
        </>
      ) : (
        <>
          <h2>
            <Activity />
            Observation summary
          </h2>
          <p className="eyebrow">Selected range · kWh/m²/day</p>
          <dl>
            {[
              ['Daily mean', values.reduce((a, b) => a + b, 0) / values.length],
              ['Highest', Math.max(...values)],
              ['Lowest', Math.min(...values)],
              ['Days recorded', values.length + ' / ' + (rows.length - start)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{typeof value === 'number' ? value.toFixed(2) : value}</dd>
              </div>
            ))}
          </dl>
          <p className="note">
            Daily solar energy reaching a horizontal surface. Cloud cover and season can change the
            local reading.
          </p>
        </>
      )}
      <details className="analysis" ref={comparison}>
        <summary>7-day comparison</summary>
        <p>
          {displayDate(rows[index].date, true)} · {rows[index].value ?? 'Unavailable'} kWh/m²/day
        </p>
        {baseline && (
          <p>
            {displayDate(baseline.date, true)} · {baseline.value ?? 'Unavailable'} kWh/m²/day
          </p>
        )}
        <p>
          {change
            ? percentText(change.percent)
            : 'A reading and a positive baseline seven days earlier are required.'}
        </p>
      </details>
    </aside>
  );
}

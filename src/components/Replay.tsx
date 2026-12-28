import { Pause, Play, RotateCcw, SkipForward, Radio } from 'lucide-react';
import { Reading, displayDate, weeklyChange } from '../solar';
import { Session } from '../session';
import ShareSession from './ShareSession';
import './Replay.css';

interface Props {
  rows: Reading[];
  index: number;
  start: number;
  playing: boolean;
  setPlaying: (value: boolean) => void;
  choose: (i: number) => void;
  setSpeed: (n: number) => void;
  session: Session;
  count: number;
}

export default function Replay({
  rows,
  index,
  start,
  playing,
  setPlaying,
  choose,
  setSpeed,
  session,
  count,
}: Props) {
  const range = rows.slice(start);
  const end = rows.length - 1;
  const max = Math.max(0.01, ...range.map((row) => row.value ?? 0));
  const next = rows.findIndex((_, i) => i > index && (weeklyChange(rows, i)?.percent ?? 0) <= -2);
  return (
    <section className="replay panel" aria-label="Mission replay">
      <div className="replayTop">
        <h2>
          <Radio />
          Mission replay
        </h2>
        <time>{displayDate(session.date, true)}</time>
        {session.fiction && (
          <span className="fronts">
            Simulation · {count} active {count === 1 ? 'wave' : 'waves'}
          </span>
        )}
        <ShareSession session={session} pause={() => setPlaying(false)} />
      </div>
      <div className="deck">
        <div className="transport">
          <button
            aria-label="Rewind to start"
            title="Rewind to start"
            onClick={() => choose(start)}
          >
            <RotateCcw />
          </button>
          <button
            className="play"
            disabled={start === end}
            aria-label={playing ? 'Pause replay' : 'Play replay'}
            onClick={() => {
              if (!playing && index === end) choose(start);
              setPlaying(!playing);
            }}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          {session.fiction && (
            <button
              aria-label="Next anomaly"
              title="Next primary anomaly"
              disabled={next < 0}
              onClick={() => choose(next)}
            >
              <SkipForward />
            </button>
          )}
          <select
            aria-label="Replay speed"
            value={session.speed}
            onChange={(event) => setSpeed(Number(event.target.value))}
          >
            {[0.5, 1, 2, 4].map((rate) => (
              <option key={rate} value={rate}>
                {rate}×
              </option>
            ))}
          </select>
        </div>
        <div className="timeline">
          <div className="bars" aria-hidden="true">
            {range.map(({ date, value }, i) => {
              const delta = weeklyChange(rows, i + start)?.percent;
              const anomaly = session.fiction && delta !== undefined && delta <= -2;
              return (
                <span
                  key={date}
                  style={{
                    height: value === null ? 0 : Math.max(8, (100 * value) / max) + '%',
                    background: anomaly
                      ? delta <= -10
                        ? '#ff715d'
                        : '#ffc065'
                      : session.fiction
                        ? '#89a2c2'
                        : 'var(--accent)',
                    opacity: i + start <= index ? 1 : 0.45,
                  }}
                />
              );
            })}
          </div>
          <input
            aria-label="Replay date"
            type="range"
            min={start}
            max={end}
            value={index}
            aria-valuetext={displayDate(session.date, true)}
            onChange={(event) => choose(Number(event.target.value))}
          />
          <div className="ends">
            <span>{displayDate(rows[start].date)}</span>
            <span>{displayDate(rows[end].date)}</span>
          </div>
        </div>
      </div>
      <p>
        {session.fiction
          ? 'Amber and red bars mark primary drops of 2% or more. Rings simulate spread from selected stations for five days.'
          : 'Bars show daily solar energy at the primary station.'}{' '}
        One day per second at 1×.
      </p>
    </section>
  );
}

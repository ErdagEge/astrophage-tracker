import { useEffect, useState } from 'react';
import { geoCircle, geoPath, GeoProjection } from 'd3-geo';
import { Wave } from '../replay';

export interface Frame {
  waves: Wave[];
  playing: boolean;
  duration: number;
  date: string;
}

export default function WaveLayer({
  frame,
  projection,
}: {
  frame: Frame;
  projection: GeoProjection;
}) {
  const [tick, setTick] = useState({ date: frame.date, progress: 0 });
  const { playing, duration, date } = frame;
  useEffect(() => {
    if (!playing || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let id: number;
    const start = performance.now();
    function draw(now: number) {
      const fraction = Math.min(1, (now - start) / duration);
      setTick({ date, progress: fraction });
      if (fraction < 1) id = requestAnimationFrame(draw);
    }
    id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, [playing, duration, date]);
  const path = geoPath(projection);
  return (
    <g className="waves" pointerEvents="none">
      {frame.waves.map(({ origin, age, color, date }) => {
        const elapsed = age + (playing && tick.date === frame.date ? tick.progress : 0);
        // Project a spherical ring as a line so clipping never traces a false arc along the horizon.
        const circle = geoCircle()
          .center([origin.lon, origin.lat])
          .radius(6 + elapsed * 25)
          .precision(3)();
        const d = path({ type: 'LineString', coordinates: circle.coordinates[0] });
        if (!d) return null;
        return (
          <g
            key={origin.lat + ',' + origin.lon + date}
            opacity={Math.min(1, (5 - elapsed) * 0.42)}
            fill="none"
            stroke={color}
          >
            <path d={d} strokeWidth={8} opacity=".2" />
            <path d={d} strokeWidth={2} />
          </g>
        );
      })}
    </g>
  );
}

import WaveLayer, { Frame } from './WaveLayer';
import { useRef, useState } from 'react';
import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import { Topology, GeometryCollection } from 'topojson-specification';
import world from 'world-atlas/land-110m.json';
import { Crosshair, Minus, Plus, X } from 'lucide-react';
import { City, cityList, sameStation } from '../cities';
import './Earth.css';

const atlas = world as unknown as Topology<{ land: GeometryCollection }>;
const land = feature(atlas, atlas.objects.land);
const grid = geoGraticule10();
type Point = [number, number];
const position = (city: City): Point => [city.lon, city.lat];
const clamp = (n: number, limit: number) => Math.max(-limit, Math.min(n, limit));

interface Props {
  frame?: Frame;
  station: City;
  comparison?: City;
  track: (city: City) => void;
  compare: (city: City) => void;
}

export default function Earth({ frame, station, comparison, track, compare }: Props) {
  const home = comparison
    ? geoInterpolate(position(station), position(comparison))(0.5)
    : position(station);
  const [center, setCenter] = useState<Point | null>(null);
  const [zoom, setZoom] = useState(1);
  const [picked, setPicked] = useState<City>();
  const drag = useRef<{ x: number; y: number; start: Point; factor: number } | undefined>(
    undefined,
  );
  const view = center ?? home;
  const radius = 166 * zoom;
  const projection = geoOrthographic()
    .translate([250, 195])
    .scale(radius)
    .rotate([-view[0], -view[1]]);
  const path = geoPath(projection);
  const markers = [station, ...(comparison ? [comparison] : []), ...cityList].filter(
    (city, i, all) => all.findIndex((other) => sameStation(city, other)) === i,
  );
  const coast = path(land) ?? '';
  // Markers can overlap near the horizon, even for distant cities.
  const neighbors = picked
    ? markers.filter((city) => {
        const [x, y] = projection(position(city))!;
        const [px, py] = projection(position(picked))!;
        return geoDistance(view, position(city)) <= Math.PI / 2 && Math.hypot(x - px, y - py) < 36;
      })
    : [];
  const routes = comparison ? [position(station), position(comparison)] : [];

  function rotate(from: Point, dx: number, dy: number) {
    setCenter([from[0] - dx, clamp(from[1] + dy, 90)]);
    setPicked(undefined);
  }
  function reset() {
    setCenter(null);
    setZoom(1);
    setPicked(undefined);
  }

  return (
    <section className="earth" aria-label="Earth station network">
      <div className="orbit">
        <svg
          viewBox="0 0 500 390"
          className="sphere"
          tabIndex={0}
          role="group"
          aria-label="Drag or use arrow keys to rotate Earth. Home recenters."
          onKeyDown={(e) => {
            if (e.key === 'Home') reset();
            else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
              e.preventDefault();
              rotate(
                view,
                e.key === 'ArrowLeft' ? 15 : e.key === 'ArrowRight' ? -15 : 0,
                e.key === 'ArrowUp' ? 15 : e.key === 'ArrowDown' ? -15 : 0,
              );
            }
          }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = {
              x: e.clientX,
              y: e.clientY,
              start: view,
              factor: ((500 / e.currentTarget.getBoundingClientRect().width) * 57.3) / radius,
            };
            setPicked(undefined);
          }}
          onLostPointerCapture={() => {
            drag.current = undefined;
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (d && e.currentTarget.hasPointerCapture(e.pointerId))
              rotate(d.start, (e.clientX - d.x) * d.factor, (e.clientY - d.y) * d.factor);
          }}
        >
          <defs>
            <radialGradient id="ocean" cx=".35" cy=".28" r=".75">
              <stop stopColor="#183a56" />
              <stop offset=".74" stopColor="#071728" />
              <stop offset="1" stopColor="#030913" />
            </radialGradient>
            <radialGradient id="air">
              <stop offset=".78" stopColor="#51baff" stopOpacity="0" />
              <stop offset=".975" stopColor="#54baff" stopOpacity=".22" />
              <stop offset="1" stopColor="#ade6ff" stopOpacity=".7" />
            </radialGradient>
            <pattern id="dots" width="3.1" height="3.1" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r=".86" fill="#8bd6ff" opacity=".8" />
            </pattern>
            <linearGradient id="terrain" x2="1" y2="1">
              <stop stopColor="#468ab8" />
              <stop offset="1" stopColor="#123755" />
            </linearGradient>
          </defs>
          <g transform="translate(250 195)" fill="none" stroke="#6491b1">
            <circle r={radius + 17} strokeDasharray="1 6" strokeWidth="4" opacity=".55" />
            <circle r={radius + 10} opacity=".22" />
            <circle r={radius} fill="url(#ocean)" className="halo" />
          </g>
          <path d={coast} fill="url(#terrain)" stroke="#77bde3" strokeWidth=".55" />
          <path d={coast} fill="url(#dots)" />
          <path
            d={path(grid) ?? ''}
            stroke="#8ac4ed"
            strokeOpacity=".24"
            strokeWidth=".55"
            fill="none"
          />
          <circle cx="250" cy="195" r={radius} fill="url(#air)" />
          {frame && frame.waves.length > 0 && <WaveLayer frame={frame} projection={projection} />}
          {comparison && (
            <path
              d={path({ type: 'LineString', coordinates: routes }) ?? ''}
              fill="none"
              stroke="#fff"
              strokeWidth="1.6"
              strokeDasharray="4 4"
            />
          )}
        </svg>
        {markers.map((city, i) => {
          if (geoDistance(view, position(city)) > Math.PI / 2) return null;
          const [x, y] = projection(position(city))!;
          if (x < 0 || x > 500 || y < 0 || y > 390) return null;
          const selected = i === 0 || (i === 1 && comparison);
          return (
            <button
              key={city.lat + ',' + city.lon}
              className={'beacon ' + (i === 0 ? 'primary' : selected ? 'secondary' : '')}
              style={{ left: x / 5 + '%', top: y / 3.9 + '%' }}
              aria-label={'Inspect ' + city.name}
              title={city.name}
              onClick={() => setPicked(city)}
            >
              <span className={x > 250 || (i === 0 && comparison && x === 250) ? 'west' : ''}>
                {city.name}
              </span>
            </button>
          );
        })}
      </div>
      <div className="navigation">
        <button
          aria-label="Zoom in"
          disabled={zoom >= 3}
          onClick={() => {
            setPicked(undefined);
            setZoom(zoom + 0.5);
          }}
        >
          <Plus />
        </button>
        <button
          aria-label="Zoom out"
          disabled={zoom <= 1}
          onClick={() => {
            setPicked(undefined);
            setZoom(zoom - 0.5);
          }}
        >
          <Minus />
        </button>
        <button aria-label="Recenter globe" onClick={reset}>
          <Crosshair />
        </button>
      </div>
      {picked ? (
        <div
          className="inspect"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setPicked(undefined);
          }}
        >
          <select
            aria-label="Nearby stations"
            value={markers.findIndex((city) => sameStation(city, picked))}
            onChange={(event) => setPicked(markers[Number(event.target.value)])}
          >
            {neighbors.map((city) => (
              <option key={city.lat + ',' + city.lon} value={markers.indexOf(city)}>
                {city.name}
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              track(picked);
              reset();
            }}
          >
            Track
          </button>
          <button
            disabled={sameStation(station, picked)}
            onClick={() => {
              compare(picked);
              reset();
            }}
          >
            Compare
          </button>
          <button aria-label="Close station" onClick={() => setPicked(undefined)}>
            <X />
          </button>
        </div>
      ) : (
        <div className="hint">Drag to rotate · Select a station</div>
      )}
    </section>
  );
}

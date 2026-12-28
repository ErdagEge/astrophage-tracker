import { City, cityList, sameStation } from './cities';
import { requestRange } from './solar';

export interface Session {
  station: City;
  comparison?: City;
  date: string;
  range: number;
  speed: number;
  fiction: boolean;
  window: { start: string; end: string };
}

function stationKey(city: City) {
  return cityList.find((c) => sameStation(c, city))?.name ?? [city.lat, city.lon].join(',');
}

export function isCustom(city: City) {
  return !cityList.some((c) => sameStation(c, city));
}

function parseCity(value: string | null) {
  if (!value) return;
  const preset = cityList.find((city) => city.name === value);
  if (preset) return preset;
  const coords = value.split(',');
  if (coords.length !== 2 || coords.some((part) => !part.trim())) return;
  const [lat, lon] = coords.map(Number);
  if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180)
    return { lat, lon, name: lat + '°, ' + lon + '°' };
}

export function sessionURL(session: Session) {
  const url = new URL(window.location.pathname, window.location.origin);
  const fields = new URLSearchParams({
    mission: '1',
    station: stationKey(session.station),
    date: session.date,
    start: session.window.start,
    end: session.window.end,
    range: session.range === Infinity ? '3m' : String(session.range),
    speed: String(session.speed),
    mode: session.fiction ? 'astro' : 'science',
  });
  if (session.comparison) fields.set('compare', stationKey(session.comparison));
  url.hash = fields.toString();
  return url.href;
}

function parseDay(day: string) {
  const iso = day.slice(0, 4) + '-' + day.slice(4, 6) + '-' + day.slice(6);
  const time = Date.parse(iso);
  return /^\d{8}$/.test(day) &&
    Number.isFinite(time) &&
    new Date(time).toISOString().startsWith(iso)
    ? time
    : NaN;
}

export function parseSession(hash: string): Session | undefined {
  const p = new URLSearchParams(hash.slice(1));
  const station = parseCity(p.get('station'));
  const comparison = parseCity(p.get('compare'));
  if (
    !['7', '30', '3m'].includes(p.get('range') ?? '') ||
    p.get('mission') !== '1' ||
    !station ||
    (p.has('compare') && (!comparison || sameStation(station, comparison)))
  )
    return;
  const date = p.get('date') ?? '';
  const start = p.get('start') ?? '';
  const end = p.get('end') ?? '';
  const range = p.get('range') === '3m' ? Infinity : Number(p.get('range'));
  const speed = Number(p.get('speed'));
  const mode = p.get('mode');
  const duration = (parseDay(end) - parseDay(start)) / 86400000;
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !(duration >= 0 && duration <= 92) ||
    start < '19810101' ||
    end > requestRange(new Date()).end ||
    ![7, 30, Infinity].includes(range) ||
    ![0.5, 1, 2, 4].includes(speed) ||
    (mode !== 'astro' && mode !== 'science')
  )
    return;
  const current = parseDay(date.replace(/-/g, ''));
  if (
    !(
      current >= parseDay(start) &&
      (parseDay(end) - current) / 86400000 < range &&
      current <= parseDay(end)
    )
  )
    return;
  return {
    station,
    comparison,
    date,
    range,
    speed,
    fiction: mode === 'astro',
    window: { start, end },
  };
}

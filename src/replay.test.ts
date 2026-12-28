import { cityList } from './cities';
import { wavesFor } from './replay';
import { dailySeries } from './solar';
import { parseSession, sessionURL, Session } from './session';

const sample: Session = {
  station: cityList[0],
  comparison: cityList[1],
  date: '2024-02-29',
  range: 7,
  speed: 2,
  fiction: false,
  window: { start: '20231201', end: '20240301' },
};
const hash = (session: Session) => new URL(sessionURL(session)).hash;

test('a session restores the original historical interval, date, mode and comparison', () => {
  expect(parseSession(hash(sample))).toEqual(sample);
  const full = { ...sample, range: Infinity, fiction: true, comparison: undefined };
  expect(parseSession(hash(full))).toEqual(full);
});

test('custom coordinates preserve precision without sharing the search text', () => {
  const station = { name: 'private search text', lat: -12.12345, lon: 0 };
  const link = hash({ ...sample, station });
  expect(link).not.toContain('private');
  expect(parseSession(link)?.station).toMatchObject({ lat: station.lat, lon: 0 });
});

test.each([
  { date: '2024-02-30' },
  { date: '2024-01-02' },
  { speed: 0 },
  { range: 31 },
  { window: { start: '19991201', end: '20240301' } },
  { comparison: sample.station },
  { station: { name: 'bad', lat: 91, lon: 1 } },
])('invalid session is rejected %p', (bad) => {
  expect(parseSession(hash({ ...sample, ...bad }))).toBeUndefined();
});

test('a simulated wave crosses the month boundary, lasts five days and needs an exact baseline', () => {
  const rows = dailySeries({ 20240124: 10, 20240125: 0, 20240131: 9.8, 20240201: 1 });
  expect(wavesFor(sample.station, rows, '2024-01-31')).toMatchObject([
    { age: 0, date: '2024-01-31' },
  ]);
  expect(wavesFor(sample.station, rows, '2024-02-04')).toMatchObject([{ age: 4 }]);
  expect(wavesFor(sample.station, rows, '2024-02-05')).toEqual([]);
  expect(wavesFor(sample.station, [], '2024-02-01')).toEqual([]);
});

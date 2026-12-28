import { alignReadings, containment, dailySeries, requestRange, weeklyChange } from './solar';

test('clamps a three-month range at leap day in UTC', () => {
  expect(requestRange(new Date('2024-06-03T02:00:00Z'))).toEqual({
    start: '20240229',
    end: '20240531',
  });
});

test('missing interior dates preserve the calendar and trailing fill values are ignored', () => {
  const rows = dailySeries({ 20240225: 2, 20240303: 1, 20240304: -999 });
  expect(rows[4]).toEqual({ date: '2024-02-29', value: null });
  expect(weeklyChange(rows)).toEqual({ from: '2024-02-25', to: '2024-03-03', percent: -50 });
});

test.each([-999, 0])('rejects invalid baseline %d without substituting an older day', (value) => {
  expect(weeklyChange(dailySeries({ 20240101: 5, 20240102: value, 20240109: 1 }))).toBeNull();
});

test('zero is a valid latest reading', () => {
  expect(weeklyChange(dailySeries({ 20240101: 1, 20240108: 0 }))?.percent).toBe(-100);
});

test.each([
  [9.8, 'Minor anomaly'],
  [9.5, 'Containment weakening'],
  [9, 'Containment failure'],
  [9.81, 'Stable'],
] as const)('uses the correct inclusive threshold at %s', (value, label) => {
  const change = weeklyChange(dailySeries({ 20240101: 10, 20240108: value }));
  expect(containment(change?.percent).label).toBe(label);
});

test('city overlays match calendar dates and distinguish gaps from zero energy', () => {
  const first = dailySeries({ 20240101: 2, 20240104: 3 });
  const second = dailySeries({ 20240102: 0, 20240104: 1, 20240105: 4 });
  expect(alignReadings(first, second)).toEqual([null, 0, null, 1]);
});

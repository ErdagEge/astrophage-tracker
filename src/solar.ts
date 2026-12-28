const day = 86400000;
const iso = (date: Date) => date.toISOString().slice(0, 10);
const apiDate = (date: Date) => iso(date).replace(/-/g, '');

export function requestRange(now: Date) {
  const end = new Date(now.getTime() - 3 * day);
  // Clamp month-end dates, e.g. May 31 to February 28 or 29.
  const start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - 2, 0));
  start.setUTCDate(Math.min(start.getUTCDate(), end.getUTCDate()));
  return { start: apiDate(start), end: apiDate(end) };
}

export interface Reading {
  date: string;
  value: number | null;
}

export function dailySeries(values: Record<string, number>): Reading[] {
  const dates = Object.keys(values)
    .filter((key) => /^\d{8}$/.test(key))
    .sort();
  if (!dates.length) return [];
  const parse = (key: string) =>
    Date.parse(`${key.slice(0, 4)}-${key.slice(4, 6)}-${key.slice(6)}`);
  const end = parse(dates[dates.length - 1]);
  const series: Reading[] = [];
  // Keep missing days on the time axis and in the seven-day comparison.
  for (let time = parse(dates[0]); time <= end; time += day) {
    const date = new Date(time);
    const value = values[apiDate(date)];
    series.push({ date: iso(date), value: Number.isFinite(value) && value >= 0 ? value : null });
  }
  while (series.length && series[series.length - 1].value === null) series.pop();
  return series;
}

export function weeklyChange(series: Reading[], index = series.length - 1) {
  const latest = series[index];
  const prior = series[index - 7];
  if (!prior?.value || latest?.value == null) return null;
  return {
    from: prior.date,
    to: latest.date,
    percent: Number((((latest.value - prior.value) * 100) / prior.value).toFixed(10)),
  };
}

export function containment(percent: number | undefined) {
  if (percent === undefined)
    return {
      label: 'No comparison',
      tone: 'unknown',
      rule: 'A valid reading and a positive baseline are required.',
    };
  if (percent <= -10)
    return { label: 'Containment failure', tone: 'critical', rule: 'Drop of 10% or more' };
  if (percent <= -5)
    return { label: 'Containment weakening', tone: 'warning', rule: 'Drop of 5% to under 10%' };
  if (percent <= -2)
    return { label: 'Minor anomaly', tone: 'warning', rule: 'Drop of 2% to under 5%' };
  return { label: 'Stable', tone: 'stable', rule: 'No drop of 2% or more' };
}

export const percentText = (n: number) => (n > 0 ? '+' : '') + n.toFixed(2) + '%';

export function displayDate(date: string, year = false) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: year ? 'numeric' : undefined,
    timeZone: 'UTC',
  });
}

export function alignReadings(primary: Reading[], other: Reading[]) {
  const byDay = new Map(other.map((row) => [row.date, row.value]));
  return primary.map((row) => byDay.get(row.date) ?? null);
}

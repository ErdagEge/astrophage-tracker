import { City } from './cities';
import { Reading, weeklyChange } from './solar';

export interface Wave {
  origin: City;
  age: number;
  color: string;
  date: string;
}

export function wavesFor(city: City, rows: Reading[], date: string): Wave[] {
  if (!rows.length) return [];
  // Series contain a row for every calendar day. A lagging station can still have active fronts.
  const index = (Date.parse(date) - Date.parse(rows[0].date)) / 86400000;
  const waves: Wave[] = [];
  // Each qualifying day launches an independent fictional front. Never infer a missing reading.
  for (let age = 0; age < 5; age++) {
    const change = weeklyChange(rows, index - age);
    if (change && change.percent <= -2)
      waves.push({
        origin: city,
        age,
        date: change.to,
        color: change.percent <= -10 ? '#ff6657' : change.percent <= -5 ? '#ff9b43' : '#ffda78',
      });
  }
  return waves;
}

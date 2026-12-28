import { useEffect, useState } from 'react';
import { dailySeries, Reading, requestRange } from './solar';
import { fetchSolarIrradiance } from './services/nasaPowerService';

interface Result {
  key: string;
  rows: Reading[];
  status: string;
}
export function useReadings(lat?: number, lon?: number, period?: ReturnType<typeof requestRange>) {
  const [result, setResult] = useState<Result>();
  const [attempt, setAttempt] = useState(0);
  const { start, end } = period ?? requestRange(new Date());
  const key = [lat, lon, start, end, attempt].join('/');
  useEffect(() => {
    if (lat === undefined || lon === undefined) {
      setResult(undefined);
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    fetchSolarIrradiance(lat, lon, start, end, signal)
      .then((data) => {
        if (signal.aborted) return;
        const rows = dailySeries(data.properties.parameter.ALLSKY_SFC_SW_DWN);
        setResult({
          key,
          rows,
          status: rows.length ? '' : 'No readings available for this period.',
        });
      })
      .catch(() => {
        if (!signal.aborted)
          setResult({ key, rows: [], status: 'Could not load NASA POWER data.' });
      });
    return () => controller.abort();
  }, [lat, lon, start, end, key]);
  const current = result?.key === key ? result : undefined;
  return {
    start,
    end,
    rows: current?.rows ?? [],
    status: current?.status ?? 'Loading NASA POWER data…',
    retry: () => setAttempt((n) => n + 1),
  };
}

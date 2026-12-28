import { useEffect, useState } from 'react';
import { fetchSolarIrradiance } from '../services/nasaPowerService';
import { dailySeries, Reading, requestRange } from '../solar';
import IrradianceGraph from './IrradianceGraph';
import AstrophageWarningPanel from './AstrophageWarningPanel';

interface Props {
  latitude: number;
  longitude: number;
}

function SolarMetricsPanel({ latitude, longitude }: Props) {
  const [series, setSeries] = useState<Reading[]>([]);
  const [status, setStatus] = useState('Loading NASA POWER data…');

  useEffect(() => {
    const { start, end } = requestRange(new Date());
    const controller = new AbortController();
    const { signal } = controller;

    setStatus('Loading NASA POWER data…');
    fetchSolarIrradiance(latitude, longitude, start, end, signal)
      .then(data => {
        if (signal.aborted) return;
        const readings = dailySeries(data.properties.parameter.ALLSKY_SFC_SW_DWN);
        setSeries(readings);
        setStatus(readings.length ? '' : 'No readings available for this period.');
      })
      .catch(() => {
        if (!signal.aborted) setStatus('Could not load NASA POWER data. Press Track to retry.');
      });
    return () => controller.abort();
  }, [latitude, longitude]);

  const latest = series[series.length - 1];
  return (
    <div>
      <h2>Solar Irradiance</h2>
      <p>NASA POWER · {latitude}°, {longitude}°</p>
      {status ? <p role="status">{status}</p> : latest && (
        <>
          <p>Latest daily reading · {latest.date} · <strong>{latest.value?.toFixed(2)} kWh/m²/day</strong></p>
          <AstrophageWarningPanel series={series} />
          <IrradianceGraph labels={series.map(row => row.date)} data={series.map(row => row.value)} />
          <details>
            <summary>Daily readings (kWh/m²/day)</summary>
            <ul className="scroll-container" tabIndex={0}>
              {series.slice().reverse().map(({ date, value }) => (
                <li key={date}>{date} · {value?.toFixed(2) ?? 'Unavailable'}</li>
              ))}
            </ul>
          </details>
        </>
      )}
    </div>
  );
}

export default SolarMetricsPanel;

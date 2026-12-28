import { Reading, weeklyChange } from '../solar';

function warning(percent: number) {
  if (percent <= -10) return ['Containment failure', '#ff7979'];
  if (percent <= -5) return ['Containment weakening', '#ffaa00'];
  if (percent <= -2) return ['Minor anomaly detected', '#ffff66'];
  return ['Stable', 'var(--accent-color)'];
}

export default function AstrophageWarningPanel({ series }: { series: Reading[] }) {
  const change = weeklyChange(series);
  if (!change) return <p>Simulation unavailable. A nonzero reading from seven days earlier is required.</p>;
  const [label, color] = warning(change.percent);
  return (
    <div>
      <p>{change.from} → {change.to} · {change.percent.toFixed(2)}% change</p>
      <strong style={{ color }}>Astrophage simulation · {label}</strong>
    </div>
  );
}

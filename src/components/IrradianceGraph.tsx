import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Filler,
  ChartOptions,
} from 'chart.js';
import { displayDate, Reading } from '../solar';

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Tooltip, Filler);

interface Props {
  primary?: string;
  comparison?: { name: string; values: (number | null)[] };
  rows: Reading[];
  selected: number;
  choose: (index: number) => void;
  fiction: boolean;
}

export default function IrradianceGraph({
  primary,
  comparison,
  rows,
  selected,
  choose,
  fiction,
}: Props) {
  const accent = fiction ? '#ff884d' : '#58e6d3';
  const ticks = { color: '#a1acb9', font: { family: 'IBM Plex Mono', size: 11 } };
  const options: ChartOptions<'line'> = {
    maintainAspectRatio: false,
    animation: false,
    interaction: { intersect: false, mode: 'index' },
    onClick(event, _, chart) {
      if (event.x === null) return;
      const index = chart.scales.x.getValueForPixel(event.x);
      if (index !== undefined && rows[index]) choose(index);
    },
    plugins: {
      tooltip: {
        callbacks: {
          title: (items) => displayDate(rows[items[0].dataIndex].date, true),
          label: (item) =>
            (item.dataset.label ? item.dataset.label + ' · ' : '') +
            item.formattedValue +
            ' kWh/m²/day',
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { ...ticks, maxTicksLimit: 7, maxRotation: 0, autoSkipPadding: 18 },
      },
      y: {
        beginAtZero: true,
        ticks: { ...ticks, maxTicksLimit: 6, padding: 10 },
        grid: { color: '#27303a' },
      },
    },
  };
  return (
    <div
      className="plot"
      role="slider"
      tabIndex={0}
      aria-label="Observation date"
      aria-valuemin={0}
      aria-valuemax={rows.length - 1}
      aria-valuenow={selected}
      aria-valuetext={displayDate(rows[selected].date, true)}
      onKeyDown={(event) => {
        const keys: Record<string, number> = {
          ArrowRight: selected + 1,
          ArrowUp: selected + 1,
          ArrowLeft: selected - 1,
          ArrowDown: selected - 1,
          Home: 0,
          End: rows.length - 1,
        };
        if (Object.hasOwnProperty.call(keys, event.key)) {
          event.preventDefault();
          if (rows[keys[event.key]]) choose(keys[event.key]);
        }
      }}
    >
      <Line
        options={options}
        data={{
          labels: rows.map((row) => displayDate(row.date)),
          datasets: [
            {
              label: primary,
              data: rows.map((row) => row.value),
              fill: true,
              borderColor: accent,
              borderWidth: 2,
              backgroundColor: ({ chart }) => {
                const gradient = chart.ctx.createLinearGradient(0, 0, 0, chart.height);
                gradient.addColorStop(0, accent + '60');
                gradient.addColorStop(1, accent + '00');
                return gradient;
              },
              pointRadius: rows.map((row, i) =>
                i === selected
                  ? 5
                  : i === selected - 7
                    ? 4
                    : rows[i - 1]?.value == null && rows[i + 1]?.value == null
                      ? 2
                      : 0,
              ),
              pointBackgroundColor: rows.map((_, i) => (i === selected ? accent : '#10141b')),
              pointBorderColor: rows.map((_, i) => (i === selected ? '#fff' : accent)),
              pointHoverRadius: 5,
              cubicInterpolationMode: 'monotone',
            },
            ...(comparison
              ? [
                  {
                    label: comparison.name,
                    data: comparison.values,
                    borderColor: '#93baff',
                    backgroundColor: '#93baff',
                    borderWidth: 2,
                    borderDash: [6, 4],
                    fill: false,
                    pointRadius: comparison.values.map((_, i) =>
                      i === selected
                        ? 5
                        : comparison.values[i - 1] == null && comparison.values[i + 1] == null
                          ? 2
                          : 0,
                    ),
                    pointHoverRadius: 5,
                    cubicInterpolationMode: 'monotone' as const,
                  },
                ]
              : []),
          ],
        }}
      />
    </div>
  );
}

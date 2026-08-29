import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { ComparisonStats } from '../types/models';
import { getAlgoColor, formatAlgoName } from '../utils/colors';
import { Card } from './ui/Card';

/**
 * Adaptation Speed proxy: AverageReward / (1 + AverageLatency / 1000).
 * Higher = the algorithm makes better decisions faster.
 */
function adaptationScore(avgReward: number, avgLatency: number): number {
  if (avgLatency <= 0) return 0;
  return parseFloat((avgReward / (1 + avgLatency / 1000)).toFixed(4));
}

interface Props {
  data: ComparisonStats;
}

export function AdaptationRadarChart({ data }: Props) {
  // Normalise each metric to [0, 1] so axes are comparable
  const entries = Object.entries(data.algorithmStats);

  const raw = entries.map(([key, s]) => ({
    key,
    label: formatAlgoName(key),
    successRate: s.successRate,
    avgReward: s.averageReward,
    adaptation: adaptationScore(s.averageReward, s.averageLatency),
    // invert latency: lower = better → normalise as (max - val) / max
    latencyInv: s.averageLatency,
  }));

  const maxReward = Math.max(...raw.map((r) => r.avgReward), 1);
  const maxAdaptation = Math.max(...raw.map((r) => r.adaptation), 1);
  const maxLatency = Math.max(...raw.map((r) => r.latencyInv), 1);

  // Build per-metric polar data points
  const metrics = ['Відсоток успішності (%)', 'Сер. винагорода', 'Швидкість адаптації', 'Ефективність затримки'];

  const radarData = metrics.map((metric) => {
    const point: Record<string, number | string> = { metric };
    raw.forEach((r) => {
      let value = 0;
      if (metric === 'Відсоток успішності (%)') value = r.successRate;
      if (metric === 'Сер. винагорода') value = (r.avgReward / maxReward) * 100;
      if (metric === 'Швидкість адаптації') value = (r.adaptation / maxAdaptation) * 100;
      if (metric === 'Ефективність затримки') value = ((maxLatency - r.latencyInv) / maxLatency) * 100;
      point[r.label] = parseFloat(value.toFixed(1));
    });
    return point;
  });

  return (
    <Card
      title="Швидкість адаптації алгоритмів"
      subtitle="Багатовимірне порівняння: успішність · винагорода · адаптація · ефективність затримки (нормалізовано 0–100)"
    >
      <ResponsiveContainer width="100%" height={300}>
        <RadarChart data={radarData} margin={{ top: 8, right: 30, bottom: 8, left: 30 }}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis dataKey="metric" tick={{ fill: '#6b7280', fontSize: 11 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 10 }} />
          <Tooltip
            contentStyle={{
              background: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: 8,
              color: '#111827',
              fontSize: 12,
            }}
            formatter={(v: number, name: string) => [`${v}`, name]}
          />
          <Legend wrapperStyle={{ fontSize: 11, color: '#6b7280' }} iconType="circle" iconSize={8} />
          {raw.map((r, i) => (
            <Radar
              key={r.key}
              name={r.label}
              dataKey={r.label}
              stroke={getAlgoColor(r.key, i)}
              fill={getAlgoColor(r.key, i)}
              fillOpacity={0.15}
              strokeWidth={2}
            />
          ))}
        </RadarChart>
      </ResponsiveContainer>
    </Card>
  );
}

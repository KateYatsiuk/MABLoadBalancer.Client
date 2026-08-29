import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  ResponsiveContainer,
} from 'recharts';
import type { ComparisonStats } from '../types/models';
import { getAlgoColor, formatAlgoName } from '../utils/colors';
import { Card } from './ui/Card';

interface Props {
  data: ComparisonStats;
}

export function RewardBarChart({ data }: Props) {
  const entries = Object.entries(data.algorithmStats).map(([key, stats], i) => ({
    name: formatAlgoName(key),
    key,
    'Заг. винагорода': parseFloat(stats.totalReward.toFixed(3)),
    'Сер. винагорода': parseFloat(stats.averageReward.toFixed(3)),
    color: getAlgoColor(key, i),
  }));

  return (
    <Card
      title="Накопичувана винагорода"
      subtitle="Загальна накопичена винагорода та середня винагорода на запит"
    >
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={entries} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: '#6b7280', fontSize: 11 }}
            axisLine={{ stroke: '#d1d5db' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#6b7280', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: 8,
              color: '#111827',
              fontSize: 12,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: '#6b7280' }} iconType="circle" iconSize={8} />

          <Bar dataKey="Заг. винагорода" radius={[4, 4, 0, 0]} barSize={16}>
            {entries.map((e) => (
              <Cell key={e.key} fill={e.color} />
            ))}
          </Bar>

          <Bar dataKey="Сер. винагорода" fill="#64748b" radius={[4, 4, 0, 0]} barSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

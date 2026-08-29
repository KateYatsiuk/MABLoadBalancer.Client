import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { ComparisonStats } from '../types/models';
import { getAlgoColor, formatAlgoName } from '../utils/colors';
import { Card } from './ui/Card';

interface Props {
  data: ComparisonStats;
}

export function LatencyBarChart({ data }: Props) {
  const entries = Object.entries(data.algorithmStats).map(([key, stats], i) => ({
    name: formatAlgoName(key),
    key,
    'Сер. затримка': parseFloat(stats.averageLatency.toFixed(2)),
    'Мін. затримка': parseFloat(stats.minLatency.toFixed(2)),
    'Макс. затримка': parseFloat(stats.maxLatency.toFixed(2)),
    color: getAlgoColor(key, i),
  }));

  return (
    <Card
      title="Порівняння затримки"
      subtitle="Середня · Мінімальна · Максимальна затримка відповіді на алгоритм (мс)"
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
            unit=" ms"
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
            formatter={(value: number, name: string) => [`${value} ms`, name]}
          />
          <Legend
            wrapperStyle={{ fontSize: 12, color: '#6b7280' }}
            iconType="circle"
            iconSize={8}
          />
          <Bar dataKey="Сер. затримка" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={16} />
          <Bar dataKey="Мін. затримка" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={16} />
          <Bar dataKey="Макс. затримка" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

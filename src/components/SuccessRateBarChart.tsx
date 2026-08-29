import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import type { ComparisonStats } from '../types/models';
import { getAlgoColor, formatAlgoName } from '../utils/colors';
import { Card } from './ui/Card';

interface Props {
  data: ComparisonStats;
}

export function SuccessRateBarChart({ data }: Props) {
  const entries = Object.entries(data.algorithmStats).map(([key, stats], i) => ({
    name: formatAlgoName(key),
    key,
    'Відсоток успішності': parseFloat(stats.successRate.toFixed(1)),
    color: getAlgoColor(key, i),
  }));

  return (
    <Card
      title="Відсоток успішності"
      subtitle="Відсоток успішних запитів на алгоритм"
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
            domain={[0, 100]}
            unit="%"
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
            formatter={(v: number) => [`${v}%`, 'Відсоток успішності']}
          />
          <ReferenceLine y={95} stroke="#9ca3af" strokeDasharray="4 4" label={{ value: '95% SLA', fill: '#9ca3af', fontSize: 10 }} />
          <Bar dataKey="Відсоток успішності" radius={[4, 4, 0, 0]} barSize={22}>
            {entries.map((e) => (
              <Cell key={e.key} fill={e.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

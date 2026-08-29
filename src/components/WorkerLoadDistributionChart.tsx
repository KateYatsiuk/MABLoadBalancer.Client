import { useState } from 'react';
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

const WORKER_ORDER = [
  'Fast Worker',
  'Medium Worker',
  'Slow Worker',
];

export function WorkerLoadDistributionChart({ data }: Props) {
  const algoKeys = Object.keys(data.algorithmStats);
  const [selectedAlgo, setSelectedAlgo] = useState<string>(algoKeys[0] ?? '');

  // Build chart data: one bar per worker, showing selection % per algorithm side by side
  const allWorkerNames = Array.from(
    new Set(
      algoKeys.flatMap((k) =>
        Object.values(data.algorithmStats[k].workerStatistics).map((w) => w.workerName),
      ),
    ),
  );

  const chartData = allWorkerNames
    .sort((a, b) => {
      const ai = WORKER_ORDER.indexOf(a);
      const bi = WORKER_ORDER.indexOf(b);

      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    }).map((workerName) => {
      const entry: Record<string, number | string> = { worker: workerName };
      algoKeys.forEach((k) => {
        const ws = Object.values(data.algorithmStats[k].workerStatistics).find(
          (w) => w.workerName === workerName,
        );
        entry[formatAlgoName(k)] = parseFloat((ws?.selectionPercentage ?? 0).toFixed(1));
      });
      return entry;
    });

  // Single-algorithm view
  const singleStats = data.algorithmStats[selectedAlgo];
  const singleData = singleStats
    ? Object.values(singleStats.workerStatistics).map((w) => ({
      worker: w.workerName,
      'Запити': w.requestCount,
      'Вибір %': parseFloat(w.selectionPercentage.toFixed(1)),
    }))
    : [];

  return (
    <Card
      title="Розподіл навантаження між вузлами"
      subtitle="Відсоток вибору запитів між вузлами"
      action={
        <select
          className="rounded-lg bg-white px-2 py-1 text-xs text-gray-700 border border-gray-300 focus:outline-none"
          value={selectedAlgo}
          onChange={(e) => setSelectedAlgo(e.target.value)}
        >
          {algoKeys.map((k) => (
            <option key={k} value={k}>
              {formatAlgoName(k)}
            </option>
          ))}
          <option value="__all">Всі алгоритми</option>
        </select>
      }
    >
      <ResponsiveContainer width="100%" height={280}>
        {selectedAlgo === '__all' ? (
          <BarChart data={chartData} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis dataKey="worker" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={{ stroke: '#d1d5db' }} tickLine={false} />
            <YAxis unit="%" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 8, color: '#111827', fontSize: 12 }}
              formatter={(v: number, name: string) => [`${v}%`, name]}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: '#6b7280' }} iconType="circle" iconSize={8} />
            {algoKeys.map((k, i) => (
              <Bar key={k} dataKey={formatAlgoName(k)} fill={getAlgoColor(k, i)} radius={[3, 3, 0, 0]} barSize={10} />
            ))}
          </BarChart>
        ) : (
          <BarChart data={singleData} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis dataKey="worker" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={{ stroke: '#d1d5db' }} tickLine={false} />
            <YAxis yAxisId="left" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="right" orientation="right" unit="%" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 8, color: '#111827', fontSize: 12 }}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: '#6b7280' }} iconType="circle" iconSize={8} />
            <Bar yAxisId="left" dataKey="Запити" fill={getAlgoColor(selectedAlgo, algoKeys.indexOf(selectedAlgo))} radius={[4, 4, 0, 0]} barSize={22} />
            <Bar yAxisId="right" dataKey="Вибір %" fill="#64748b" radius={[4, 4, 0, 0]} barSize={22} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </Card>
  );
}

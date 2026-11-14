import clsx from 'clsx';
import type { ComparisonStats } from '../types/models';
import { formatAlgoName } from '../utils/colors';
import { Badge } from './ui/Badge';
import { Card } from './ui/Card';

interface Props {
  data: ComparisonStats;
}

function fmt(n: number, digits = 2) {
  return n.toFixed(digits);
}

export function AlgorithmComparisonTable({ data }: Props) {
  const entries = Object.entries(data.algorithmStats).sort(
    (a, b) => b[1].qualityScore - a[1].qualityScore,
  );

  return (
    <Card
      title="Порівняння алгоритмів"
      subtitle={`Час порівняння: ${new Date(data.comparisonTime).toLocaleString()} · Найкращий: ${formatAlgoName(data.bestAlgorithm)}`}
    >
      <div className="overflow-x-auto -mx-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              {[
                'Алгоритм',
                'Всього запитів',
                'Успішні / невдалі',
                'Успішність',
                'Якість',
                'Сер. затримка',
                'Мін. затримка',
                'Макс. затримка',
                'Заг. винагорода',
                'Сер. винагорода',
                'Вузли',
              ].map((h) => (
                <th
                  key={h}
                  className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {entries.map(([key, s]) => {
              const isBest = key === data.bestAlgorithm;
              return (
                <tr
                  key={key}
                  className={clsx(
                    'border-b border-gray-100 transition-colors',
                    isBest
                      ? 'bg-amber-50 hover:bg-amber-100'
                      : 'hover:bg-gray-50',
                  )}
                >
                  {/* Algorithm name */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{formatAlgoName(key)}</span>
                      {isBest && <Badge variant="best">★ Найкращий</Badge>}
                    </div>
                    <p className="text-xs text-gray-400 font-mono mt-0.5">{key}</p>
                  </td>

                  {/* Requests */}
                  <td className="px-4 py-3 text-gray-700 font-mono">{s.totalRequests}</td>

                  <td className="px-4 py-3 font-mono whitespace-nowrap">
                    <span className="text-green-600">{s.successfulRequests}</span>
                    <span className="mx-1 text-gray-300">/</span>
                    <span className={s.failedRequests > 0 ? 'text-red-500' : 'text-gray-400'}>
                      {s.failedRequests}
                    </span>
                  </td>

                  {/* Success rate */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-gray-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-green-500"
                          style={{ width: `${Math.min(s.successRate, 100)}%` }}
                        />
                      </div>
                      <span
                        className={clsx(
                          'font-mono text-xs',
                          s.successRate >= 95
                            ? 'text-green-600'
                            : s.successRate >= 80
                              ? 'text-amber-600'
                              : 'text-red-500',
                        )}
                      >
                        {fmt(s.successRate, 1)}%
                      </span>
                    </div>
                  </td>

                  <td className={clsx('px-4 py-3 font-mono', isBest ? 'text-amber-600 font-semibold' : 'text-gray-700')}>
                    {fmt(s.qualityScore, 3)}
                  </td>

                  <td className={clsx('px-4 py-3 font-mono', isBest ? 'text-amber-600 font-semibold' : 'text-gray-700')}>
                    {fmt(s.averageLatency)} ms
                  </td>
                  <td className="px-4 py-3 text-gray-700 font-mono">{fmt(s.minLatency)} ms</td>
                  <td className="px-4 py-3 text-gray-700 font-mono">{fmt(s.maxLatency)} ms</td>

                  <td className="px-4 py-3 text-blue-600 font-mono">{fmt(s.totalReward, 3)}</td>
                  <td className="px-4 py-3 text-blue-500 font-mono">{fmt(s.averageReward, 4)}</td>

                  <td className="px-4 py-3 text-gray-500 font-mono">
                    {Object.keys(s.workerStatistics).length}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

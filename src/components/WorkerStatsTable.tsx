import { useEffect, useMemo, useState } from 'react';
import type { ComparisonStats } from '../types/models';
import { formatAlgoName } from '../utils/colors';
import { Badge } from './ui/Badge';
import { Card } from './ui/Card';

interface Props {
  data: ComparisonStats;
}

export function WorkerStatsTable({ data }: Props) {
  const algoKeys = useMemo(
    () => Object.keys(data.algorithmStats ?? {}),
    [data.algorithmStats]
  );

  const [activeAlgo, setActiveAlgo] = useState<string | null>(null);
  const workerStats = activeAlgo
    ? Object.values(data.algorithmStats[activeAlgo]?.workerStatistics ?? {})
    : [];

  useEffect(() => {
    if (!algoKeys.length) return;

    setActiveAlgo(prev =>
      prev && algoKeys.includes(prev)
        ? prev
        : algoKeys[0]
    );
  }, [algoKeys.join(',')]);

  return (
    <Card title="Статистика воркерів" subtitle="Продуктивність воркерів для вибраного алгоритму">
      {/* Tab bar */}
      <div className="flex flex-wrap gap-1 mb-4 -mt-1">
        {algoKeys.map((k) => (
          <button
            key={k}
            onClick={() => setActiveAlgo(k)}
            className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${activeAlgo === k
              ? 'bg-blue-600 text-white'
              : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
          >
            {formatAlgoName(k)}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto -mx-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              {[
                'Воркер',
                'Статус',
                'Запити',
                'Успішних',
                'Невдалих',
                'Сер. затримка',
                'Сер. винагорода',
                'Заг. винагорода',
                'Вибір %',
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
            {workerStats.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-gray-400 text-sm">
                  Дані воркерів для цього алгоритму відсутні.
                </td>
              </tr>
            ) : (
              workerStats.map((w) => (
                <tr
                  key={w.workerId}
                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{w.workerName}</p>
                    <p className="text-xs text-gray-400 font-mono">{w.workerId}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={w.isHealthy ? 'success' : 'danger'}>
                      {w.isHealthy ? '● Справний' : '● Несправний'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-gray-700 font-mono">{w.requestCount}</td>
                  <td className="px-4 py-3 text-green-600 font-mono">{w.successCount}</td>
                  <td className="px-4 py-3 font-mono">
                    <span className={w.failureCount > 0 ? 'text-red-500' : 'text-gray-400'}>
                      {w.failureCount}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-700 font-mono">
                    {w.averageLatency.toFixed(2)} ms
                  </td>
                  <td className="px-4 py-3 text-blue-500 font-mono">
                    {w.averageReward.toFixed(4)}
                  </td>
                  <td className="px-4 py-3 text-blue-600 font-mono">
                    {w.totalReward.toFixed(3)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-gray-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-violet-500"
                          style={{ width: `${Math.min(w.selectionPercentage, 100)}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-700 font-mono">
                        {w.selectionPercentage.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

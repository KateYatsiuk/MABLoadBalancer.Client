import { useState } from 'react';
import {
  useComparisonStats,
  useAggregateStats,
  useWorkers,
  useStrategies,
} from '../hooks/useApi';
import { SummaryCards } from './SummaryCards';
import { ControlPanel } from './ControlPanel';
import { AlgorithmComparisonTable } from './AlgorithmComparisonTable';
import { LatencyBarChart } from './LatencyBarChart';
import { RewardBarChart } from './RewardBarChart';
import { SuccessRateBarChart } from './SuccessRateBarChart';
import { WorkerLoadDistributionChart } from './WorkerLoadDistributionChart';
import { AdaptationRadarChart } from './AdaptationRadarChart';
import { WorkerStatsTable } from './WorkerStatsTable';
import { FullPageSpinner } from './ui/Spinner';
import { ErrorMessage } from './ui/ErrorMessage';

export function Dashboard() {
  const [autoRefresh, setAutoRefresh] = useState(false);

  const comparison = useComparisonStats(autoRefresh);
  const aggregate = useAggregateStats(autoRefresh);
  const workers = useWorkers(autoRefresh);
  const strategies = useStrategies();

  const hasComparison = !!comparison.data;
  const strategyList = strategies.data ?? [];

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 font-sans">
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-gray-200 shadow-sm">
        <div className="mx-auto max-w-screen-2xl px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900 tracking-tight">
              Панель моніторингу MAB Load Balancer
            </h1>
            <p className="text-xs text-gray-500">
              Порівняння алгоритмів MAB · моніторинг у реальному часі
            </p>
          </div>
          <div className="flex items-center gap-3">
            {(comparison.isFetching || aggregate.isFetching) && (
              <span className="flex items-center gap-1.5 text-xs text-gray-500">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
                Оновлення…
              </span>
            )}
            <button
              onClick={() => {
                comparison.refetch();
                aggregate.refetch();
                workers.refetch();
              }}
              className="rounded-lg bg-gray-100 hover:bg-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors"
            >
              ↻ Оновити
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-screen-2xl px-6 py-8 space-y-8">
        <SummaryCards
          aggregate={aggregate.data}
          comparison={comparison.data}
          lastRefreshed={comparison.dataUpdatedAt ? new Date(comparison.dataUpdatedAt) : undefined}
        />

        <ControlPanel
          strategies={strategyList}
          autoRefresh={autoRefresh}
          onAutoRefreshChange={setAutoRefresh}
        />

        {comparison.isLoading ? (
          <FullPageSpinner label="Завантаження даних порівняння…" />
        ) : comparison.isError ? (
          <ErrorMessage
            message={(comparison.error as Error).message}
            onRetry={() => comparison.refetch()}
          />
        ) : hasComparison ? (
          <>
            <AlgorithmComparisonTable data={comparison.data!} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <LatencyBarChart data={comparison.data!} />
              <RewardBarChart data={comparison.data!} />
              <SuccessRateBarChart data={comparison.data!} />
              <WorkerLoadDistributionChart data={comparison.data!} />
            </div>

            <AdaptationRadarChart data={comparison.data!} />

            <WorkerStatsTable data={comparison.data!} />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
            <div className="rounded-2xl bg-white border border-gray-200 shadow-sm p-8 max-w-md">
              <p className="text-3xl mb-3">📊</p>
              <h2 className="text-base font-semibold text-gray-900 mb-2">Даних порівняння ще немає</h2>
              <p className="text-sm text-gray-500">
                Скористайтеся кнопкою <span className="text-blue-600 font-medium">Запустити порівняння</span> на
                панелі керування, щоб протестувати всі стратегії та заповнити дашборд.
              </p>
            </div>
          </div>
        )}

        {workers.data && workers.data.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200">
              <h2 className="text-sm font-semibold text-gray-900">Вузли воркерів</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Актуальний стан з /api/loadbalancer/workers
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    {['Назва', 'Адреса', 'Статус', 'Кількість запитів', 'Сер. затримка', 'Успішність', 'Сер. винагорода', 'Остання перевірка'].map(
                      (h) => (
                        <th
                          key={h}
                          className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap bg-gray-50"
                        >
                          {h}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {workers.data.map((w) => (
                    <tr
                      key={w.id}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-gray-900">{w.name}</td>
                      <td className="px-4 py-3 text-gray-400 font-mono text-xs">{w.endpoint}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-medium ${w.isHealthy ? 'text-green-600' : 'text-red-600'
                            }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${w.isHealthy ? 'bg-green-500' : 'bg-red-500'
                              }`}
                          />
                          {w.isHealthy ? 'Справний' : 'Несправний'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-700 font-mono">{w.pullCount}</td>
                      <td className="px-4 py-3 text-gray-700 font-mono">
                        {w.averageLatency.toFixed(2)} ms
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">
                        <span
                          className={
                            w.successRate >= 0.95
                              ? 'text-green-600'
                              : w.successRate >= 0.8
                                ? 'text-amber-600'
                                : 'text-red-600'
                          }
                        >
                          {(w.successRate * 100).toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-blue-600 font-mono">
                        {w.averageReward.toFixed(4)}
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs">
                        {new Date(w.lastHealthCheck).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

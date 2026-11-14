import { useEffect, useState } from 'react';
import {
  useCompareStrategies,
  useExecuteBatch,
  useResetStats,
  useResetScenario,
  useHealthCheck,
  useWorkerScenario,
  useUpdateWorkerScenario,
} from '../hooks/useApi';
import { Spinner } from './ui/Spinner';
import { Card } from './ui/Card';
import { WorkerMode, type WorkerScenarioSettings } from '../types/models';

const phaseLabels: Record<string, string> = {
  Disabled: 'Вимкнено',
  Normal: 'Звичайний режим',
  Degraded: 'Деградація',
  Recovered: 'Відновлено',
};

interface Props {
  strategies: string[];
  autoRefresh: boolean;
  onAutoRefreshChange: (v: boolean) => void;
}

export function ControlPanel({ strategies, autoRefresh, onAutoRefreshChange }: Props) {
  const [concurrency, setConcurrency] = useState(10);
  const [batchStrategy, setBatchStrategy] = useState(strategies[0] ?? '');
  const [batchResult, setBatchResult] = useState<string | null>(null);
  const [requestCount, setRequestCount] = useState(100);
  const [workerMode, setWorkerMode] = useState<WorkerMode>(WorkerMode.Simple);
  const [scenarioSettings, setScenarioSettings] = useState<WorkerScenarioSettings>({
    enabled: false,
    startRequest: 101,
    endRequest: 200,
    minDelay: 800,
    maxDelay: 1000,
    errorRate: 0.3,
  });

  const compare = useCompareStrategies();
  const batch = useExecuteBatch();
  const reset = useResetStats();
  const resetScenario = useResetScenario();
  const healthChk = useHealthCheck();
  const scenario = useWorkerScenario();
  const updateScenario = useUpdateWorkerScenario();

  useEffect(() => {
    if (scenario.data) setScenarioSettings(scenario.data.settings);
  }, [scenario.data]);

  async function handleCompare() {
    await compare.mutateAsync({ requestsPerStrategy: requestCount, concurrency, mode: workerMode });
  }

  async function handleBatch() {
    const res = await batch.mutateAsync({ strategy: batchStrategy, count: requestCount, concurrency, mode: workerMode });
    setBatchResult(
      `Пакет виконано — ${res.successfulRequests}/${res.totalRequests} успішно · сер. ${res.averageLatency.toFixed(1)} мс`,
    );
  }

  async function handleReset() {
    if (!window.confirm('Скинути всю статистику? Цю дію не можна скасувати.')) return;
    await reset.mutateAsync();
    setBatchResult(null);
  }

  const busy =
    compare.isPending ||
    batch.isPending ||
    reset.isPending ||
    resetScenario.isPending ||
    healthChk.isPending ||
    updateScenario.isPending;

  return (
    <Card title="Панель керування" subtitle="Запускайте експерименти та керуйте балансувальником">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

        <section className="space-y-3">
          <h3 className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
            Порівняти всі стратегії
          </h3>
          <label className="block">
            <span className="text-xs text-gray-500">Тип роботи вузла</span>

            <select
              value={workerMode}
              onChange={(e) => setWorkerMode(e.target.value as WorkerMode)}
              className="mt-1 w-full rounded-lg bg-white border border-gray-300 px-3 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {Object.values(WorkerMode).map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-gray-500">Паралельність</span>
            <input
              type="number"
              min={1}
              max={100}
              value={concurrency}
              onChange={(e) => setConcurrency(Number(e.target.value))}
              className="mt-1 w-full rounded-lg bg-white border border-gray-300 px-3 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
          <button
            onClick={handleCompare}
            disabled={busy}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-4 py-2 text-sm font-medium text-white transition-colors"
          >
            {compare.isPending ? <Spinner size="sm" /> : null}
            {compare.isPending ? 'Виконується…' : '▶ Запустити порівняння'}
          </button>
          {compare.isSuccess && (
            <p className="text-xs text-green-600">Порівняння успішно завершено.</p>
          )}
          {compare.isError && (
            <p className="text-xs text-red-400">{(compare.error as Error).message}</p>
          )}
        </section>

        <section className="space-y-3">
          <h3 className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
            Виконати пакет
          </h3>
          <label className="block">
            <span className="text-xs text-gray-500">Стратегія</span>
            <select
              value={batchStrategy}
              onChange={(e) => setBatchStrategy(e.target.value)}
              className="mt-1 w-full rounded-lg bg-white border border-gray-300 px-3 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {strategies.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-gray-500">Кількість запитів</span>

            <input
              type="number"
              min={1}
              max={10000}
              value={requestCount}
              onChange={(e) => setRequestCount(Number(e.target.value))}
              className="mt-1 w-full rounded-lg bg-white border border-gray-300 px-3 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
          <button
            onClick={handleBatch}
            disabled={busy}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 px-4 py-2 text-sm font-medium text-white transition-colors"
          >
            {batch.isPending ? <Spinner size="sm" /> : null}
            {batch.isPending ? 'Надсилається…' : '⚡ Виконати batch'}
          </button>
          {batchResult && <p className="text-xs text-green-400">{batchResult}</p>}
          {batch.isError && (
            <p className="text-xs text-red-400">{(batch.error as Error).message}</p>
          )}
        </section>

        <section className="space-y-3">
          <h3 className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
            Обслуговування
          </h3>
          <button
            onClick={() => healthChk.mutate()}
            disabled={busy}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50 px-4 py-2 text-sm font-medium text-gray-700 transition-colors"
          >
            {healthChk.isPending ? <Spinner size="sm" /> : null}
            {healthChk.isPending ? 'Перевіряється…' : '♥ Перевірка стану'}
          </button>
          <button
            onClick={() => {
              if (!window.confirm('Скинути сценарій деградації вузлів-обробників?')) return;
              resetScenario.mutate();
            }}
            disabled={busy}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 disabled:opacity-50 px-4 py-2 text-sm font-medium text-amber-700 transition-colors"
          >
            {resetScenario.isPending ? <Spinner size="sm" /> : null}
            {resetScenario.isPending ? 'Скидається…' : '↺ Скинути сценарій деградації'}
          </button>
          {resetScenario.isSuccess && (
            <p className="text-xs text-green-600">Сценарій деградації скинуто.</p>
          )}
          {resetScenario.isError && (
            <p className="text-xs text-red-400">{(resetScenario.error as Error).message}</p>
          )}
          <div className="border-t border-gray-200 pt-3 space-y-2">
            <h4 className="text-xs font-semibold text-gray-700">Сценарій деградації fast-вузла</h4>
            <p className="text-xs text-gray-500">
              Фаза: <span className="font-medium text-gray-700">
                {phaseLabels[scenario.data?.phase ?? ''] ?? 'Завантаження…'}
              </span>
              {' · '}запитів: {scenario.data?.riskyRequestCount ?? 0}
            </p>
            <label className="flex items-center gap-2 text-xs text-gray-600">
              <input
                type="checkbox"
                checked={scenarioSettings.enabled}
                onChange={(e) => setScenarioSettings({ ...scenarioSettings, enabled: e.target.checked })}
              />
              Увімкнути деградацію
            </label>
            <div className="grid grid-cols-2 gap-2">
              {([
                ['startRequest', 'Початок', 1],
                ['endRequest', 'Кінець', 1],
                ['minDelay', 'Мін. мс', 0],
                ['maxDelay', 'Макс. мс', 1],
              ] as const).map(([key, label, min]) => (
                <label key={key} className="text-xs text-gray-500">
                  {label}
                  <input
                    type="number"
                    min={min}
                    value={scenarioSettings[key]}
                    onChange={(e) => setScenarioSettings({
                      ...scenarioSettings,
                      [key]: Number(e.target.value),
                    })}
                    className="mt-1 w-full rounded-lg bg-white border border-gray-300 px-2 py-1.5 text-sm text-gray-900"
                  />
                </label>
              ))}
            </div>
            <label className="block text-xs text-gray-500">
              Імовірність помилки: {(scenarioSettings.errorRate * 100).toFixed(0)}%
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={scenarioSettings.errorRate}
                onChange={(e) => setScenarioSettings({
                  ...scenarioSettings,
                  errorRate: Number(e.target.value),
                })}
                className="mt-1 w-full"
              />
            </label>
            <button
              onClick={() => updateScenario.mutate(scenarioSettings)}
              disabled={busy}
              className="w-full rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 px-4 py-2 text-sm font-medium text-white transition-colors"
            >
              {updateScenario.isPending ? 'Зберігається…' : 'Застосувати параметри'}
            </button>
            {updateScenario.isSuccess && (
              <p className="text-xs text-green-600">Параметри застосовано.</p>
            )}
            {updateScenario.isError && (
              <p className="text-xs text-red-400">{(updateScenario.error as Error).message}</p>
            )}
          </div>
          <button
            onClick={handleReset}
            disabled={busy}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 disabled:opacity-50 px-4 py-2 text-sm font-medium text-red-600 transition-colors"
          >
            {reset.isPending ? <Spinner size="sm" /> : null}
            {reset.isPending ? 'Скидається…' : '✕ Скинути всю статистику'}
          </button>
          {reset.isSuccess && (
            <p className="text-xs text-green-600">Статистику скинуто.</p>
          )}
        </section>

        <section className="space-y-3">
          <h3 className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
            Автооновлення
          </h3>
          <p className="text-xs text-gray-500">
            Якщо увімкнено, всі панелі оновлюються кожні 5 секунд автоматично.
          </p>
          <label className="flex items-center gap-3 cursor-pointer select-none mt-2">
            <div
              className={`relative w-10 h-6 rounded-full transition-colors ${autoRefresh ? 'bg-blue-600' : 'bg-slate-600'
                }`}
              onClick={() => onAutoRefreshChange(!autoRefresh)}
            >
              <div
                className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${autoRefresh ? 'translate-x-5' : 'translate-x-1'
                  }`}
              />
            </div>
            <span className="text-sm text-gray-600">
              {autoRefresh ? 'Увімкнено (5 с)' : 'Вимкнено'}
            </span>
          </label>
        </section>
      </div>
    </Card>
  );
}

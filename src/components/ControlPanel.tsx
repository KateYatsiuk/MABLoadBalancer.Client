import { useEffect, useMemo, useState } from 'react';
import {
  useCompareStrategies,
  useExecuteBatch,
  useResetStats,
  useResetScenario,
  useHealthCheck,
  useWorkerScenario,
  useUpdateWorkerScenario,
  useRunExperiment,
} from '../hooks/useApi';
import { Spinner } from './ui/Spinner';
import { Card } from './ui/Card';
import {
  WorkerMode,
  type ExperimentReport,
  type WorkerScenarioSettings,
} from '../types/models';

const phaseLabels: Record<string, string> = {
  Disabled: 'Вимкнено',
  Normal: 'Звичайний режим',
  Degraded: 'Деградація',
  Recovered: 'Відновлено',
};

const sectionClass = 'rounded-xl border border-gray-200 bg-gray-50/70 p-4 shadow-sm';
const sectionTitleClass = 'text-sm font-semibold text-gray-900';
const labelClass = 'block text-xs font-medium text-gray-600';
const inputClass = 'mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100';
const primaryButtonClass = 'w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50';
const successButtonClass = 'w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50';
const neutralButtonClass = 'w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50';
const scenarioNumberFields = [
  ['startRequest', 'Початок', 1],
  ['endRequest', 'Кінець', 1],
  ['minDelay', 'Мін. мс', 0],
  ['maxDelay', 'Макс. мс', 1],
] as const;

interface Props {
  strategies: string[];
  autoRefresh: boolean;
  onAutoRefreshChange: (v: boolean) => void;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function ControlPanel({ strategies, autoRefresh, onAutoRefreshChange }: Props) {
  const [concurrency, setConcurrency] = useState(10);
  const [batchStrategy, setBatchStrategy] = useState(strategies[0] ?? '');
  const [batchResult, setBatchResult] = useState<string | null>(null);
  const [requestCount, setRequestCount] = useState(100);
  const [compareRequests, setCompareRequests] = useState(100);
  const [workerMode, setWorkerMode] = useState<WorkerMode>(WorkerMode.Simple);
  const [experimentRepetitions, setExperimentRepetitions] = useState(10);
  const [experimentRequests, setExperimentRequests] = useState(300);
  const [experimentReport, setExperimentReport] = useState<ExperimentReport | null>(null);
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
  const experiment = useRunExperiment();

  useEffect(() => {
    if (scenario.data) setScenarioSettings(scenario.data.settings);
  }, [scenario.data]);

  async function handleCompare() {
    await compare.mutateAsync({ requestsPerStrategy: compareRequests, concurrency, mode: workerMode });
  }

  async function handleBatch() {
    const res = await batch.mutateAsync({ strategy: batchStrategy, count: requestCount, concurrency, mode: workerMode });
    setBatchResult(
      `Пакет виконано — ${res.successfulRequests}/${res.totalRequests} успішно · сер. ${res.averageLatency.toFixed(1)} мс`,
    );
  }

  async function handleExperiment() {
    const report = await experiment.mutateAsync({
      repetitions: experimentRepetitions,
      requestsPerStrategy: experimentRequests,
      concurrency,
      mode: workerMode,
    });
    setExperimentReport(report);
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
    updateScenario.isPending ||
    experiment.isPending;
  const { bestExperimentSummary, worstExperimentSummary } = useMemo(() => {
    const summaries = experimentReport?.summary ?? [];

    if (summaries.length === 0) {
      return { bestExperimentSummary: null, worstExperimentSummary: null };
    }

    return {
      bestExperimentSummary: summaries.reduce((best, current) =>
        current.qualityScore.mean > best.qualityScore.mean ? current : best,
      ),
      worstExperimentSummary: summaries.reduce((worst, current) =>
        current.qualityScore.mean < worst.qualityScore.mean ? current : worst,
      ),
    };
  }, [experimentReport]);

  const updateScenarioSetting = <K extends keyof WorkerScenarioSettings>(
    key: K,
    value: WorkerScenarioSettings[K],
  ) => {
    setScenarioSettings((current) => ({ ...current, [key]: value }));
  };

  return (
    <Card title="Панель керування" subtitle="Запускайте експерименти та керуйте балансувальником">
      <section className="mb-4 rounded-xl border border-blue-200 bg-blue-50/60 p-4 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-sm text-blue-700">⚙</span>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-gray-900">Спільні параметри запуску</h3>
            <p className="mt-1 text-xs leading-5 text-gray-500">
              Ці параметри використовуються для порівняння, пакетного запуску та усередненого експерименту.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className={labelClass}>
                Тип роботи вузла
                <select
                  value={workerMode}
                  onChange={(e) => setWorkerMode(e.target.value as WorkerMode)}
                  className={inputClass}
                >
                  {Object.values(WorkerMode).map((mode) => (
                    <option key={mode} value={mode}>{mode}</option>
                  ))}
                </select>
              </label>
              <label className={labelClass}>
                Паралельність
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={concurrency}
                  onChange={(e) => setConcurrency(Number(e.target.value))}
                  className={inputClass}
                />
              </label>
            </div>
          </div>
        </div>
      </section>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

        <section className={`${sectionClass} space-y-4`}>
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-sm text-blue-700">↔</span>
            <div>
              <h3 className={sectionTitleClass}>
            Порівняти всі стратегії
              </h3>
              <p className="mt-1 text-xs leading-5 text-gray-500">Швидке порівняння алгоритмів на одному наборі запитів.</p>
            </div>
          </div>
          <label className="block">
            <span className={labelClass}>Запитів на стратегію</span>
            <input
              type="number"
              min={1}
              max={100000}
              value={compareRequests}
              onChange={(e) => setCompareRequests(Number(e.target.value))}
              className={inputClass}
            />
          </label>
          <button
            onClick={handleCompare}
            disabled={busy}
            className={`${primaryButtonClass} flex items-center justify-center gap-2`}
          >
            {compare.isPending ? <Spinner size="sm" /> : null}
            {compare.isPending ? 'Виконується…' : '▶ Запустити порівняння'}
          </button>
          {compare.isSuccess && (
            <p className="text-xs text-green-600">Порівняння успішно завершено.</p>
          )}
          {compare.isError && (
            <p className="text-xs text-red-400">{getErrorMessage(compare.error)}</p>
          )}
        </section>

        <section className={`${sectionClass} space-y-4`}>
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-sm text-violet-700">⚡</span>
            <div>
              <h3 className={sectionTitleClass}>Виконати пакет</h3>
              <p className="mt-1 text-xs leading-5 text-gray-500">Перевірка однієї стратегії на заданій кількості запитів.</p>
            </div>
          </div>
          <label className="block">
            <span className={labelClass}>Стратегія</span>
            <select
              value={batchStrategy}
              onChange={(e) => setBatchStrategy(e.target.value)}
              className={inputClass}
            >
              {strategies.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={labelClass}>Кількість запитів</span>

            <input
              type="number"
              min={1}
              max={10000}
              value={requestCount}
              onChange={(e) => setRequestCount(Number(e.target.value))}
              className={inputClass}
            />
          </label>
          <button
            onClick={handleBatch}
            disabled={busy}
            className="w-full rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {batch.isPending ? <Spinner size="sm" /> : null}
            {batch.isPending ? 'Надсилається…' : '⚡ Виконати batch'}
          </button>
          {batchResult && <p className="text-xs text-green-400">{batchResult}</p>}
          {batch.isError && (
            <p className="text-xs text-red-400">{getErrorMessage(batch.error)}</p>
          )}
        </section>

        <section className={`${sectionClass} space-y-4`}>
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-sm text-emerald-700">✓</span>
            <div>
              <h3 className={sectionTitleClass}>Усереднений експеримент</h3>
              <p className="mt-1 text-xs leading-5 text-gray-500">
                Запуск кожної стратегії з повторенням і 95% довірчим інтервалом.
              </p>
            </div>
          </div>
          <label className="block">
            <span className={labelClass}>Кількість повторів</span>
            <input
              type="number"
              min={1}
              max={100}
              value={experimentRepetitions}
              onChange={(e) => setExperimentRepetitions(Number(e.target.value))}
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className={labelClass}>Запитів на стратегію</span>
            <input
              type="number"
              min={1}
              max={100000}
              value={experimentRequests}
              onChange={(e) => setExperimentRequests(Number(e.target.value))}
              className={inputClass}
            />
          </label>
          <button
            onClick={handleExperiment}
            disabled={busy}
            className={`${successButtonClass} flex items-center justify-center gap-2`}
          >
            {experiment.isPending ? <Spinner size="sm" /> : null}
            {experiment.isPending ? 'Експеримент виконується…' : '▶ Запустити експеримент'}
          </button>
          {experiment.isError && (
            <p className="text-xs text-red-400">{getErrorMessage(experiment.error)}</p>
          )}
        </section>

        <section className={`${sectionClass} space-y-4`}>
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-sm text-amber-700">⚙</span>
            <div>
              <h3 className={sectionTitleClass}>Обслуговування</h3>
              <p className="mt-1 text-xs leading-5 text-gray-500">Стан вузлів, сценарій деградації та очищення даних.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => healthChk.mutate()}
              disabled={busy}
              className={`${neutralButtonClass} flex items-center justify-center gap-2 px-2`}
            >
              {healthChk.isPending ? <Spinner size="sm" /> : null}
              {healthChk.isPending ? 'Перевірка…' : '♥ Стан'}
            </button>
            <button
              onClick={() => {
                if (!window.confirm('Скинути сценарій деградації вузлів-обробників?')) return;
                resetScenario.mutate();
              }}
              disabled={busy}
              className="w-full rounded-lg border border-amber-200 bg-amber-50 px-2 py-2.5 text-sm font-semibold text-amber-700 shadow-sm transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {resetScenario.isPending ? 'Скидання…' : '↺ Сценарій'}
            </button>
          </div>
          {resetScenario.isSuccess && (
            <p className="text-xs text-green-600">Сценарій деградації скинуто.</p>
          )}
          {resetScenario.isError && (
            <p className="text-xs text-red-400">{getErrorMessage(resetScenario.error)}</p>
          )}
          <details className="group rounded-lg border border-gray-200 bg-white">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 p-3 text-xs font-semibold text-gray-800">
              <span>Налаштування fast-вузла</span>
              <span className="text-gray-400 transition group-open:rotate-180">⌄</span>
            </summary>
            <div className="space-y-3 border-t border-gray-200 p-3">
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
                  onChange={(e) => updateScenarioSetting('enabled', e.target.checked)}
                />
                Увімкнути деградацію
              </label>
              <div className="grid grid-cols-2 gap-2">
                {scenarioNumberFields.map(([key, label, min]) => (
                  <label key={key} className="text-xs text-gray-500">
                    {label}
                    <input
                      type="number"
                      min={min}
                      value={scenarioSettings[key]}
                      onChange={(e) => updateScenarioSetting(
                        key,
                        Number(e.target.value),
                      )}
                      className={inputClass}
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
                  onChange={(e) => updateScenarioSetting('errorRate', Number(e.target.value))}
                  className="mt-2 w-full accent-amber-600"
                />
              </label>
              <button
                onClick={() => updateScenario.mutate(scenarioSettings)}
                disabled={busy}
                className="w-full rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {updateScenario.isPending ? 'Зберігається…' : 'Застосувати параметри'}
              </button>
              {updateScenario.isSuccess && (
                <p className="text-xs text-green-600">Параметри застосовано.</p>
              )}
              {updateScenario.isError && (
                <p className="text-xs text-red-400">{getErrorMessage(updateScenario.error)}</p>
              )}
            </div>
          </details>
          <button
            onClick={handleReset}
            disabled={busy}
            className="w-full flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 shadow-sm transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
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
      {experimentReport && (
        <div className="mt-6 space-y-5 border-t border-gray-200 pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-gray-900">Результат усередненого експерименту</h3>
              <p className="mt-1 text-xs text-gray-500">Порівняння середніх значень за всіма повторами.</p>
            </div>
            <p className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
              {experimentReport.configuration.repetitions} повторів ·{' '}
              {experimentReport.configuration.requestsPerStrategy} запитів ·{' '}
              режим {experimentReport.configuration.mode}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-xs text-left">
              <thead className="border-b border-gray-200 bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-2 py-2 font-medium">Стратегія</th>
                  <th className="px-2 py-2 font-medium">Сер. затримка</th>
                  <th className="px-2 py-2 font-medium">Успішність</th>
                  <th className="px-2 py-2 font-medium">Показник якості</th>
                </tr>
              </thead>
              <tbody>
                {experimentReport.summary.map((summary) => (
                  <tr
                    key={summary.strategy}
                    className={`border-b border-gray-100 ${
                      summary.strategy === bestExperimentSummary?.strategy
                        ? 'bg-emerald-50/60'
                        : summary.strategy === worstExperimentSummary?.strategy
                          ? 'bg-rose-50/60'
                          : ''
                    }`}
                  >
                    <td className="px-3 py-2.5 font-medium text-gray-700">
                      {summary.strategy}
                      {summary.strategy === bestExperimentSummary?.strategy && (
                        <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">Найкраща</span>
                      )}
                      {summary.strategy === worstExperimentSummary?.strategy && (
                        <span className="ml-2 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700">Найгірша</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-gray-600">
                      {summary.averageLatency.mean.toFixed(1)} ± {summary.averageLatency.confidenceInterval95.toFixed(1)} мс
                    </td>
                    <td className="px-3 py-2.5 text-gray-600">
                      {summary.successRate.mean.toFixed(1)}% ± {summary.successRate.confidenceInterval95.toFixed(1)}%
                    </td>
                    <td className="px-3 py-2.5 text-gray-600">
                      {summary.qualityScore.mean.toFixed(2)} ± {summary.qualityScore.confidenceInterval95.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-500">
            Формат: середнє ± 95% довірчий інтервал.
          </p>
        </div>
      )}
    </Card>
  );
}

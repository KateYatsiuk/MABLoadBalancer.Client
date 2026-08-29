import type { AggregateStats, ComparisonStats } from '../types/models';
import { formatAlgoName } from '../utils/colors';

interface Props {
  aggregate?: AggregateStats;
  comparison?: ComparisonStats;
  lastRefreshed?: Date;
}

function StatCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string | number;
  sub?: string;
  accent?: string;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 flex flex-col gap-1">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-bold ${accent ?? 'text-gray-900'}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400">{sub}</p>}
    </div>
  );
}

export function SummaryCards({ aggregate, comparison, lastRefreshed }: Props) {
  const best = comparison?.bestAlgorithm
    ? formatAlgoName(comparison.bestAlgorithm)
    : '—';

  const bestLatency = comparison?.bestAverageLatency
    ? `${comparison.bestAverageLatency.toFixed(1)} ms`
    : '—';

  const totalWorkers = aggregate?.totalWorkers ?? '—';
  const healthyWorkers = aggregate?.healthyWorkers ?? '—';
  const totalStrategies = aggregate?.totalStrategies ?? '—';

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <StatCard
        label="Найкращий алгоритм"
        value={best}
        sub={`Середня затримка: ${bestLatency}`}
        accent="text-amber-600"
      />
      <StatCard
        label="Протестовано алгоритмів"
        value={totalStrategies}
        sub={comparison ? new Date(comparison.comparisonTime).toLocaleTimeString() : undefined}
      />
      <StatCard
        label="Воркери"
        value={`${healthyWorkers} / ${totalWorkers}`}
        sub="справних / всього"
        accent={
          aggregate && aggregate.healthyWorkers < aggregate.totalWorkers
            ? 'text-amber-600'
            : 'text-green-600'
        }
      />
      <StatCard
        label="Останнє оновлення"
        value={lastRefreshed ? lastRefreshed.toLocaleTimeString() : '—'}
        sub="автооновлення при увімкненні"
      />
    </div>
  );
}

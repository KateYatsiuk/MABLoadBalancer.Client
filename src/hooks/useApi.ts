import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/apiClient';
import {
  WorkerMode,
  type ExperimentRequest,
  type WorkerScenarioSettings,
} from '../types/models';

export const QK = {
  comparison: ['comparison'] as const,
  aggregate: ['aggregate'] as const,
  workers: ['workers'] as const,
  strategies: ['strategies'] as const,
  strategyStats: (s: string) => ['stats', s] as const,
};

export function useComparisonStats(autoRefresh = false) {
  return useQuery({
    queryKey: QK.comparison,
    queryFn: api.stats.getComparison,
    refetchInterval: autoRefresh ? 5_000 : false,
    staleTime: 1_000,
  });
}

export function useAggregateStats(autoRefresh = false) {
  return useQuery({
    queryKey: QK.aggregate,
    queryFn: api.stats.getAggregate,
    refetchInterval: autoRefresh ? 5_000 : false,
    staleTime: 1_000,
  });
}

export function useWorkers(autoRefresh = false) {
  return useQuery({
    queryKey: QK.workers,
    queryFn: api.loadbalancer.getWorkers,
    refetchInterval: autoRefresh ? 5_000 : false,
  });
}

export function useStrategies() {
  return useQuery({
    queryKey: QK.strategies,
    queryFn: api.loadbalancer.getStrategies,
    staleTime: 60_000,
  });
}

export function useStrategyStats(strategy: string) {
  return useQuery({
    queryKey: QK.strategyStats(strategy),
    queryFn: () => api.stats.getByStrategy(strategy),
    enabled: !!strategy,
  });
}

export function useCompareStrategies() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      requestsPerStrategy,
      concurrency,
      mode,
    }: {
      requestsPerStrategy: number;
      concurrency: number;
      mode: WorkerMode;
    }) => api.loadbalancer.compareStrategies(requestsPerStrategy, concurrency, mode),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.comparison });
      qc.invalidateQueries({ queryKey: QK.aggregate });
      qc.invalidateQueries({ queryKey: QK.workers });
    },
  });
}

export function useRunExperiment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (request: ExperimentRequest) => api.loadbalancer.runExperiment(request),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.comparison });
      qc.invalidateQueries({ queryKey: QK.aggregate });
      qc.invalidateQueries({ queryKey: QK.workers });
    },
  });
}

export function useExecuteBatch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      strategy,
      count,
      concurrency,
      mode,
    }: {
      strategy: string;
      count: number;
      concurrency: number;
      mode: WorkerMode;
    }) => api.loadbalancer.executeBatch(strategy, count, concurrency, mode),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QK.comparison });
      qc.invalidateQueries({ queryKey: QK.aggregate });
    },
  });
}

export function useResetStats() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.loadbalancer.reset,
    onSuccess: () => qc.invalidateQueries(),
  });
}


export function useWorkerScenario(poll = false) {
  return useQuery({
    queryKey: ['worker-scenario'],
    queryFn: api.loadbalancer.getScenario,
    refetchInterval: poll ? 2_000 : false,
  });
}

export function useUpdateWorkerScenario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (settings: WorkerScenarioSettings) => api.loadbalancer.updateScenario(settings),
    onSuccess: (status) => qc.setQueryData(['worker-scenario'], status),
  });
}

export function useResetScenario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.loadbalancer.resetScenario,
    onSuccess: () => qc.invalidateQueries(),
  });
}

export function useHealthCheck() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.loadbalancer.healthCheck,
    onSuccess: () => qc.invalidateQueries({ queryKey: QK.workers }),
  });
}

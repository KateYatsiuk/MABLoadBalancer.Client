import axios, { type AxiosInstance, type AxiosError } from 'axios';
import {
  type LoadBalancerStats,
  type ComparisonStats,
  type WorkerNode,
  type BatchResponse,
  type AggregateStats,
  type RequestResult,
  WorkerMode,
  type WorkerScenarioSettings,
  type WorkerScenarioStatus,
  type ExperimentRequest,
  type ExperimentReport,
} from '../types/models';

const BASE_URL = 'http://localhost:5050/api';

const http: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 60_000,
});

http.interceptors.response.use(
  (res) => res,
  (error: AxiosError<{ error?: string }>) => {
    const message =
      error.response?.data?.error ??
      error.message ??
      'An unexpected error occurred';
    // Re-throw a plain Error so React Query can surface it cleanly
    return Promise.reject(new Error(message));
  },
);

export const api = {
  loadbalancer: {
    executeRequest: (strategy = 'epsilon-greedy-01', mode=WorkerMode.Simple) =>
      http
        .post<RequestResult>('/loadbalancer/request', null, { params: { strategy, mode } })
        .then((r) => r.data),

    executeBatch: (strategy = 'epsilon-greedy-01', count = 100, concurrency = 10, mode=WorkerMode.Simple) =>
      http
        .post<BatchResponse>('/loadbalancer/batch', null, {
          params: { strategy, count, concurrency, mode },
        })
        .then((r) => r.data),

    compareStrategies: (requestsPerStrategy = 100, concurrency = 10, mode=WorkerMode.Simple) =>
      http
        .post<ComparisonStats>('/loadbalancer/compare', null, {
          params: { requestsPerStrategy, concurrency, mode },
        })
        .then((r) => r.data),

    runExperiment: (request: ExperimentRequest) =>
      http
        .post<ExperimentReport>('/loadbalancer/experiment', request, { timeout: 15 * 60_000 })
        .then((r) => r.data),

    getStrategies: () =>
      http.get<string[]>('/loadbalancer/strategies').then((r) => r.data),

    getWorkers: () =>
      http.get<WorkerNode[]>('/loadbalancer/workers').then((r) => r.data),

    reset: () =>
      http.post<void>('/loadbalancer/reset').then(() => undefined),

    resetScenario: () =>
      http.post<void>('/loadbalancer/reset-scenario').then(() => undefined),

    getScenario: () =>
      http.get<WorkerScenarioStatus>('/loadbalancer/scenario').then((r) => r.data),

    updateScenario: (settings: WorkerScenarioSettings) =>
      http.put<WorkerScenarioStatus>('/loadbalancer/scenario', settings).then((r) => r.data),

    healthCheck: () =>
      http.post<void>('/loadbalancer/health-check').then(() => undefined),
  },

  stats: {
    getByStrategy: (strategy: string) =>
      http.get<LoadBalancerStats>(`/stats/${strategy}`).then((r) => r.data),

    getComparison: () =>
      http.get<ComparisonStats>('/stats/comparison').then((r) => r.data),

    getAggregate: () =>
      http.get<AggregateStats>('/stats/aggregate').then((r) => r.data),
  },
};

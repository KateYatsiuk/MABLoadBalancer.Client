export interface WorkerStats {
  workerId: string;
  workerName: string;
  requestCount: number;
  successCount: number;
  failureCount: number;
  averageLatency: number;
  averageReward: number;
  totalReward: number;
  selectionPercentage: number;
  isHealthy: boolean;
}

export interface LoadBalancerStats {
  algorithmName: string;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageLatency: number;
  minLatency: number;
  maxLatency: number;
  totalReward: number;
  averageReward: number;
  startTime: string;
  lastUpdateTime: string;
  workerStatistics: Record<string, WorkerStats>;
  /** Computed server-side: successfulRequests / totalRequests * 100 */
  successRate: number;
  /** Evaluation metric: success rate multiplied by inverse latency */
  qualityScore: number;
  uptime: string;
}

export interface ComparisonStats {
  algorithmStats: Record<string, LoadBalancerStats>;
  bestAlgorithm: string;
  bestAverageLatency: number;
  bestQualityScore: number;
  comparisonTime: string;
}

export interface WorkerNode {
  id: string;
  endpoint: string;
  name: string;
  pullCount: number;
  totalReward: number;
  averageReward: number;
  averageLatency: number;
  successCount: number;
  failureCount: number;
  successRate: number;
  isHealthy: boolean;
  lastHealthCheck: string;
}

export enum WorkerMode {
  Simple = 'Simple',
  Risky = 'Risky',
  Compute = 'Compute',
}

export interface RequestResult {
  requestId: string;
  workerId: string;
  workerName: string;
  success: boolean;
  latencyMs: number;
  reward: number;
  timestamp: string;
  errorMessage?: string;
  responseData?: unknown;
}

export interface BatchResponse {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageLatency: number;
  statistics: LoadBalancerStats;
  results: RequestResult[];
}

export interface StrategyOverview {
  name: string;
  totalRequests: number;
  averageLatency: number;
  successRate: number;
}

export interface AggregateStats {
  totalWorkers: number;
  healthyWorkers: number;
  totalStrategies: number;
  strategyStats: Record<string, StrategyOverview>;
}

/** Flat entry used by comparison charts */
export interface AlgorithmChartEntry {
  algorithm: string;
  avgLatency: number;
  minLatency: number;
  maxLatency: number;
  totalReward: number;
  avgReward: number;
  successRate: number;
  totalRequests: number;
  isBest: boolean;
}


export interface WorkerScenarioSettings {
  enabled: boolean;
  startRequest: number;
  endRequest: number;
  minDelay: number;
  maxDelay: number;
  errorRate: number;
}

export interface WorkerScenarioStatus {
  settings: WorkerScenarioSettings;
  riskyRequestCount: number;
  phase: string;
}

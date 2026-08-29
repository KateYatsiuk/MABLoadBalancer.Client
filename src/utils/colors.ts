export const ALGO_COLORS: Record<string, string> = {
  'epsilon-greedy-01': '#3b82f6', // blue-500
  'epsilon-greedy-02': '#a855f7', // purple-500
  ucb: '#22c55e',                 // green-500
  'thompson': '#f59e0b', // amber-500
  'round-robin': '#ef4444',       // cyan-500
  random: '#ec4899',              // pink-500
};

const FALLBACK_COLORS = [
  '#3b82f6', '#8b5cf6', '#22c55e', '#f59e0b',
  '#ef4444', '#06b6d4', '#ec4899', '#84cc16',
];

export function getAlgoColor(name: string, index: number): string {
  return ALGO_COLORS[name.toLowerCase()] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

export function formatAlgoName(key: string): string {
  const map: Record<string, string> = {
    'epsilon-greedy-01': 'ε-жадібний (ε=0.1)',
    'epsilon-greedy-02': 'ε-жадібний (ε=0.2)',
    ucb: 'UCB',
    'thompson': 'Вибірка Томпсона',
    'round-robin': 'Round-robin',
    random: 'Random',
  };
  return map[key.toLowerCase()] ?? key;
}

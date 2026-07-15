// Level 0-4 -> heatmap square color, dark grey (no activity) to bright green (high activity)
export const LEVEL_COLORS = [
  '#161b17', // 0 - no activity
  '#0e3b23', // 1 - low
  '#1b6b3a', // 2 - medium-low
  '#2fae5c', // 3 - medium-high
  '#39ff88', // 4 - high
];

export const levelColor = (level) => LEVEL_COLORS[Math.min(level, 4)] || LEVEL_COLORS[0];

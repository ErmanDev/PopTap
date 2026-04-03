/** Level 1 = scores 0–9, then +1 level every 10 points, capped at 10. */
export const MAX_LEVEL = 10;
export const SCORE_PER_LEVEL = 10;

export function levelFromScore(score: number): number {
  return Math.min(MAX_LEVEL, Math.floor(score / SCORE_PER_LEVEL) + 1);
}

/**
 * Spawn delay (ms after resolving a target), visibility window, and target size.
 * Anchored at L1 / L5 / L10 per design; intermediate levels interpolated.
 */
export function getLevelTiming(level: number): {
  spawnDelayMs: number;
  visibleMs: number;
  diameter: number;
} {
  const idx = Math.min(MAX_LEVEL, Math.max(1, level)) - 1;
  const spawnDelays = [1200, 1050, 950, 850, 700, 600, 525, 475, 425, 400];
  const visibleTimes = [1000, 900, 800, 700, 600, 525, 450, 375, 325, 300];
  return {
    spawnDelayMs: spawnDelays[idx],
    visibleMs: visibleTimes[idx],
    diameter: Math.max(44, Math.round(78 - idx * 2.8)),
  };
}

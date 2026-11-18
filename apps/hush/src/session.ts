/**
 * Hush session statistics — pure functions, unit-tested.
 * A session tracks live noise levels and derives: average, peak,
 * quiet percentage, current quiet streak and best streak.
 */

export interface SessionStats {
  startedAt: number;
  lastAt: number;
  samples: number;
  sum: number;
  peak: number;
  quietMs: number;
  totalMs: number;
  overMs: number;
  currentStreakMs: number;
  bestStreakMs: number;
}

export interface SessionSummary {
  durationSec: number;
  avg: number;
  peak: number;
  quietPct: number;
  bestStreakSec: number;
  overPct: number;
}

export function createSession(now: number): SessionStats {
  return {
    startedAt: now,
    lastAt: now,
    samples: 0,
    sum: 0,
    peak: 0,
    quietMs: 0,
    totalMs: 0,
    overMs: 0,
    currentStreakMs: 0,
    bestStreakMs: 0,
  };
}

/** Feed one level sample. `dtMs` is the time since the previous sample. */
export function recordLevel(
  stats: SessionStats,
  level: number,
  quietThreshold: number,
  now: number,
  dtMs: number,
): SessionStats {
  const quiet = level < quietThreshold;
  const currentStreakMs = quiet ? stats.currentStreakMs + dtMs : 0;
  return {
    ...stats,
    lastAt: now,
    samples: stats.samples + 1,
    sum: stats.sum + level,
    peak: Math.max(stats.peak, level),
    quietMs: stats.quietMs + (quiet ? dtMs : 0),
    totalMs: stats.totalMs + dtMs,
    overMs: stats.overMs + (quiet ? 0 : dtMs),
    currentStreakMs,
    bestStreakMs: Math.max(stats.bestStreakMs, currentStreakMs),
  };
}

export function summarize(stats: SessionStats): SessionSummary {
  return {
    durationSec: Math.round(stats.totalMs / 1000),
    avg: stats.samples === 0 ? 0 : stats.sum / stats.samples,
    peak: stats.peak,
    quietPct: stats.totalMs === 0 ? 0 : (stats.quietMs / stats.totalMs) * 100,
    bestStreakSec: Math.round(stats.bestStreakMs / 1000),
    overPct: stats.totalMs === 0 ? 0 : (stats.overMs / stats.totalMs) * 100,
  };
}

export function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

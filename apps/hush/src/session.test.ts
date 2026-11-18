import { describe, expect, it } from 'vitest';
import { createSession, formatDuration, recordLevel, summarize } from './session';

describe('Hush session stats', () => {
  it('a fully quiet session is 100% quiet with a full-length streak', () => {
    let s = createSession(0);
    for (let t = 100; t <= 5000; t += 100) s = recordLevel(s, 0.01, 0.05, t, 100);
    const sum = summarize(s);
    expect(sum.quietPct).toBeCloseTo(100, 6);
    expect(sum.bestStreakSec).toBe(5);
    expect(sum.avg).toBeCloseTo(0.01, 9);
  });

  it('a loud sample breaks the streak but the best streak is kept', () => {
    let s = createSession(0);
    for (let t = 100; t <= 2000; t += 100) s = recordLevel(s, 0.01, 0.05, t, 100);
    s = recordLevel(s, 0.5, 0.05, 2100, 100);
    expect(s.currentStreakMs).toBe(0);
    expect(s.bestStreakMs).toBe(2000);
    expect(summarize(s).quietPct).toBeLessThan(100);
  });

  it('peak tracks the loudest sample', () => {
    let s = createSession(0);
    s = recordLevel(s, 0.1, 0.05, 100, 100);
    s = recordLevel(s, 0.7, 0.05, 200, 100);
    s = recordLevel(s, 0.2, 0.05, 300, 100);
    expect(summarize(s).peak).toBeCloseTo(0.7, 9);
  });

  it('formatDuration renders minutes and seconds', () => {
    expect(formatDuration(45)).toBe('45s');
    expect(formatDuration(125)).toBe('2m 5s');
  });
});

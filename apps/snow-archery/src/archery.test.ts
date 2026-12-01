import { describe, expect, it } from 'vitest';
import {
  ARROWS_PER_ROUND,
  WIND_BONUS,
  aimFromDrag,
  createGame,
  fireArrow,
  nudgeAim,
  ringFor,
  startNextLevel,
  targetYAt,
  windLabel,
  type GameState,
} from './archery';

const rng0 = () => 0; // gust = 0.6·wind, jitter = −0.6 on both axes
const rng1 = () => 1; // gust = 1.4·wind, jitter = +0.6 on both axes

/** A calm range with a big, known target for geometry tests. */
function base(over: Partial<GameState> = {}): GameState {
  const g = createGame();
  return {
    ...g,
    wind: 0,
    target: { cx: 60, cy: 27, radius: 8, stand: 'tree' },
    aim: { x: 60, y: 27 },
    ...over,
  };
}

describe('touch drag mapping', () => {
  it('press point is the aim; no drag is no power', () => {
    const m = aimFromDrag(30, 20, 30, 20);
    expect(m.aimX).toBe(30);
    expect(m.aimY).toBe(20);
    expect(m.power).toBe(0);
  });

  it('drag distance maps linearly to power, capped at 1', () => {
    expect(aimFromDrag(10, 10, 10, 30).power).toBeCloseTo(0.5); // 20 units
    expect(aimFromDrag(10, 10, 50, 10).power).toBe(1); // 40 units
    expect(aimFromDrag(10, 10, 90, 10).power).toBe(1); // capped
  });

  it('a negligible drag does not fire', () => {
    const g = fireArrow(base(), 0.01, 0, rng0);
    expect(g.shots).toHaveLength(0);
    expect(g.arrowsLeft).toBe(ARROWS_PER_ROUND);
  });

  it('arrow keys nudge the aim, clamped to the board', () => {
    let g = base({ aim: { x: 50, y: 30 } });
    g = nudgeAim(g, 1, 1);
    expect(g.aim).toEqual({ x: 51, y: 31 });
    g = nudgeAim(g, -100, 100);
    expect(g.aim).toEqual({ x: 0, y: 60 });
  });
});

describe('ring scoring', () => {
  it('rings by distance from the target centre', () => {
    expect(ringFor(1, 8)).toBe(10);
    expect(ringFor(2, 8)).toBe(8);
    expect(ringFor(5, 8)).toBe(6);
    expect(ringFor(7, 8)).toBe(4);
    expect(ringFor(9, 8)).toBe(0);
  });

  it('a dead-centre aim on a calm range is a bullseye', () => {
    const g = fireArrow(base(), 1, 0, rng0);
    expect(g.shots[0].ring).toBe(10);
    expect(g.score).toBe(10);
  });

  it('an aim off to the side scores the outer ring', () => {
    // 2.5 units right of centre; jitter −0.6 → 1.9 off centre → ring 8.
    const g = fireArrow(base({ aim: { x: 62.5, y: 27 } }), 1, 0, rng0);
    expect(g.shots[0].ring).toBe(8);
  });

  it('an aim far off the target misses for 0', () => {
    const g = fireArrow(base({ aim: { x: 80, y: 27 } }), 1, 0, rng0);
    expect(g.shots[0].ring).toBe(0);
    expect(g.score).toBe(0);
  });
});

describe('wind drift', () => {
  it('a right wind pushes the impact right of the aim', () => {
    const g = fireArrow(base({ wind: 0.3 }), 1, 0, rng0);
    expect(g.shots[0].impactX).toBeGreaterThan(g.shots[0].aimX);
  });

  it('a left wind pushes the impact left of the aim', () => {
    const g = fireArrow(base({ wind: -0.3 }), 1, 0, rng0);
    expect(g.shots[0].impactX).toBeLessThan(g.shots[0].aimX);
  });

  it('a weaker draw drifts more than a full-power arrow', () => {
    const strong = fireArrow(base({ wind: 0.3 }), 1, 0, rng0).shots[0];
    const weak = fireArrow(base({ wind: 0.3 }), 0.3, 0, rng0).shots[0];
    const driftStrong = Math.abs(strong.impactX - strong.aimX);
    const driftWeak = Math.abs(weak.impactX - weak.aimX);
    expect(driftWeak).toBeGreaterThan(driftStrong);
  });

  it('aiming upwind into a real gust earns the wind-compensation bonus', () => {
    // Wind 0.3 → gust 0.18. Aim 4 units upwind (x = 56) of centre 60:
    // drift 3.96 + jitter −0.6 → 1.64 off centre → bullseye, bonus applies.
    const g = fireArrow(base({ wind: 0.3, aim: { x: 56, y: 27 } }), 1, 0, rng0);
    expect(g.shots[0].windBonus).toBe(WIND_BONUS);
    expect(g.score).toBe(10 + WIND_BONUS);
  });

  it('aiming downwind earns no wind bonus', () => {
    const g = fireArrow(base({ wind: 0.3, aim: { x: 64, y: 27 } }), 1, 0, rng0);
    expect(g.shots[0].windBonus).toBe(0);
  });

  it('no bonus on a calm range', () => {
    const g = fireArrow(base({ aim: { x: 56, y: 27 } }), 1, 0, rng0);
    expect(g.shots[0].windBonus).toBe(0);
  });
});

describe('combo multiplier', () => {
  it('consecutive bullseyes multiply the ring points', () => {
    const first = fireArrow(base({ bullseyeStreak: 0 }), 1, 0, rng0);
    expect(first.shots[0].multiplier).toBe(1);
    const second = fireArrow(base({ bullseyeStreak: 2 }), 1, 0, rng0);
    expect(second.shots[0].multiplier).toBeCloseTo(1.5);
    expect(second.score).toBe(15);
  });

  it('the combo caps at ×2', () => {
    const g = fireArrow(base({ bullseyeStreak: 10 }), 1, 0, rng0);
    expect(g.shots[0].multiplier).toBe(2);
    expect(g.score).toBe(20);
  });

  it('a miss resets the streak, a bullseye extends it', () => {
    const hit = fireArrow(base({ bullseyeStreak: 3 }), 1, 0, rng0);
    expect(hit.bullseyeStreak).toBe(4);
    const miss = fireArrow(base({ aim: { x: 80, y: 27 }, bullseyeStreak: 3 }), 1, 0, rng0);
    expect(miss.bullseyeStreak).toBe(0);
    expect(miss.shots[0].multiplier).toBeCloseTo(1.75); // multiplier uses the streak BEFORE the shot
  });
});

describe('moving targets', () => {
  it('oscillates around the base height with the period', () => {
    const t = { cx: 60, cy: 27, radius: 5, stand: 'tree' as const, moving: { amplitude: 5, periodMs: 4000 } };
    expect(targetYAt(t, 0)).toBeCloseTo(27);
    expect(targetYAt(t, 1000)).toBeCloseTo(32);
    expect(targetYAt(t, 2000)).toBeCloseTo(27);
    expect(targetYAt(t, 3000)).toBeCloseTo(22);
  });

  it('the impact is scored against where the target will be at impact time', () => {
    const moving = { cx: 60, cy: 27, radius: 8, stand: 'tree' as const, moving: { amplitude: 5, periodMs: 4000 } };
    // Aim y 28, jitter −0.6 → impact y ≈ 27.4.
    // Fire at t=1500 → impact t=1950 → target y ≈ 27.39 → bullseye.
    const good = fireArrow(base({ target: moving, aim: { x: 60, y: 28 } }), 1, 1500, rng0);
    expect(good.shots[0].ring).toBe(10);
    // Fire at t=1000 → impact t=1450 → target y ≈ 30.79 → 4.4 off → ring 6.
    const late = fireArrow(base({ target: moving, aim: { x: 60, y: 27 } }), 1, 1000, rng0);
    expect(late.shots[0].ring).toBe(6);
  });
});

describe('rounds and win/lose', () => {
  it('three arrows finish the level on a level-clear screen', () => {
    let g = base();
    g = fireArrow(g, 1, 0, rng0);
    g = fireArrow(g, 1, 1000, rng0);
    g = fireArrow(g, 1, 2000, rng0);
    expect(g.phase).toBe('levelClear');
    expect(g.level).toBe(1);
    expect(g.arrowsLeft).toBe(0);
  });

  it('startNextLevel rolls the next, harder round', () => {
    let g = base();
    for (let i = 0; i < 3; i++) g = fireArrow(g, 1, i * 100, rng0);
    const next = startNextLevel(g, () => 0.5);
    expect(next.phase).toBe('playing');
    expect(next.level).toBe(2);
    expect(next.arrowsLeft).toBe(ARROWS_PER_ROUND);
  });

  it('finishing level 3 at/above 90 wins, below loses', () => {
    const atEdge = base({ level: 3, arrowsLeft: 1, score: 80, bullseyeStreak: 0 });
    expect(fireArrow(atEdge, 1, 0, rng0).phase).toBe('won'); // 80 + 10 = 90

    const below = base({ level: 3, arrowsLeft: 1, score: 80, aim: { x: 80, y: 27 } });
    expect(fireArrow(below, 1, 0, rng0).phase).toBe('lost'); // 80 + 0 = 80
  });

  it('a mid-round of level 3 does not end the game', () => {
    const g = base({ level: 3, arrowsLeft: 3, score: 50 });
    const after = fireArrow(g, 1, 0, rng0);
    expect(after.phase).toBe('playing');
    expect(after.arrowsLeft).toBe(2);
  });

  it('after the game ends, input changes nothing', () => {
    const done = base({ level: 3, arrowsLeft: 1, score: 85, phase: 'won' as const });
    expect(fireArrow(done, 1, 0, rng0)).toBe(done);
    expect(nudgeAim({ ...done, phase: 'lost' as const }, 1, 1).score).toBe(85);
  });

  it('windLabel renders direction and strength', () => {
    expect(windLabel(0)).toBe('calm');
    expect(windLabel(0.4)).toBe('→→→');
    expect(windLabel(-0.2)).toBe('←←');
  });
});

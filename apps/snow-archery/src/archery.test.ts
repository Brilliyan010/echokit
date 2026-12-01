import { describe, expect, it } from 'vitest';
import {
  ARROWS_PER_ROUND,
  AIM_MAX_X,
  AIM_MAX_Y,
  EYE_Y,
  MIN_POWER,
  WIND_BONUS,
  clampAim,
  createGame,
  fireArrow,
  nudgeAim,
  powerFromHold,
  ringFor,
  startNextLevel,
  targetYAt,
  windLabel,
  type GameState,
} from './archery';
import { makeView, project, screenToPlane } from './scene3d';

const rng0 = () => 0; // gust = 0.6·wind, scatter = −0.35 on both axes
const rng1 = () => 1; // gust = 1.4·wind, scatter = +0.35 on both axes

/** A calm range with a big, known target (front view, plane at z = 30). */
function base(over: Partial<GameState> = {}): GameState {
  const g = createGame();
  return {
    ...g,
    wind: 0,
    target: { cx: 0, cy: 15, radius: 6, z: 30, stand: 'tree' },
    aim: { x: 0, y: 15 },
    ...over,
  };
}

describe('front-view control mapping', () => {
  it('draw power ramps with hold time, capped at 1', () => {
    expect(powerFromHold(0)).toBe(0);
    expect(powerFromHold(400)).toBeCloseTo(0.5);
    expect(powerFromHold(800)).toBe(1);
    expect(powerFromHold(5000)).toBe(1);
  });

  it('aims are clamped to the reachable plane', () => {
    expect(clampAim(99, 99)).toEqual({ x: AIM_MAX_X, y: AIM_MAX_Y });
    expect(clampAim(-99, -5)).toEqual({ x: -30, y: 1 });
    expect(clampAim(3, 17)).toEqual({ x: 3, y: 17 });
  });

  it('a release without a real draw does not fire', () => {
    const g = fireArrow(base(), MIN_POWER - 0.01, 0, rng0);
    expect(g.shots).toHaveLength(0);
    expect(g.arrowsLeft).toBe(ARROWS_PER_ROUND);
  });

  it('arrow keys nudge the aim in plane units, clamped', () => {
    let g = base({ aim: { x: 0, y: 15 } });
    g = nudgeAim(g, 0.5, 0.5);
    expect(g.aim).toEqual({ x: 0.5, y: 15.5 });
    g = nudgeAim(g, 100, 100);
    expect(g.aim).toEqual({ x: AIM_MAX_X, y: AIM_MAX_Y });
  });
});

describe('perspective projection', () => {
  it('a farther target renders smaller, perspective-correct', () => {
    const v = makeView(400, 300, 0);
    const near = project(v, 0, 15, 30);
    const far = project(v, 0, 15, 60);
    expect(far.s).toBeCloseTo(near.s / 2); // scale = f/z halves with 2× distance
    // lateral offset likewise compresses
    const a = project(v, 6, 15, 30);
    const b = project(v, 6, 15, 60);
    expect(a.sx - v.w / 2).toBeCloseTo(2 * (b.sx - v.w / 2));
  });

  it('screenToPlane inverts project at the target depth', () => {
    const v = makeView(400, 300, 0);
    const zT = 45;
    const p = project(v, 3, 17, zT);
    const back = screenToPlane(v, zT, p.sx, p.sy);
    expect(back.x).toBeCloseTo(3, 6);
    expect(back.y).toBeCloseTo(17, 6);
  });

  it('eye-height points project onto the horizon regardless of depth', () => {
    const v = makeView(400, 300, 0);
    for (const z of [10, 30, 60]) {
      expect(project(v, 4, EYE_Y, z).sy).toBeCloseTo(v.horizonY, 6);
    }
  });
});

describe('ring scoring', () => {
  it('rings by radial distance from the target centre', () => {
    expect(ringFor(1, 6)).toBe(10);
    expect(ringFor(2.5, 6)).toBe(8);
    expect(ringFor(4, 6)).toBe(6);
    expect(ringFor(5.5, 6)).toBe(4);
    expect(ringFor(6.5, 6)).toBe(0);
  });

  it('a dead-centre aim on a calm range is a bullseye', () => {
    const g = fireArrow(base(), 1, 0, rng0);
    expect(g.shots[0].ring).toBe(10);
    expect(g.score).toBe(10);
  });

  it('an aim off to the side scores the 8 ring', () => {
    // 2.2 right of centre; scatter −0.35 → ~1.9 off centre → ring 8.
    const g = fireArrow(base({ aim: { x: 2.2, y: 15 } }), 1, 0, rng0);
    expect(g.shots[0].ring).toBe(8);
  });

  it('an aim far off the target misses for 0', () => {
    const g = fireArrow(base({ aim: { x: 12, y: 15 } }), 1, 0, rng0);
    expect(g.shots[0].ring).toBe(0);
    expect(g.score).toBe(0);
  });
});

describe('wind drift on the plane', () => {
  it('a right wind pushes the impact right of the aim', () => {
    const g = fireArrow(base({ wind: 0.3 }), 1, 0, rng0);
    expect(g.shots[0].impactX).toBeGreaterThan(g.shots[0].aimX);
  });

  it('a left wind pushes the impact left of the aim', () => {
    const g = fireArrow(base({ wind: -0.3 }), 1, 0, rng0);
    expect(g.shots[0].impactX).toBeLessThan(g.shots[0].aimX);
  });

  it('a rushed, weak draw drifts more than a full-power arrow', () => {
    const strong = fireArrow(base({ wind: 0.3 }), 1, 0, rng0).shots[0];
    const weak = fireArrow(base({ wind: 0.3 }), 0.3, 0, rng0).shots[0];
    expect(Math.abs(weak.impactX - weak.aimX)).toBeGreaterThan(
      Math.abs(strong.impactX - strong.aimX),
    );
  });

  it('aiming upwind into a real gust earns the wind-compensation bonus', () => {
    // Wind 0.3 → gust 0.18, drift 1.44 at full power. Aim 2 upwind (x = −2):
    // impact −0.91 → ~0.97 off centre → bullseye, bonus applies.
    const g = fireArrow(base({ wind: 0.3, aim: { x: -2, y: 15 } }), 1, 0, rng0);
    expect(g.shots[0].windBonus).toBe(WIND_BONUS);
    expect(g.score).toBe(10 + WIND_BONUS);
  });

  it('aiming downwind earns no wind bonus', () => {
    const g = fireArrow(base({ wind: 0.3, aim: { x: 2, y: 15 } }), 1, 0, rng0);
    expect(g.shots[0].windBonus).toBe(0);
  });

  it('no bonus on a calm range', () => {
    const g = fireArrow(base({ aim: { x: -2, y: 15 } }), 1, 0, rng0);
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
    const miss = fireArrow(base({ aim: { x: 12, y: 15 }, bullseyeStreak: 3 }), 1, 0, rng0);
    expect(miss.bullseyeStreak).toBe(0);
    expect(miss.shots[0].multiplier).toBeCloseTo(1.75); // uses the streak BEFORE the shot
  });
});

describe('moving targets (level 3)', () => {
  it('oscillates around the base height with the period', () => {
    const t = { cx: 0, cy: 15, radius: 4, z: 60, stand: 'tree' as const, moving: { amplitude: 1.5, periodMs: 4000 } };
    expect(targetYAt(t, 0)).toBeCloseTo(15);
    expect(targetYAt(t, 1000)).toBeCloseTo(16.5);
    expect(targetYAt(t, 2000)).toBeCloseTo(15);
    expect(targetYAt(t, 3000)).toBeCloseTo(13.5);
  });

  it('the impact is scored against where the target will be at impact time', () => {
    const moving = { cx: 0, cy: 15, radius: 6, z: 60, stand: 'tree' as const, moving: { amplitude: 1.5, periodMs: 4000 } };
    // Aim y 16, scatter −0.35 → impact y 15.65.
    // Release t=0 → impact t=600 → target y ≈ 16.21 → 0.56 off → bullseye.
    const good = fireArrow(base({ target: moving, aim: { x: 0, y: 16 } }), 1, 0, rng0);
    expect(good.shots[0].ring).toBe(10);
    // Release t=1000 → impact t=1600 → target y ≈ 15.88; aim y 15 → impact y
    // 14.65 → 1.23 off → 8 ring (the target has moved up past the arrow).
    const late = fireArrow(base({ target: moving, aim: { x: 0, y: 15 } }), 1, 1000, rng0);
    expect(late.shots[0].ring).toBe(8);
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

  it('startNextLevel rolls the next, farther and smaller round', () => {
    let g = base();
    for (let i = 0; i < 3; i++) g = fireArrow(g, 1, i * 100, rng0);
    const next = startNextLevel(g, () => 0.5);
    expect(next.phase).toBe('playing');
    expect(next.level).toBe(2);
    expect(next.arrowsLeft).toBe(ARROWS_PER_ROUND);
    expect(next.target.radius).toBe(5);
    expect(next.target.z).toBe(45);
    expect(next.target.moving).toBeUndefined();
  });

  it('finishing level 3 at/above 90 wins, below loses', () => {
    const atEdge = base({ level: 3, arrowsLeft: 1, score: 80, bullseyeStreak: 0 });
    expect(fireArrow(atEdge, 1, 0, rng0).phase).toBe('won'); // 80 + 10 = 90

    const below = base({ level: 3, arrowsLeft: 1, score: 80, aim: { x: 12, y: 15 } });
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

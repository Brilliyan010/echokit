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
  makeRound,
  nudgeAim,
  powerFromHold,
  ringFor,
  startNextLevel,
  targetYAt,
  windLabel,
  type GameState,
} from './archery';
import {
  bowPose,
  createScene,
  drawScene,
  flightArrowSize,
  flightEase,
  flightZoomFactor,
  makeView,
  project,
  screenToPlane,
  spawnShotFx,
  type DrawParams,
} from './scene3d';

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

// ---------------------------------------------------------------------------
// Hand-fix regression tests (1 Dec 2026): the front-view 3D rework shipped
// three rendering faults, found on Brilliyan's phone playtest. The worst was
// a freeze: key={shakeKey} remounted the stage canvas on every scoring hit,
// the resize effect kept the OLD canvas, its ResizeObserver measured 0×0,
// the view became makeView(0, 0), and the sky loops (step v.w/N) spun
// forever — two renderer processes pinned at 60–84% CPU, DevTools dead.
// ---------------------------------------------------------------------------

/** Minimal canvas-2d stand-in: absorbs every call, records method names. */
function mockCtx(calls: string[] = []): CanvasRenderingContext2D {
  const grad = { addColorStop: () => {} };
  return new Proxy(
    {},
    {
      get: (_t, k: string) => {
        if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => grad;
        return (..._a: unknown[]) => {
          calls.push(k);
        };
      },
      set: () => true,
    },
  ) as unknown as CanvasRenderingContext2D;
}

function frameParams(over: Partial<DrawParams> = {}): DrawParams {
  return {
    t: 0,
    dt: 0.016,
    target: { cx: 0, cy: 15, radius: 6, z: 30, stand: 'tree' },
    targetY: 15,
    aim: null,
    power: 0,
    wind: 0,
    flight: null,
    fx: [],
    playing: true,
    ...over,
  };
}

describe('hand-fix: target stays fully on-canvas', () => {
  it('makeRound clamps the L1 target height so its top never clips', () => {
    const { target } = makeRound(1, () => 0.999);
    expect(target.cy).toBeLessThanOrEqual(17.2);
    expect(target.cy).toBeGreaterThanOrEqual(13);
  });

  it('worst-case target (max cy, max |cx|, L3 amplitude) fits at every level, phone viewports', () => {
    // 390×844 @ dpr 2 and 412×915 @ dpr 2.625 (capped to 2 in the app)
    for (const [w, h] of [
      [752, 563],
      [824, 618],
    ] as const) {
      const v = makeView(w, h, 0);
      for (const level of [1, 2, 3] as const) {
        const { target } = makeRound(level, () => 0.999);
        const R = (target.radius * v.f) / target.z;
        for (const cy of [target.cy, target.cy + (target.moving?.amplitude ?? 0)]) {
          const c = project(v, target.cx, cy, target.z);
          expect(c.sx - R).toBeGreaterThanOrEqual(0.02 * w);
          expect(c.sx + R).toBeLessThanOrEqual(0.98 * w);
          expect(c.sy - R).toBeGreaterThanOrEqual(0.02 * h);
          expect(c.sy + R).toBeLessThanOrEqual(0.98 * h);
        }
        for (const cx of [-3, 3]) {
          const c = project(v, cx, target.cy, target.z);
          expect(c.sx - R).toBeGreaterThanOrEqual(0.02 * w);
          expect(c.sx + R).toBeLessThanOrEqual(0.98 * w);
        }
      }
    }
  });
});

describe('hand-fix: arrow visibility floors', () => {
  it('in-flight arrow never shrinks below the floor, even at the far target', () => {
    const v = makeView(752, 563, 0);
    // raw perspective size at L3 (z = 60): 0.45·f/60 ≈ 4.4 backing px — invisible
    expect(flightArrowSize(v.f / 60, v.h)).toBeGreaterThanOrEqual(v.h * 0.06);
    expect(flightArrowSize(v.f / 30, v.h)).toBeGreaterThanOrEqual(v.h * 0.06);
    // near the bow the perspective size dominates the floor
    expect(flightArrowSize(v.f / 1.2, v.h)).toBeGreaterThan(v.h * 0.06);
  });
});

/** Canvas stand-in that records arc centres, ellipse centres, line start
 *  points, applied scale factors, and assigned stroke/fill styles. */
interface RecordedFrame {
  arcs: [number, number][];
  ellipses: [number, number][];
  lines: [number, number][];
  scales: number[];
  strokes: string[];
  fills: string[];
}

function freshRec(): RecordedFrame {
  return { arcs: [], ellipses: [], lines: [], scales: [], strokes: [], fills: [] };
}

function recordingCtx(rec: RecordedFrame) {
  const grad = { addColorStop: () => {} };
  return new Proxy(
    {},
    {
      get: (_t, k: string) => {
        if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => grad;
        if (k === 'arc')
          return (x: number, y: number, ..._rest: unknown[]) => {
            rec.arcs.push([x, y]);
          };
        if (k === 'ellipse')
          return (x: number, y: number, ..._rest: unknown[]) => {
            rec.ellipses.push([x, y]);
          };
        if (k === 'moveTo')
          return (x: number, y: number) => {
            rec.lines.push([x, y]);
          };
        if (k === 'lineTo')
          return (x: number, y: number) => {
            rec.lines.push([x, y]);
          };
        if (k === 'scale')
          return (sx: number, _sy: number) => {
            rec.scales.push(sx);
          };
        return (..._a: unknown[]) => {};
      },
      set: (_t, k: string, val: unknown) => {
        if (k === 'strokeStyle') rec.strokes.push(String(val));
        if (k === 'fillStyle') rec.fills.push(String(val));
        return true;
      },
    },
  ) as unknown as CanvasRenderingContext2D;
}

describe('hand-fix: no stuck arrow left on the target (Brilliyan, 2 Dec 2026)', () => {
  it('DrawParams carries no past shots at all', () => {
    expect('shots' in frameParams()).toBe(false);
  });

  it('after a scoring hit resolves, nothing is drawn at the impact point', () => {
    // Off-centre 8-ring hit (aim 2.2 right, scatter −0.35 → ~1.9 off centre),
    // so the impact point is well away from the target-centre rings.
    const g = fireArrow(base({ aim: { x: 2.2, y: 15 } }), 1, 0, rng0);
    const shot = g.shots[0];
    expect(shot.ring).toBe(8);
    const v = makeView(752, 563, 0);
    const pt = project(v, shot.impactX, shot.impactY, g.target.z);
    const rec = freshRec();
    // Flight resolved, no fx: the only thing that ever drew at the impact
    // point was the stuck arrow (gold dot + shaft starting there).
    drawScene(recordingCtx(rec), createScene(), v, frameParams({ flight: null, fx: [] }));
    for (const [x, y] of rec.arcs) {
      expect(Math.hypot(x - pt.sx, y - pt.sy)).toBeGreaterThan(0.5);
    }
    for (const [x, y] of rec.lines) {
      expect(Math.hypot(x - pt.sx, y - pt.sy)).toBeGreaterThan(0.5);
    }
  });
});

describe('hand-fix: black arrow (Brilliyan, 2 Dec 2026)', () => {
  it('the in-flight arrow is drawn black with a light outline, never pale', () => {
    const rec = freshRec();
    const g = fireArrow(base(), 1, 0, rng0);
    drawScene(recordingCtx(rec), createScene(), makeView(752, 563, 0), frameParams({
      flight: { shot: g.shots[0], t: 0.3 },
      fx: [],
    }));
    expect(rec.strokes).toContain('#111111');
    expect(rec.fills).toContain('#111111');
    expect(rec.strokes).not.toContain('#f4f8ff');
  });

  it('the nocked arrow on the bow is black too', () => {
    const rec = freshRec();
    drawScene(recordingCtx(rec), createScene(), makeView(752, 563, 0), frameParams());
    expect(rec.strokes).toContain('#111111');
    expect(rec.fills).toContain('#111111');
  });
});

describe('hand-fix: close-up slow motion (Brilliyan, 2 Dec 2026)', () => {
  it('flightEase covers the flight in the same time, fast early and ~0.3× late', () => {
    expect(flightEase(0)).toBe(0);
    expect(flightEase(1)).toBe(1);
    expect(flightEase(0.65)).toBeCloseTo(0.9, 6);
    expect((flightEase(0.65) - flightEase(0)) / 0.65).toBeCloseTo(1.38, 1);
    expect((flightEase(1) - flightEase(0.9)) / 0.1).toBeCloseTo(0.29, 1);
    let prev = 0;
    for (let p = 0.05; p <= 1.0001; p += 0.05) {
      expect(flightEase(p)).toBeGreaterThanOrEqual(prev);
      prev = flightEase(p);
    }
  });

  it('flightZoomFactor is 1× until the final approach, 1.5× at impact', () => {
    expect(flightZoomFactor(0)).toBe(1);
    expect(flightZoomFactor(0.65)).toBe(1);
    expect(flightZoomFactor(1)).toBe(1.5);
    expect(flightZoomFactor(0.8)).toBeGreaterThan(1);
    expect(flightZoomFactor(0.8)).toBeLessThan(1.5);
  });

  it('a frame late in the flight applies a zoom transform around the target', () => {
    const rec = freshRec();
    const g = fireArrow(base(), 1, 0, rng0);
    drawScene(recordingCtx(rec), createScene(), makeView(752, 563, 0), frameParams({
      flight: { shot: g.shots[0], t: 0.9 },
      fx: [],
    }));
    expect(rec.scales.length).toBeGreaterThan(0);
    expect(Math.max(...rec.scales)).toBeGreaterThan(1.2);
    expect(Math.max(...rec.scales)).toBeLessThanOrEqual(1.5);
  });

  it('no zoom before the final approach, and the close-up eases out after the hit', () => {
    const g = fireArrow(base(), 1, 0, rng0);
    const early = freshRec();
    drawScene(recordingCtx(early), createScene(), makeView(752, 563, 0), frameParams({
      flight: { shot: g.shots[0], t: 0.3 },
      fx: [],
    }));
    expect(early.scales).toHaveLength(0);

    const fresh = freshRec();
    const fx = spawnShotFx(g.shots[0]).map((f) => ({ ...f, age: 0.35 }));
    drawScene(recordingCtx(fresh), createScene(), makeView(752, 563, 0), frameParams({
      flight: null,
      fx,
    }));
    expect(fresh.scales.length).toBeGreaterThan(0);
    expect(Math.max(...fresh.scales)).toBeGreaterThan(1);
    expect(Math.max(...fresh.scales)).toBeLessThan(1.1);

    const old = freshRec();
    const stale = spawnShotFx(g.shots[0]).map((f) => ({ ...f, age: 0.9 }));
    drawScene(recordingCtx(old), createScene(), makeView(752, 563, 0), frameParams({
      flight: null,
      fx: stale,
    }));
    expect(old.scales).toHaveLength(0);
  });
});

describe('hand-fix: zero-view safety (the freeze)', () => {
  it('drawScene with a zero view returns immediately instead of spinning', () => {
    const calls: string[] = [];
    const ctx = mockCtx(calls);
    drawScene(ctx, createScene(), makeView(0, 0), frameParams());
    // A hang here would fail the test by timeout; returning proves the guard.
    expect(calls).toHaveLength(0);
  });

  it('drawScene with a normal view actually draws a frame', () => {
    const calls: string[] = [];
    const ctx = mockCtx(calls);
    drawScene(ctx, createScene(), makeView(752, 563, 0), frameParams());
    expect(calls).toContain('fillRect');
    expect(calls).toContain('arc');
  });
});

describe('hand-fix: first-person bow aims at the target (Brilliyan, 2 Dec 2026)', () => {
  it('bowPose: the grip rises as you draw', () => {
    const v = makeView(752, 563, 0);
    const rest = bowPose(v, v.w / 2, v.h * 0.3, 0);
    const drawn = bowPose(v, v.w / 2, v.h * 0.3, 1);
    expect(drawn.grip.y).toBeLessThan(rest.grip.y);
  });

  it('bowPose: the lean follows the aim point (left aim → top leans left)', () => {
    const v = makeView(752, 563, 0);
    const left = bowPose(v, v.w * 0.15, v.h * 0.3, 1);
    const right = bowPose(v, v.w * 0.85, v.h * 0.3, 1);
    expect(left.tilt).toBeLessThan(0);
    expect(right.tilt).toBeGreaterThan(0);
    expect(left.tilt).toBeLessThan(right.tilt);
  });

  it('bowPose: at rest the bow sits lower and leans to the side; drawing straightens it', () => {
    const v = makeView(752, 563, 0);
    const rest = bowPose(v, v.w / 2, v.h * 0.3, 0);
    const drawn = bowPose(v, v.w / 2, v.h * 0.3, 1);
    expect(rest.grip.y).toBeGreaterThan(drawn.grip.y);
    expect(rest.tilt).toBeGreaterThan(drawn.tilt);
  });

  it('bowPose: the string nock pulls back toward the archer as power grows', () => {
    const v = makeView(752, 563, 0);
    const rest = bowPose(v, v.w / 2, v.h * 0.3, 0);
    const drawn = bowPose(v, v.w / 2, v.h * 0.3, 1);
    // Pull is relative to the grip — the whole bow rises as you draw, so
    // compare the nock's offset from the grip, not its absolute height.
    expect(drawn.nock.y - drawn.grip.y).toBeGreaterThan(rest.nock.y - rest.grip.y);
    expect(rest.nock.y - rest.grip.y).toBeCloseTo(0);
    expect(drawn.nock.y - drawn.grip.y).toBeCloseTo(v.h * 0.045);
  });

  it('bowPose: the nocked arrow points from the string toward the aim point', () => {
    const v = makeView(752, 563, 0);
    const pose = bowPose(v, v.w * 0.7, v.h * 0.25, 1);
    const toAim = { x: v.w * 0.7 - pose.nock.x, y: v.h * 0.25 - pose.nock.y };
    const toTip = { x: pose.arrowTip.x - pose.nock.x, y: pose.arrowTip.y - pose.nock.y };
    const dot = toAim.x * toTip.x + toAim.y * toTip.y;
    expect(dot).toBeGreaterThan(0); // same direction
    const tipDist = Math.hypot(toTip.x, toTip.y);
    const aimDist = Math.hypot(toAim.x, toAim.y);
    expect(tipDist).toBeLessThan(aimDist); // foreshortened — the tip stops short of the aim
    expect(tipDist).toBeGreaterThan(v.h * 0.05); // but long enough to read
  });

  it('bowPose: the whole bow stays on-canvas at the aim extremes', () => {
    const v = makeView(752, 563, 0);
    for (const aimX of [v.w * 0.05, v.w * 0.95]) {
      for (const p of [0, 1]) {
        const pose = bowPose(v, aimX, v.h * 0.2, p);
        const ax = Math.sin(pose.tilt);
        const ay = -Math.cos(pose.tilt);
        for (const s of [-1, 1]) {
          const tx = pose.grip.x + s * ax * pose.limb;
          const ty = pose.grip.y + s * ay * pose.limb;
          expect(tx).toBeGreaterThanOrEqual(0.02 * v.w);
          expect(tx).toBeLessThanOrEqual(0.98 * v.w);
          expect(ty).toBeGreaterThanOrEqual(0.02 * v.h);
          expect(ty).toBeLessThanOrEqual(0.98 * v.h);
        }
      }
    }
  });
});

describe('hand-fix: the archer hand grips the bow (Brilliyan, 2 Dec 2026)', () => {
  it('the hand and sleeve are drawn in skin tones at the grip', () => {
    const rec = freshRec();
    drawScene(recordingCtx(rec), createScene(), makeView(752, 563, 0), frameParams());
    expect(rec.fills).toContain('#e8b48a'); // skin — palm, fingers, thumb
    expect(rec.fills).toContain('#24406b'); // sleeve
    expect(rec.strokes).toContain('#8a5a33'); // bow limbs
    expect(rec.ellipses.length).toBeGreaterThan(0); // palm (only the hand uses ellipse)
  });

  it('the hand + bow follow the aim point on screen: aiming left moves the grip left', () => {
    const v = makeView(752, 563, 0);
    const gripXOf = (aim: { x: number; y: number }) => {
      const rec = freshRec();
      drawScene(recordingCtx(rec), createScene(), v, frameParams({ aim }));
      // The sleeve base corners sit exactly on the bottom edge (y = v.h);
      // their midpoint is the grip x — the hand rides on the bow.
      const base = rec.lines.filter(([, y]) => y === v.h).map(([x]) => x);
      expect(base.length).toBeGreaterThanOrEqual(2);
      return (Math.min(...base) + Math.max(...base)) / 2;
    };
    expect(gripXOf({ x: -10, y: 15 })).toBeLessThan(gripXOf({ x: 10, y: 15 }));
  });

  it('the hand rises with the draw', () => {
    const v = makeView(752, 563, 0);
    const gripYOf = (power: number) => {
      const rec = freshRec();
      drawScene(recordingCtx(rec), createScene(), v, frameParams({ power }));
      const base = rec.lines.filter(([, y]) => y === v.h).map(([x]) => x);
      return (Math.min(...base) + Math.max(...base)) / 2; // grip x — sanity anchor
    };
    // Same aim both times: the grip x must not move with power alone…
    expect(gripYOf(0)).toBeCloseTo(gripYOf(1));
    // …while the pose itself rises (pure check, same numbers the draw uses).
    expect(bowPose(v, v.w / 2, v.h * 0.3, 1).grip.y).toBeLessThan(
      bowPose(v, v.w / 2, v.h * 0.3, 0).grip.y,
    );
  });
});

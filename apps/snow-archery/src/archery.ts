/**
 * Snow Archery — pure game logic (no React, no DOM, no canvas). Front-view
 * 3D rework: the player faces the target head-on down the range. All aim /
 * impact / target coordinates are WORLD UNITS on the target plane:
 *
 *   x — lateral (0 = straight down-range), y — height above ground (y = 0).
 *   The plane sits at depth zT (30 / 45 / 60 by level) from the camera;
 *   zT only affects apparent size (projection), never the hit maths.
 *
 * Touch: the finger's position IS the aim (perspective-correct under the
 * finger via scene3d's inverse projection); holding the finger draws the
 * bow (power ramps 0→1 over ~0.8 s); releasing fires. A quick tap re-aims.
 *
 * Rings 10 / 8 / 6 / 4 / 0 by radial distance. Consecutive bullseyes build a
 * combo (up to ×2). A scoring hit aimed upwind against a real gust earns
 * +25. 3 levels × 3 arrows; final score ≥ 90 wins, below loses.
 */

export type Phase = 'menu' | 'playing' | 'paused' | 'levelClear' | 'won' | 'lost';

export const LEVELS = 3;
export const ARROWS_PER_ROUND = 3;
export const WIN_SCORE = 90;
export const WIND_BONUS = 25;
/** Arrow flight time in ms — the moving target is evaluated at now + this. */
export const FLIGHT_MS = 600;
/** Hold this long (ms) for a full draw. */
export const DRAW_MS = 800;
/** Below this power a release is just a re-aiming tap, not a shot. */
export const MIN_POWER = 0.05;
/** Combo: each consecutive bullseye adds this to the multiplier, cap ×2. */
export const COMBO_STEP = 0.25;
export const COMBO_CAP = 2;

/** Aim clamp on the target plane (world units). */
export const AIM_MIN_X = -30;
export const AIM_MAX_X = 30;
export const AIM_MIN_Y = 1;
export const AIM_MAX_Y = 55;

/** Camera height the renderer uses (kept here so tests share the world). */
export const EYE_Y = 12;
/** Where the bow is, in world units (in front of the camera, low). */
export const BOW = { x: 0, y: 9, z: 1.2 };

export interface Target {
  /** Lateral world offset of the centre on the plane. */
  cx: number;
  /** Base centre height; the live height is `targetYAt(target, t)`. */
  cy: number;
  /** Outer ring radius in world units (6 / 5 / 4 by level). */
  radius: number;
  /** Depth of the target plane (30 / 45 / 60) — pure rendering input. */
  z: number;
  /** Purely visual: what stands beside the target. */
  stand: 'tree' | 'snowman';
  /** Moving targets (level 3): drifts up/down on the plane. */
  moving?: { amplitude: number; periodMs: number };
}

export interface ShotResult {
  aimX: number;
  aimY: number;
  power: number;
  impactX: number;
  impactY: number;
  /** Where the target actually was at impact time (moving targets). */
  targetY: number;
  ring: 10 | 8 | 6 | 4 | 0;
  /** Multiplier applied to the ring points (combo). */
  multiplier: number;
  windBonus: number;
  /** Total points awarded for this arrow. */
  points: number;
  /** Effective wind after the gust roll (signed x strength). */
  gust: number;
}

export interface GameState {
  phase: Phase;
  level: number;
  score: number;
  arrowsLeft: number;
  wind: number;
  target: Target;
  aim: { x: number; y: number };
  /** Consecutive bullseyes so far (drives the combo multiplier). */
  bullseyeStreak: number;
  shots: ShotResult[];
  log: string[];
}

export type Rng = () => number;

const RING_FRACTIONS: { max: number; points: 10 | 8 | 6 | 4 }[] = [
  { max: 0.2, points: 10 },
  { max: 0.45, points: 8 },
  { max: 0.7, points: 6 },
  { max: 1.0, points: 4 },
];

function pushLog(state: GameState, line: string): GameState {
  return { ...state, log: [...state.log.slice(-7), line] };
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

/** Draw power from how long the finger was held: 0 → 1 over DRAW_MS. */
export function powerFromHold(heldMs: number, drawMs = DRAW_MS): number {
  return clamp(heldMs / drawMs, 0, 1);
}

/** Clamp an aim point to the reachable plane. */
export function clampAim(x: number, y: number): { x: number; y: number } {
  return { x: clamp(x, AIM_MIN_X, AIM_MAX_X), y: clamp(y, AIM_MIN_Y, AIM_MAX_Y) };
}

/** Live centre height of the (possibly moving) target at time t (ms). */
export function targetYAt(target: Target, t: number): number {
  if (!target.moving) return target.cy;
  const { amplitude, periodMs } = target.moving;
  return target.cy + amplitude * Math.sin((2 * Math.PI * t) / periodMs);
}

export function makeRound(level: number, rng: Rng = Math.random): { wind: number; target: Target } {
  const maxWind = [0, 0.15, 0.3, 0.45][level] ?? 0.45;
  const radius = [0, 6, 5, 4][level] ?? 4;
  const z = [0, 30, 45, 60][level] ?? 60;
  // Keep the whole target on-canvas: sy − R ≥ 3% of the canvas height.
  // sy = h·(0.42 + 1.05·(12 − cy)/z), R = radius·1.05·h/z (see scene3d.project),
  // so cy ≤ 12 + (0.42 − 0.03)/1.05 · z − radius. Level 3's moving target rides
  // on top of cy, so its amplitude comes out of the same budget. Without
  // this, a high target (cy ≈ 19 at L1) has its top clipped by the canvas edge.
  const amp = level >= 3 ? 2.0 : 0;
  const cyMax = 12 + ((0.42 - 0.03) / 1.05) * z - radius - amp;
  const cy = 13 + rng() * Math.max(0, Math.min(6, cyMax - 13));
  const target: Target = {
    cx: (rng() - 0.5) * 6, // roughly straight ahead, a touch of variety
    cy,
    radius,
    z,
    stand: rng() < 0.5 ? 'tree' : 'snowman',
    moving: level >= 3 ? { amplitude: 1.2 + rng() * 0.8, periodMs: 4200 + rng() * 1800 } : undefined,
  };
  return { wind: (rng() * 2 - 1) * maxWind, target };
}

export function createGame(rng: Rng = Math.random): GameState {
  const r = makeRound(1, rng);
  return {
    phase: 'playing',
    level: 1,
    score: 0,
    arrowsLeft: ARROWS_PER_ROUND,
    wind: r.wind,
    target: r.target,
    aim: { x: r.target.cx, y: r.target.cy },
    bullseyeStreak: 0,
    shots: [],
    log: ['The range waits under the falling snow. Press to aim, hold to draw, let go to loose.'],
  };
}

// ---------------------------------------------------------------------------
// Aim
// ---------------------------------------------------------------------------

/** Keyboard fallback (desktop testing): nudge the aim 0.5 world units. */
export function nudgeAim(state: GameState, dx: number, dy: number): GameState {
  if (state.phase !== 'playing') return state;
  return { ...state, aim: clampAim(state.aim.x + dx, state.aim.y + dy) };
}

// ---------------------------------------------------------------------------
// Shot resolution
// ---------------------------------------------------------------------------

export function ringFor(dist: number, radius: number): 10 | 8 | 6 | 4 | 0 {
  for (const r of RING_FRACTIONS) {
    if (dist <= radius * r.max) return r.points;
  }
  return 0;
}

/**
 * Fire an arrow: resolves the impact on the target plane, awards points
 * (ring × combo multiplier + wind bonus), and advances the round. `now` is
 * the release time in ms — the moving target is evaluated at impact time
 * (now + FLIGHT_MS).
 */
export function fireArrow(
  state: GameState,
  power: number,
  now = 0,
  rng: Rng = Math.random,
): GameState {
  if (state.phase !== 'playing' || power <= MIN_POWER) return state;

  const gust = state.wind * (0.6 + rng() * 0.8);
  // A rushed, weak draw spends longer in the air → the wind has more say.
  const drift = (gust * 8) / Math.max(power, 0.3);
  // A steady finger: small fixed scatter on the plane.
  const jx = (rng() * 2 - 1) * 0.35;
  const jy = (rng() * 2 - 1) * 0.35;

  const impactX = state.aim.x + drift + jx;
  const impactY = state.aim.y + jy;
  const targetY = targetYAt(state.target, now + FLIGHT_MS);
  const dist = Math.hypot(impactX - state.target.cx, impactY - targetY);
  const ring = ringFor(dist, state.target.radius);

  const multiplier = Math.min(1 + COMBO_STEP * state.bullseyeStreak, COMBO_CAP);
  const upwindOffset = (state.target.cx - state.aim.x) * Math.sign(gust || 1);
  const windBonus =
    ring >= 6 && Math.abs(gust) > 0.1 && upwindOffset > 0.8 ? WIND_BONUS : 0;
  const points = Math.round(ring * multiplier) + windBonus;

  const shot: ShotResult = {
    aimX: state.aim.x,
    aimY: state.aim.y,
    power,
    impactX,
    impactY,
    targetY,
    ring,
    multiplier,
    windBonus,
    points,
    gust,
  };

  const streak = ring === 10 ? state.bullseyeStreak + 1 : 0;
  let next: GameState = {
    ...state,
    score: state.score + shot.points,
    arrowsLeft: state.arrowsLeft - 1,
    bullseyeStreak: streak,
    shots: [...state.shots, shot],
  };
  next = pushLog(
    next,
    ring === 0
      ? `Missed into the snow — wind ${gust > 0 ? 'pushed it right' : gust < 0 ? 'pushed it left' : 'was still'}. (0)`
      : `${ring === 10 ? 'BULLSEYE' : `${ring} points`}${
          multiplier > 1 ? ` ×${multiplier.toFixed(2).replace(/\.?0+$/, '')}` : ''
        }${windBonus ? ' + wind read (+25)' : ''} (+${shot.points})`,
  );

  if (next.arrowsLeft > 0) return next;

  if (next.level >= LEVELS) {
    return next.score >= WIN_SCORE
      ? pushLog({ ...next, phase: 'won' }, `Final score ${next.score}. The forest rings — you win!`)
      : pushLog({ ...next, phase: 'lost' }, `Final score ${next.score} (needed ${WIN_SCORE}). The arrows sleep in the snow…`);
  }
  return pushLog({ ...next, phase: 'levelClear' }, `Level ${next.level} cleared! (${next.score} points)`);
}

/** Continue from the level-clear celebration into the next level. */
export function startNextLevel(state: GameState, rng: Rng = Math.random): GameState {
  if (state.phase !== 'levelClear') return state;
  const round = makeRound(state.level + 1, rng);
  return pushLog(
    {
      ...state,
      phase: 'playing',
      level: state.level + 1,
      arrowsLeft: ARROWS_PER_ROUND,
      wind: round.wind,
      target: round.target,
      aim: { x: round.target.cx, y: round.target.cy },
    },
    `Level ${state.level + 1}: farther down the range. Wind ${
      round.wind > 0 ? 'blows right' : round.wind < 0 ? 'blows left' : 'is still'
    } — ${Math.abs(round.wind).toFixed(2)}.`,
  );
}

export function pause(state: GameState): GameState {
  return state.phase === 'playing' ? { ...state, phase: 'paused' } : state;
}

export function resume(state: GameState): GameState {
  return state.phase === 'paused' ? { ...state, phase: 'playing' } : state;
}

/** How the UI draws the wind — sign + strength label. */
export function windLabel(wind: number): string {
  if (Math.abs(wind) < 0.03) return 'calm';
  const arrows = wind > 0 ? '→' : '←';
  const n = Math.min(3, Math.ceil(Math.abs(wind) / 0.16));
  return arrows.repeat(n);
}

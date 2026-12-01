/**
 * Snow Archery — pure game logic (no React, no audio, no DOM). Fully
 * unit-tested. Touch-only by design: the player aims by pressing on the
 * range and draws power by dragging; releasing fires the arrow.
 *
 * Board: 100 wide × 60 tall (x right, y up). Wind is a signed x-drift; more
 * draw power = less time in the air = less drift.
 *
 * Rounds: 3 levels × 3 arrows. Rings 10 / 8 / 6 / 4 / 0. Consecutive
 * bullseyes build a combo multiplier (up to ×2). A scoring hit aimed upwind
 * against a real gust earns +25. Final score ≥ 90 wins, below loses.
 */

export type Phase = 'menu' | 'playing' | 'paused' | 'levelClear' | 'won' | 'lost';

export const BOARD_W = 100;
export const BOARD_H = 60;
export const LEVELS = 3;
export const ARROWS_PER_ROUND = 3;
export const WIN_SCORE = 90;
export const WIND_BONUS = 25;
/** Board units of drag for full power. */
export const MAX_PULL = 40;
/** Arrow flight time in ms — also when the UI reveals the impact. */
export const FLIGHT_MS = 450;
/** Combo: each consecutive bullseye adds this to the multiplier, cap ×2. */
export const COMBO_STEP = 0.25;
export const COMBO_CAP = 2;

export interface Target {
  cx: number;
  /** Base centre height; the live height is `targetYAt(target, t)`. */
  cy: number;
  /** Outer ring radius. */
  radius: number;
  /** Purely visual: what the target hangs on. */
  stand: 'tree' | 'snowman';
  /** Moving targets (level 3). */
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

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

/** Live centre height of the (possibly moving) target at time t (ms). */
export function targetYAt(target: Target, t: number): number {
  if (!target.moving) return target.cy;
  const { amplitude, periodMs } = target.moving;
  return target.cy + amplitude * Math.sin((2 * Math.PI * t) / periodMs);
}

export function makeRound(level: number, rng: Rng = Math.random): { wind: number; target: Target } {
  const maxWind = [0, 0.15, 0.3, 0.45][level] ?? 0.45;
  const radius = [0, 8, 6, 4.5][level] ?? 4.5;
  const cx = [0, 60, 75, 85][level] ?? 85;
  const cy = 20 + rng() * 14;
  const target: Target = {
    cx,
    cy,
    radius,
    stand: rng() < 0.5 ? 'tree' : 'snowman',
    moving: level >= 3 ? { amplitude: 3 + rng() * 3, periodMs: 4000 + rng() * 2000 } : undefined,
  };
  return { wind: (rng() * 2 - 1) * maxWind, target };
}

export function createGame(): GameState {
  const r = makeRound(1, rng0);
  return {
    phase: 'playing',
    level: 1,
    score: 0,
    arrowsLeft: ARROWS_PER_ROUND,
    wind: r.wind,
    target: r.target,
    aim: { x: 30, y: 24 },
    bullseyeStreak: 0,
    shots: [],
    log: ['Snow falls on the silent range. Press to aim, pull to draw…'],
  };
}

/** Deterministic rng for `createGame` (stable first round in tests/UI). */
function rng0(): number {
  return 0.5;
}

// ---------------------------------------------------------------------------
// Touch mapping
// ---------------------------------------------------------------------------

/** Press point = aim point; drag distance = power (0..1). Pure. */
export function aimFromDrag(
  startX: number,
  startY: number,
  curX: number,
  curY: number,
  maxPull = MAX_PULL,
): { aimX: number; aimY: number; power: number } {
  const dist = Math.hypot(curX - startX, curY - startY);
  return {
    aimX: startX,
    aimY: startY,
    power: clamp(dist / maxPull, 0, 1),
  };
}

/** Keyboard fallback (desktop testing): nudge the aim 1 unit. */
export function nudgeAim(state: GameState, dx: number, dy: number): GameState {
  if (state.phase !== 'playing') return state;
  return {
    ...state,
    aim: {
      x: clamp(state.aim.x + dx, 0, BOARD_W),
      y: clamp(state.aim.y + dy, 0, BOARD_H),
    },
  };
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
 * Fire an arrow: resolves the impact, awards points (ring × combo multiplier
 * + wind bonus), and advances the round. `now` is the release time in ms —
 * the moving target is evaluated at impact time (now + FLIGHT_MS).
 */
export function fireArrow(
  state: GameState,
  power: number,
  now = 0,
  rng: Rng = Math.random,
): GameState {
  if (state.phase !== 'playing' || power <= 0.02) return state;

  const gust = state.wind * (0.6 + rng() * 0.8);
  // More power = less time in the air = less drift.
  const drift = (gust * 22) / Math.max(power, 0.25);
  // A steady finger: small fixed scatter.
  const jx = (rng() * 2 - 1) * 0.6;
  const jy = (rng() * 2 - 1) * 0.6;

  const impactX = state.aim.x + drift + jx;
  const impactY = state.aim.y + jy;
  const targetY = targetYAt(state.target, now + FLIGHT_MS);
  const dist = Math.hypot(impactX - state.target.cx, impactY - targetY);
  const ring = ringFor(dist, state.target.radius);

  const multiplier = Math.min(1 + COMBO_STEP * state.bullseyeStreak, COMBO_CAP);
  const upwindOffset = (state.target.cx - state.aim.x) * Math.sign(gust || 1);
  const windBonus =
    ring >= 6 && Math.abs(gust) > 0.1 && upwindOffset > 1 ? WIND_BONUS : 0;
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
export function startNextLevel(
  state: GameState,
  rng: Rng = Math.random,
): GameState {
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
      aim: { x: 30, y: 24 },
    },
    `Level ${state.level + 1}: the wind ${round.wind > 0 ? 'blows right' : round.wind < 0 ? 'blows left' : 'is still'} — ${Math.abs(round.wind).toFixed(2)}.`,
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

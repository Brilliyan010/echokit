/**
 * Snow Archery — the 3D scene: a hand-rolled perspective projection onto
 * canvas 2D. No 3D engine, no dependencies. Every element (target, trees,
 * ground, snow, arrows, particles) is a world point passed through
 *
 *   screenX = w/2 + f·(x − camX)/z
 *   screenY = horizonY + f·(eyeY − y)/z          scale = f/z
 *
 * The camera sits at the player's eye (x = camX with a slow sway, y = EYE_Y,
 * z = 0) looking down +z at the target plane. Pure maths lives in the
 * projection helpers (unit-tested in Node); the draw functions take a ctx.
 */
import { BOW, EYE_Y, type ShotResult, type Target } from './archery';

// ---------------------------------------------------------------------------
// Projection (pure, DOM-free)
// ---------------------------------------------------------------------------

export interface View {
  w: number;
  h: number;
  /** Focal length in pixels (~1.05 × height). */
  f: number;
  /** Screen y of the horizon / eye level. */
  horizonY: number;
  /** Lateral camera sway. */
  camX: number;
}

export function makeView(w: number, h: number, t = 0): View {
  return {
    w,
    h,
    f: h * 1.05,
    horizonY: h * 0.42,
    camX: 0.25 * Math.sin(t * 0.3),
  };
}

/** World (x right, y up, z down-range) → screen point + scale (f/z). */
export function project(v: View, x: number, y: number, z: number): { sx: number; sy: number; s: number } {
  const zz = Math.max(z, 0.1);
  return {
    sx: v.w / 2 + (v.f * (x - v.camX)) / zz,
    sy: v.horizonY + (v.f * (EYE_Y - y)) / zz,
    s: v.f / zz,
  };
}

/** Inverse projection onto the plane at depth zT (where the finger aims). */
export function screenToPlane(v: View, zT: number, sx: number, sy: number): { x: number; y: number } {
  return {
    x: ((sx - v.w / 2) * zT) / v.f + v.camX,
    y: EYE_Y - ((sy - v.horizonY) * zT) / v.f,
  };
}

/** In-flight arrow size (backing px): the perspective size, with a floor so
 *  the arrow stays clearly visible even at the far target (at z = 30 the raw
 *  perspective size is only ~9 backing px — nearly invisible). */
export function flightArrowSize(scale: number, viewH: number): number {
  return Math.max(0.45 * scale, viewH * 0.06);
}

/** The arrow is BLACK so it reads against the light snow and the pale
 *  target rings; a thin light outline keeps it visible against the dark
 *  sky as well (Brilliyan, 2 Dec 2026). */
const ARROW_BLACK = '#111111';
const ARROW_OUTLINE = 'rgba(255,255,255,0.9)';

/** Slow-motion warp for the flight clock (rendering only — hit maths,
 *  scoring and the FLIGHT_MS impact moment are untouched). The first 65%
 *  of the flight runs ~1.38× (the arrow covers 90% of the distance), the
 *  last 35% crawls at ~0.29× — a close-up slow-mo into the target. Total
 *  flight time is unchanged: flightEase(0) = 0, flightEase(1) = 1. */
export function flightEase(p: number): number {
  if (p <= 0.65) return p * (0.9 / 0.65);
  return 0.9 + (p - 0.65) * (0.1 / 0.35);
}

/** Close-up zoom factor during the final approach: 1× until 65% of the
 *  flight, easing (smoothstep) to 1.5× at impact. */
export function flightZoomFactor(p: number): number {
  const u = Math.min(1, Math.max(0, (p - 0.65) / 0.35));
  const s = u * u * (3 - 2 * u);
  return 1 + 0.5 * s;
}

// ---------------------------------------------------------------------------
// Scene state (snow, trees — generated once, mutated per frame)
// ---------------------------------------------------------------------------

interface Flake {
  x: number;
  y: number;
  z: number;
  v: number;
  r: number;
}

export interface Tree {
  x: number;
  z: number;
  h: number;
  kind: 'pine' | 'snowman';
}

export interface FxPart {
  dx: number;
  dy: number;
  speed: number;
}

export interface Fx {
  kind: 'popup' | 'burst';
  x: number;
  y: number;
  text?: string;
  big?: boolean;
  age: number;
  parts?: FxPart[];
}

export const FX_TTL = 1.0;

export interface Scene {
  flakes: Flake[];
  trees: Tree[];
  stars: { x: number; y: number; r: number; tw: number }[];
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function createScene(): Scene {
  const flakes: Flake[] = Array.from({ length: 140 }, () => ({
    x: rand(-35, 35),
    y: rand(0, 45),
    z: rand(1.5, 55),
    v: rand(1.5, 3.5),
    r: rand(0.05, 0.14),
  }));
  // Trees flank the lane; keep the shooting corridor (|x| < 7) clear.
  // Min depth 14: nearer trees project enormous and get cut off at the edges.
  const trees: Tree[] = [];
  for (let i = 0; i < 26; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    trees.push({
      x: side * rand(7.5, 34),
      z: rand(14, 52),
      h: rand(3.5, 8.5),
      kind: Math.random() < 0.12 ? 'snowman' : 'pine',
    });
  }
  trees.sort((a, b) => b.z - a.z); // far → near
  const stars = Array.from({ length: 70 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.38, // above the horizon
    r: 0.4 + Math.random() * 1.1,
    tw: Math.random() * Math.PI * 2,
  }));
  return { flakes, trees, stars };
}

function stepFlakes(s: Scene, dt: number, wind: number): void {
  for (const f of s.flakes) {
    f.y -= f.v * dt;
    f.x += wind * 5 * dt;
    if (f.y < -1) {
      f.y = rand(40, 48);
      f.x = rand(-35, 35);
    }
    if (f.x > 40) f.x = -40;
    if (f.x < -40) f.x = 40;
  }
}

// ---------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------

export interface FlightAnim {
  shot: ShotResult;
  /** 0..1 along the flight. */
  t: number;
}

export interface DrawParams {
  t: number;
  dt: number;
  target: Target;
  /** Live target centre height on the plane. */
  targetY: number;
  aim: { x: number; y: number } | null;
  power: number;
  wind: number;
  /** In-flight arrow, or null. */
  flight: FlightAnim | null;
  fx: Fx[];
  playing: boolean;
}

function drawSky(ctx: CanvasRenderingContext2D, v: View, s: Scene, t: number): void {
  const g = ctx.createLinearGradient(0, 0, 0, v.h);
  g.addColorStop(0, '#060a1c');
  g.addColorStop(0.45, '#0d1838');
  g.addColorStop(1, '#152449');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, v.w, v.h);

  // stars
  for (const st of s.stars) {
    const a = 0.35 + 0.35 * Math.abs(Math.sin(t * 0.8 + st.tw));
    ctx.fillStyle = `rgba(220,235,255,${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(st.x * v.w, st.y * v.h, st.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // aurora ribbons
  for (let band = 0; band < 2; band++) {
    const phase = t * 0.12 + band * 2.1;
    const grad = ctx.createLinearGradient(0, 0, v.w, 0);
    grad.addColorStop(0, 'rgba(74,222,128,0)');
    grad.addColorStop(0.3, band === 0 ? 'rgba(74,222,128,0.16)' : 'rgba(167,139,250,0.14)');
    grad.addColorStop(0.6, 'rgba(56,189,248,0.12)');
    grad.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    const top = v.horizonY - v.h * (band === 0 ? 0.3 : 0.22);
    const bottom = v.horizonY - v.h * 0.06;
    ctx.moveTo(0, bottom);
    // Fixed segment count — NEVER step by v.w/N: a zero view (w = 0) would
    // make the step 0 and this loop would spin forever, freezing the page.
    const SEG = 8;
    for (let i = 0; i <= SEG; i++) {
      const x = (i / SEG) * v.w;
      const wave = Math.sin(phase + (i / SEG) * 5) * v.h * 0.04;
      ctx.lineTo(x, top + wave);
    }
    for (let i = SEG; i >= 0; i--) {
      const x = (i / SEG) * v.w;
      const wave = Math.sin(phase + (i / SEG) * 5) * v.h * 0.04;
      ctx.lineTo(x, bottom + wave * 0.5);
    }
    ctx.closePath();
    ctx.fill();
  }

  // hill silhouettes (far background — parallax with the camera sway)
  const hills: { h: number; color: string; parallax: number }[] = [
    { h: 0.16, color: '#101c44', parallax: 3 },
    { h: 0.1, color: '#152a5e', parallax: 8 },
  ];
  for (let i = 0; i < hills.length; i++) {
    const hill = hills[i];
    ctx.fillStyle = hill.color;
    ctx.beginPath();
    ctx.moveTo(0, v.horizonY + 1);
    const off = -v.camX * hill.parallax;
    // Fixed segment count (see aurora above — never step by v.w/N).
    const HSEG = 6;
    for (let j = 0; j <= HSEG; j++) {
      const x = (j / HSEG) * v.w;
      const k = (x + off) / v.w;
      const hy = v.horizonY - v.h * hill.h * (0.6 + 0.4 * Math.sin(k * 7 + i * 3));
      ctx.lineTo(x, hy);
    }
    ctx.lineTo(v.w, v.horizonY + 1);
    ctx.closePath();
    ctx.fill();
  }
}

function drawGround(ctx: CanvasRenderingContext2D, v: View): void {
  // snow field up to the horizon
  const g = ctx.createLinearGradient(0, v.horizonY, 0, v.h);
  g.addColorStop(0, '#8fa8d8');
  g.addColorStop(0.25, '#c4d5f2');
  g.addColorStop(1, '#eef4ff');
  ctx.fillStyle = g;
  ctx.fillRect(0, v.horizonY, v.w, v.h - v.horizonY);

  // horizon glow
  const glow = ctx.createLinearGradient(0, v.horizonY - 8, 0, v.horizonY + 26);
  glow.addColorStop(0, 'rgba(125,211,252,0.35)');
  glow.addColorStop(1, 'rgba(125,211,252,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, v.horizonY - 8, v.w, 34);

  // converging lane lines (perspective grid on the ground plane)
  ctx.strokeStyle = 'rgba(90,120,190,0.28)';
  ctx.lineWidth = 1;
  for (let k = -5; k <= 5; k++) {
    if (k === 0) continue;
    const near = project(v, k * 6, 0, 4);
    const far = project(v, k * 6, 0, 95);
    ctx.beginPath();
    ctx.moveTo(near.sx, near.sy);
    ctx.lineTo(far.sx, far.sy);
    ctx.stroke();
  }
  // cross lines at fixed depths — spacing compresses with distance
  ctx.strokeStyle = 'rgba(90,120,190,0.18)';
  for (const z of [5, 7, 10, 14, 20, 28, 40, 58]) {
    const a = project(v, -40, 0, z);
    const b = project(v, 40, 0, z);
    ctx.beginPath();
    ctx.moveTo(a.sx, a.sy);
    ctx.lineTo(b.sx, b.sy);
    ctx.stroke();
  }
}

function drawFlake(ctx: CanvasRenderingContext2D, v: View, f: Flake): void {
  const p = project(v, f.x, f.y, f.z);
  const r = Math.max(0.6, f.r * p.s);
  const a = Math.min(0.9, 0.15 + 0.75 * (1.6 / f.z));
  ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawPine(ctx: CanvasRenderingContext2D, v: View, tr: Tree): void {
  const base = project(v, tr.x, 0, tr.z);
  const top = project(v, tr.x, tr.h, tr.z);
  const halfW = (tr.h * 0.36 * v.f) / tr.z;
  // trunk
  ctx.fillStyle = '#3a2b22';
  const tw = Math.max(1, (0.22 * v.f) / tr.z);
  ctx.fillRect(base.sx - tw / 2, base.sy, tw, (base.sy - top.sy) * 0.18);
  // three stacked snowy triangles
  for (let layer = 0; layer < 3; layer++) {
    const ly0 = base.sy - ((base.sy - top.sy) * layer) / 3;
    const ly1 = base.sy - ((base.sy - top.sy) * (layer + 0.85)) / 3;
    const lw = halfW * (1 - layer * 0.22);
    ctx.fillStyle = layer === 2 ? '#1d4235' : layer === 1 ? '#1a3a2f' : '#173329';
    ctx.beginPath();
    ctx.moveTo(base.sx, ly1);
    ctx.lineTo(base.sx + lw / 2, (ly0 + ly1) / 2);
    ctx.lineTo(base.sx + lw * 0.36, ly0);
    ctx.lineTo(base.sx - lw * 0.36, ly0);
    ctx.lineTo(base.sx - lw / 2, (ly0 + ly1) / 2);
    ctx.closePath();
    ctx.fill();
    // snow cap on the top edge
    ctx.strokeStyle = 'rgba(226,238,255,0.8)';
    ctx.lineWidth = Math.max(1, (0.06 * v.f) / tr.z);
    ctx.beginPath();
    ctx.moveTo(base.sx, ly1);
    ctx.lineTo(base.sx + lw / 2, (ly0 + ly1) / 2);
    ctx.stroke();
  }
}

function drawSnowman(ctx: CanvasRenderingContext2D, v: View, tr: Tree): void {
  const h = tr.h * 0.6;
  const base = project(v, tr.x, 0, tr.z);
  const r1 = (h * 0.35 * v.f) / tr.z;
  const r2 = r1 * 0.7;
  const r3 = r1 * 0.45;
  ctx.fillStyle = '#e8effc';
  for (const [r, cy] of [
    [r1, base.sy - r1],
    [r2, base.sy - r1 * 2 - r2 * 0.7],
    [r3, base.sy - r1 * 2 - r2 * 1.6 - r3 * 0.7],
  ] as [number, number][]) {
    ctx.beginPath();
    ctx.arc(base.sx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // eyes + carrot
  ctx.fillStyle = '#132';
  ctx.beginPath();
  ctx.arc(base.sx - r3 * 0.3, base.sy - r1 * 2 - r2 * 1.6 - r3 * 0.9, r3 * 0.12, 0, 7);
  ctx.arc(base.sx + r3 * 0.3, base.sy - r1 * 2 - r2 * 1.6 - r3 * 0.9, r3 * 0.12, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#ff9d4d';
  ctx.fillRect(base.sx, base.sy - r1 * 2 - r2 * 1.6 - r3 * 0.6, r3 * 0.8, r3 * 0.18);
}

function drawTargetStand(ctx: CanvasRenderingContext2D, v: View, p: DrawParams): void {
  const { target, targetY } = p;
  const zT = target.z;
  const postTop = project(v, target.cx, targetY - target.radius, zT);
  const postBase = project(v, target.cx, 0, zT);
  const w = Math.max(1.5, (0.14 * v.f) / zT);
  ctx.strokeStyle = '#4a3a2c';
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(postBase.sx, postBase.sy);
  ctx.lineTo(postTop.sx, postTop.sy);
  ctx.stroke();
  // tripod legs
  for (const s of [-1, 1]) {
    const foot = project(v, target.cx + s * target.radius * 0.9, 0, zT);
    ctx.beginPath();
    ctx.moveTo(foot.sx, foot.sy);
    ctx.lineTo(postTop.sx, postTop.sy);
    ctx.stroke();
  }
  // flavour beside the target — clamped so it stays on-screen at this depth
  const compX = Math.max(-14, Math.min(14, target.cx + target.radius * 1.8));
  if (target.stand === 'tree') {
    drawPine(ctx, v, { x: compX, z: zT - 1.5, h: target.radius * 1.6, kind: 'pine' });
  } else {
    drawSnowman(ctx, v, { x: compX, z: zT - 1.5, h: target.radius * 1.6, kind: 'snowman' });
  }
}

function drawTarget(ctx: CanvasRenderingContext2D, v: View, p: DrawParams): void {
  const { target, targetY } = p;
  const c = project(v, target.cx, targetY, target.z);
  const R = (target.radius * v.f) / target.z;
  // rings: red / white alternating, bullseye small and bright
  const rings: [number, string][] = [
    [1.0, '#f4f7fb'],
    [0.7, '#e33946'],
    [0.45, '#f4f7fb'],
    [0.2, '#e33946'],
  ];
  for (const [frac, color] of rings) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(c.sx, c.sy, R * frac, 0, Math.PI * 2);
    ctx.fill();
  }
  // rim + glow
  ctx.strokeStyle = '#22335e';
  ctx.lineWidth = Math.max(1.5, (0.1 * v.f) / target.z);
  ctx.beginPath();
  ctx.arc(c.sx, c.sy, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.save();
  ctx.shadowColor = 'rgba(125,211,252,0.5)';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(c.sx, c.sy, R * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = '#ff5b67';
  ctx.fill();
  ctx.restore();
  // pin in the bullseye
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(c.sx, c.sy, Math.max(1, R * 0.03), 0, Math.PI * 2);
  ctx.fill();
}

function drawFlight(ctx: CanvasRenderingContext2D, v: View, p: DrawParams): void {
  const fl = p.flight!;
  const zT = p.target.z;
  // Slow-mo warp: the arrow crawls through the last stretch (rendering
  // only — the impact still lands at FLIGHT_MS).
  const ease = flightEase(fl.t); // z advances linearly — perspective does the rest
  const pos = (t: number) => {
    const z = BOW.z + (zT - BOW.z) * t;
    const x = BOW.x + (fl.shot.impactX - BOW.x) * t;
    const y = BOW.y + (fl.shot.impactY - BOW.y) * t + Math.sin(t * Math.PI) * 1.5;
    return project(v, x, y, z);
  };
  // trail
  ctx.strokeStyle = 'rgba(125,211,252,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let k = 0; k <= 8; k++) {
    const t = Math.max(0, ease - (8 - k) * 0.05);
    const a = pos(t);
    if (k === 0) ctx.moveTo(a.sx, a.sy);
    else ctx.lineTo(a.sx, a.sy);
  }
  ctx.stroke();
  // arrow: black shaft + head + fletching, with a thin light outline so it
  // reads on the dark sky and the pale snow alike. Size shrinks with depth
  // but never below the floor.
  const a = pos(ease);
  const sz = flightArrowSize(a.s, v.h);
  const tailX = a.sx - sz;
  const tailY = a.sy - sz * 0.35;
  const shaftW = Math.max(1.2, 0.06 * a.s, v.h * 0.008);
  const headR = Math.max(1.5, sz * 0.22);
  const arrowPath = () => {
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(a.sx, a.sy);
    // fletching: two short vanes fanning back from the tail
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(tailX - sz * 0.28, tailY - sz * 0.22);
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(tailX - sz * 0.28, tailY + sz * 0.22);
  };
  ctx.strokeStyle = ARROW_OUTLINE;
  ctx.lineWidth = shaftW + 2.5;
  arrowPath();
  ctx.stroke();
  ctx.strokeStyle = ARROW_BLACK;
  ctx.lineWidth = shaftW;
  arrowPath();
  ctx.stroke();
  ctx.fillStyle = ARROW_BLACK;
  ctx.beginPath();
  ctx.arc(a.sx, a.sy, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ARROW_OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(a.sx, a.sy, headR, 0, Math.PI * 2);
  ctx.stroke();
}

function drawReticle(ctx: CanvasRenderingContext2D, v: View, p: DrawParams): void {
  if (!p.aim) return;
  const zT = p.target.z;
  const a = project(v, p.aim.x, p.aim.y, zT);
  const r = (1.6 * v.f) / zT;
  ctx.strokeStyle = 'rgba(125,211,252,0.9)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(a.sx, a.sy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(a.sx - r * 1.8, a.sy);
  ctx.lineTo(a.sx - r * 0.6, a.sy);
  ctx.moveTo(a.sx + r * 0.6, a.sy);
  ctx.lineTo(a.sx + r * 1.8, a.sy);
  ctx.moveTo(a.sx, a.sy - r * 1.8);
  ctx.lineTo(a.sx, a.sy - r * 0.6);
  ctx.moveTo(a.sx, a.sy + r * 0.6);
  ctx.lineTo(a.sx, a.sy + r * 1.8);
  ctx.stroke();
  // dot
  ctx.fillStyle = '#7dd3fc';
  ctx.beginPath();
  ctx.arc(a.sx, a.sy, 2, 0, Math.PI * 2);
  ctx.fill();
}

/** First-person bow pose (pure, DOM-free): where the archer's hand holds
 *  the bow, how far it leans toward the aim point, and where the nocked
 *  arrow points. The bow tracks the aim point: the grip rises and the
 *  lean straightens toward the crosshair as the draw grows, and rests
 *  low with a sideways lean when the player is not drawing (Brilliyan,
 *  2 Dec 2026 — "like a person holding a bow and shooting it", seen
 *  through the archer's own eyes). */
export interface BowPose {
  grip: { x: number; y: number };
  /** radians the limb axis leans from vertical (positive = top leans right). */
  tilt: number;
  /** half-length of the limbs (backing px). */
  limb: number;
  /** string nock point (pulled back toward the archer as power grows). */
  nock: { x: number; y: number };
  /** nocked arrow head point (toward the aim). */
  arrowTip: { x: number; y: number };
  /** wrist point, where the sleeve meets the hand. */
  wrist: { x: number; y: number };
}

export function bowPose(v: View, aimSx: number, aimSy: number, power: number): BowPose {
  const p = Math.min(1, Math.max(0, power));
  // The grip rises as you draw and tracks the aim point laterally.
  const gripY = v.h * (0.83 - 0.1 * p);
  const gripX = v.w / 2 + (aimSx - v.w / 2) * (0.1 + 0.1 * p);
  // The top of the bow leans toward the aim point; at rest (power 0) the
  // bow rests with an extra sideways lean, and straightens as you draw.
  const aimLean = Math.min(1, Math.max(-1, (aimSx - gripX) / (v.w / 2))) * 0.3;
  const tilt = aimLean + (1 - p) * 0.5;
  const limb = v.h * 0.14;
  // The string nock pulls back toward the archer (down-screen) with power.
  const nock = { x: gripX, y: gripY + p * v.h * 0.045 };
  // The nocked arrow runs from the nock toward the aim point,
  // foreshortened — it points into the range, so on screen it reads as a
  // short line from the bow up toward the crosshair.
  const dx = aimSx - nock.x;
  const dy = aimSy - nock.y;
  const len = Math.hypot(dx, dy) || 1;
  const arrowLen = Math.min(v.h * 0.16, len * 0.45);
  const arrowTip = { x: nock.x + (dx / len) * arrowLen, y: nock.y + (dy / len) * arrowLen };
  const wrist = { x: gripX, y: gripY + v.h * 0.06 };
  return { grip: { x: gripX, y: gripY }, tilt, limb, nock, arrowTip, wrist };
}

/** The archer's hand and sleeve (first-person view, Brilliyan 2 Dec 2026). */
const SKIN = '#e8b48a';
const SKIN_DARK = '#b97f52';
const SKIN_SHADE = 'rgba(180,120,70,0.35)';
const NAIL = '#f7e3d3';
const SLEEVE = '#24406b';
const SLEEVE_DARK = '#1a2f4f';

function drawBow(ctx: CanvasRenderingContext2D, v: View, p: DrawParams): void {
  // Aim point on screen (the crosshair); fall back to the target centre.
  const zT = p.target.z;
  const a = p.aim ? project(v, p.aim.x, p.aim.y, zT) : project(v, p.target.cx, p.targetY, zT);
  const pose = bowPose(v, a.sx, a.sy, p.power);
  const { grip } = pose;
  // Limb axis (up the bow, leaning toward the aim) and limb tips.
  const ax = Math.sin(pose.tilt);
  const ay = -Math.cos(pose.tilt);
  const tip1 = { x: grip.x - ax * pose.limb, y: grip.y - ay * pose.limb };
  const tip2 = { x: grip.x + ax * pose.limb, y: grip.y + ay * pose.limb };
  // The bow bulges toward the aim point.
  const bdx = a.sx - grip.x;
  const bdy = a.sy - grip.y;
  const blen = Math.hypot(bdx, bdy) || 1;
  const ctrl = { x: grip.x + (bdx / blen) * pose.limb * 0.45, y: grip.y + (bdy / blen) * pose.limb * 0.45 };

  ctx.save();
  // --- Forearm + sleeve, from the bottom edge up to the wrist ------------
  ctx.fillStyle = SLEEVE;
  ctx.beginPath();
  ctx.moveTo(grip.x - v.w * 0.055, v.h);
  ctx.lineTo(grip.x - v.w * 0.028, pose.wrist.y);
  ctx.lineTo(grip.x + v.w * 0.028, pose.wrist.y);
  ctx.lineTo(grip.x + v.w * 0.055, v.h);
  ctx.closePath();
  ctx.fill();
  // cuff
  ctx.strokeStyle = SLEEVE_DARK;
  ctx.lineWidth = Math.max(2, v.h * 0.006);
  ctx.beginPath();
  ctx.moveTo(grip.x - v.w * 0.032, pose.wrist.y + v.h * 0.012);
  ctx.lineTo(grip.x + v.w * 0.032, pose.wrist.y + v.h * 0.012);
  ctx.stroke();

  // --- Bow limbs: a recurve arc bulging toward the aim --------------------
  // Drawn bold (main stroke + lighter highlight) so the bow reads clearly
  // at phone size and does not blend into the target stand's legs.
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = Math.max(4, v.h * 0.016);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tip1.x, tip1.y);
  ctx.quadraticCurveTo(ctrl.x, ctrl.y, tip2.x, tip2.y);
  ctx.stroke();
  ctx.strokeStyle = '#c08a4e';
  ctx.lineWidth = Math.max(1.5, v.h * 0.005);
  ctx.beginPath();
  ctx.moveTo(tip1.x, tip1.y);
  ctx.quadraticCurveTo(ctrl.x, ctrl.y, tip2.x, tip2.y);
  ctx.stroke();
  // riser (the grip section) — thicker, darker
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = Math.max(4, v.h * 0.012);
  ctx.beginPath();
  ctx.moveTo(grip.x - ax * pose.limb * 0.28, grip.y - ay * pose.limb * 0.28);
  ctx.lineTo(grip.x + ax * pose.limb * 0.28, grip.y + ay * pose.limb * 0.28);
  ctx.stroke();

  // --- String: limb tips to the nock (pulled back with the draw) ----------
  ctx.strokeStyle = 'rgba(240,244,255,0.85)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(tip1.x, tip1.y);
  ctx.lineTo(pose.nock.x, pose.nock.y);
  ctx.lineTo(tip2.x, tip2.y);
  ctx.stroke();

  // --- Nocked arrow: black shaft + head + fletching, pointing at the aim --
  const nock = pose.nock;
  const tip = pose.arrowTip;
  const shaftW = Math.max(1.5, v.h * 0.011);
  const headR = Math.max(1.5, v.h * 0.006);
  const arrowPath = () => {
    ctx.beginPath();
    ctx.moveTo(nock.x, nock.y);
    ctx.lineTo(tip.x, tip.y);
    // fletching: two short vanes fanning back from the tail
    const fx = tip.x - nock.x;
    const fy = tip.y - nock.y;
    const fl = Math.hypot(fx, fy) || 1;
    const ux = fx / fl;
    const uy = fy / fl;
    const px = -uy;
    const py = ux;
    const van = v.h * 0.02;
    ctx.moveTo(nock.x, nock.y);
    ctx.lineTo(nock.x - ux * van + px * van * 0.7, nock.y - uy * van + py * van * 0.7);
    ctx.moveTo(nock.x, nock.y);
    ctx.lineTo(nock.x - ux * van - px * van * 0.7, nock.y - uy * van - py * van * 0.7);
  };
  ctx.strokeStyle = ARROW_OUTLINE;
  ctx.lineWidth = shaftW + 2.5;
  arrowPath();
  ctx.stroke();
  ctx.strokeStyle = ARROW_BLACK;
  ctx.lineWidth = shaftW;
  arrowPath();
  ctx.stroke();
  ctx.fillStyle = ARROW_BLACK;
  ctx.beginPath();
  ctx.arc(tip.x, tip.y, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ARROW_OUTLINE;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(tip.x, tip.y, headR, 0, Math.PI * 2);
  ctx.stroke();

  // --- The archer's hand, gripping the riser ------------------------------
  // Drawn in the bow's own frame (translated to the grip, rotated by the
  // lean) so hand and bow move as one unit toward the aim point.
  ctx.save();
  ctx.translate(grip.x, grip.y);
  ctx.rotate(pose.tilt);
  const hw = v.w * 0.032; // palm half-width
  const hh = v.h * 0.05; // palm half-height
  // palm / back of the hand
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.ellipse(0, 0, hw, hh, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = SKIN_DARK;
  ctx.lineWidth = Math.max(1.5, v.h * 0.004);
  ctx.beginPath();
  ctx.ellipse(0, 0, hw, hh, 0, 0, Math.PI * 2);
  ctx.stroke();
  // shading on the lower half of the palm
  ctx.fillStyle = SKIN_SHADE;
  ctx.beginPath();
  ctx.ellipse(0, hh * 0.45, hw * 0.85, hh * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // four fingers wrapped around the grip: thick rounded bars across the
  // riser, stacked along it; the knuckle bumps sit on the near side.
  ctx.strokeStyle = SKIN;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(3, v.h * 0.02);
  const fingerYs = [-0.036, -0.012, 0.012, 0.036];
  for (const fy of fingerYs) {
    const y = fy * v.h;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.7, y);
    ctx.lineTo(hw * 0.95, y);
    ctx.stroke();
  }
  // knuckle bumps at the near ends of the fingers
  ctx.fillStyle = SKIN;
  for (const fy of fingerYs) {
    ctx.beginPath();
    ctx.arc(hw * 0.95, fy * v.h, Math.max(2, v.h * 0.01), 0, Math.PI * 2);
    ctx.fill();
  }
  // finger separation lines (thin, darker)
  ctx.strokeStyle = SKIN_DARK;
  ctx.lineWidth = Math.max(1, v.h * 0.003);
  for (const fy of [-0.024, 0, 0.024]) {
    const y = fy * v.h;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.6, y);
    ctx.lineTo(hw * 0.85, y);
    ctx.stroke();
  }
  // thumb on the far side, diagonal across the riser
  ctx.strokeStyle = SKIN;
  ctx.lineWidth = Math.max(3, v.h * 0.022);
  ctx.beginPath();
  ctx.moveTo(-hw * 0.8, hh * 0.35);
  ctx.lineTo(-hw * 1.15, -hh * 0.35);
  ctx.stroke();
  // thumbnail
  ctx.fillStyle = NAIL;
  ctx.beginPath();
  ctx.ellipse(-hw * 1.05, -hh * 0.3, Math.max(2, v.w * 0.008), Math.max(3, v.h * 0.008), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawHudCanvas(ctx: CanvasRenderingContext2D, v: View, p: DrawParams): void {
  // wind indicator, top LEFT — top centre sits inside the target circle
  // whenever the target rides high, and the text printed over the rings.
  const label = Math.abs(p.wind) < 0.03 ? 'calm' : `${p.wind > 0 ? '→' : '←'}${Math.abs(p.wind).toFixed(2)}`;
  ctx.save();
  ctx.font = `600 ${Math.round(v.h * 0.032)}px system-ui, sans-serif`;
  ctx.fillStyle = 'rgba(125,211,252,0.95)';
  ctx.textAlign = 'left';
  const x0 = v.w * 0.06;
  const n = Math.min(3, Math.ceil(Math.abs(p.wind) / 0.16));
  ctx.fillText(`wind ${Math.abs(p.wind) < 0.03 ? '' : p.wind > 0 ? '→'.repeat(n) : '←'.repeat(n)}`, x0, v.h * 0.07);
  ctx.font = `500 ${Math.round(v.h * 0.022)}px system-ui, sans-serif`;
  ctx.fillStyle = 'rgba(159,179,217,0.85)';
  ctx.fillText(label, x0, v.h * 0.105);
  ctx.restore();

  // draw-power meter, bottom left of the bow
  if (p.power > 0.01) {
    const bw = v.w * 0.3;
    const bh = v.h * 0.02;
    const bx = v.w / 2 - bw / 2;
    const by = v.h * 0.955;
    ctx.fillStyle = 'rgba(10,16,38,0.65)';
    ctx.fillRect(bx - 3, by - 3, bw + 6, bh + 6);
    const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    g.addColorStop(0, '#4ade80');
    g.addColorStop(0.6, '#ffd166');
    g.addColorStop(1, '#ef4444');
    ctx.fillStyle = g;
    ctx.fillRect(bx, by, bw * p.power, bh);
    ctx.strokeStyle = 'rgba(125,211,252,0.7)';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx - 3, by - 3, bw + 6, bh + 6);
  }
}

function drawFx(ctx: CanvasRenderingContext2D, v: View, p: DrawParams): void {
  const zT = p.target.z;
  for (const f of p.fx) {
    const k = f.age / FX_TTL;
    if (f.kind === 'popup') {
      const pt = project(v, f.x, f.y + k * 5, zT);
      ctx.save();
      ctx.globalAlpha = 1 - k;
      ctx.font = `800 ${Math.round((f.big ? 0.055 : 0.04) * v.h * Math.min(1, zT / 30 + 0.4))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = f.big ? '#7dd3fc' : '#ffd166';
      ctx.shadowColor = '#000';
      ctx.shadowBlur = 4;
      ctx.fillText(f.text ?? '', pt.sx, pt.sy);
      ctx.restore();
    } else if (f.parts) {
      for (const part of f.parts) {
        const d = part.speed * k;
        const pt = project(v, f.x + part.dx * d, f.y + part.dy * d, zT);
        ctx.save();
        ctx.globalAlpha = 1 - k;
        ctx.fillStyle = f.big ? '#7dd3fc' : '#ffd166';
        const r = Math.max(1, ((f.big ? 0.22 : 0.14) * v.f) / zT * (1 - k * 0.7));
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }
}

/** Close-up zoom for the final approach (Brilliyan, 2 Dec 2026): while the
 *  arrow closes in, the camera pushes toward the target; after impact the
 *  close-up holds while the hit feedback is fresh, then eases back to 1×
 *  over ~0.4 s so the view never snaps. Rendering only — no game state. */
interface Zoom {
  factor: number;
  cx: number;
  cy: number;
}

function zoomFor(p: DrawParams, v: View): Zoom | null {
  if (p.flight) {
    const f = flightZoomFactor(p.flight.t);
    if (f <= 1) return null;
    const c = project(v, p.target.cx, p.targetY, p.target.z);
    return { factor: f, cx: c.sx, cy: c.sy };
  }
  const fresh = p.fx.filter((f) => f.age < 0.4);
  if (!fresh.length) return null;
  const age = Math.min(...fresh.map((f) => f.age));
  const f = 1 + 0.5 * (1 - age / 0.4);
  const c = project(v, fresh[0].x, fresh[0].y, p.target.z);
  return { factor: f, cx: c.sx, cy: c.sy };
}

/** One frame of the whole scene. Flakes advance by dt (wind-aware). */
export function drawScene(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  v: View,
  p: DrawParams,
): void {
  // A zero/negative view must never reach the draw code: with f = 0 every
  // projection collapses, and (before the segment-count fix) the sky loops
  // stepped by v.w/N would spin forever. Skip the frame instead.
  if (!Number.isFinite(v.w) || !Number.isFinite(v.h) || v.w <= 0 || v.h <= 0) return;
  stepFlakes(scene, Math.min(p.dt, 0.1), p.wind);
  // Close-up zoom (final approach + fresh hit feedback) applies to the
  // world only — reticle, bow and HUD stay unzoomed.
  const zoom = zoomFor(p, v);
  ctx.save();
  if (zoom) {
    ctx.translate(zoom.cx, zoom.cy);
    ctx.scale(zoom.factor, zoom.factor);
    ctx.translate(-zoom.cx, -zoom.cy);
  }
  drawSky(ctx, v, scene, p.t);
  drawGround(ctx, v);

  // far snow, then the depth-sorted trees / target, then near snow
  for (const f of scene.flakes) if (f.z > 12) drawFlake(ctx, v, f);

  for (const tr of scene.trees) {
    if (tr.z < p.target.z + 3 && tr.z > p.target.z - 3 && Math.abs(tr.x - p.target.cx) < 6) continue;
    (tr.kind === 'pine' ? drawPine : drawSnowman)(ctx, v, tr);
  }
  drawTargetStand(ctx, v, p);
  drawTarget(ctx, v, p);
  if (p.flight) drawFlight(ctx, v, p);

  for (const f of scene.flakes) if (f.z <= 12) drawFlake(ctx, v, f);

  drawFx(ctx, v, p);
  ctx.restore();

  if (p.playing) {
    drawReticle(ctx, v, p);
    drawBow(ctx, v, p);
    drawHudCanvas(ctx, v, p);
  }
}

/** Spawn the hit feedback for a shot (popup + burst) at the impact point. */
export function spawnShotFx(shot: ShotResult): Fx[] {
  const out: Fx[] = [];
  const big = shot.ring === 10;
  out.push({
    kind: 'popup',
    x: shot.impactX,
    y: shot.impactY,
    text: shot.points > 0 ? `+${shot.points}` : 'MISS',
    big,
    age: 0,
  });
  if (shot.ring === 10)
    out.push({ kind: 'popup', x: shot.impactX, y: shot.impactY + 1.5, text: 'BULLSEYE!', big: true, age: 0 });
  if (shot.windBonus)
    out.push({ kind: 'popup', x: shot.impactX, y: shot.impactY - 1.5, text: 'wind read +25', big: false, age: 0 });
  const parts: FxPart[] = [];
  const n = big ? 14 : 8;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
    const sp = (big ? 2.2 : 1.3) + Math.random() * 0.8;
    parts.push({ dx: Math.cos(a), dy: Math.sin(a), speed: sp });
  }
  out.push({ kind: 'burst', x: shot.impactX, y: shot.impactY, big, age: 0, parts });
  return out;
}

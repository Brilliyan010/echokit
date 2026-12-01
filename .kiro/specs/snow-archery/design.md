# Design: snow-archery (front-view 3D)

## Overview
`apps/snow-archery`: React + Vite. **Touch-only** (entrant decision): no
EchoKit engine, no mic, no voice events, no calibration. Pure game logic in
`src/archery.ts` (no React, no DOM, no canvas); the 3D scene in
`src/scene3d.ts` (projection math + canvas drawing, no React); `src/App.tsx`
is a thin shell: HUD/overlays in DOM, everything visual inside one canvas.

## 3D approach (why)
Chosen: **hand-rolled perspective projection onto canvas 2D** — a camera at
the player's eye, world points `(x, y, z)` (y up, z down-range), projected as

```
screenX = W/2 + f · (x − camX) / z
screenY = horizonY + f · (eyeY − y) / z      scale = f / z
```

with `f ≈ 1.05 · canvasHeight`, `eyeY = 12`, horizon at 0.42·H. Rationale: a
full 3D engine (three.js ≈ 150 KB+ min) bloats a phone-first bundle for a
scene that is a target plane, a ground plane, billboards and particles; the
projection is ~20 lines of pure math, unit-testable in Node, and every
visual (target size with distance, arrow flying into depth, parallax
snowfall) is genuinely perspective-correct — a true 3D rendering, not a
flat picture dressed up. Inverse projection maps a finger's screen position
to a world point on the target plane: `x = (sx − W/2) · zT / f`,
`y = eyeY − (sy − horizonY) · zT / f`.

## Game model (archery.ts, pure)
The target lives on a plane at depth `zT` (30 / 45 / 60 by level). All aim /
impact / target coordinates are world units on that plane (x lateral,
y height, ground y = 0):

- `powerFromHold(heldMs)` — draw ramps 0→1 over `DRAW_MS = 800 ms`; the
  finger's hold is the draw, the finger's position is the aim.
- `fireArrow(state, power, now, rng)` — impact = aim + gust-scaled wind
  drift (`gust · 8 / max(power, 0.3)` in plane units, plus ±0.35 scatter);
  rings by radial distance from the target centre: ≤0.2·r = 10, ≤0.45·r = 8,
  ≤0.7·r = 6, ≤r = 4, else 0.
- Wind-compensation bonus (+25): ring ≥ 6, |gust| > 0.1, aim ≥ 0.8 world
  units upwind of the target centre.
- Combo: consecutive bullseyes multiply ring points by `1 + 0.25·streak`
  (cap ×2). Any non-bullseye resets.
- Moving targets (level 3): `targetYAt(target, t)` = base ± amp·sin(2πt/T),
  T ≥ 4 s; the shot is scored against the target's y at impact time
  (release + FLIGHT_MS = 600 ms).
- Rounds: 3 levels × 3 arrows; ≥ 90 after 9 arrows wins. Phase machine
  unchanged (`menu | playing | paused | levelClear | won | lost`).

## Scene (scene3d.ts)
- Ground: perspective plane y = 0 — converging lane lines at fixed world x,
  cross-lines at fixed z, horizon glow.
- Trees: pine billboards at scattered (x, z), sorted far→near, drawn with
  projected base + projected height (true size with distance); a couple of
  snowmen for flavour. The target stands on a tripod post at (cx, 0, zT).
- Snow: ~140 true 3D particles, each with its own z; a constant world fall
  speed becomes large/fast near the camera and small/slow far away — depth
  layering falls out of the projection. Wind nudges flake x.
- Sky: night gradient, stars, two aurora ribbons drifting, hill silhouettes
  near the horizon; subtle camera sway (camX = 0.25·sin(t/3)) moves the whole
  projection.
- Arrow: interpolates world position from the bow (0, 9, 1.2) to the impact
  point (impactX, impactY, zT), with z advancing linearly — it shrinks as it
  recedes; short trail of previous world positions. Stuck arrows from earlier
  shots are drawn on the target plane.
- FX in canvas: score popups rising from the impact point; particle bursts
  radiating in the plane (bigger on bullseye); draw-power meter arc; wind
  indicator arrows.
- Everything drawn each frame in one `requestAnimationFrame` loop; DOM
  handles only the HUD and overlay screens.

## App flow
Start screen (title, how-to-play, best score) → 3 rounds with level-clear
celebrations between → game-over screen. Pause freezes input; restart
rebuilds state. Best score in `localStorage` (`snow-archery:best`).

## What was cut (honesty)
- No 3D library, no shadow mapping, no true 3D meshes — the "3D" is a real
  perspective projection of 3D points, billboards and particles onto canvas
  2D. That is the lightest implementation that is genuinely 3D.
- The old side-view board (100 × 60) and drag-distance power are gone; power
  is now hold-duration (the drag moves the aim).

## Testing
- Unit (`archery.test.ts`): hold→power ramp, aim clamping, wind drift sign &
  power scaling, ring scoring, wind bonus, combo, moving-target position at
  impact, round progression, win/lose thresholds, post-game immutability.
- Unit (`scene3d` projection tests in `archery.test.ts`): farther points
  project smaller; `screenToPlane` round-trips `project` at the target depth;
  horizon behaviour.
- Smoke: `vite build`; `pnpm test` all green; Scream House + Hush untouched.

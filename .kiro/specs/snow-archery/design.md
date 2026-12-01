# Design: snow-archery

## Overview
`apps/snow-archery`: React + Vite, structure copied from `apps/scream-house`
(the scaffold CLI template is incomplete). **Touch-only** (entrant decision):
no EchoKit engine, no mic, no voice events, no calibration. Pure game logic in
`src/archery.ts` (no React, no audio); `src/App.tsx` is a thin view over it.

## Board model
Abstract board: 100 wide × 60 tall (x right, y up). All geometry is in these
units, so the logic is unit-tested in Node with no DOM.

- `aimFromDrag(start, current, maxPull)` — press point = aim, drag distance =
  power (0..1). Pure mapping, unit-tested.
- `fireArrow(state, power, now, rng)` — impact = aim + gust-scaled wind drift
  (÷ power) + scatter (0.6 units). Rings by distance from the target centre:
  ≤0.2·r = 10, ≤0.45·r = 8, ≤0.7·r = 6, ≤1·r = 4, else 0.
- Wind-compensation bonus (+25): ring ≥ 6, gust > 0.1, aim ≥ 1 unit upwind.
- Combo: consecutive bullseyes multiply the ring points by
  `1 + 0.25·min(streak, 4)` (×1 → ×2). Any non-bullseye resets the streak.
- Moving targets (level 3): `targetYAt(target, t)` = base ± amp·sin(2πt/T),
  T ≥ 4000 ms, amp ≤ 6. The impact uses the target's y at impact time
  (release + flight time).

## Rounds
3 levels × 3 arrows. `makeRound(level, rng)` rolls wind (±0.15 / ±0.30 / ±0.45),
target (radius 8 / 6 / 4.5, cx 60 / 75 / 85, stand tree/snowman, level 3
moving). After 9 arrows: score ≥ 90 wins, else loses. Phase machine:
`menu | playing | paused | levelClear | won | lost`.

## App flow
Start screen (title, how-to-play, best score) → 3 rounds with level-clear
celebrations between → game over screen. Pause freezes input; restart rebuilds
state. Best score in `localStorage` (`snow-archery:best`).

## Feedback (all CSS, no assets)
Animated snowfall (two parallax layers), parallax hills, aurora gradient drift,
arrow flight animation with trail, particle burst on hit (stronger on
bullseye), score popups, combo popups, draw-power meter, wind indicator with
direction arrows, hit shake, level-clear celebration. Zero image downloads.

## Testing
- Unit (`archery.test.ts`): drag→aim/power mapping, wind drift sign & power
  scaling, ring scoring, wind bonus, combo multiplier, moving-target position,
  round progression, win/lose thresholds, post-game immutability.
- Smoke: `vite build`; `pnpm test` all green; Scream House + Hush untouched.

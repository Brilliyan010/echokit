# Spec: snow-archery (front-view 3D rework)

## Introduction
Snow Archery is the third demo app (second game): a touch-only archery game,
built to a "Play Store beta" feel. Per the entrant's decision it uses NO voice
controls and no microphone at all — a phone with no mic is the primary target
device. Scream House and Hush remain the voice-driven demos.

At the entrant's explicit request ("Aku mau yg dari depan bukan dari samping",
then "Buat 3D") the game was reworked from the original side view into a
**front view with real 3D depth**: the player faces the target head-on down a
snowy range; the arrow visibly flies forward into the scene.

## Requirements

### Requirement 1: Touch controls (the only controls)
**User Story:** As a player on a phone with no mic, I want to aim and shoot
with my fingers, so the game is fully playable by touch alone.
#### Acceptance Criteria
1. WHEN the player presses a finger on the range THEN a crosshair SHALL
   appear on the target plane, perspective-correct under the finger.
2. WHEN the player drags THEN the crosshair SHALL track the finger (the aim
   is the finger's position projected onto the target plane).
3. WHEN the finger is held THEN the draw power SHALL ramp from 0 to 1
   (≈ 0.8 s to full draw), shown on an on-canvas draw meter.
4. WHEN the player lifts the finger with a real draw (power > ~0.05) THEN the
   arrow SHALL fire at the current aim with the current power; a quick tap
   (no draw) SHALL only re-aim.
5. WHEN the player presses a key (desktop testing only) THEN arrow keys SHALL
   nudge the aim and holding Space SHALL draw, releasing it SHALL fire —
   secondary to touch, never required.

### Requirement 2: True 3D front view (perspective, not a flat picture)
**User Story:** As a player, I want to face the target down a real
three-dimensional snowy range, so depth is a visible part of the game.
#### Acceptance Criteria
1. WHEN the scene renders THEN every element (target, trees, ground, snow,
   arrows) SHALL be a 3D world point passed through a perspective projection
   onto the 2D canvas — camera at the player's eye, target down-range.
2. WHEN the arrow flies THEN it SHALL travel forward in world depth toward
   the target plane, shrinking perspective-correctly as it recedes.
3. WHEN snow falls THEN flakes at different world depths SHALL read
   differently (near = large/fast, far = small/slow) — layered parallax from
   the projection, not from separate 2D layers.
4. WHEN the scene renders THEN trees and hills SHALL stand at varying
   distances, the ground SHALL be a perspective plane (converging lanes), and
   a subtle camera sway SHALL animate the view.
5. WHEN the target is at a farther level THEN it SHALL render smaller in
   correct perspective for its distance (level distances 30 / 45 / 60).
6. The implementation SHALL be honest: it is a hand-rolled perspective
   projection on canvas 2D (no 3D engine, no fake flat-image 3D). Anything
   cut is recorded in tasks.md.

### Requirement 3: Range, wind, and scoring
**User Story:** As a player, I want wind, distance, and moving targets to
matter, so aiming is a skill worth scoring.
#### Acceptance Criteria
1. WHEN a round starts THEN the range SHALL generate a target (with a stand
   flavour) at the level's distance, and a wind that grows with the level
   (0.15 / 0.30 / 0.45 max).
2. WHEN an arrow is released THEN the impact point on the target plane SHALL
   drift downwind, scaled by a per-shot gust and divided by power (a weak,
   rushed draw drifts more), plus small scatter.
3. WHEN the arrow lands THEN points SHALL be by ring: bullseye 10, then
   8, 6, 4; a full miss is 0 — rings sized by radial distance from the
   target centre.
4. WHEN the player hits ring ≥ 6 while aiming ≥ 0.8 world units upwind of
   centre against a real gust THEN a wind-compensation bonus (+25) SHALL be
   awarded; the wind indicator and the visible drift SHALL agree in
   direction.
5. WHEN the player lands consecutive bullseyes THEN a combo multiplier SHALL
   apply (up to ×2), shown in a popup.
6. WHEN level 3 is active THEN the target SHALL drift up and down on the
   plane while the player aims (period ≥ 4 s), and the shot SHALL be scored
   against where the target is at impact time.

### Requirement 4: Levels and progression
**User Story:** As a player, I want rising difficulty and clear screens,
so the game feels complete rather than a prototype.
#### Acceptance Criteria
1. WHEN a round's 3 arrows are spent THEN a level-complete screen SHALL show
   (score so far, best score) and the next level SHALL start on tap.
2. WHEN levels rise THEN targets SHALL be farther and smaller in apparent
   size (radius 6 / 5 / 4 world units at 30 / 45 / 60) with stronger wind,
   and level 3 targets SHALL move.
3. WHEN 3 rounds are finished with score ≥ 90 THEN the game SHALL be won,
   else lost; both end on a screen with score, best score, and Play again.
4. WHEN a game ends THEN the best score SHALL persist in `localStorage`
   (nothing else is ever stored).
5. WHEN the player pauses or restarts THEN a pause button and a restart
   button SHALL exist and work mid-game.

### Requirement 5: Feel and feedback
**User Story:** As a player, I want the game to react to everything I do,
so it feels alive.
#### Acceptance Criteria
1. WHEN the player draws THEN an on-canvas draw meter SHALL show the ramp.
2. WHEN the arrow flies THEN it SHALL visibly travel into the scene with a
   trail, perspective-correct.
3. WHEN the arrow hits THEN a particle burst + screen shake + score popup
   SHALL play at the impact point; a bullseye gets a stronger burst.
4. WHEN the round changes THEN a celebration screen SHALL show.
5. WHEN the game runs on a small screen THEN the layout SHALL not break and
   touches SHALL register without lag (single canvas scene, DOM only for
   HUD/overlays).

### Requirement 6: No microphone, no server
**User Story:** As a privacy-conscious player, I want a game that never asks
for mic, camera, or network, so it runs anywhere.
#### Acceptance Criteria
1. WHEN the game starts THEN it SHALL never request the microphone or any
   permission, and SHALL not use the EchoKit engine.
2. WHEN it runs THEN all logic SHALL be on-device with no network calls.

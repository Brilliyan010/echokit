# Spec: snow-archery

## Introduction
Snow Archery is the third demo app (second game): a touch-only archery game in
a snowy night forest, built to a "Play Store beta" feel. Per the entrant's
decision ("Pakai sentuhan aja") it uses NO voice controls and no microphone at
all — a phone with no mic is the primary target device. Scream House and Hush
remain the voice-driven demos.

## Requirements

### Requirement 1: Touch controls (the only controls)
**User Story:** As a player on a phone with no mic, I want to aim and shoot
with my fingers, so the game is fully playable by touch alone.
#### Acceptance Criteria
1. WHEN the player presses a finger on the range THEN the press point SHALL
   become the aim point.
2. WHEN the player drags away from the press point THEN the draw power SHALL
   grow with drag distance (0 at 0, capped at 1) — "fingers control the aiming".
3. WHEN the player lifts the finger (drag > ~0) THEN the arrow SHALL be
   released with the current aim and power.
4. WHEN the player taps (no drag) THEN the tap SHALL re-aim without shooting.
5. WHEN the player presses a key (desktop testing only) THEN arrow keys SHALL
   nudge the aim and holding Space SHALL draw, releasing it SHALL fire —
   secondary to touch, never required.

### Requirement 2: Range, wind, and scoring
**User Story:** As a player, I want wind, distance, and moving targets to
matter, so aiming is a skill worth scoring.
#### Acceptance Criteria
1. WHEN a round starts THEN the range SHALL generate a target (on a tree or
   snowman) and a wind that grows with the level (0.15 / 0.30 / 0.45 max).
2. WHEN an arrow is released THEN the impact point SHALL drift downwind,
   scaled by a per-shot gust and divided by power, plus small scatter.
3. WHEN the arrow lands THEN points SHALL be by ring: bullseye 10, then
   8, 6, 4; a full miss is 0.
4. WHEN the player hits ring ≥ 6 while aiming ≥ 1 unit upwind of centre
   against a real gust THEN a wind-compensation bonus (+25) SHALL be awarded.
5. WHEN the player lands consecutive bullseyes THEN a combo multiplier SHALL
   apply (up to ×2), shown in a popup.
6. WHEN level 3 is active THEN the target SHALL drift up and down while the
   player aims (period ≥ 4 s, amplitude ≤ 6 units).

### Requirement 3: Levels and progression
**User Story:** As a player, I want rising difficulty and clear screens,
so the game feels complete rather than a prototype.
#### Acceptance Criteria
1. WHEN a round's 3 arrows are spent THEN a level-complete screen SHALL show
   (score so far, best score) and the next level SHALL start on tap.
2. WHEN levels rise THEN targets SHALL be farther away and smaller
   (radius 8 / 6 / 4.5, distance 60 → 85) with stronger wind, and level 3
   targets SHALL move.
3. WHEN 3 rounds are finished with score ≥ 90 THEN the game SHALL be won,
   else lost; both end on a screen with score, best score, and Play again.
4. WHEN a game ends THEN the best score SHALL persist in `localStorage`
   (nothing else is ever stored).
5. WHEN the player pauses or restarts THEN a pause button and a restart
   button SHALL exist and work mid-game.

### Requirement 4: Feel and feedback
**User Story:** As a player, I want the game to react to everything I do,
so it feels alive.
#### Acceptance Criteria
1. WHEN the player draws THEN a power meter SHALL show the current draw.
2. WHEN the arrow flies THEN it SHALL visibly travel to the impact with a
   trail, and the wind indicator SHALL match the drift direction.
3. WHEN the arrow hits THEN a particle burst + screen feedback + score
   popup SHALL play; a bullseye gets a stronger burst.
4. WHEN the round changes THEN a celebration screen SHALL show.
5. WHEN the game runs on a small screen THEN the layout SHALL not break and
   touches SHALL register without lag.

### Requirement 5: No microphone, no server
**User Story:** As a privacy-conscious player, I want a game that never asks
for mic, camera, or network, so it runs anywhere.
#### Acceptance Criteria
1. WHEN the game starts THEN it SHALL never request the microphone or any
   permission, and SHALL not use the EchoKit engine.
2. WHEN it runs THEN all logic SHALL be on-device with no network calls.

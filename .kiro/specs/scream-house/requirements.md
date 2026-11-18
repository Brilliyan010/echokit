# Spec: scream-house

## Introduction
Scream House is the game demo: a haunted house played with your voice. It proves EchoKit works for games.

## Requirements

### Requirement 1: Rooms and ghosts
**User Story:** As a player, I want ghosts to appear in different rooms, so the game feels like exploring a house.
#### Acceptance Criteria
1. WHEN the game starts THEN the player SHALL begin in the Foyer with 2 candles and score 0.
2. WHEN playing THEN ghosts SHALL spawn in the current room (max 2 alive).
3. WHEN a ghost is left alone for 9 s THEN it SHALL attack and cost one candle.

### Requirement 2: Voice controls
**User Story:** As a player, I want my voice to be the controller, so the game is playable without a keyboard.
#### Acceptance Criteria
1. WHEN the player shouts and a ghost is present THEN one ghost SHALL be banished (+100).
2. WHEN the player whispers THEN the player SHALL move to the next room (+25).
3. WHEN the player claps THEN one candle SHALL light, up to 3 (+10).
4. WHEN the room is silent with no ghost near THEN the player SHALL earn a stillness bonus (+10).

### Requirement 3: Win / lose
**User Story:** As a player, I want a clear goal and a clear failure, so the game is worth replaying.
#### Acceptance Criteria
1. WHEN 3 ghosts are banished THEN the level SHALL advance; clearing level 3 SHALL win the game.
2. WHEN the last candle is lost THEN the game SHALL end (lost).
3. WHEN the game ends THEN sound events SHALL no longer change the score.

### Requirement 4: No-mic fallback
**User Story:** As a judge without a microphone, I want to play anyway, so I can evaluate the game.
#### Acceptance Criteria
1. WHEN the player has no mic THEN Demo Mode buttons SHALL trigger the same events through the real detector.
2. WHEN the player presses C / S / W THEN the matching event SHALL be simulated through the event bus.

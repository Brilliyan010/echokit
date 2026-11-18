# Spec: event-detector

## Introduction
The detector turns feature streams into typed events: `clap`, `shout`, `whisper`, `silence`, `hum:note`. It must be trustworthy in a noisy room — false positives ruin both demo apps.

## Requirements

### Requirement 1: Clap
**User Story:** As a player, I want a sharp clap to trigger exactly one action, so candles light when I clap and only when I clap.
#### Acceptance Criteria
1. WHEN a transient spike collapses within one frame THEN the system SHALL emit one `clap` event.
2. WHEN 60 seconds of sub-noise-floor audio is fed THEN the system SHALL emit zero `clap` events.
3. WHEN two clap spikes occur 100 ms apart THEN the system SHALL emit exactly one `clap` (debounce 250 ms).
4. WHEN two clap spikes occur 500 ms apart THEN the system SHALL emit two `clap` events.

### Requirement 2: Shout vs clap
**User Story:** As a player, I want a shout to banish a ghost, not light a candle, so the two inputs feel distinct.
#### Acceptance Criteria
1. WHEN loud energy is sustained across frames THEN the system SHALL emit `shout`, not `clap`.
2. WHEN a shout fixture is fed THEN the system SHALL emit zero `clap` events.

### Requirement 3: Whisper and silence
**User Story:** As a player, I want whispering to sneak and staying quiet to earn a bonus, so quiet play is rewarded.
#### Acceptance Criteria
1. WHEN energy stays inside the whisper band for 300 ms THEN the system SHALL emit `whisper`.
2. WHEN energy stays below the silence line for 2000 ms THEN the system SHALL emit exactly one `silence` event per quiet period.

### Requirement 4: Hum
**User Story:** As a builder, I want a stable pitch to produce a `hum:note` event, so note-controlled apps are possible.
#### Acceptance Criteria
1. WHEN a 440 Hz tone is sustained for 300 ms THEN the system SHALL emit `hum` with `note: "A4"`.
2. WHEN the pitch drifts more than 3% THEN the system SHALL reset the hum timer.

### Requirement 5: Thresholds
**User Story:** As a developer, I want all thresholds derived from room calibration, so the detector works in a quiet library and a noisy classroom.
#### Acceptance Criteria
1. WHEN calibration changes THEN the system SHALL use the new thresholds on the next frame.
2. WHEN the room is noisier THEN every threshold SHALL be higher (monotonic in noise floor).

# Spec: sound-engine-core

## Introduction
The audio engine turns microphone input into features (volume envelope, pitch, transients) that the event detector consumes. It must work in any modern browser with no dependencies and no server.

## Requirements

### Requirement 1: Microphone capture
**User Story:** As a player, I want the app to ask for microphone access politely, so I understand why it needs the mic.
#### Acceptance Criteria
1. WHEN the app starts audio THEN the system SHALL request microphone access only after a user gesture.
2. WHEN permission is denied THEN the system SHALL offer Demo Mode instead of showing a raw error.
3. WHEN permission is granted THEN the system SHALL deliver PCM frames to the detector at ~64 ms intervals.

### Requirement 2: Feature extraction
**User Story:** As a developer, I want volume, pitch, and transient features from raw audio, so detectors can be written as pure functions.
#### Acceptance Criteria
1. WHEN a PCM frame arrives THEN the system SHALL compute RMS level and peak amplitude.
2. WHEN a frame is periodic and loud enough THEN the system SHALL report its fundamental frequency via autocorrelation (60–800 Hz, clarity ≥ 0.7).
3. WHEN a frame's energy is concentrated in a short burst THEN the system SHALL classify it as transient-like (sliding-window energy test).
4. WHEN the frame is silence or white noise THEN pitch detection SHALL return null.

### Requirement 3: Latency
**User Story:** As a player, I want my clap to light a candle immediately, so the game feels responsive.
#### Acceptance Criteria
1. WHEN a clap occurs THEN the system SHALL emit the `clap` event within 150 ms on a typical laptop.

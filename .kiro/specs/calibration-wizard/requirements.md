# Spec: calibration-wizard

## Introduction
Every room has a different noise floor. The wizard measures it in 30 seconds and derives every detector threshold from it — no fixed magic numbers.

## Requirements

### Requirement 1: Measure the room
**User Story:** As a new user, I want the app to learn how quiet my room is, so the detector works without me reading a manual.
#### Acceptance Criteria
1. WHEN calibration runs THEN the system SHALL sample RMS levels for the configured duration (default 30 s).
2. WHEN calibration finishes THEN the system SHALL store the calibration per device (localStorage) for the next visit.
3. WHEN one loud outlier occurs during calibration (a cough) THEN the noise floor SHALL move by less than 0.005 (robust percentile).

### Requirement 2: Derived thresholds
**User Story:** As a developer, I want thresholds that adapt to the room, so the same code works in a library and a classroom.
#### Acceptance Criteria
1. WHEN the noise floor is measured twice from the same levels THEN the thresholds SHALL be identical (idempotent).
2. WHEN the room is louder THEN every threshold SHALL be higher.
3. WHEN thresholds are derived THEN they SHALL be ordered: silence < whisperLow < whisperHigh < clap < shout.

### Requirement 3: Skip path
**User Story:** As an impatient user, I want to skip calibration, so I can play immediately.
#### Acceptance Criteria
1. WHEN the user skips THEN the system SHALL use the default calibration (noise floor 0.01).
2. WHEN the user skips THEN the system SHALL still offer recalibration later.

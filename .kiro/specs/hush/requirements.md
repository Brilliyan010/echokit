# Spec: hush

## Introduction
Hush is the utility demo: a noise monitor for classrooms and libraries. It proves EchoKit works for productivity tools — a different genre from Scream House, from the same foundation.

## Requirements

### Requirement 1: Live meter
**User Story:** As a teacher, I want to see at a glance how loud my class is, so I can react before it gets out of hand.
#### Acceptance Criteria
1. WHEN monitoring runs THEN the noise meter SHALL update at least 10 times per second.
2. WHEN the level crosses the quiet threshold THEN the guardian's mood SHALL change immediately.

### Requirement 2: Quiet streaks and stats
**User Story:** As a teacher, I want to reward quiet, so the class has a goal to aim for.
#### Acceptance Criteria
1. WHEN the room stays below the threshold THEN the quiet streak SHALL grow in real time.
2. WHEN a loud sample arrives THEN the streak SHALL reset to zero while the best streak is kept.
3. WHEN a session ends THEN the app SHALL show average level, peak level, quiet %, best streak, and duration.
4. WHEN a session ends THEN its summary SHALL be saved locally and listed under "Past sessions".

### Requirement 3: Class mode
**User Story:** As a teacher, I want a gentle warning when the class gets loud, so I do not have to shout myself.
#### Acceptance Criteria
1. WHEN class mode is on and the level goes over the threshold THEN the guardian card SHALL show a gentle warning.
2. WHEN the teacher moves the threshold slider THEN the quiet line SHALL update immediately.
   (Clarification, added on review: this is observable through the App's
   `quietThreshold` state, passed as the `quietThreshold` prop to the
   `NoiseMeter` component and read by the streak logic — moving the slider
   re-renders the meter and re-evaluates "quiet" on the next 10 Hz sample,
   with no restart of monitoring.)

### Requirement 4: No-mic fallback
**User Story:** As a librarian evaluating the app, I want to try it without a microphone.
#### Acceptance Criteria
1. WHEN Demo Mode plays a clap/shout/silence fixture THEN the meter, streak, and event feed SHALL react exactly as with a mic.
2. WHEN the user presses C / S THEN the matching event SHALL be simulated through the event bus.

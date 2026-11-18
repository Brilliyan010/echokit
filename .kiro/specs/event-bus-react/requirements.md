# Spec: event-bus-react

## Introduction
Apps must talk to the engine only through a typed event bus and React hooks. A new app should subscribe to an event in under 10 lines.

## Requirements

### Requirement 1: Typed bus
**User Story:** As a developer, I want events delivered exactly once, in order, so game logic never double-fires.
#### Acceptance Criteria
1. WHEN an event is emitted THEN every subscriber SHALL receive it exactly once, in emission order.
2. WHEN a subscriber unsubscribes THEN it SHALL receive no further events.
3. WHEN a subscriber throws THEN delivery to the other subscribers SHALL continue.
4. WHEN a subscriber subscribes mid-emit THEN the current emit SHALL be unaffected.

### Requirement 2: React hooks
**User Story:** As a developer, I want `useSoundEvent('clap', handler)` to just work, so I write game logic, not wiring.
#### Acceptance Criteria
1. WHEN a component uses `useSoundEvent` THEN the handler SHALL fire only for the subscribed event type.
2. WHEN the engine exposes `useEchoKit` THEN it SHALL provide mode, live level, event log, calibration, and start/stop/demo controls.
3. WHEN the handler closure changes THEN the subscription SHALL call the latest handler without resubscribing.

### Requirement 3: Demo Mode
**User Story:** As a judge with no microphone, I want to try the app anyway, so I can evaluate it.
#### Acceptance Criteria
1. WHEN Demo Mode plays a fixture THEN the audio SHALL pass through the same detector pipeline as microphone audio.
2. WHEN a fixture is played THEN the same events SHALL be detected as from equivalent microphone audio.

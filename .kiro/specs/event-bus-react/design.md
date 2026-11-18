# Design: event-bus-react

## Overview
- `EchoEventBus` (`packages/echokit/src/event-bus.ts`): `subscribe` returns an unsubscribe function; `emit` snapshots the subscriber set and try/catches per handler.
- `createEngine()` (`packages/echokit-react/src/engine.ts`): owns a `SoundDetector` + `EchoEventBus`; modes `idle | mic | demo`; `startMic`, `startDemo(kind)`, `stop`, `calibrate`, `simulate(type)` (keyboard fallback, delivered through the bus with confidence 1).
- `useEchoKit()` (`hooks.ts`): React wrapper polling engine state at 10 Hz (cheap; no re-render storm) and cleaning up on unmount.
- `useSoundEvent(engine, type, handler)`, `useNoiseLevel(engine)`, `useCalibrated(engine)`.
- Components: `CalibrationWizard`, `NoiseMeter` (`components.tsx`).

## Key decisions
- **Engine handle, not context:** apps hold one engine object; hooks take it explicitly. No provider boilerplate for a template's first app.
- **Snapshot-on-emit:** subscribing/unsubscribing inside a handler cannot corrupt the emit in flight.
- **Demo Mode is a first-class mode:** fixtures are fed frame-by-frame on a 64 ms timer through `detector.feed` — identical code path to the mic pump.

## Testing
- Unit (`event-bus.test.ts`): exactly-once, ordering, unsubscribe, throwing subscriber.
- PBT property 5: exactly-once + ordering over arbitrary event arrays and subscriber counts.
- Hook test (`hooks.test.tsx`, jsdom): `useSoundEvent` filters by type; `simulate` delivers through the bus.

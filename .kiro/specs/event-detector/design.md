# Design: event-detector

## Overview
`SoundDetector` in `packages/echokit/src/detector.ts`: a stateful, pure-TS class. `feed(frame, nowMs)` returns 0+ events. All thresholds come from a `Calibration` object (`calibration.ts`); the detector never hard-codes a level.

## Algorithm
- **Clap vs shout:** a spike is held "pending" for one frame. If the next frame collapses (< 50% of spike level) → `clap`. If the next frame stays loud and its energy is spread (not transient-like) → `shout`. If the next frame is itself a fresh burst (transient-like) → confirm the pending spike as a clap and hold the new spike pending (debounce decides). This resolves the "two claps 100 ms apart land in adjacent frames" case.
- **Confidence:** `clapConfidence(level, threshold)` is monotonic non-decreasing in burst energy (PBT property 2).
- **Whisper:** RMS inside `[whisperLow, whisperHigh]` sustained 300 ms, debounce 1500 ms.
- **Silence:** RMS below the silence line for 2000 ms, exactly one event per quiet period.
- **Hum:** autocorrelation pitch stable within ±3% for 300 ms, debounce 1500 ms.

## Key decisions
- **One-frame pending, not zero:** a single frame cannot distinguish a clap from the first frame of a shout. One frame of delay (~64 ms) buys correct classification and stays inside the 150 ms latency budget.
- **Debounce per event type:** clap 250 ms, shout 600 ms, whisper 1500 ms, hum 1500 ms.
- **State reset on recalibration:** `setCalibration()` calls `reset()` so stale `prevRms`/timers cannot leak across rooms.

## Testing
- Unit (`detector.test.ts`): all five fixtures, debounce cases, latency, silence exactly-once.
- Property-based (`pbt.test.ts`): P1 silence never claps; P2 monotonic confidence; P3 every clap preceded by a spike within 120 ms.

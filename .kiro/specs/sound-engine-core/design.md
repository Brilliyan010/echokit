# Design: sound-engine-core

## Overview
A thin browser adapter (`packages/echokit/src/audio.ts`) plus pure feature functions (`packages/echokit/src/features.ts`). The pure core never touches the DOM, so it is testable in Node with Vitest.

## Components
- `createMicEngine(onFrame)` — `getUserMedia` + `AnalyserNode` + `requestAnimationFrame` pump; `getFloatTimeDomainData` into a 2048-sample buffer. Audio is processed on-device; nothing is recorded, stored, or sent.
- `rms(frame)`, `peak(frame)` — O(n) over the frame.
- `autocorrelationPitch(frame, sampleRate)` — mean-removed normalized autocorrelation over lags for 60–800 Hz; best lag wins when clarity ≥ 0.7.
- `isTransientLike(frame)` — sliding windows (1/8 frame, 1/4 stride); transient-like when the loudest window holds > 60% of total energy. Sliding windows matter: a burst straddling a fixed boundary must still be caught.
- `noteName(frequency)` — MIDI mapping for `hum:note` events.

## Key decisions
- **Polling, not AudioWorklet:** `AnalyserNode` polling at frame rate is simpler, works everywhere, and 64 ms frames are fast enough for game input. An AudioWorklet would shave latency we do not need.
- **No third-party audio library:** zero dependencies keeps the template light and the pitch math auditable.
- **Pure core, thin adapter:** every feature function is a pure function over `Float32Array`, which is what makes the property-based tests possible.

## Testing
- Unit: RMS/peak on known buffers; pitch of a 440 Hz sine within 5%; null pitch for silence and white noise.
- Latency: clap fixture → event timestamp ≤ 128 ms (see `detector.test.ts`).

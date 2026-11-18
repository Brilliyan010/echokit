# Tasks: sound-engine-core

- [x] 1. Implement `rms`, `peak`, `autocorrelationPitch`, `noteName`, `isTransientLike` in `packages/echokit/src/features.ts`
- [x] 2. Implement `createMicEngine` (getUserMedia + AnalyserNode pump) in `packages/echokit/src/audio.ts`
- [x] 3. Unit tests for features (440 Hz sine, silence, white noise) — `features.test.ts`
- [x] 4. Verify clap latency ≤ 150 ms in `detector.test.ts`
- [ ] 5. Test on Firefox + Safari (manual, before submit — see BUILD-NOTES.md)

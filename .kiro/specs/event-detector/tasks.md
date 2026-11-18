# Tasks: event-detector

- [x] 1. Implement `SoundDetector` + `clapConfidence` in `packages/echokit/src/detector.ts`
- [x] 2. Implement pending-spike classification (clap vs shout) with transient-like check
- [x] 3. Implement whisper / silence / hum detectors with sustain + debounce
- [x] 4. Unit tests for all five events + debounce + latency — `detector.test.ts`
- [x] 5. PBT properties 1–3 — `pbt.test.ts`
- [ ] 6. Tune thresholds from real-room sessions via the `sound-tuner` agent (after the Kiro pass)

# Design: calibration-wizard

## Overview
Pure function `calibrateFromLevels(levels, durationMs)` in `packages/echokit/src/calibration.ts` + React component `CalibrationWizard` in `packages/echokit-react/src/components.tsx` + engine method `calibrate(durationMs)` in `packages/echokit-react/src/engine.ts`.

## Algorithm
- Noise floor = 60th percentile of sampled RMS levels × 1.15. The 60th percentile (not the mean) makes one cough during calibration harmless.
- Thresholds derived by fixed rules in `deriveThresholds`: clap = max(4×nf, nf+0.08); shout = max(6×nf, nf+0.18); whisper band [1.6×nf, 3.2×nf]; silence = 1.4×nf; humMin = 2×nf.
- `deriveThresholds` is a pure function, so the `sound-tuner` agent and the MCP `validate_event_config` tool can reason about it without running audio.

## Key decisions
- **30 s default, 5 s quick option in the demo apps:** the spec default is 30 s; the apps pass 5 s so a judge is not kept waiting. The library default stays 30 s.
- **Per-device persistence:** calibration is saved to `localStorage` (`echokit:calibration`) and reloaded on the next visit; a different device recalibrates.
- **Skip is first-class:** declining calibration is a supported path, not an error state.

## Testing
- Unit (`calibration.test.ts`): ordering, monotonicity, idempotence, outlier robustness, empty-input fallback.
- PBT property 4: idempotence over arbitrary level arrays.

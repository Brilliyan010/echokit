# Design: hush

## Overview
`apps/hush`: React + Vite. Pure session stats in `src/session.ts` (`createSession`, `recordLevel`, `summarize`, `formatDuration`); `src/App.tsx` wires the engine, the threshold slider, class mode, and localStorage history.

## Data flow
Engine level (polled at 10 Hz) → `recordLevel(stats, level, threshold, now, dt)` → streak/stats state → UI. Sound events (`clap`/`shout`/`silence` via `useSoundEvent`) drive the guardian's spoken feedback line. Session summaries persist to `localStorage` under `hush:history` (max 20).

<!-- [drift?] on-spec-change (2026-12-01): Req 3.2 now names `quietThreshold` (App state →
     `NoiseMeter` prop) as the observable surface for the immediate quiet-line update. This
     data-flow paragraph should mention that the slider writes `quietThreshold`, which both
     `NoiseMeter` and `recordLevel` read. Proposed correction: append "The threshold slider
     writes `quietThreshold` state, consumed by `NoiseMeter` (quiet line rendering) and by
     `recordLevel` (streak evaluation)." No requirement removed; no tests orphaned. -->

## Key decisions
- **Stats are pure:** the same functions are unit-tested without React; the App only samples and renders.
- **Threshold is the teacher's, not the calibration's:** the quiet line for streaks is a separate slider (default 0.05 RMS) from the detector's calibration thresholds. Calibration still protects the event detectors from false positives.
  <!-- [drift?] on-spec-change (2026-12-01): with the Req 3.2 clarification, "separate slider"
       should read "separate `quietThreshold` state (default 0.05 RMS), rendered as a slider and
       passed as the `quietThreshold` prop to `NoiseMeter`" so the design matches the
       requirement's observable surface. -->
- **Calm visual language:** light palette, green guardian, no jump-scares — the opposite of Scream House, deliberately, to prove genre range.

## Testing
- Unit (`session.test.ts`): full-quiet session, streak reset keeps best, peak tracking, duration formatting.
- Smoke: `vite build` succeeds; `vite preview` serves the app.

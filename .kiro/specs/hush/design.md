# Design: hush

## Overview
`apps/hush`: React + Vite. Pure session stats in `src/session.ts` (`createSession`, `recordLevel`, `summarize`, `formatDuration`); `src/App.tsx` wires the engine, the threshold slider, class mode, and localStorage history.

## Data flow
Engine level (polled at 10 Hz) → `recordLevel(stats, level, threshold, now, dt)` → streak/stats state → UI. Sound events (`clap`/`shout`/`silence` via `useSoundEvent`) drive the guardian's spoken feedback line. Session summaries persist to `localStorage` under `hush:history` (max 20).

## Key decisions
- **Stats are pure:** the same functions are unit-tested without React; the App only samples and renders.
- **Threshold is the teacher's, not the calibration's:** the quiet line for streaks is a separate slider (default 0.05 RMS) from the detector's calibration thresholds. Calibration still protects the event detectors from false positives.
- **Calm visual language:** light palette, green guardian, no jump-scares — the opposite of Scream House, deliberately, to prove genre range.

## Testing
- Unit (`session.test.ts`): full-quiet session, streak reset keeps best, peak tracking, duration formatting.
- Smoke: `vite build` succeeds; `vite preview` serves the app.

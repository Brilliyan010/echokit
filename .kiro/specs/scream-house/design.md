# Design: scream-house

## Overview
`apps/scream-house`: React + Vite. Pure game logic in `src/game.ts` (no React, no audio — unit-tested); `src/App.tsx` wires EchoKit events to the game via `useSoundEvent`.

## State machine
`phase: menu | playing | won | lost`. `createGame(now)` → `spawnGhost` (interval in App, ~35%/s when < 2 ghosts) → `applySoundEvent(state, type, now)` → `tick(state, now)` (ghost attacks at 9 s). All transitions are pure functions returning a new state; the event log keeps the last 8 lines.

## Key decisions
- **Logic separated from UI:** the game is testable without a browser; the App is a thin view over `useEchoKit`.
- **Ghost timer shown in seconds:** the player sees the countdown, which creates the "shout now!" tension the demo video needs.
- **Spooky UI, no assets:** dark palette, candle glow, floating ghost animation — all CSS, zero image downloads, so the GitHub Pages build stays tiny.

## Testing
- Unit (`game.test.ts`): all four voice actions, level progression, win at level 3, attack timing, game-over, post-game immutability.
- Smoke: `vite build` succeeds; `vite preview` serves the app.

# Design: demo-mode

## Overview
Fixtures live in `packages/echokit/src/fixtures.ts`: `makeClap`, `makeShout`, `makeWhisper`, `makeSilence`, `makeHum` (all seeded via `mulberry32`), plus `makeFixture(kind)` and `framesOf(buffer, frameSize)`. The engine's `startDemo(kind)` loops a fixture through the detector on a 64 ms timer; the apps play it once via a timeout (`DEMO_MS` per kind).

## Key decisions
- **Deterministic by construction:** seeded PRNG means a fixture is byte-identical every run — tests, MCP output, and the demo agree.
- **One fixture implementation, three consumers:** the apps, the PBT suite, and the MCP `generate_fixture` tool all use the same generators (the MCP server duplicates the math in `server.mjs` to stay dependency-free; a cross-check test is a follow-up).
- **Silence fixture is 1 s, silence event needs 2 s:** the apps loop the silence fixture for ~3.2 s so the event actually fires.

## Testing
- Detector tests feed fixtures directly (`detector.test.ts`).
- PBT uses fixtures for the clap-preceded-by-spike property.
- MCP smoke test checks `generate_fixture('clap')` returns 4800 samples at 16 kHz.

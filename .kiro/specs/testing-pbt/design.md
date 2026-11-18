# Design: testing-pbt

## Overview
`packages/echokit/src/pbt.test.ts` using fast-check v4. Each property is one `fc.assert(fc.property(...))` with 50–100 runs. The suite also includes the spec's acceptance test: 60 s of generated silence yields zero claps.

## Notes on fast-check v4
- `fc.float` bounds must be 32-bit floats — pass `Math.fround(...)` values or the generator throws at definition time. (Found during the build; recorded here so the next agent does not re-discover it.)

## Key decisions
- **Properties over examples for invariants:** P1/P2/P4/P5 are pure-function properties, so they run in milliseconds with hundreds of random inputs.
- **P3 is a pipeline property:** it feeds generated silence+clap buffers through the real `SoundDetector` and checks the spike window around every emitted clap.
- **No network, no mic in tests:** every test runs headless in CI.

## Testing
- The suite itself is the deliverable; it runs under `pnpm test` (Vitest workspace).

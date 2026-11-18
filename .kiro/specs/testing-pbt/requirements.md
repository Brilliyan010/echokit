# Spec: testing-pbt

## Introduction
Unit tests check examples; property-based tests check rules that must never break. The five properties below are the detector's contract — the `sound-tuner` agent only accepts a threshold change when they still pass.

## Requirements

### Requirement 1: The five properties
**User Story:** As a developer, I want invariants that hold for all inputs, so a threshold tweak cannot silently break the game.
#### Acceptance Criteria
1. P1 — FOR ALL buffers with energy below the noise floor, the detector SHALL never emit `clap`.
2. P2 — FOR ALL burst energies e1 ≤ e2, clap confidence SHALL be non-decreasing: conf(e1) ≤ conf(e2).
3. P3 — FOR EVERY emitted `clap`, an energy spike above the clap threshold SHALL exist within the preceding 120 ms.
4. P4 — FOR ALL level arrays, calibrating twice SHALL give identical thresholds.
5. P5 — FOR ALL event sequences and subscriber counts 1–5, every subscriber SHALL receive each event exactly once, in order.

### Requirement 2: Tooling
**User Story:** As a developer, I want PBT to run with the normal test command, so it is never skipped.
#### Acceptance Criteria
1. WHEN `pnpm test` runs THEN the PBT suite SHALL run alongside unit tests.
2. WHEN a property fails THEN fast-check SHALL report the minimal counterexample (shrinking).

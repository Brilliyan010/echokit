# Tasks: hush

- [x] 1. Implement pure session stats (`src/session.ts`)
- [x] 2. Unit tests — `src/session.test.ts`
- [x] 3. Implement App: ghost meter, streak, stats grid, class mode, threshold slider, history
  <!-- [drift?] on-spec-change (2026-12-01): Req 3.2 was clarified — the quiet-line update
       is observable via the App's `quietThreshold` state passed as the `quietThreshold`
       prop to `NoiseMeter`. Task wording "threshold slider" is still accurate but could be
       corrected to: "wiring the threshold slider to `quietThreshold` state and the
       `NoiseMeter` prop". No requirement was removed, so no test files need review. -->
- [x] 4. Demo Mode buttons + keyboard fallback
- [x] 5. Verify `vite build` succeeds
- [ ] 6. Try in a real classroom setting (before submit)

# Tasks: snow-archery (front-view 3D rework)

Original side-view build (all done): pure logic, tests, app, polish, wiring,
verification, and the pre-rework phone playtest.

Rework to front-view 3D, at the entrant's request ("dari depan", "Buat 3D"):

- [x] R1. Rewrite `src/archery.ts` to the front-view plane model: world-unit
      target plane at depth zT (30/45/60), hold-to-draw power ramp, wind drift
      on the plane, radial ring scoring, moving target at impact time, same
      levels/arrows/win/combo/bonus rules; touch aim is a finger→plane
      inverse projection (in scene3d).
- [x] R2. New `src/scene3d.ts`: perspective projection (camera at eye
      height, horizon), ground plane with converging lanes, depth-sorted
      billboard trees, 3D snowfall particles (parallax from projection),
      aurora/stars/hills, camera sway, on-canvas draw meter, wind indicator,
      FX (popups, bursts), flight of the arrow into depth with trail.
- [x] R3. Rework `src/App.tsx`: single-canvas scene via rAF loop, pointer
      events (press = aim under finger, hold = draw, release = fire, tap =
      re-aim), keyboard fallback (arrows + Space), DOM HUD + all screens
      (start/pause/restart/level-clear/game-over), best score in
      localStorage.
- [x] R4. Rework `src/styles.css` for the canvas stage + overlays.
- [x] R5. Update `src/archery.test.ts` for the front-view logic (hold→power,
      aim clamp, drift, rings, combo, wind bonus, moving target at impact,
      rounds, win/lose) and add projection tests (distance shrinks apparent
      size; screenToPlane inverts project at the target depth).
- [x] R6. `pnpm test`, `pnpm --filter snow-archery build`,
      `pnpm typecheck` — all green (Scream House + Hush untouched).
- [ ] R7. Playtest on a phone (touch) before the 5 Dec submit.

Cut (recorded, by design): no 3D engine/meshes — perspective-projected canvas
2D instead (bundle size, phone perf); old drag-distance power replaced by
hold-to-draw (the drag now moves the aim, which is what "aim with your
finger" needs in a front view).

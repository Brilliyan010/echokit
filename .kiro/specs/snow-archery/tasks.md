# Tasks: snow-archery

- [x] 1. Pure game logic (`src/archery.ts`): board model, drag mapping, wind
      drift + gust, ring scoring, wind bonus, combo multiplier, moving
      targets, rounds, win/lose, phase machine
- [x] 2. Unit tests — `src/archery.test.ts` (scoring, wind drift, touch
      mapping, combo, round progression, win/lose)
- [x] 3. App: pointer-event touch aiming (aim + power + release), start /
      pause / restart / level-clear / game-over screens, best score in
      localStorage, keyboard fallback (arrows + Space, desktop testing only)
- [x] 4. Winter polish: animated snowfall, parallax + aurora, arrow flight +
      trail, particle burst, score/combo popups, power meter, wind indicator,
      hit shake, responsive layout
- [x] 5. Wire in: vitest workspace, README app list + Pages URL, landing
      page link (manual gh-pages rebuild per REMAINING.md §6)
- [x] 6. Verify `pnpm test` + `pnpm --filter snow-archery build` +
      `pnpm typecheck` (Scream House and Hush still green)
- [ ] 7. Playtest on a phone (touch) before the 5 Dec submit

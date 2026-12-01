# BUILD-NOTES — EchoKit (Kiroween 2026)

Honest build record. Read this before submitting.

## (a) What was built and verified (18 Nov 2026)

Monorepo at `~/workspace/kiroween-2026/` (pnpm workspaces, React + Vite):

- **`packages/echokit`** — framework-free TypeScript core: RMS/peak,
  autocorrelation pitch (60–800 Hz), transient detection (sliding-window
  energy), room calibration (60th-percentile noise floor → derived
  thresholds), `SoundDetector` (clap / shout / whisper / silence / hum:note),
  typed event bus, deterministic synthetic fixtures, mic adapter (Web Audio API).
- **`packages/echokit-react`** — `useEchoKit`, `useSoundEvent`,
  `useNoiseLevel`, `useCalibrated`, `CalibrationWizard`, `NoiseMeter`.
- **`apps/scream-house`** — haunted-house game (3 rooms, ghosts, score,
  candle lives, win/lose, Demo Mode, keyboard fallback C/S/W/H).
- **`apps/hush`** — quiet-room monitor (ghost meter, quiet streaks, session
  stats, class mode, threshold slider, localStorage session history).
- **`tools/create-echokit-app`** — scaffolding CLI (tested: scaffolds a
  working app skeleton).
- **`tools/echokit-mcp`** — custom MCP server over stdio (JSON-RPC):
  `list_events`, `validate_event_config`, `generate_fixture` (tested).
- **`/.kiro`** — 9 specs (requirements/design/tasks each), 4 domain hooks
  (JSON), 3 steering docs, `settings/mcp.json` (Context7 + echokit-mcp),
  custom agent `sound-tuner`. Validated by `pnpm validate-kiro`.
- **Tests:** Vitest + fast-check. Core: 33 tests incl. all 5 PBT properties.
  React hooks: 2 tests. Scream House game logic: 10 tests. Hush session
  stats: 4 tests. Tool smoke tests pass. Run `pnpm test` for the full suite.
- **Docs:** README (EN), MIT LICENSE, `docs/CALIBRATION.md`,
  `docs/DEMO-SCRIPT.md` (video plan, 2:50).

Verified commands (run 18 Nov 2026, see terminal history):
- `pnpm install` — OK (pnpm 10.34.9; was not preinstalled, installed via npm)
- `pnpm test` — all suites green (see report to coordinator for exact counts)
- `pnpm build` — both apps build with Vite
- `pnpm validate-kiro` — all checks pass
- `pnpm --filter echokit-mcp test` / `create-echokit-app test` — OK

## (b) How the /.kiro structure was made

The `/.kiro` structure was **written by hand following Kiro's real format**
(specs as requirements/design/tasks, hooks as JSON, steering as Markdown,
`mcp.json`, custom agent file). It has **never been processed by Kiro**:
there is no Kiro CLI, no `~/.kiro`, and no AWS CLI in this build
environment, and no Kiro IDE/Web/CLI session was involved in writing this
code. The specs describe the code that was actually built, and the hooks'
`commands`/`prompt` fields describe real automation — but no hook has ever
fired inside Kiro.

**Do not claim this work was built by Kiro.** That would be untrue and
risks disqualification ("insufficient use of Kiro" is a disqualifying
offence at the judges' discretion).

## (c) REQUIRED before submit: one real Kiro pass

Before the Devpost submission is sent, the following must happen on
Brilliyan's machine (or Kiro Web) with a real Kiro session:

1. Open this repo in Kiro (IDE or Web).
2. Run the specs through Kiro: ask Kiro to execute the 9 specs in
   `.kiro/specs/` (starting with `sound-engine-core`, `event-detector`,
   `calibration-wizard`) and let it implement / review / improve the code.
3. Trigger each hook at least once for real (e.g. change a threshold in
   `detector.ts` and watch `on-detector-threshold-change` run the PBT
   suite; add a dummy event to `types.ts` and watch `on-new-sound-event`
   scaffold — then revert the dummy).
4. Use the `sound-tuner` agent on a real calibration session.
5. Use the `echokit-mcp` server from inside Kiro (list events, validate a
   config, generate a fixture).
6. Record what Kiro actually did (which surface: IDE/Web/CLI, what changed)
   and write the Devpost "How Kiro was used" section from that record —
   not from this plan.

Only after that pass may the submission honestly say "built with Kiro".

## (d) Steps for the Kiro pass (checklist)

- [ ] Brilliyan: create a Kiro account + claim the 4,000 free credits
      (form https://forms.gle/ykuadfNyNdWdbJfH9) before 1 Dec 12:00 PT
      (2 Dec 03:00 WIB). Needs selfie + government ID via Didit.
- [ ] Open the repo in Kiro; run specs 1–4 through Kiro; keep Kiro's diffs.
- [ ] Fire all 4 hooks at least once inside Kiro; keep the transcripts.
- [ ] Run `sound-tuner` on a real room calibration.
- [ ] Run the MCP server from Kiro; keep a screenshot/transcript.
- [ ] Re-run `pnpm test` + `pnpm build` after Kiro's changes; fix regressions.
- [ ] Update this file with what Kiro actually did (dates, surfaces, changes).
- [ ] Rewrite the Devpost write-up from the real record.

## Known limitations / honest notes

- **pnpm was not preinstalled** in this environment; installed via
  `npm install -g pnpm@10`. The repo declares `packageManager: pnpm@10.34.9`.
- **No Tailwind:** the design named Tailwind, but the apps use hand-written
  CSS (same visual result, zero extra dependency risk). Equivalent, noted here.
- **Calibration default in apps is 5 s** (quick calibration) while the
  library/spec default is 30 s — the wizard default stays 30 s per spec.
- **Browser testing is partial:** headless build + smoke checks were run;
  real-mic playtests in 3 rooms and Firefox/Safari checks are still open
  (see spec tasks marked `[ ]`).
- **MCP fixture generator duplicates the fixture math** in `server.mjs`
  (dependency-free server). A byte-level cross-check vs the in-app fixtures
  is an open follow-up (spec `demo-mode` task 5).
- **GitHub repo + Pages DONE 1 Dec 2026** (public `Brilliyan010/echokit`,
  Pages at https://brilliyan010.github.io/echokit/ via `gh-pages`
  branch — CI/Pages workflows could NOT be pushed: the gh token lacks
  `workflow` scope; files backed up at
  `~/workspace/kiroween-2026-workflows/`, see REMAINING.md).
  Video + Devpost submission still need Brilliyan.
- **Eligibility:** Indonesia was NOT in the exclusion list when the Rules
  were read on 18 Nov 2026 — re-check https://kiroween.devpost.com/rules
  immediately before submitting (the list has changed before).

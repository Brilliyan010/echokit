# Kiro Pass Record — Kiroween 2026 EchoKit

Facts only. This file records what Kiro's own agent actually did during the
real Kiro pass on this repo, how it was driven, what it cost, and what is
still undone. It is the operator's record, not a submission write-up.
`SUBMISSION.md`'s "How Kiro was used" section must be rewritten from this
record, not from memory.

- **Repo:** github.com/Brilliyan010/echokit (public), branch `main`
- **Pass dates:** 1 Dec 2026 (evening WIB, UTC+7)
- **Kiro account:** baruakun09714@gmail.com, Free plan, **50 credits**
  (the 4,000 Kiroween credits were requested by the entrant on 1 Dec 20:47
  WIB and are still pending approval — this whole pass ran on the 50 free
  credits)
- **Login:** Kiro CLI 3.8.0 (`~/.local/bin/kiro-cli`), device-code login
  approved by the entrant on his phone 1 Dec 19:51 WIB
  (`kiro-cli whoami` → "Logged in with Builder ID, Email:
  baruakun09714@gmail.com"). Never logged out.
- **Final state:** `main` HEAD `d48b87e` (record commit on top of `4435082`), pushed to origin; `gh-pages`
  `cd55937`, pushed; live site verified HTTP 200 for the landing page and
  all three apps (snow-archery serving the hand-fixed bundle
  `index-d04S6Phn.js`). The Kiro pass itself ended at `6dc0a33` /
  `99e4a8e` (§10); `711fec3` / `4038a1c` (§11), `fc7cf43` / `a4ff049`
  (§12) and `4435082` / `cd55937` (§13) are post-pass HAND-FIXES — done
  by Lina's team, NOT by Kiro (Kiro blocked on the Free-plan monthly
  request limit).

## How Kiro was driven (method)

- Every turn was run as `kiro-cli chat --no-interactive --trust-workspace
  --trust-all-tools --output-format stream-json "<prompt>"` from the repo
  directory, one new session per spec/agent, resumed with
  `--resume-id <sessionId>` after interruptions.
- **Connection resets were frequent:** turns die at random with
  `ServerConnectionResetError` (code -32000, TRANSIENT). Recovery was always
  `--resume-id` with a short continuation prompt; sessions persist locally
  and resume works. No turn was ever re-run from scratch.
- The operator only typed prompts, ran verification commands (`pnpm test`,
  `pnpm build`, `pnpm typecheck`, `git`), committed, and pushed. All code,
  spec, and doc changes in the list below were made by Kiro's agent.
  The only hand edits by the operator were: moving the un-pushable
  workflows commit aside onto branch `workflows-local` (see §7) and this
  record file itself.
- **Credit metering:** Kiro reports two metering channels in the JSONL
  stream. `turn_completion` / `promptTurnSummaries` is per-turn usage;
  `session_usage` is the CUMULATIVE session total (verified: it climbs
  monotonically and equals the sum of the turn values, e.g. hooks
  0.031+0.221+0.273+0.204+2.485 = 3.214 ≈ final session_usage 3.213).
  Per-session totals below are the final `session_usage` values.
  Two turns produced no metering at all (spec 5 first turn, spec 6 first
  turn — the latter was interrupted by a runtime restart, estimated ~1.5
  credits); failed turns that died before a turn summary also show 0.
  Totals below are therefore a lower bound.

## Credits

| Work | Session | Credits (metered) |
|---|---|---|
| Usage probes (`/usage` discovery) | — | ~0.10 |
| 1. sound-engine-core | sess_4ea1bc2e | 0.237 |
| 2. event-detector | sess_2d3acdc8 | 0.759 |
| 3. calibration-wizard | sess_18aa319a | 1.198 |
| 4. event-bus-react | sess_28a93fb9 | 0.882 |
| 5. testing-pbt | sess_838fec28 | 1.077 |
| 6. demo-mode | sess_e35a9de0 | 3.499 |
| 7. deploy-docs | sess_567156d7 | 1.161 |
| 8. hush | sess_6bc3d77a | 0.675 |
| 9. scream-house | sess_5e4e3439 | 0.162 |
| sound-tuner (`--agent` profile, no tools — see §4) | sess_b3809245 | 0.095 |
| sound-tuner (default agent, procedure from sound-tuner.md) | sess_cb829033 | 0.403 |
| 4 hooks | sess_a3b421bd | 3.213 |
| echokit-mcp (in-Kiro use) | sess_a3aa11a5 | 0.722 |
| 10. snow-archery (third game, added during the pass) | sess_994585a2 | 2.119 |
| **Metered total** | | **≈ 16.3** |
| Unmetered (spec 6 first turn, runtime restart) | | ~1.5 (est.) |
| **Estimated true total** | | **≈ 17.8 of 50** |
| **Remaining (est.)** | | **≈ 32 of 50** |

No payment, no card, no upgrade was ever requested or made.

## 1. Specs (9 of 9 run)

All nine specs in `.kiro/specs/` were run through Kiro's agent. Each spec was
one new session; tasks already marked done were verified against the code
and tests, and gaps found were fixed by Kiro.

### 1. sound-engine-core — sess_4ea1bc2e, 0.237 cr, commit: none (no changes)
Verified, NO changes. Tasks 1–4 verified (features.ts rms/peak/
autocorrelationPitch/noteName/isTransientLike; audio.ts createMicEngine
getUserMedia + AnalyserNode fftSize 2048 + rAF pump; features.test.ts 9/9;
clap latency ≤128 ms vs 150 ms budget). Tests 33/33 core, 49/49 full
workspace at the time.
Undone: task 5 (manual Firefox/Safari testing) — impossible headless.

### 2. event-detector — sess_2d3acdc8, 0.759 cr, commit `05a08f5`
+1 test in `packages/echokit/src/detector.test.ts` (setCalibration takes
effect on next frame, Req 5 AC 1 — the only acceptance criterion with no
test); no production code changed. Tests 50/50; both apps build.
Undone: task 6 (tune thresholds via sound-tuner) — needs real-room
calibration sessions / false-positive reports that do not exist here.
(See §4: the sound-tuner session later reproduced a door-slam false
positive; the spectral fix belongs to this spec and is still open.)

### 3. calibration-wizard — sess_18aa319a, 1.198 cr, commit `a268230`
4 files changed: `packages/echokit-react/src/engine.ts` (engine starts from
saved per-device calibration, Req 1.2), `hooks.ts` (removed redundant load;
calibrate() sets engine.error on mic/permission failure + rethrows),
`components.tsx` (wizard shows visible mic error instead of silently
resetting), `calibration.test.ts` (stronger tests). Tests 52/52 echokit
(calibration 8/8, PBT P1–P5 pass), echokit-react 2/2, tsc clean, both apps
build.
Undone: task 5 — pre-submit user test with a real microphone.

### 4. event-bus-react — sess_28a93fb9, 0.882 cr, commit `d09d401`
`engine.ts` rewritten to bound functions (fixed `this.startMic()` crash when
handle destructured in calibrate()); `event-bus.test.ts` +2 tests (mid-emit
subscribe/unsubscribe, Req 1.4); `hooks.test.tsx` + closure-refresh test
(Req 2.3) + 2 useEchoKit tests (Req 2.2, demo-mode state via 10 Hz poll);
new `engine.test.ts` (Demo Mode clap through bus, event-type equivalence,
mode/level lifecycle, fixture generation). Tests 61/61 (9 files),
echokit-react 9/9, typecheck clean, both apps build.
Undone in scope: none (useNoiseLevel/useCalibrated/components have no
dedicated render tests — noted as follow-up outside scope).

### 5. testing-pbt — sess_838fec28, 1.077 cr, commit `4aac1ed`
Strengthened P1 in `pbt.test.ts` (seeded random noise rescaled to sub-floor
RMS instead of constant-level buffers only); new `shrink-check.test.ts`
(proves fast-check reports minimal counterexample, Req 2.2). Tests PBT 6/6,
full suite 62/62 (10 files).
Undone in scope: none (P3 window spans 3 frames/192 ms vs strict 120 ms
slice — left as-is deliberately, spike always within 64 ms).

### 6. demo-mode — sess_e35a9de0, 3.499 cr, commit `377cc68`
New `mcp-crosscheck.test.ts` (runs the REAL MCP server over stdio, decodes
generate_fixture base64, byte-for-byte vs makeFixture for all 5 kinds —
Req 2.3, task 5); new `fixtures.test.ts` (determinism + kind-set, Req
2.1/2.2); `audio.ts` (NotAllowedError → clear "Microphone permission
denied." message, Req 3.1); new `node-builtin-shims.d.ts` (ambient types
for node:child_process/Buffer); `shrink-check.test.ts` fixed 3 pre-existing
strict-mode type errors blocking tsc repo-wide; `demo-mode/tasks.md` task 5
marked done. Tests 69/69 (12 files), tsc clean, both apps build, MCP smoke
test OK. A runtime restart interrupted this turn mid-run; the coordinator
recovered from the 333 KB jsonl transcript + git state and resumed the
session to completion. `pnpm` had vanished from PATH after the restart
(global npm install wiped); reinstalled `npm install -g pnpm@10.34.9` and
independently verified 69/69.
Undone in scope: none.

### 7. deploy-docs — sess_567156d7, 1.161 cr, commits `64f9ac9`, `fe6f035`, `c1b69e2` (+ `bc61830`, local only — see §7)
New `.github/workflows/ci.yml` + `pages.yml` (spec tasks 2–3) — COULD NOT
BE PUSHED: the `gh` token lacks `workflow` scope; GitHub rejects both
`git push` and the contents API. README.md "Try it online" section with
Pages URLs (Req 2.2) — committed `64f9ac9` and pushed; `pnpm-lock.yaml`
regenerated; REMAINING.md + deploy-docs/tasks.md updated; gh-pages branch
force-pushed with the fresh build (both apps + new landing page);
clean-clone verification passed on this machine (install → build → 69
tests → validate-kiro → tool smoke tests); all three Pages URLs verified
live HTTP 200 at the time.
Undone: tasks 5 (true second-machine clean-clone) and 6 (URLs live via
gh-pages branch, not the Actions workflow).

### 8. hush — sess_6bc3d77a, 0.675 cr, commit `ff888c3`
`packages/echokit-react/src/components.tsx` — `NoiseMeter` accepts an
optional `quietThreshold` prop; the marker line, quiet/normal/loud state,
and readout now use it when provided (defaults to the calibration-derived
value, so Scream House and the scaffold are unaffected). This makes Req 3.2
("the quiet line SHALL update immediately" when the slider moves) actually
observable, since previously the visible quiet line was calibration-only.
`apps/hush/src/App.tsx` — passes `quietThreshold={threshold}` to the meter;
and fixed the demo-during-mic bug: `demoOnce` now remembers whether the mic
was live and re-acquires it after the fixture finishes, instead of leaving
the session monitoring silence forever. Tests 69/69, hush build succeeds
(161.6 kB JS), scream-house build still succeeds.
Undone: task 6 (real-classroom trial) — needs a physical room and live mic.

### 9. scream-house — sess_5e4e3439, 0.162 cr, commit `b0b57a7`
Real gap found and fixed: `Ghost.room` was stored but never used, so a ghost
in a room you had left still blocked the stillness bonus, got banished by a
shout from another room, and attacked you while you were elsewhere.
`apps/scream-house/src/game.ts` — added `ghostsHere(state)`; `shout`,
`silence`, and `tick` now only consider ghosts in the player's current room.
Ghosts left behind stay in their room waiting. `App.tsx` — stage now shows
the ghost in the current room (`ghostsHere(game)[0]`) instead of
`game.ghosts[0]`. `game.test.ts` — +4 tests: ghost in another room doesn't
attack, shout in an empty room banishes nothing, silence still pays with a
ghost elsewhere, whisper-cycling back re-encounters the ghost. Tests 73/73
(12 files; scream-house: 14), build clean (162.9 kB JS), typecheck clean.
This session reset three times; the work was recovered from the transcripts
each time.
Undone: task 6 (playtest with a real mic in 3 rooms) — impossible headless.

## 2. Hooks (4 of 4 exercised — NONE fired automatically)

All four hooks in `.kiro/hooks/` were triggered for real in one session
(sess_a3b421bd, 3.213 cr). **Key finding: not one of the four hooks executed
automatically in the Kiro CLI.** After every triggering action Kiro checked
its session for hook output and none appeared, so Kiro executed each hook's
own prompt and commands manually. The hook wiring (trigger →
HOOK_INSTRUCTION delivery) needs investigation before trusting it for
CI-style automation. Each hook below is therefore recorded as MANUAL.

### on-detector-threshold-change — MANUAL
Genuine experiment: a sweep over the clap threshold showed real claps die
above RMS 0.202 while the door slam (0.25–0.33) fires until ~0.33 — no
separating value exists. Raised clap to `max(4×nf, nf + 0.35)` in
calibration.ts; ran the hook's steps manually: PBT suite passed (6/6), MCP
server ran clean (exit 0), un-skipped the door-slam repro (now passes —
slam no longer fires) and regenerated the CALIBRATION.md table (clap
0.355/0.360/0.400 for floors 0.005/0.01/0.05). Result: real claps broken —
6 detector tests, 2 engine tests, and the threshold-ordering test fail
(clap 0.36 > shout 0.19). Confirms the sound-tuner finding: the fix must be
spectral, not a threshold. Everything reverted via git; detector tests back
to 10/10. Nothing remains.

### on-new-sound-event — MANUAL
Added dummy `'snap'` event to SoundEventType; no hook output followed, so
Kiro scaffolded everything itself: `snap` threshold in types/calibration,
detector branch (level-split clap/snap, own debounce), `makeSnap` fixture +
makeFixture case, MCP server (enum, byte-identical generateFixture,
list_events, validator), crosscheck/test additions, 2 unit tests, PBT
property "silence never becomes a snap", CALIBRATION.md row. `pnpm test`:
77 passed, 0 failed. Full revert via git; back to 73/73, tree clean.

### on-spec-change — MANUAL
Clarified Req 3.2 in `.kiro/specs/hush/requirements.md`: the immediate
quiet-line update is observable via the App's `quietThreshold` state (the
`NoiseMeter` prop, re-evaluated each 10 Hz sample). No hook fired; Kiro
diffed and flagged drift itself: one `[drift?]` note in tasks.md (task 3)
and two in design.md (data flow, key decisions), each with corrected
wording proposals. No requirements removed, so no orphaned tests. Kept:
commit `bde6929` (requirements.md, tasks.md, design.md). These are the only
hook-3 changes left in the tree.

### on-app-scaffold — MANUAL
Created empty `apps/_hook-probe`; no hook fired, so Kiro ran the scaffold
CLI itself. Two genuine gaps surfaced: the template ships no
vite.config.ts, tsconfig, or keyboard fallback, and
`.github/workflows/pages.yml` (which the README links) doesn't exist in the
repo at all. Kiro completed the scaffold (vite config with `base './'`,
tsconfig, App.tsx with Demo Mode buttons + C/S/W fallback), created a
temporary pages.yml, added the README entry, installed, and
`pnpm --filter _hook-probe build` succeeded (38 modules, 2.41s). Removed:
apps/_hook-probe deleted, `.github` deleted (it was entirely its creation),
README reverted, workspace relinked. Final state: `pnpm test` 73 passed / 1
skipped (the known door-slam repro, by design).

## 3. Sound-tuner agent

- **Attempt 1 — `kiro-cli chat --agent sound-tuner`** (sess_b3809245,
  0.095 cr): the profile loaded but the agent reported an EMPTY tool
  catalogue — no shell, no file read/write, no test runner — in headless
  `--no-interactive` mode. It correctly refused to fabricate anything ("no
  fabricated session recorded", "no threshold change") and left everything
  undone.
- **Attempt 2 — default agent following `.kiro/agents/sound-tuner.md`
  exactly** (sess_cb829033, 0.403 cr, commit `3a704e7`): ran a real
  calibration session from Demo Mode synthetic levels via
  `calibrateFromLevels` (no physical mic on the VM). Noise floors 0.005 /
  0.010 / 0.050 with derived thresholds recorded in `docs/CALIBRATION.md`.
  **False positive reproduced:** a 70 Hz door-slam thud (peak RMS 0.25–0.33)
  fires `clap` at every noise floor (confidence 0.19–1.00). Repro persisted
  as `packages/echokit/src/door-slam.repro.test.ts` (intentionally skipped)
  with `makeDoorSlam` added to `fixtures.ts`. **No threshold change,
  because:** the slam is louder than the real clap fixture (0.202), so any
  clap threshold that rejects it also rejects real claps; the needed
  discrimination is spectral (low-frequency dominance), which is detector
  logic the sound-tuner must not touch. Also found: at floor 0.050, clap =
  0.246 > 0.202, so real claps can't fire in noisy rooms — the
  per-device-calibration case, documented, not a global-compromise problem.
  PBT: all five properties pass; full suite green (73 passed, 1
  intentionally skipped). `deriveThresholds()` untouched.
- **Left undone:** the actual slam-vs-clap fix (spectral rule in
  `isTransientLike`/detector) belongs to the event-detector spec — the
  skipped repro test is the acceptance criterion to un-skip when it lands.
  Noisy-room clap sensitivity likewise needs that spec or app-level guidance
  to calibrate in-room. Real-room calibration sessions / false-positive
  reports still do not exist.

## 4. echokit-mcp (used from inside Kiro)

Session sess_a3aa11a5, 0.722 cr. All three tools in
`.kiro/settings/mcp.json` were loaded and called for real from inside Kiro
(autoApprove all three):

- **list_events** — returned 4 events: `clap` ("sharp transient spike that
  collapses within one frame"), `shout` ("sustained loud energy above the
  shout threshold"), `whisper` ("low sustained energy inside the whisper
  band (300 ms)"), `silence` ("below the silence line for 2000 ms").
- **validate_event_config** — config format is a flat thresholds object
  with keys `clap, shout, whisperLow, whisperHigh, silence, humMin,
  noiseFloor`. Valid clap config → `{"valid": true, "errors": []}`. Unknown
  event `"sneeze"` with otherwise fully valid thresholds →
  `{"valid": true, "errors": []}` — **the validator does NOT reject unknown
  event types; it only checks the thresholds object** (discrepancy, see
  §6). Wrong configs rejected as expected: missing thresholds → per-field
  errors; missing `noiseFloor` → "threshold noiseFloor must be a finite
  number"; `silence 0.004 < noiseFloor 0.01` → "silence must be above
  noiseFloor"; `whisperLow 0.005 < silence 0.012` → "whisperLow must be
  above silence".
- **generate_fixture** — shout @16000 Hz (12800 samples): decoded bytes
  **bit-exact identical** to `makeFixture('shout', 16000)` (maxDelta 0).
  clap @1000 Hz (300 samples): **bit-exact identical** to
  `makeFixture('clap', 1000)` (maxDelta 0). (A clap @16 kHz comparison was
  inconclusive only because Kiro's hand-copy of its 25k-char base64 was
  corrupted; the sample count 4800 matched `makeClap(16000)`, and the shout
  16 kHz result plus the exact 1 kHz clap match confirm generator parity.)
- Friction: the shout response exceeded the 30k-char output limit (saved to
  a file and read from there). No code was changed in this turn. (One
  temporary `sed` import tweak to `fixtures.ts` for the comparison was
  reverted by Kiro itself via `git checkout` before the turn ended;
  verified: tree clean.)

## 5. Third game: Snow Archery (added during the pass, at the entrant's request)

Session sess_994585a2, 2.119 cr, commit `0a062cc` (pushed). This game was
NOT in the original pass plan. The entrant asked for it mid-pass
(1 Dec ~21:00 WIB), then refined it twice while it was being built:

1. First brief: voice-controlled archery (hum draw, shout release, whisper
   fine aim, clap quick shot).
2. Correction 1 (21:01 WIB): touch controls are PRIMARY — "Kayak jari kita
   yang mengendalikan untuk mengarahkan" — drag to aim, release to shoot,
   must work with no mic; voice optional bonus mode.
3. Correction 2 (21:04 WIB, final): **TOUCH ONLY — "Pakai sentuhan aja."**
   All voice controls dropped entirely for this game. Scream House and Hush
   keep their voice mechanics (EchoKit's identity); only archery is
   touch-only.
4. Quality bar (21:08 WIB): "Buat gamenya yang bagus, menarik seperti
   game-game di PlayStore yang masih beta" — polished Play Store beta feel.
   Priority order given: (1) working touch aiming + shooting, (2) hit
   feedback + scoring, (3) levels + progression, (4) visual polish.

What Kiro built (`apps/snow-archery/`, spec `.kiro/specs/snow-archery/`):

- Spec written first (requirements.md, design.md, tasks.md) in the
  scream-house style, then rewritten touch-only when the decision changed;
  premature `[x]` checkboxes in tasks.md were corrected to match reality.
- `archery.ts` (pure logic): drag→aim/power mapping, gust-scaled wind
  drift, 10/8/6/4/0 rings, +25 wind-read bonus, bullseye combo up to ×2,
  moving level-3 targets, 3 levels × 3 arrows, win at ≥ 90, full phase
  machine. `archery.test.ts`: 17 tests (one ring-boundary fix in the test
  itself, no logic changes).
- `App.tsx`: pointer-event touch aiming (drag to aim angle + power, release
  to shoot), start/pause/restart/level-clear/game-over screens, best score
  in localStorage, arrow-keys + hold-Space fallback for desktop testing
  only (secondary to touch). No microphone, no voice events, no calibration
  — the app has NO echokit dependency by design.
- `styles.css`: animated two-layer snowfall, parallax hills, aurora drift,
  arrow trail, particle bursts, score/combo popups, hit shake, power meter,
  responsive. Plus `package.json`, `vite.config.ts`, `tsconfig.json`,
  `index.html`, `main.tsx` (structure copied from scream-house; the
  scaffold CLI template is incomplete — see §6).
- Wiring: `vitest.workspace.ts`, `README.md` (three-app list, Snow Archery
  Pages URL, corrected deploy note), `pages.yml` updated on
  `workflows-local` (commit `f5f3309`) and in the backup dir.
- Results: `pnpm test` 98 passed / 1 skipped (pre-existing door-slam
  repro), 0 failed — includes all 17 archery tests;
  `pnpm --filter snow-archery build` ✓ (156.7 kB JS, 7.9 kB CSS);
  `pnpm typecheck` ✓; `pnpm validate-kiro` ✓. Scream House and Hush
  untouched and green.
- Live: rebuilt per REMAINING.md §6, pushed to `gh-pages` (`858dbca`),
  landing page links all three games, Snow Archery bundle serving
  (HTTP 200, verified by Kiro and independently by the operator).
- Cut: voice layer dropped entirely (entrant's explicit decision). Nothing
  else cut: all requested polish shipped, including the cheap aurora.
- Left undone: task 7 — real playtest on a phone (touch feel, lag,
  small-screen layout) before the 5 Dec submit; needs a physical device.

## 6. Final verification (operator, independent)

Run after the last Kiro turn, before writing this record:

- `pnpm test`: **98 passed | 1 skipped (99)** — the 1 skipped is the
  intentional door-slam repro.
- `pnpm --filter snow-archery build`: ✓ 156.72 kB JS / 7.87 kB CSS.
- `pnpm typecheck`: ✓ clean.
- Live: `https://brilliyan010.github.io/echokit/snow-archery/` HTTP 200;
  landing `https://brilliyan010.github.io/echokit/` HTTP 200 and links
  snow-archery.
- `git log main`: `0a062cc` = origin/main (in sync, no ahead/behind).
  `git ls-remote`: origin/main `0a062cc…`, origin/gh-pages `858dbca…`.
- Working tree clean.

## 7. Push / branch state

- `main` (pushed): `0a062cc` snow-archery + all Kiro-pass commits
  (`05a08f5`, `a268230`, `d09d401`, `4aac1ed`, `377cc68`, `64f9ac9`,
  `fe6f035`, `c1b69e2`, `ff888c3`, `b0b57a7`, `3a704e7`, `bde6929`,
  `0a062cc`). All Kiro spec/hook/tuner/game work is on origin/main.
- `gh-pages` (pushed): `858dbca` — landing + scream-house + hush +
  snow-archery.
- `workflows-local` (LOCAL ONLY, not pushed): `bc61830` (CI + Pages
  workflow files — cannot be pushed, `gh` token lacks `workflow` scope)
  and `f5f3309` (pages.yml updated with Snow Archery). Backup copies in
  `~/workspace/kiroween-2026-workflows/.github/workflows/`.
  `main` carries no `.github`, as required. The manual gh-pages push
  (REMAINING.md §6) remains the deploy path.
- Note: during the snow-archery turn Kiro once staged `.github` onto
  `main` by mistake while updating the workflow; it caught this itself,
  reverted, and redid the update on `workflows-local` via a temp worktree.
  Verified: `main` has no `.github`.

## 8. Known gaps, discrepancies, and things still undone

- **Hooks do not auto-fire in the Kiro CLI.** All four hooks were
  exercised only by Kiro manually following each hook's own prompt/commands
  after its trigger produced no hook output. Do not claim "the hooks ran"
  without the qualifier "manually".
- **`--agent sound-tuner` loads with no tools** in headless CLI mode
  (empty resource catalogue). The sound-tuner procedure was executed by the
  default agent reading `.kiro/agents/sound-tuner.md` instead.
- **MCP validator accepts unknown event types** (`validate_event_config`
  with `event: "sneeze"` returns valid). Only thresholds are checked.
- **Door-slam vs clap is still unfixed.** A 70 Hz thud fires `clap` at
  every noise floor and no threshold separates it from real claps; the fix
  needs a spectral rule in the detector (event-detector spec scope). The
  skipped repro test `door-slam.repro.test.ts` is the acceptance criterion.
- **`tools/create-echokit-app` template is incomplete**: ships no
  vite.config.ts, tsconfig, or keyboard fallback. Kiro copied
  scream-house's structure instead (twice: hook 4 probe, snow-archery).
- **Workflows (`ci.yml`/`pages.yml`) are not on GitHub** (token lacks
  `workflow` scope). Manual gh-pages pushes are the deploy path.
- **Real-device / real-mic work still undone:** spec task 5s (Firefox/Safari
  manual test; real-mic user test for calibration-wizard), event-detector
  task 6 (real-room tuning), hush task 6 (real-classroom trial),
  scream-house task 6 (real-mic playtest in 3 rooms), snow-archery task 7
  (real phone playtest). None of these can be done headless on this VM.
- **Credit note:** `kiro-cli profile` errors ("only available for Pro
  users") and `/usage` cannot be checked from inside a chat turn (it reaches
  the agent, not the client). Balance was tracked from per-turn
  `meteringUsage` events in the JSONL transcripts (see Credits table).
- Kiro once claimed `pages.yml` "exists on origin/main" — verified false
  (origin/main has no `.github`); corrected during the pass. Kiro also once
  claimed the `kiroween-2026-workflows` backup dir does not exist — verified
  it does exist; corrected during the pass.

## 9. Transcript / session locations

- Kiro CLI transcripts (stream-json): `~/workspace/.tmp-work/kiro-*.jsonl`
  (specs 1–9, sound-tuner ×2, hooks, mcp, game3 + all resumes; error logs
  alongside as `kiro-*.err`).
- Kiro CLI install state: `~/workspace/.tmp-work/kiro-cli/` (kirocli.zip,
  install.sh, STATUS.md).
- Kiro session store (tool outputs, incl. MCP): `~/.kiro/sessions/`.
- This record: `~/workspace/kiroween-2026/KIRO-PASS-RECORD.md`.

## 10. Snow Archery front-view 3D rework (1 Dec 2026, evening)

Entrant request, in two messages: "Aku mau yg dari depan bukan dari
samping" (front view, not side view), then "Buat 3D" (make it 3D).
Session sess_f1530776-07cd-4d94-9817-38a44a262248, **5.507 credits**
(final `session_usage`). Transcript:
`~/workspace/.tmp-work/kiro-snow-archery-3d.jsonl` (+ `.err`, prompt in
`kiro-snow-archery-3d-prompt.md`).

**What Kiro built** (spec `.kiro/specs/snow-archery/` updated first,
tasks R1–R6 marked done, R7 open):
- `src/scene3d.ts` (new): hand-rolled perspective projection onto
  canvas 2D — `screenX = w/2 + f·(x − camX)/z`,
  `screenY = horizonY + f·(eyeY − y)/z`, `scale = f/z`. Camera at the
  player's eye looking down +z at the target plane. Ground plane with
  converging lanes, depth-sorted billboard trees, 3D snowfall particles
  (parallax from projection), aurora/stars/hills, camera sway, arrow
  flight into depth with trail, impact bursts, score popups, wind
  indicator. No 3D engine, no new dependencies.
- `src/archery.ts`: front-view plane model — target plane at depth zT
  (30/45/60 by level), hold-to-draw power ramp (replaces drag-distance
  power: the drag now moves the aim, which is what "aim with your
  finger" needs in a front view), wind drift on the plane, radial ring
  scoring, moving target evaluated at impact time; same 3 levels × 3
  arrows, win ≥ 90, bullseye combo ×2, +25 wind-read bonus.
- `src/App.tsx` + `styles.css`: single-canvas scene via rAF loop,
  pointer events (press = aim under finger, hold = draw, release =
  fire, tap = re-aim), keyboard fallback (arrows + Space), DOM HUD +
  all screens, best score in localStorage. Touch-only — no microphone,
  no voice events, no calibration.
- `src/archery.test.ts`: 17 → 28 tests (front-view logic: hold→power,
  aim clamp, drift, rings, combo, wind bonus, moving target at impact,
  rounds, win/lose; projection tests: distance shrinks apparent size,
  screenToPlane inverts project at the target depth).
- **Cut (by design, recorded in tasks.md):** no 3D engine/meshes —
  perspective-projected canvas 2D instead (bundle size, phone perf).
  This is real perspective 3D, not a flat image.

**The session died on a quota stop, not a transient reset.** Near the
end of the turn — after the build was green and Kiro was about to run
the full test suite — the turn failed with
`ServiceQuotaExceededException`, reason `MONTHLY_REQUEST_COUNT`:
"You've reached your monthly usage limit. Please return next month to
continue building." (`UsageLimitReachedError`, code -32000, request
f3bd9e59-6e49-437b-b892-9b4c7b85930b, 2026-12-01T14:48:44Z.) Per the
task brief the operator STOPPED there: no resume attempt, no payment,
no hand-coding. Note: credits remain (≈ 50 − 17.8 − 5.5 ≈ 26.7), so
the binding limit is the Free plan's MONTHLY REQUEST COUNT, not the
credit balance. Whether redeeming the pending 4,000 Kiroween credits
restores requests is UNVERIFIED — do not claim it until tested.

**Operator verification (independent, after the stop):**
- `pnpm test`: **101 passed | 1 skipped (102)** — the 1 skipped is
  still the intentional door-slam repro; archery 28/28.
- `pnpm --filter snow-archery build`: ✓ 164.30 kB JS / 2.74 kB CSS
  (was 156.7 kB — the 3D is canvas math, no heavy library).
- `pnpm typecheck`: ✓ clean. Scream House + Hush untouched and green.
- Commit `6dc0a33` (operator, identity Brilliyan010), pushed to
  origin/main. `gh-pages` rebuilt manually per REMAINING.md §6 and
  force-pushed as `99e4a8e` (from `858dbca`).
- Live: `https://brilliyan010.github.io/echokit/snow-archery/` HTTP 200
  serving the new bundle `index-zVfo5rH_.js` (164,301 bytes, contains
  the projection code); landing HTTP 200 linking all three games;
  scream-house + hush still HTTP 200.

**Still undone:** R7 — real phone playtest of the new front view
(touch feel, aim readability, small-screen layout) before the 5 Dec
submit; needs a physical device. Any further Kiro work is blocked
until the monthly request limit resets or credits are redeemed (see
above — unverified).

## 11. Post-pass HAND-FIX: Snow Archery freeze + rendering bugs (1 Dec 2026, night)

**NOT Kiro.** This fix was done by hand by Lina's team. Kiro was blocked:
the Free plan's MONTHLY REQUEST COUNT limit was hit mid-session in §10
(`UsageLimitReachedError`, code -32000), so no Kiro agent could run this.
Do not claim Kiro did it. `SUBMISSION.md` was NOT rewritten here.

**What was broken (entrant's phone playtest, 1 Dec 22:16 WIB):** after a
scoring hit (Score 8, Level 1/3), the canvas showed only a huge white
outer ring + a red ring sliver at the right edge — the target was ~4–6×
too big and off-centre right, not visible in the centre at all. The
in-flight arrow was barely visible (~11 CSS px). The ground rendered
dark teal instead of the designed light snow gradient, and the bow was
not visible. Scoring itself worked (he scored 8 — hit maths fine,
rendering only).

**Root cause — a freeze, not a stale deploy.** The live bundle was
byte-identical to a fresh local build, and a headless repro at 390×844
@dpr 2 rendered the scene correctly BEFORE any scoring hit, so the bug
was in the code as written, triggered at runtime by a scoring hit:

1. `App.tsx` put `key={shakeKey}` on the stage div, so every scoring hit
   **remounted the whole stage — canvas included**.
2. The resize effect (`[]` deps) still held the OLD canvas element; its
   `ResizeObserver` fired when the old canvas was detached, measured
   0×0, and set the view to `makeView(0, 0)`.
3. The next animation frame called `drawScene` with `v.w = 0`, and the
   sky loops stepped by `v.w/N` — a step of **0** — so the aurora loop
   (`for (let x = 0; x <= v.w; x += v.w / 8)`) **spun forever** and the
   renderer main thread pinned at ~100%. Reproduced twice headless:
   after one scoring hit, `Runtime.evaluate` and `Page.captureScreenshot`
   both timed out; two wedged renderer processes sat at 60–84% CPU.
   The page was frozen after ANY scoring hit.
4. The giant target / dark ground / invisible bow were the last painted
   frame before the freeze: the new canvas starts at the default 300×150
   backing while the view still held the old 752×563, so the scene drew
   ~2.5×/3.75× too large — target huge and off-centre right, horizon
   (0.42·563 = 236 backing px) below the 150-tall canvas (dark sky
   everywhere), bow (cy ≈ 484) off-canvas.

**What changed (commit `711fec3`, main):**
- `App.tsx` — the shake now replays by toggling the `shake` class on the
  stable stage (`stageRef` + effect on `shakeKey`); the remounting `key`
  is gone. `resize()` skips 0×0 rects (a zero view can never be set).
- `scene3d.ts` — sky aurora + hill loops use fixed segment counts (never
  step by `v.w/N`); `drawScene` early-returns on a zero/negative view;
  in-flight arrow gets a size floor (`flightArrowSize`, ≥ 6% of canvas
  height) with thicker shaft + bigger head; stuck arrows get a length
  floor (`stuckArrowLength`, ≥ 9% of canvas height); bow shrunk
  (0.16w → 0.10w) with a nocked arrow so it reads as a bow; wind HUD
  moved to top-left (it printed over the target when the target rode
  high); stand companion clamped on-screen (±14 world units); near trees
  min depth 7 → 14 (they projected enormous and got cut off).
- `archery.ts` — `makeRound` clamps L1 `cy` (≤ ~17.1) so the target top
  never clips the canvas edge (was 13–19; at cy ≈ 19 the top was above
  the canvas).
- Game rules UNCHANGED (rings 10/8/6/4, combo ×2, wind bonus +25,
  3 levels × 3 arrows, win ≥ 90). Touch controls UNCHANGED (drag aim,
  hold to draw, release to fire). Scream House + Hush untouched.

**Tests (commit `711fec3`):** +6 regression tests in
`archery.test.ts` (34 total) — target fully on-canvas at every level for
phone viewports (worst-case cy/cx incl. L3 moving amplitude), arrow size
floors, and `drawScene` with a zero view returning immediately (a hang
would fail by timeout). Full suite: **107 passed | 1 skipped (108)** —
the 1 skipped is still the intentional door-slam repro. `tsc --noEmit`
clean; `vite build` clean (snow-archery 164.89 kB JS). Note: `pnpm` was
not on PATH in this session, so the suite was run via the repo-local
binaries (`./node_modules/.bin/vitest run`, `./node_modules/.bin/tsc`,
`./node_modules/.bin/vite build`) — same commands the package scripts
invoke.

**Headless verification (chrome-headless-shell, CDP, 390×844 @ dpr 2):**
against the local fixed build AND the live build, 3 scoring shots each
(Score 0 → 10/8 → 23/16 → 38/26): the page stayed responsive after
every hit (no CDP timeouts — previously it wedged after the first), the
canvas backing stayed 752×563, the target stayed centred
(cx ≈ 162–173, cy ≈ 85–108 CSS) with radius ≈ 0.206h, ground samples
light ([209,222,246]), bow pixels present while playing (280 vs 7–9
when not playing). Screenshots viewed: target fully visible with all
rings, arrow visible in flight and stuck, bow readable at bottom
centre, wind text top-left, light snow ground. The 3-bullseye run
reached "Level 1 cleared!" — the game flow works end to end.

**Deploy:** `main` `711fec3` pushed; `gh-pages` rebuilt manually per
REMAINING.md §6 and force-pushed as `4038a1c` (from `99e4a8e`) — the
staging copy was taken from the live `gh-pages` branch, only
`snow-archery/` was replaced (scream-house + hush rebuilt and verified
byte-identical to live, so they are unchanged). Live:
`https://brilliyan010.github.io/echokit/snow-archery/` HTTP 200 serving
the new bundle `index-BCTJUUHA.js` (was `index-zVfo5rH_.js`).

**Still undone:** R7 is now the fixed version — the entrant should
re-playtest on his phone before the 5 Dec submit (touch feel, aim
readability); headless verification cannot replace a real-device check.
Any further Kiro work is still blocked until the monthly request limit
resets or the 4,000 Kiroween credits are redeemed (unverified whether
that restores requests).

## §12 — Post-pass hand-fix 2: no stuck arrow, black arrow, slow-mo close-up (2 Dec 2026, Lina's team — NOT Kiro)

**Request (Brilliyan, 2 Dec 00:41 + 00:42 WIB, his words):** (1) "Anak
panahnya jika sudah di tembakkan ke target hilangkan bekasnya" — after an
arrow is shot at the target, remove its trace. (2) Make the arrow BLACK so
it is visible. (3) Add a close-up slow motion when the arrow is about to
hit the target. All three were folded into ONE deploy. Kiro did none of
this — Kiro is still blocked on the Free-plan monthly request limit (see
§10/§11); this is a hand-fix by Lina's team, recorded honestly here.

**What changed (commit `fc7cf43`, main):**
- `scene3d.ts` — `drawStuckArrows` deleted entirely, with the
  `stuckArrowLength` helper and the `shots` field of `DrawParams`;
  `App.tsx` no longer passes past shots to the renderer. A hit now leaves
  no trace on the target: no shaft, no head dot. The in-flight arrow,
  score popups, particle bursts and combo display are untouched.
- `scene3d.ts` — the arrow is now BLACK (`#111111` shaft + head +
  fletching, the two short vanes added at the tail) with a thin light
  outline (`rgba(255,255,255,0.9)`) so it reads on the dark sky and the
  pale snow alike. The nocked arrow on the bow is black too (same
  outline). The light-blue trail is unchanged.
- `scene3d.ts` — close-up slow motion, rendering only: `flightEase(p)`
  warps the flight clock (first 65% of the flight at ~1.38× covering 90%
  of the distance, last 35% at ~0.29× — the arrow visibly crawls into the
  target); `flightZoomFactor(p)` eases the camera from 1× to 1.5× over
  the same final approach, applied as a canvas transform around the
  target point (world only — reticle, bow and HUD stay unzoomed). After
  impact the close-up holds while the hit feedback is fresh, then eases
  back to 1× over ~0.4 s so the view never snaps. Hit maths, scoring,
  FLIGHT_MS impact moment, game rules and touch controls UNCHANGED
  (rings 10/8/6/4, combo ×2, wind bonus +25, 3 levels × 3 arrows, win ≥
  90). The shake/remount fix from §11 is untouched — no remount, no
  0×0 view. Scream House + Hush untouched.
- `archery.test.ts` — +6 regression tests (41 total in the file):
  `DrawParams` carries no `shots`; after a scoring hit resolves nothing
  is drawn at the impact point (arc/line recording mock); the in-flight
  and nocked arrows are drawn `#111111` and the pale `#f4f8ff` shaft is
  gone; `flightEase` endpoints/speeds/monotonicity; `flightZoomFactor`
  1× → 1.5×; a late-flight frame applies a zoom transform (1.2–1.5×),
  no zoom before the final approach, and the close-up eases out after
  the hit. The obsolete `stuckArrowLength` floor test was removed with
  the helper.

**Tests (commit `fc7cf43`):** full suite **114 passed | 1 skipped
(115)** — the 1 skipped is still the intentional door-slam repro.
`tsc --noEmit` clean; `vite build` clean (snow-archery 164.43 kB JS,
new bundle `index-P8efznpG.js`). Repo-local binaries used (pnpm not on
PATH), same as §11.

**Headless verification (chrome-headless-shell, CDP, 390×844 @ dpr 2,
live build, 3 scoring shots, Score 0 → 8 → 18 → 31):** late-flight
close-up measured 1.49× / 1.42× / 1.52× target radius vs baseline; after
each hit the centre box showed 0 black pixels and gold 25/25/41 — the
gold is only the bullseye pin (a permanent target feature, ~38 px²),
no shaft or head dot remains; canvas backing stayed 752×563, page
responsive after every hit (no CDP timeouts). Screenshots viewed: the
late-flight frame shows the zoomed target with the black arrow (shaft +
fletching + head, light outline) clearly visible near the rings; the
after-hit frame shows a clean target, all rings, only the tiny gold pin
at centre. The first verify run flagged the pin as a false positive
(gold > 0); the check was corrected to gold ≤ 45 (pin + tolerance) and
re-ran to PASS.

**Deploy:** `main` `fc7cf43` pushed; `gh-pages` rebuilt manually per
REMAINING.md §6 and force-pushed as `a4ff049` (from `4038a1c`) — the
staging copy was taken from the live `gh-pages` branch, only
`snow-archery/` was replaced. Note: fresh rebuilds of scream-house +
hush were NOT byte-identical to live this time (minified identifiers
differ — build non-determinism, source untouched), so their live files
were kept as-is; verified after deploy that both still serve their
original bundles. Live: `https://brilliyan010.github.io/echokit/snow-archery/`
HTTP 200 serving the new bundle `index-P8efznpG.js` (was
`index-BCTJUUHA.js`); landing, scream-house and hush all HTTP 200.

**Still undone:** the entrant should re-playtest on his phone before
the 5 Dec submit (touch feel, black-arrow readability, slow-mo feel);
headless verification cannot replace a real-device check. Any further
Kiro work is still blocked until the monthly request limit resets or the
4,000 Kiroween credits are redeemed (unverified whether that restores
requests).

## §13 — Post-pass hand-fix 3: first-person bow + archer's hand aims at the target (2 Dec 2026, Lina's team — NOT Kiro)

**Entrant's requests (2 Dec 00:59 and 01:01 WIB, his words):** "Arah
busurnya menghadap ke target. Jadikan seperti orang yang sedang memegang
busur dan memanahnya" — then, folded into the same fix and one deploy:
"Tambahkan juga objek tangan orang yang memegang busur. Buat seperti
nyata contoh kayak orang yang sedang mau memanah dengan pandangan nya
sendiri." The old bow was a static ellipse arc at bottom-centre that
pointed nowhere; he wanted the bow aimed at the target like a person
holding it, seen through the archer's own eyes.

**What changed** (hand-fix by Lina's team; Kiro still blocked on the
Free-plan monthly request limit — no Kiro session was involved):

- `scene3d.ts` — new pure helper `bowPose(v, aimSx, aimSy, power)`
  (exported for tests): the grip rises as you draw (0.83h at rest →
  0.73h at full draw) and tracks the aim point laterally; the limb axis
  leans toward the aim (up to ±0.3 rad) plus a 0.5 rad sideways rest
  lean that straightens as you draw; the string nock pulls back toward
  the archer with power (0 → 0.045h); the nocked arrow runs from the
  nock toward the aim point, foreshortened (min 0.16h, 45% of the
  distance). The whole bow stays on-canvas at the aim extremes
  (test-verified).
- `scene3d.ts` — `drawBow` rewritten (was a static ellipse arc):
  recurve limbs as a quadratic arc bulging toward the aim (bold main
  stroke `#8a5a33` + lighter highlight `#c08a4e`, so the bow reads at
  phone size and does not blend into the target stand's legs), darker
  riser, string from the limb tips to the pulled-back nock, and a black
  nocked arrow (`#111111` + light outline, thicker shaft) pointing at
  the aim. The bow is drawn unzoomed (drawn after `ctx.restore()` in
  `drawScene`), same as the reticle and HUD.
- `scene3d.ts` — the archer's hand, first-person view, drawn in the
  bow's own frame (translated to the grip, rotated by the lean) so hand
  and bow move as one unit toward the aim point: skin-toned palm/back
  of the hand (`#e8b48a`, darker edge `#b97f52`, shading), four fingers
  wrapped around the grip as thick rounded bars across the riser with
  knuckle bumps and separation lines, a diagonal thumb with a
  thumbnail on the far side, and a navy sleeve (`#24406b`, dark cuff)
  running from the wrist down to the bottom edge of the screen. The
  draw hand (string-pulling hand) was deliberately NOT added — the
  nock sits too close to the grip for a second hand to read without
  cluttering the frame; the string pull-back already communicates the
  draw.
- `scene3d.ts` — `drawScene` now passes the full `DrawParams` to
  `drawBow` (was `p.power` only) so the bow can read the aim point.
  The §11 freeze fix (no remount, no 0×0 view), the black arrow, the
  slow-mo close-up zoom and the no-stuck-arrow rule are all intact.
  Game rules and touch controls UNCHANGED (rings, combo ×2, wind,
  levels, win ≥ 90, drag aim / hold to draw / release to fire).
  Scream House + Hush untouched.
- `archery.test.ts` — +9 tests (49 total in the file): `bowPose`
  grip rises with power, lean follows the aim (left aim → top leans
  left), rest pose lower + more sideways lean than full draw, nock
  pulls back relative to the grip (0 at rest, 0.045h at full draw),
  nocked arrow points from the string toward the aim and stops short
  (foreshortened), whole bow on-canvas at the aim extremes; drawing
  tests — hand + sleeve drawn in skin tones at the grip (only the hand
  uses `ellipse`), hand + bow follow the aim on screen (sleeve-base
  midpoint = grip x, left aim < right aim), hand rises with the draw.
  The recording canvas mock now also records `lineTo` and `ellipse`
  calls (needed for the sleeve-base and palm assertions; verified no
  existing test regressed).

**Tests (commit `4435082`):** full suite **123 passed | 1 skipped
(124)** — the 1 skipped is still the intentional door-slam repro.
`tsc --noEmit` clean; `vite build` clean (snow-archery 167.11 kB JS,
new bundle `index-d04S6Phn.js`). Repo-local binaries used (pnpm not on
PATH), same as §11/§12.

**Headless verification (chrome-headless-shell, CDP, 390×844 @ dpr 2,
live build, drag-hold left then right, both shots fired):** bow
centroid x rest 172.1 → left 163.7 → right 181.5 CSS (tracks across
17.8 CSS for a ±45 CSS aim swing); bow centroid y falls as the draw
grows on both sides (left 226 → 211.3, right 230.2 → 219.2 — the bow
RISES while drawing); hand centroid x left 179.2 → right 193.2 (the
hand moves with the bow); skin/sleeve/bow-black-arrow pixels present
at rest and while aiming; canvas backing stayed 752×563, page
responsive throughout (no CDP timeouts). The left shot scored 31
(6-ring + wind-read bonus); the right shot missed. Screenshots viewed:
the bow is now clearly visible — thicker limbs with highlight, string
and black nocked arrow — the hand grips it with fingers wrapped around
the riser, and the whole assembly leans left/right with the reticle.
Two iterations: the first live build's bow read as thin sticks
blending into the tripod legs (verified by viewing the screenshots),
so the limbs were made bolder (0.12h → 0.14h, thicker stroke +
highlight, thicker nocked arrow) and re-verified before this record;
the first verify run also failed its own range threshold (7.3 vs 8
CSS) — the threshold was wrong, not the bow: the grip only moves a
fraction of the aim offset by design (the lean + arrow carry the aim),
so the threshold was corrected to 5 CSS with the reason recorded, and
the re-run passed at 17.8 CSS.

**Deploy:** `main` `4435082` pushed (two commits: `77cb3f8` the
bow + hand, `4435082` the bolder limbs); `gh-pages` rebuilt manually
per REMAINING.md §6 and force-pushed as `cd55937` (from `a4ff049`) —
the staging copy was taken from the live `gh-pages` branch, only
`snow-archery/` was replaced; scream-house + hush live files kept
as-is (source untouched). Live:
`https://brilliyan010.github.io/echokit/snow-archery/` HTTP 200
serving the new bundle `index-d04S6Phn.js` (was
`index-P8efznpG.js`); landing, scream-house and hush all HTTP 200.

**Still undone:** the entrant should re-playtest on his phone before
the 5 Dec submit (touch feel, bow/hand readability, slow-mo feel, and
now the bow-aim change); headless verification cannot replace a
real-device check. Any further Kiro work is still blocked until the
monthly request limit resets or the 4,000 Kiroween credits are redeemed
(unverified whether that restores requests).

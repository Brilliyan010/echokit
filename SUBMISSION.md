# Devpost submission draft — EchoKit (Kiroween 2026, Skeleton Crew)

> Status: DRAFT. Do NOT submit until the real Kiro pass is done (see
> REMAINING.md) and the "How Kiro was used" section below is rewritten
> from the real record. The app, tests, repo and Pages deploy are ready.

## Devpost fields

- **Title:** EchoKit
- **Tagline:** One sound. Any app.
- **Category:** Skeleton Crew
- **Bonus prizes to tick:** Best Demo (automatic — top-10% overall +
  best Presentation score). Blog / Social Blitz only if Brilliyan
  publishes them (see REMAINING.md — optional).
- **GitHub repo (public):** https://github.com/Brilliyan010/echokit
- **Live app URL:** https://brilliyan010.github.io/echokit/
  (landing page with links to both apps)
  - Scream House: https://brilliyan010.github.io/echokit/scream-house/
  - Hush: https://brilliyan010.github.io/echokit/hush/
- **Demo video:** public YouTube link, < 3:00 — TO BE RECORDED by
  Brilliyan (script below). Paste the link here once uploaded.
  - Video URL: _(pending)_

## Text description (paste into Devpost)

> **EchoKit — one sound. Any app.**
>
> Building sound-reactive web apps is hard: every room is noisy in a
> different way, and raw Web Audio code is hundreds of lines of
> threshold-tuning before anything works. EchoKit is a lean TypeScript
> template that turns sound into events: microphone → Web Audio API →
> features (volume, pitch, transient) → 30-second auto-calibration
> against the room's noise floor → typed event detectors → a typed
> event bus with React hooks. One mechanism, any app.
>
> Five events, zero magic thresholds: `clap` (sharp transient),
> `shout` (sudden high vocal energy), `whisper` (low but present
> energy), `silence` (below the noise floor), and `hum:note` (stable
> pitch via autocorrelation, 60–800 Hz). Every threshold is derived
> from the room itself, so the same code works in a library and in a
> noisy classroom. A Demo Mode plays synthetic audio through the real
> detector pipeline, so everything works with no microphone, and a
> keyboard fallback (C/S/W) covers any setup.
>
> Two apps prove the template's range. **Scream House** is a
> haunted-house game: shout to banish ghosts (+100), whisper to sneak
> between rooms (+25), clap to light candles — three rooms, ghost
> attacks on a 9-second timer, win/lose states. **Hush** is a
> quiet-room monitor for teachers and librarians: live noise meter,
> quiet streaks, session statistics, class mode with a threshold
> slider, and session history in localStorage.
>
> The template ships with the tooling a real team needs: 49 passing
> tests including property-based tests (fast-check) proving the five
> detector invariants, a scaffolding CLI (`npx create-echokit-app
> my-app`), and a custom MCP server (`list_events`,
> `validate_event_config`, `generate_fixture`). The `/.kiro`
> directory holds 9 specs, 4 automation hooks, 3 steering docs and a
> custom `sound-tuner` agent.

## How Kiro was used — ⚠️ DO NOT SUBMIT THIS TEXT AS-IS

The section below is a PLACEHOLDER STRUCTURE ONLY. It must be
rewritten from the record of the real Kiro pass (see REMAINING.md).
Writing a Kiro-usage story that did not happen would be dishonest
and risks disqualification ("insufficient use of Kiro" is a
disqualifying offence at the judges' discretion).

Planned structure (fill in ONLY with what really happened):

- **Surface used:** Kiro IDE / Kiro Web / CLI — (record which one).
- **Spec-driven development:** 9 specs in `.kiro/specs/` — which ones
  Kiro executed, what it implemented/changed.
- **Agent hooks:** the 4 hooks (e.g. `on-detector-threshold-change`
  runs the PBT suite) — which ones fired for real inside Kiro.
- **Custom agent:** `sound-tuner` on a real calibration session.
- **Steering docs:** which steering docs shaped Kiro's responses.
- **MCP:** `echokit-mcp` used from inside Kiro (list events, validate
  a config, generate a fixture).
- **Property-based testing:** what PBT caught that unit tests missed
  (during the build, PBT caught the 32-bit float bound issue in
  fast-check v4 and the clap-vs-shout transient classification —
  note whether Kiro or the builder found these).

## Demo video script (< 3:00 — full shot list in docs/DEMO-SCRIPT.md)

Target 2:50, hard limit 3:00. Record screen + small webcam (the
narrator is visible during the shout — that is the moment judges
remember). All actions live, no slides.

| Time | Scene | Narration / action |
|---|---|---|
| 0:00–0:15 | The problem | "Building sound-reactive apps is hard: every room is noisy in a different way." Show 3 lines of template code vs 200 lines of raw Web Audio. |
| 0:15–0:45 | Calibration + template | Run the Calibration Wizard (sped up in edit); show thresholds forming from real room noise; show `useSoundEvent('clap', ...)` — 3 lines. |
| 0:45–1:30 | **Scream House (main moment)** | Game running; narrator **claps → a candle lights**; a ghost appears → narrator **shouts → the ghost flees** (score +100); whisper to sneak; level clears. |
| 1:30–2:10 | Hush (second genre) | Noise meter reacts to a clap; then silence → quiet streak runs, guardian smiles; show class mode + threshold slider. |
| 2:10–2:40 | The template itself | `npx create-echokit-app my-app` → a new app runs; show the `/.kiro` folder (specs, hooks, steering) and one hook working (change a threshold → PBT runs). |
| 2:40–2:50 | Close | Both app URLs + GitHub repo on screen. "One sound. Any app. EchoKit." |

**If the mic fails during recording:** press "Try without mic" on
camera — Demo Mode plays synthetic audio through the real detector.
Never fake a mic that is not working.

## Verification status (1 Dec 2026, ~19:00 WIB)

- `pnpm test` → **49/49 pass** (8 files). `pnpm build` → both apps
  build (Scream House 162 KB JS, Hush 161 KB JS).
  `pnpm validate-kiro` → all checks pass.
- Repo: public GitHub `Brilliyan010/echokit`, MIT license, `/.kiro`
  at root and NOT in `.gitignore`, two app folders
  (`apps/scream-house`, `apps/hush`) as Skeleton Crew requires.
- GitHub Pages: https://brilliyan010.github.io/echokit/
- Rules re-checked live 1 Dec 2026 (kiroween.devpost.com/rules):
  submit deadline **4 Dec 2026 2:00 PM PT = 5 Dec 2026 05:00 WIB**;
  Indonesia NOT in the exclusion list (Quebec, Argentina, Brazil,
  Italy, Philippines, Russia, Cuba, Iran, North Korea, Syria,
  Belarus, Crimea, DNR, LNR, UAE, OFAC-sanctioned); prizes $100,000
  cash (1st $30,000, 2nd $20,000, 3rd $10,000, category $5,000 × 4,
  bonuses $20,000); one Overall OR one Category prize + any number
  of Bonus Prizes; winners may be asked for W-8BEN (non-US residents)
  — only if he wins.

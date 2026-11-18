# Demo video script — EchoKit (target 2:50, hard limit < 3:00)

Record screen + small webcam (the narrator is visible during the shout —
that is the moment judges remember). All actions live, no slides.

| Time | Scene | What happens |
|---|---|---|
| 0:00–0:15 | The problem | "Building sound-reactive apps is hard: every room is noisy in a different way." Show 3 lines of template code vs 200 lines of raw Web Audio. |
| 0:15–0:45 | Calibration + template | Run the Calibration Wizard (sped up in edit); show thresholds forming from real room noise; show `useSoundEvent('clap', ...)` — 3 lines. |
| 0:45–1:30 | **Scream House (main moment)** | Game running; narrator **claps → a candle lights**; a ghost appears → narrator **shouts → the ghost flees** (score +100); whisper to sneak; level clears. |
| 1:30–2:10 | Hush (second genre) | Noise meter reacts to a clap; then silence → quiet streak runs, guardian smiles; show class mode + threshold slider. |
| 2:10–2:40 | The template itself | `npx create-echokit-app my-app` → a new app runs; show the `/.kiro` folder (specs, hooks, steering) and one hook working (change a threshold → PBT runs). |
| 2:40–2:50 | Close | Both app URLs + GitHub repo on screen. "One sound. Any app. EchoKit." |

**If the mic fails during recording:** press "Try without mic" on camera —
Demo Mode plays synthetic audio through the real detector. Never fake a mic
that is not working.

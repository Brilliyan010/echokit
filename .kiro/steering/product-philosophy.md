# Product philosophy — EchoKit

## One mechanism, done properly
EchoKit does exactly one thing: **sound → event**. Microphone → features → calibration → detectors → typed event bus → app. Every feature must serve that pipeline or it does not ship.

## Scope control (YAGNI)
- No generative AI. No backend. No user accounts. No leaderboard (localStorage at most). If a feature needs a server, it is out of scope for this template.
- Two demo apps, two genres (game + utility). A third demo app is scope creep, not value.
- Vertical slices: each spec delivers a working end-to-end piece (detector + test + app usage), not a layer.

## Who this is for
- Indie developers and students who want sound-reactive apps without rewriting Web Audio calibration from scratch.
- Accessibility developers: voice is a hands-free input for users with limited mobility. That angle is core to the pitch, not decoration.

## What "done" means
- A feature is done when: the detector property tests pass, both demo apps still build, and a judge can try it with no microphone (Demo Mode).
- Never cut Demo Mode, calibration, or the keyboard fallback — those three decide whether a judge can try the app at all.

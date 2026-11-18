# Audio safety & privacy — EchoKit

## Privacy is a feature
- The microphone is requested **only after a user gesture** (button press), never on page load.
- Audio is processed on-device in real time. **Nothing is recorded, stored, or sent anywhere.** There is no server to send it to.
- The only thing persisted is the calibration (a few numbers: noise floor + thresholds) in `localStorage`, per device.

## Permission UX
- If permission is denied, the app offers Demo Mode in the same message — never a bare browser error.
- If the environment has no microphone at all (headless, VM), Demo Mode and the keyboard fallback (C/S/W) are the way in.
- Calibration is skippable. Skipping uses the default calibration (noise floor 0.01); the wizard stays available later.

## Safety for young players (Scream House)
- No chat, no accounts, no data collection. A child can play with a laptop microphone and leave zero trace.
- Volume is never amplified or played back — the app only listens and reacts.

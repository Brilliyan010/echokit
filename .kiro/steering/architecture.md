# Architecture — EchoKit

## Monorepo layout
```
echokit/
├── .kiro/                  # specs, hooks, steering, agents, MCP config
├── apps/                   # scream-house (game), hush (utility)
├── packages/
│   ├── echokit/            # core: framework-free TypeScript audio engine
│   └── echokit-react/      # hooks + components
├── tools/
│   ├── create-echokit-app/ # scaffolding CLI
│   └── echokit-mcp/        # custom MCP server (Node, no deps)
└── docs/
```

## Rules
1. **Core never imports an app; apps only talk through the event bus.** The event schema in `packages/echokit/src/types.ts` is the contract. If an event changes, the `on-new-sound-event` hook forces the scaffold to change with it.
2. **No backend.** All audio processing is on-device. This is a privacy feature and the reason deployment is free and instant.
3. **Demo Mode is a first-class citizen, not a shortcut.** Synthetic fixtures travel through the same `SoundDetector.feed` pipeline as microphone frames.
4. **Pure core, thin adapters.** Feature extraction, calibration, detection, and the bus are pure functions/classes over `Float32Array` — testable in Node, no DOM. Only `audio.ts` touches the browser.
5. **Thresholds derive from calibration, never from magic constants.** A detector reading a hard-coded level is a bug.
6. **One command to run:** `git clone → pnpm install → pnpm dev` runs both apps; `pnpm test` runs unit + PBT.

## Stack
TypeScript (strict) · Vite + pnpm workspaces · React · Web Audio API (native) · Vitest + fast-check · GitHub Pages + GitHub Actions.

# Design: deploy-docs

## Overview
- Monorepo: `pnpm` workspaces (`pnpm-workspace.yaml`), root scripts delegate to apps (`pnpm --filter "./apps/*" build`).
- CI: `.github/workflows/ci.yml` — install, `validate-kiro`, `test`, `build`, tool smoke tests. Deploy: `.github/workflows/pages.yml` — builds both apps, assembles a static site, deploys to GitHub Pages.
- Vite `base: './'` so each app works from any hosting path, not just the repo root.
- Docs: root `README.md` (English — all submission materials must be in English), `docs/CALIBRATION.md` (threshold tables), `docs/DEMO-SCRIPT.md` (the <3 min video plan), `BUILD-NOTES.md` (honest build record, including the required real Kiro pass).

## Key decisions
- **Relative base:** GitHub Pages serves the project under `/<repo>/`; `./` keeps the same build working locally and on Pages.
- **Docs live with the code:** calibration tables are regenerated from the code, never hand-edited (see hook `on-detector-threshold-change`).
- **No secrets in CI:** the build needs no credentials; deployment uses the standard `GITHUB_TOKEN`.

## Testing
- `pnpm validate-kiro` checks the `/.kiro` structure in CI.
- Clean-clone check is manual before submit (see BUILD-NOTES.md checklist).

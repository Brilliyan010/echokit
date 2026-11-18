# Spec: deploy-docs

## Introduction
Judges must be able to run both apps from a clean clone and from public URLs, and understand the project from the README alone.

## Requirements

### Requirement 1: One-command run
**User Story:** As a judge, I want `git clone → pnpm install → pnpm dev` to run both apps, so I can test without asking for help.
#### Acceptance Criteria
1. WHEN the repo is cloned fresh THEN `pnpm install` SHALL succeed with no extra setup.
2. WHEN `pnpm dev` runs THEN both apps SHALL serve (Scream House :5173, Hush :5174).
3. WHEN `pnpm test` runs THEN all unit + PBT tests SHALL pass.

### Requirement 2: Public deploy
**User Story:** As a judge, I want public URLs for both apps, so I can try them without cloning.
#### Acceptance Criteria
1. WHEN code is pushed to main THEN GitHub Actions SHALL build and deploy both apps to GitHub Pages.
2. WHEN the deploy finishes THEN both apps SHALL be reachable at public URLs listed in the README.

### Requirement 3: Docs
**User Story:** As a builder, I want a README that tells me how to use the template, so I can build my own sound-driven app.
#### Acceptance Criteria
1. WHEN the README is read THEN it SHALL explain install, run, demo, calibration, and `npx create-echokit-app`.
2. WHEN the repo is viewed THEN an OSI-approved license (MIT) SHALL be detected.
3. WHEN the repo is viewed THEN `/.kiro` SHALL be present at the root and NOT in `.gitignore`.

# REMAINING — what still needs Brilliyan (Kiroween 2026, EchoKit)

Everything an agent can do for free is DONE: app built, 49/49 tests
green, build verified, public GitHub repo + GitHub Pages live, Devpost
draft + video script written. The items below need Brilliyan himself.
Nothing here costs money. **Do not pay for anything.**

## 1. ⏰ URGENT — Free Kiro credits request (deadline tonight)

**Deadline: Tuesday 2 Dec 2026, 03:00 WIB** (1 Dec 12:00 PM Pacific).
After that the form closes; unredeemed codes expire 4 Dec, redeemed
credits expire 31 Dec 2026.

Steps (all free, on his phone/computer):

1. Create a Kiro account at https://app.kiro.dev and find your
   **Kiro user ID** (or AWS account ID if using an AWS account).
2. **Register for Kiroween 2026** at https://kiroween.devpost.com
   (click "Join Hackathon", free Devpost account). Requests from
   unregistered accounts can't be approved.
3. Fill the **credit request form**:
   https://forms.gle/ykuadfNyNdWdbJfH9
   Use the SAME email as your Devpost account, a link to your Devpost
   profile, and your Kiro user ID. Project description: name ONE
   category — **Skeleton Crew** — and write 2–3 sentences about
   EchoKit (draft in SUBMISSION.md).
4. Wait for review (within 48 business hours). If approved, an email
   from Devpost Credits ("Next step for your Kiroween 2026 credit
   request, identity verification") arrives — check spam.
5. **Complete the ID check** (Didit, free, a few minutes): a selfie
   + photo of a government ID (KTP / passport / driver's license).
   - **Make your Devpost profile name match your ID exactly**
     (most common reason checks fail — include middle names, no
     nickname/username; you can change it back after you get the
     code).
   - If your ID isn't in English letters, use your passport and
     copy the English spelling exactly as printed.
   - Use your phone camera in good light; the live selfie is
     required. 3 attempts.
6. Get the code by email ("Your Kiro Credits for Kiroween 2026",
   within 3 business days of the ID check) and **redeem by Friday
   4 Dec 2026** — sign in to the Kiro account you want the credits
   on FIRST, then open the code link (credits are not transferable).

⚠️ **Credits are NOT required to submit.** You can still join and
submit without them — but the real Kiro pass (item 2) needs Kiro
access, and the credits are the free way to get it. If the deadline
passes, the Kiro pass can still be done with any Kiro access you
already have (Kiro Web / existing plan).

## 2. 🔑 REQUIRED — one real Kiro pass (honesty, cannot be faked)

Before submit, on your own machine (Kiro IDE) or Kiro Web, with a
real Kiro session:

1. Open the repo `Brilliyan010/echokit` in Kiro.
2. Run the specs through Kiro: ask Kiro to execute the 9 specs in
   `.kiro/specs/` (start with `sound-engine-core`,
   `event-detector`, `calibration-wizard`) and let it implement /
   review / improve the code. Keep Kiro's diffs.
3. Trigger each of the 4 hooks at least once for real (e.g. change a
   threshold in `detector.ts` and watch the PBT suite run; add a
   dummy event to `types.ts` and watch the scaffolding hook — then
   revert the dummy). Keep the transcripts.
4. Use the `sound-tuner` agent on a real room calibration.
5. Use the `echokit-mcp` server from inside Kiro (list events,
   validate a config, generate a fixture). Keep a screenshot.
6. Record what Kiro actually did (which surface: IDE/Web/CLI, what
   changed) — then the "How Kiro was used" section in SUBMISSION.md
   gets rewritten from that record, NOT from the plan.
7. Re-run `pnpm test` + `pnpm build` after Kiro's changes; fix any
   regressions; push the result to GitHub.

Why: the `/.kiro` structure was written by hand following Kiro's
real format but has NEVER been processed by Kiro. Claiming it was
built by Kiro would be untrue and risks disqualification
("insufficient use of Kiro"). Use Kiro's OWN agent inside Kiro —
work done through another harness doesn't count.

## 3. 📝 Devpost signup + submit

1. Devpost account (free) + click "Join Hackathon" at
   https://kiroween.devpost.com (if not done in item 1).
2. On "Enter a Submission": paste the fields from SUBMISSION.md
   (title, tagline, category **Skeleton Crew**, description, GitHub
   repo URL, live app URL, YouTube video link).
3. Rewrite "How Kiro was used" from the real Kiro-pass record
   (item 2) before submitting.
4. You may save a DRAFT first; submit before the deadline.
   **Submit deadline: Friday 5 Dec 2026, 05:00 WIB**
   (4 Dec 2:00 PM Pacific). No extensions, no changes after.

## 4. 🎥 Demo video (< 3:00, you record from your phone)

- Script + shot list: SUBMISSION.md + `docs/DEMO-SCRIPT.md`
  (target 2:50). Screen record + small webcam; the shout moment is
  the one judges remember.
- Upload to **YouTube, public**, and paste the link into the Devpost
  form. (Video generation is unavailable — this must be a real
  screen recording of the working app.)
- If the mic fails while recording: press "Try without mic" on
  camera — Demo Mode plays synthetic audio through the real
  detector. Never fake a mic that isn't working.

## 5. (Optional) Bonus prizes — only if you want them

- **Bonus Blog Prize** (2,000 Kiro credits, top 100): publish a
  public blog post about Kiro + EchoKit on any third-party platform
  during the submission period, mention it is written as part of
  Kiroween 2026, paste the URL in the submission form.
- **Social Blitz Prize** (3-month Kiro Pro+, 5 winners): post on X /
  LinkedIn / IG / TikTok starting with `#KiroweenHackathon26`,
  about your favorite thing about Kiro + how it changed your
  development; paste the post link in the submission form.
- Both are optional and need your own accounts. Skip if you don't
  want the extra work.

## Key facts (verified live 1 Dec 2026)

- Submit deadline: **5 Dec 2026 05:00 WIB**. Judging 16 Dec 2026 –
  29 Jan 2027. Winners announced ~3 Feb 2027.
- Indonesia eligible (NOT in the exclusion list).
- Prizes $100,000 cash: 1st $30,000 / 2nd $20,000 / 3rd $10,000 /
  category $5,000 × 4 / bonuses $20,000. One Overall OR one Category
  prize + any number of Bonus Prizes.
- W-8BEN (tax form for non-US winners) is only needed IF he wins.
- Sources: https://kiroween.devpost.com/rules and
  https://kiroween.devpost.com/details/credit-info (both re-checked
  1 Dec 2026 ~19:00 WIB).

## 6. (Agent note) Repo + Pages maintenance

- Public repo: https://github.com/Brilliyan010/echokit (`main`
  branch, MIT license, `/.kiro` at root, two app folders).
  Live site: https://brilliyan010.github.io/echokit/
  (Scream House + Hush underneath) — re-deployed 1 Dec 2026 from a
  fresh build (branch-based `gh-pages` push), both app URLs 200.
- **CI + Pages workflows: written and verified, still NOT on GitHub.**
  `ci.yml` + `pages.yml` now live in the repo at
  `.github/workflows/` (committed locally), every step verified on
  this machine. The `gh` token still lacks the `workflow` scope, so
  GitHub rejects the push and the contents API. To publish them:
  (a) GitHub web UI — Add file → Upload files → upload both; or
  (b) `gh auth refresh -s workflow`, then `git push origin main`
  (the local commit with `.github/` is already prepared). After
  upload, set Settings → Pages → Source to **GitHub Actions**;
  the manual `gh-pages` push below then goes away.
- **Lockfile fix (1 Dec 2026):** `pnpm-lock.yaml` was stale vs
  `packages/echokit-react/package.json`, so a clean clone with
  `pnpm install --frozen-lockfile` failed. Regenerated and pushed;
  clean-clone install/build/test/validate now all pass.
- **Pages is branch-based until the workflow is uploaded.** After
  code changes, rebuild + repush by hand:
  ```bash
  cd ~/workspace/kiroween-2026 && pnpm build
  rm -rf /tmp/echokit-site && mkdir -p /tmp/echokit-site/scream-house /tmp/echokit-site/hush
  cp -r apps/scream-house/dist/* /tmp/echokit-site/scream-house/
  cp -r apps/hush/dist/* /tmp/echokit-site/hush/
  # (recreate /tmp/echokit-site/index.html landing page — same content as in the backup workflow's "Assemble site" step)
  cd /tmp/echokit-site && git init -q -b gh-pages && git add -A && git commit -qm "Pages: rebuild"
  git remote add origin https://github.com/Brilliyan010/echokit.git
  git push -f origin gh-pages
  ```
  (If the workflows from the backup are added first, this manual
  step goes away — pushes to `main` deploy automatically.)

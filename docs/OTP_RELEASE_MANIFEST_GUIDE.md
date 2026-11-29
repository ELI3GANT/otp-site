# OTP Release Manifest Guide

Use this guide when preparing `release-manifest.json` for a clean scoped release. The manifest is release evidence: do not mark checks as passed until they have run in the release workspace.

## Required Fields

- `releaseName`: short release identifier.
- `baseProductionCommit`: full SHA of the current Production candidate that the release builds on; it must exist and be an ancestor of the release candidate.
- `includedFiles`: every file intentionally included in the scoped release.
- `excludedDirtyFiles`: every dirty, staged, ignored, or generated file reviewed and excluded, with reason.
- `generatedArtifactsExcluded`: local artifact patterns confirmed outside the release.
- `testsRun`: exact commands and pass/fail status.
- `browserQa`: surfaces verified, viewport coverage, console status, and pass/fail result.
- `authenticatedSweep`: pass/fail only, no token or passcode values.
- `deploymentTarget`: project, preview URL, aliases, and live verification routes.

## Minimum Manifest Template

```json
{
  "releaseName": "otp-release-name",
  "includedFiles": [],
  "excludedDirtyFiles": [],
  "generatedArtifactsExcluded": [".env", ".env.*", "node_modules", "output/playwright", "test-report.xml", "*.har"],
  "testsRun": [],
  "browserQa": {
    "status": "pending",
    "summary": ""
  },
  "authenticatedSweep": {
    "status": "pending",
    "summary": "pass/fail only"
  },
  "deploymentTarget": {
    "project": "",
    "previewUrl": "",
    "aliases": []
  }
}
```

## Scope Rules

- Deploy from a clean scoped release or clean worktree, not a dirty development checkout.
- `includedFiles` must exactly match all committed changes since `baseProductionCommit` plus any reviewed working-tree changes. The release guard rejects stale lists and candidates that do not contain their declared base.
- Keep `otp-site` and `otp-os` release manifests separate when both change.
- Never include `.env`, HAR files, local screenshots, test reports, Vercel state, or node modules.
- Do not carry stale `excludedDirtyFiles` forward. Re-audit and rewrite the list for each release.
- If a file is committed separately before release, remove it from `excludedDirtyFiles` and mention the commit in the final report instead.
- Run `npm run release:gate` from the clean release workspace before production deploy. It requires a clean checkout, existing included files, passed browser QA evidence, passed authenticated sweep evidence, and the canonical production aliases.
- Production deploys should go through `.github/workflows/production-release.yml`; direct Git-triggered production auto-deploys are ignored by Vercel through `scripts/vercel_ignore_build_step.js`.
- Synthetic fixture seeding is QA-only. Production sweeps must verify the synthetic portal token and its documents return unavailable, and must not set `E2E_TEST_MODE` on the live app.

## Required Evidence

Before deployment, the manifest should prove:

- homepage desktop/mobile dark/light passed without checkerboard artifacts, overflow, or console errors
- Fast Lane cards are visible, selectable, and stay on Step 1
- booking payload preserves `service_type`, `package_interest`, `selected_fast_offer`, `fast_lane_package`, source/UTM tracking, platform, and timestamp
- `/client/test-safe-portal-token`, `/os`, `/os/app.js`, and `/os/styles.css` work
- unauthenticated admin sweep returns 401, bad token returns 403, and canonical authenticated sweep passes
- no real emails, Stripe charges, or real client mutations occurred

# ZEROVERSE homepage release

This candidate is based on `05bf49672d698d0910c3efec72410e9a5b2b31cb`, the current production OTP Site source at preparation time. No payment, writer, authentication, client-token, DNS, or production setting changes are part of this branch.

## What actually held the release

- No deployment is recorded for the original ZEROVERSE branch. Its Git branch was local and `git.deploymentEnabled` allows automatic builds for `feature/nexus` only. A plain Git push is not a release, and the production ignored-build script deliberately excludes Git-triggered production builds. Leave those safeguards in place.
- The earlier candidate included all ZEROVERSE media inside the Node function. The 19,388,717-byte film and 8,757,970-byte scroll asset exceed the ordinary 4.5 MB Vercel Function response limit as whole-file responses. These are now exact-match static outputs with the original URLs, not function responses. Local HTTP 206 is not proof of Vercel delivery; test actual range requests and playback on the staged build. Only these two reviewed commercial-media files can be directly reachable independently of the rollout flags. HTML and every other gated ZEROVERSE resource still go through Express.
- The old release manifest describes a prior homepage patch and did not enumerate this branch. This branch refreshes the exact file allowlist and leaves the hosted evidence gates pending, rather than overriding them. The production smoke check supports an explicitly expected ZEROVERSE homepage and verifies the existing Starter availability endpoint.
- Vercel Hobby’s noncommercial-use restriction is separate from the above. No hosted candidate has been attempted under this scope, so no hosted failure, suspension, quota exhaustion, or production Stripe defect has been observed.

## Local build evidence

Vercel CLI 69.2.0 emitted both a preview-target and a production-target build locally, using empty environment files and no deployment credentials. The rendered production output contains the two MP4s under the static tree, and the upload-mapped Express function is 170,764,868 bytes (below 250 MB) plus 28,146,687 bytes of separate static media. The whole Git source is about 195 MB before CLI exclusions; the published raw-source limit is 100 MB on Hobby and 1 GB on Pro. Those are different limits from the function package and 4.5 MB response caps. Use the approved prebuilt workflow, not a raw Hobby source upload.

Verify every actual bundle with `node scripts/verify_zeroverse_build.js` following `vercel build`. It checks that the video bytes match source, neither video is embedded or routed through the function, the requested public pages and modules were included in the function mapping, and the function stays below the size ceiling. Hosted routing, account quota/permissions and real-browser playback on the exact Vercel deployment are still separate gates.

## Release and rollback

1. Confirm commercial eligibility of the existing OTP Vercel team (no plan change without the owner), the production deployment/commit and aliases, and record the exact prior deployment ID as the rollback target. If production moved since the recorded base, reconcile before releasing.
2. Once authorized, stage this exact commit against the existing OTP project with protected access and both rollout flags in that environment only: `OTP_ZEROVERSE_ENABLED=1` and `OTP_ZEROVERSE_HOME=1`. For a commercial production build, build it without assigning the public domains first. Do not merge or promote based solely on a private static prototype.
3. Verify cold homepage, destination refresh, back-to-Studio links, film playback and two ranged media requests; compare `/classic` to the prior homepage. Verify `/launch`, `/start-project`, `/bookings`, `/portal`, legacy client links via approved read-only fixtures, and live checkout availability read-only. Create any test checkout or test inquiry only in an isolated sandbox with outbound disabled. Record browser and authenticated hosted evidence before passing the clean production gate; no real payment is required.
4. Obtain explicit permission to promote. Run the post-deploy sweep with `OTP_SWEEP_EXPECT_HOME=zeroverse` and verify that apex and www resolve to the intended deployment. If the homepage or customer paths regress, roll back to the pinned prior production deployment rather than editing payments or authentication. In a later build, setting `OTP_ZEROVERSE_HOME=0` returns the root to classic; both flags default off.

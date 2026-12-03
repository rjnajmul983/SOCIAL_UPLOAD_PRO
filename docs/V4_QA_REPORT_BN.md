# v4 Development QA Report

## Verified against supplied files

- v3 source archive extracted: 22 files.
- Android `applicationId` and namespace: `com.socialupload.pro`.
- v3 Gradle version: `3.0.0-alpha`, versionCode 3.
- v3 APK signer certificate was parsed from the APK Signature Scheme v2 signing block.
- APK certificate SHA-1 and SHA-256 match the supplied `social-upload-pro-debug.keystore` certificate exactly.
- v4 app version updated to `4.0.0-alpha`, versionCode 4.
- Existing v3 Android source files were retained; new Puzzle Automation API, encrypted session storage and Compose control card were added.
- v0.8 puzzle engine source was included as `puzzle-automation/`.

## Implemented in v4 source

- One-time device pairing and 30-day revocable device session.
- Android-side session token encrypted with existing Android Keystore-backed AES-GCM.
- Cloud dashboard summary, daily episode list, settings and workflow status.
- Generate-now dry-run dispatch, confirmed live-publish dispatch, daily pause switch and live-publishing switch.
- Worker-side GitHub Actions dispatch and status lookup using a server-side GitHub token.
- D1 migration for device sessions, pairing codes and control settings.
- Scheduled workflow pause gate and publish gating.
- Dry-run render records are written to D1 as `rendered`, preserving already scheduled/published platform states.
- Android CI build workflow verifies the APK signature against the exact v3 SHA-1 before uploading the artifact.

## Checks completed in this environment

- v3 APK signing-block certificate extraction: PASS; SHA-1 and SHA-256 matched the supplied keystore certificate.
- Node regression suite: **43/43 passed**, including a compiled Worker mock-integration test for pairing, one-time-code reuse rejection, session revoke, pause gate, live-publish gate, GitHub dispatch and workflow status.
- Python publishing safety suite: **2/2 passed**.
- Python source compilation: PASS.
- Cloudflare Worker TypeScript compile: PASS using the Cloudflare D1 type contract.
- GitHub Actions YAML parse: PASS for Android and daily workflows.
- Android source/Gradle configuration inspection: PASS; Kotlin parser reported no syntax errors (Android/Compose dependencies are not present in this local classpath).
- v4 source and workflow integration: implemented.

## Not yet verified

- Android Gradle build: not run locally because Android SDK and Gradle are not installed in this environment. Run `.github/workflows/android-v4.yml` in GitHub Actions.
- Cloudflare Worker TypeScript deployment: requires the user's D1 ID, Worker secrets, GitHub repository and GitHub token.
- Android device pairing and live GitHub dispatch: requires the deployed Worker and secrets.
- Live YouTube/Meta upload: not tested; keep live publishing disabled until a successful dry run and controlled platform test.
- In-app MP4 preview/download: not implemented; current video artifacts remain in GitHub Actions.

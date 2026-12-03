# SOCIAL UPLOAD PRO v4.0.0-alpha

Native Android uploader upgraded with a secure cloud Puzzle Automation control panel.

## Verified baseline

- Package: `com.socialupload.pro`
- v3 installed baseline: `3.0.0-alpha` / versionCode `3`
- v4 target: `4.0.0-alpha` / versionCode `4`
- v3 APK signing certificate verified against the supplied v3 keystore: SHA-1 `97:D5:0B:FF:90:49:DF:9F:E9:6E:6C:3E:D8:3D:9C:BF:06:50:F6:3E`

## What v4 adds

- Cloudflare Worker pairing using a one-time, 10-minute pairing code.
- 30-day device session; session token encrypted using the existing Android Keystore-backed AES-GCM storage.
- Daily episode summary and status list.
- Generate-now dry-run workflow dispatch.
- Explicitly confirmed live-publish workflow dispatch.
- Pause/resume daily cloud automation.
- Cloud live-publishing kill switch.
- Latest GitHub Actions workflow status and run link.
- Preserves existing YouTube/Facebook account connection, local upload queue, resumable upload, scheduling, Facebook post studio and metadata tools.

## Monorepo

- Android app: root `app/`
- Puzzle/video engine: `puzzle-automation/`
- Cloudflare Worker/D1: `puzzle-automation/cloudflare/`
- Android CI: `.github/workflows/android-v4.yml`
- Daily cloud workflow: `.github/workflows/daily-puzzle.yml`

## Important

The permanent Cloudflare automation key and GitHub PAT are server-side secrets only. They are never embedded in the APK. The app receives a short-lived pairing code, then stores only an encrypted device session token.

MP4 files currently remain in GitHub Actions artifacts. Direct in-app preview/download requires the later R2 media-delivery phase.

## Setup and build

Read [`docs/V4_ANDROID_CLOUD_SETUP_BN.md`](docs/V4_ANDROID_CLOUD_SETUP_BN.md) before deploying. Keep the v3 app installed. Build v4 through GitHub Actions and install only after the workflow verifies the APK certificate against the v3 SHA-1.

This archive is a build-ready source package, not a prebuilt v4 APK. The local environment used to prepare it did not have Android SDK/Gradle installed; the Android build must pass in GitHub Actions before installation.

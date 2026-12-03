# SOCIAL UPLOAD PRO v4 Architecture

```mermaid
flowchart TD
  A[Android v4 Compose App] -->|One-time pairing code| B[Cloudflare Worker]
  A -->|Session token| B
  B --> C[(Cloudflare D1)]
  B -->|GitHub workflow_dispatch via server-side PAT| D[GitHub Actions]
  D --> E[Puzzle generator]
  E --> F[Three.js + Playwright + FFmpeg]
  F --> G[MP4 validation]
  G --> H[Dry-run or gated publishing]
  H --> I[YouTube Shorts]
  H --> J[Facebook Reels]
  H --> C
  A -->|Summary, episode rows, workflow status| B
```

## Trust boundaries

- The APK stores only a 30-day per-device session token, encrypted through Android Keystore-backed AES-GCM in the existing `Store` class.
- The permanent `AUTOMATION_API_KEY` stays in GitHub Actions and Cloudflare Worker secrets. It is not compiled into Android resources, BuildConfig or source.
- The GitHub fine-grained token stays in Cloudflare Worker secrets and is used only to dispatch/read the daily workflow.
- Pairing codes are random 80-bit hex strings, one-time, and expire after 10 minutes. Only SHA-256 hashes are stored in D1.
- Device session tokens are random 256-bit values; only SHA-256 hashes are stored server-side. Sessions expire after 30 days and can be revoked.
- Publishing is fail-closed: the Cloud D1 switch must be enabled. Scheduled live publishing additionally requires the GitHub `ENABLE_AUTO_PUBLISH` repository variable. Manual publishing requires an explicit app action.

## Data plane

- GitHub Actions runs Node/Playwright/Three.js/FFmpeg and handles YouTube/Meta upload.
- Cloudflare Worker handles pairing, session auth, control state, GitHub dispatch/status and D1 reads/writes only. It does not render video.
- D1 stores episode metadata, puzzle fingerprints, daily reservations, pairing/session hashes and control switches.
- MP4 files remain GitHub Actions artifacts until R2 delivery is implemented.

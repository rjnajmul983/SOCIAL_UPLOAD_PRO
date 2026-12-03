# SOCIAL UPLOAD PRO v4 — Android + Cloud Setup (বাংলা)

## 1. Verified v3 baseline

- Android package/application ID: `com.socialupload.pro`
- v3 source version: `3.0.0-alpha`, versionCode `3`
- v4 source target: `4.0.0-alpha`, versionCode `4`
- The supplied v3 APK's APK Signature Scheme v2 signer certificate was extracted. Its SHA-1 and SHA-256 fingerprints match the supplied `social-upload-pro-debug.keystore` certificate exactly.
- Verified SHA-1: `97:D5:0B:FF:90:49:DF:9F:E9:6E:6C:3E:D8:3D:9C:BF:06:50:F6:3E`
- The keystore is intentionally excluded from this source archive. Keep it private and preserve the GitHub secret `DEBUG_KEYSTORE_B64`.

## 2. Repository layout

- Android project: repository root (`app/`, `build.gradle.kts`, `settings.gradle.kts`)
- Puzzle engine: `puzzle-automation/`
- Cloudflare Worker and D1 schema: `puzzle-automation/cloudflare/`
- Android build workflow: `.github/workflows/android-v4.yml`
- Daily render/publish workflow: `.github/workflows/daily-puzzle.yml`

## 3. Cloudflare D1 migration

From `puzzle-automation/`:

```bash
wrangler d1 execute puzzle-automation --remote --file=cloudflare/migrations/0002_v4_device_control.sql --config cloudflare/wrangler.toml
```

This adds one-time device pairing codes, hashed device sessions and the automation control row. It does not delete existing episode history or puzzle fingerprints.

## 4. Deploy the v4 Worker

1. In `puzzle-automation/cloudflare/wrangler.toml`, replace `database_id` with the real D1 database ID.
2. Replace `GITHUB_REPOSITORY` with `OWNER/REPOSITORY`; keep `GITHUB_REF = "main"` if that is the default branch.
3. Create a GitHub fine-grained token limited to this repository with **Actions: Read and write** and **Metadata: Read-only** permissions.
4. Set Worker secrets:

```bash
wrangler secret put AUTOMATION_API_KEY --config cloudflare/wrangler.toml
wrangler secret put GITHUB_TOKEN --config cloudflare/wrangler.toml
wrangler deploy --config cloudflare/wrangler.toml
```

`AUTOMATION_API_KEY` is the private CI/admin key used by the render pipeline. `GITHUB_TOKEN` is used only by the Worker to dispatch and inspect GitHub Actions. Neither key belongs in the APK.

Health check:

```bash
curl https://YOUR-WORKER.workers.dev/health
```

Expected: `{"ok":true,"service":"puzzle-automation-api","version":"v4"}`

## 5. GitHub repository secrets and variables

Required repository secrets:

- `CF_API_BASE` — Worker base URL, no trailing slash
- `CF_AUTOMATION_KEY` — same value as Worker `AUTOMATION_API_KEY`
- `DEBUG_KEYSTORE_B64` — exact v3 keystore, Base64 encoded; do not replace it with a new key
- `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`
- `META_PAGE_ID`, `META_PAGE_ACCESS_TOKEN`

The Android workflow validates the restored key against the exact v3 certificate SHA-1 and fails closed on mismatch.

For scheduled live publishing, set repository variable `ENABLE_AUTO_PUBLISH=true` only after dry-run and platform tests. Keep it `false` during initial setup. YouTube and Meta credentials must have valid current permissions.

## 6. Pair the Android device without embedding the admin key

Create a short-lived, single-use pairing code from a trusted terminal (for example Termux). Keep the permanent key in a shell variable; do not paste it into the app or a public issue:

```bash
export CF_API_BASE="https://YOUR-WORKER.workers.dev"
read -s CF_AUTOMATION_KEY
export CF_AUTOMATION_KEY
curl -sS -X POST "$CF_API_BASE/v1/pairing-codes" \
  -H "Authorization: Bearer $CF_AUTOMATION_KEY" \
  -H "Content-Type: application/json" -d '{}'
```

The response contains a 20-character one-time code that expires in 10 minutes. Enter the Worker URL and code in the Android app's **Puzzle Automation** card. The Worker exchanges it for a 30-day device session. Android encrypts the session token using the Android Keystore-backed AES-GCM helper already present in v3. The permanent admin key is never stored in the APK.

Use **Unpair** in the app to revoke the server session.

## 7. v4 Android build

1. Push the complete repository to GitHub's default branch.
2. Confirm `DEBUG_KEYSTORE_B64` contains the exact existing v3 key.
3. Open **Actions → Build SOCIAL UPLOAD PRO v4 (persistent v3 signing) → Run workflow**.
4. The workflow runs Android unit tests, assembles the APK, verifies its signature and compares the certificate with v3.
5. Download artifact `SOCIAL-UPLOAD-PRO-v4.0.0-alpha-APK`.
6. Keep v3 installed and install the verified v4 APK over it. Do not uninstall v3 first.

If Android reports a signature mismatch or update conflict, stop and do not uninstall. Check `apk-cert-v4.txt` and `signing-fingerprint-v4.txt` first.

## 8. First operating sequence

1. Deploy the Worker and apply the D1 migration.
2. Add GitHub secrets and the Worker `GITHUB_TOKEN`.
3. Pair the phone in the v4 app.
4. Press **Refresh** and confirm cloud settings load.
5. Keep **Pause daily automation** off and **Allow live publishing** off.
6. Press **Generate now**. This dispatches a dry-run render and validation only; it does not publish.
7. Inspect the four MP4s in GitHub Actions artifact `puzzle-videos-preview` and review titles/metadata.
8. Test YouTube and Facebook publishing privately/with a controlled Page before enabling live publishing.

The four Dhaka-time slots remain 10:00, 13:00, 17:00 and 21:00. Daily workflow start is 00:30 Asia/Dhaka. The Worker pause switch makes scheduled workflows skip generation. Scheduled live publishing requires both the Cloud switch and GitHub `ENABLE_AUTO_PUBLISH` variable. Manual live publishing requires explicit app confirmation and the Cloud switch.

## 9. Scope and limitations

- The app controls cloud settings, starts dry-run rendering, requests a confirmed live run, reads daily summary/episode records and opens the latest GitHub Actions run.
- Existing v3 native YouTube upload, Facebook publishing, local queue, schedule and encrypted platform-token handling remain in place.
- MP4 files are currently retained as GitHub Actions artifacts. Direct in-app preview/download needs a later R2 media-delivery phase; the app explicitly identifies this limitation.
- This source package has not been built in this local session because Android SDK/Gradle are not installed here. Do not install an APK until GitHub build and signature verification pass.
- A successful APK build does not prove live YouTube/Meta publishing. Platform permissions, OAuth client SHA-1, quota and Page eligibility must be tested separately.

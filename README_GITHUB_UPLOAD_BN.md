# SOCIAL UPLOAD PRO v4 — GitHub-এ একটি ZIP আপলোড করার নির্দেশনা

এই ZIP-এর সব Source ও GitHub Actions YAML Root Layout-এ সাজানো আছে। ZIP-এর ভেতরে `.github/workflows/` সরাসরি Root-এ আছে; অতিরিক্ত `SOCIAL_UPLOAD_PRO_v4/` parent folder নেই।

## গুরুত্বপূর্ণ: GitHub ZIP নিজে Extract করে না

GitHub-এর **Upload files** পেজে ZIP আপলোড করলে সেটি শুধু ZIP ফাইল হিসেবে জমা হয়। Workflow চালু করতে ZIP Extract করে Source Repository Root-এ বসাতে হবে। নিচের Import Workflow এই কাজটি স্বয়ংক্রিয় করে।

## একবারের Import পদ্ধতি (Android ফোন থেকেও করা যায়)

1. GitHub-এ একটি নতুন **Private** repository তৈরি করুন; default branch `main` রাখুন। README, .gitignore বা licence আগে থেকে যোগ করবেন না।
2. Repository-তে **Add file → Create new file** খুলুন। File path দিন `.github/workflows/import-v4-source.yml`। এই ZIP-এর একই path-এ থাকা `import-v4-source.yml` ফাইলের সম্পূর্ণ কনটেন্ট কপি করে Commit করুন।
3. Repository Root-এ **Add file → Upload files** দিয়ে `SOCIAL_UPLOAD_PRO_v4.0.0-alpha_GITHUB_IMPORT.zip` আপলোড করে Commit করুন।
4. **Actions → Import SOCIAL UPLOAD PRO v4 source ZIP → Run workflow** চাপুন। Archive name default-ই রাখুন।
5. Workflow ZIP যাচাই করে Extract করবে, Source ও বাকি YAML Root-এ বসাবে, ZIP ফাইলটি Repository থেকে সরাবে এবং commit করবে।
6. Import সফল হলে **Actions → Build SOCIAL UPLOAD PRO v4 (persistent v3 signing) → Run workflow** চালান। GITHUB_TOKEN দিয়ে হওয়া import commit অন্য workflow স্বয়ংক্রিয়ভাবে trigger নাও করতে পারে, তাই Android Build হাতে Run করতে হবে।

## YAML কোথায় থাকবে

```text
.github/
  workflows/
    android-v4.yml
    daily-puzzle.yml
    import-v4-source.yml
app/
puzzle-automation/
build.gradle.kts
settings.gradle.kts
gradle.properties
README.md
```

## Build-এর আগে প্রয়োজনীয় Secret

Repository → Settings → Secrets and variables → Actions:

- `DEBUG_KEYSTORE_B64` — v3-এর সঠিক keystore-এর Base64। একই signing key ছাড়া v3-এর ওপর update হবে না।
- `CF_API_BASE` — deployed Cloudflare Worker URL, trailing slash ছাড়া।
- `CF_AUTOMATION_KEY` — Worker-এর `AUTOMATION_API_KEY` secret-এর একই মান।
- `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`
- `META_PAGE_ID`, `META_PAGE_ACCESS_TOKEN`

Secret চ্যাটে, Source ZIP-এ বা public repository-তে রাখবেন না। Keystore ZIP-এ অন্তর্ভুক্ত নেই।

## Repository Variables

- `ENABLE_AUTO_PUBLISH=false` — live publishing বন্ধ রাখুন।
- `ENABLE_DAILY_AUTOMATION=false` — Cloudflare/D1 setup ও dry-run যাচাই না হওয়া পর্যন্ত daily scheduled workflow বন্ধ থাকবে।
- `YT_PRIVACY_STATUS=private`
- `META_GRAPH_VERSION=v27.0`

Cloudflare Worker ও D1 deploy করার পরে এবং dry-run-এর চারটি MP4 পরীক্ষা করার পরই `ENABLE_DAILY_AUTOMATION=true` করুন। Live publishing চালু করতে আলাদা করে Cloud kill switch ও `ENABLE_AUTO_PUBLISH` যাচাই করতে হবে।

## নিরাপত্তা

- v3 App uninstall করবেন না।
- v3 keystore, alias ও password পরিবর্তন করবেন না।
- Android Build Workflow APK-এর SHA-1 certificate v3 fingerprint-এর সঙ্গে না মিললে APK install করবেন না।
- প্রথমে dry-run; YouTube/Facebook-এ স্বয়ংক্রিয় প্রকাশ এখনই চালু করবেন না।

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = p => fs.readFileSync(path.resolve(root, p), "utf8");
const worker = read("cloudflare/src/index.ts");
const migration = read("cloudflare/migrations/0002_v4_device_control.sql");
const dailyWorkflow = read("../.github/workflows/daily-puzzle.yml");
const androidWorkflow = read("../.github/workflows/android-v4.yml");
const api = read("../app/src/main/java/com/socialupload/pro/PuzzleAutomationApi.kt");
const activity = read("../app/src/main/java/com/socialupload/pro/MainActivity.kt");
const store = read("../app/src/main/java/com/socialupload/pro/Store.kt");
const gradle = read("../app/build.gradle.kts");

test("v4 Worker implements single-use pairing and hashed revocable sessions", () => {
  for (const token of ["/v1/pairing-codes", "/v1/auth/pair", "/v1/auth/revoke", "device_pairing_codes", "device_sessions", "crypto.subtle.digest", "expiresAt"]) {
    assert.ok(worker.includes(token), `missing Worker feature ${token}`);
  }
  assert.ok(migration.includes("CREATE TABLE IF NOT EXISTS device_pairing_codes"));
  assert.ok(migration.includes("CREATE TABLE IF NOT EXISTS device_sessions"));
});

test("v4 Worker keeps GitHub PAT and automation key server-side", () => {
  assert.ok(worker.includes("GITHUB_TOKEN"));
  assert.ok(worker.includes("AUTOMATION_API_KEY"));
  assert.ok(worker.includes("/actions/workflows/daily-puzzle.yml/dispatches"));
  assert.ok(!api.includes("AUTOMATION_API_KEY"));
  assert.ok(!api.includes("GITHUB_TOKEN"));
});

test("v4 Android API supports pair, summary, episodes, controls and workflow dispatch", () => {
  for (const endpoint of ["/v1/auth/pair", "/v1/summary", "/v1/episodes", "/v1/control/settings", "/v1/control/run", "/v1/control/status"]) {
    assert.ok(api.includes(endpoint), `missing Android API endpoint ${endpoint}`);
  }
  assert.ok(api.includes("parsed.isHttps"));
});

test("v4 Android dashboard is integrated and persists its session encrypted", () => {
  for (const feature of ["Puzzle Automation", "Generate now", "Pause daily automation", "Allow live publishing", "Publish now (YouTube + Facebook)", "Open GitHub Actions run"]) {
    assert.ok(activity.includes(feature), `missing dashboard feature ${feature}`);
  }
  assert.ok(store.includes("savePuzzleSession(token: String)"));
  assert.ok(store.includes("encrypt(token)"));
  assert.ok(store.includes("decrypt(it)"));
});

test("v4 Android keeps package ID and increments version code", () => {
  assert.ok(gradle.includes('applicationId = "com.socialupload.pro"'));
  assert.ok(gradle.includes("versionCode = 4"));
  assert.ok(gradle.includes('versionName = "4.0.0-alpha"'));
});

test("daily workflow checks pause and publishing gates before running", () => {
  assert.ok(dailyWorkflow.includes("Read Cloud automation controls"));
  assert.ok(dailyWorkflow.includes("steps.controls.outputs.paused != 'true'"));
  assert.ok(dailyWorkflow.includes("publish_requested"));
  assert.ok(dailyWorkflow.includes("AUTOMATION_PUBLISH_ENABLED"));
  assert.ok(dailyWorkflow.includes("puzzle-automation/output/"));
});

test("Android CI fails closed unless the APK certificate matches the v3 key", () => {
  assert.ok(androidWorkflow.includes("DEBUG_KEYSTORE_B64"));
  assert.ok(androidWorkflow.includes("97:D5:0B:FF:90:49:DF:9F:E9:6E:6C:3E:D8:3D:9C:BF:06:50:F6:3E"));
  assert.ok(androidWorkflow.includes("APK signing certificate mismatch"));
  assert.ok(androidWorkflow.includes("SOCIAL-UPLOAD-PRO-v4.0.0-alpha-APK"));
});

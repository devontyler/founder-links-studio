// Review the allowlist when deliberately adding public source or assets.
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const expected = [
  ".gitignore",
  "LICENSE",
  "README.md",
  "app.js",
  "core.js",
  "index.html",
  "privacy.html",
  "studio.css",
  "package.json",
  "package-lock.json",
  "assets/readme/studio-cover.svg",
  "android/.gitignore",
  "android/README.md",
  "android/settings.gradle",
  "android/gradle.properties",
  "android/app/build.gradle",
  "android/app/src/main/AndroidManifest.xml",
  "android/app/src/main/java/com/evidtech/founderlinks/MainActivity.java",
  "android/app/src/main/java/com/evidtech/founderlinks/ProfilePackBilling.java",
  "android/app/src/main/java/com/evidtech/founderlinks/PurchaseSignature.java",
  "android/app/src/test/java/com/evidtech/founderlinks/PurchaseSignatureTest.java",
  "android/app/src/main/res/drawable/studio_icon.xml",
  "android/app/src/main/res/xml/no_draft_backup.xml",
  "docs/INTEGRATIONS.md",
  "docs/ANDROID-BILLING.md",
  "docs/PLAY-CHECKLIST.md",
  "docs/PUBLIC-FILES.md",
  "docs/PURCHASE-STATUS.md",
  "docs/PLAY-PUBLISHING.md",
  "docs/VERIFICATION.md",
  "tests/browser.cjs",
  "tests/billing-ui.cjs",
  "tests/core.test.cjs",
  "tests/public-inventory.cjs",
].sort();
const files = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard", "-z"],
  { encoding: "utf8" },
)
  .split("\0")
  .filter(Boolean)
  .sort();
assert.deepEqual(
  files,
  expected,
  "Unexpected public file: review before pushing",
);
for (const file of files) {
  const content = fs.readFileSync(file, "utf8");
  assert.ok(
    !/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(content),
    file + " contains private key",
  );
  assert.ok(
    !/\b(?:sk_live_|sk_test_|ghp_)[A-Za-z0-9]{16,}/.test(content),
    file + " contains credential pattern",
  );
  assert.ok(
    !/https?:\/\/(?:10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+)/.test(
      content,
    ),
    file + " contains private network URL",
  );
}
const web = [
  "app.js",
  "core.js",
  "index.html",
  "privacy.html",
  "studio.css",
].sort();
const staged = "android/app/build/studioAssets";
if (fs.existsSync(staged)) {
  assert.deepEqual(fs.readdirSync(staged).sort(), web);
  for (const file of web)
    assert.equal(
      fs.readFileSync(path.join(staged, file), "utf8"),
      fs.readFileSync(file, "utf8"),
      "Stale Android asset " + file,
    );
}
const manifest = fs.readFileSync(
  "android/app/src/main/AndroidManifest.xml",
  "utf8",
);
assert.ok(!manifest.includes("android.permission.INTERNET"));
assert.ok(!manifest.includes("MANAGE_EXTERNAL_STORAGE"));
const merged =
  "android/app/build/intermediates/merged_manifests/debug/processDebugManifest/AndroidManifest.xml";
if (fs.existsSync(merged)) {
  const xml = fs.readFileSync(merged, "utf8");
  const permissions = [
    ...xml.matchAll(/<uses-permission android:name="([^"]+)"/g),
  ]
    .map((m) => m[1])
    .sort();
  assert.deepEqual(
    permissions,
    [
      "android.permission.ACCESS_NETWORK_STATE",
      "android.permission.INTERNET",
      "com.android.vending.BILLING",
      "com.evidtech.founderlinks.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION",
    ].sort(),
    "Unexpected SDK permission",
  );
  assert.ok(
    xml.includes(
      'android:name="com.google.android.play.billingclient.version"',
    ),
  );
}

console.log(
  `${files.length} public files reviewed; no unexpected files, key/token patterns or private network URLs. ${fs.existsSync(staged) ? "Five staged Android assets match source." : "Android asset stage not built yet."}`,
);

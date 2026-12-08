# Public file and asset review

Only this application's source, synthetic examples/tests, public documentation, dependency lockfile and Android resources belong in the public PR. `tests/public-inventory.cjs` checks the exact **34-file** inventory and checks staged Android assets byte-for-byte against the five web sources when built. It also checks for common key/token patterns and private-address URLs. Pattern scanning is a useful check, not a guarantee against every secret; source and artifact inventories require human review too.

| Public files | Purpose / rights |
| --- | --- |
| `.gitignore`, `LICENSE`, `README.md` | Repository hygiene, existing proposed noncommercial terms, usage/status |
| `assets/readme/studio-cover.svg` | README cover using this app’s launcher glyph and editor colors. It is documentation artwork. |
| `index.html`, `studio.css`, `app.js`, `core.js`, `privacy.html` | Offline app; original résumé/layout implementation and inline geometric icons, public privacy text |
| `package.json`, `package-lock.json` | Development-only browser testing, no runtime package loading |
| `tests/core.test.cjs`, `tests/browser.cjs`, `tests/public-inventory.cjs`, `tests/billing-ui.cjs` | Synthetic migration/security/render/export/layout/accessibility/inventory checks |
| `android/.gitignore`, `android/README.md`, `android/settings.gradle`, `android/gradle.properties`, `android/app/build.gradle` | Build configuration; no local SDK paths/signing configuration |
| `android/app/src/main/AndroidManifest.xml` | Local activity and plain-text Share entry point; Billing SDK merged manifest adds billing/network permissions, no broad storage/location permission |
| `android/app/src/main/java/com/evidtech/founderlinks/MainActivity.java` | Offline WebView, bounded document save and URL Share handling |
| `android/app/src/main/res/drawable/studio_icon.xml`, `android/app/src/main/res/xml/no_draft_backup.xml` | Existing vector launcher icon and no-cloud-backup policy |
| `docs/INTEGRATIONS.md`, `docs/PURCHASE-STATUS.md`, `docs/PLAY-CHECKLIST.md`, `docs/VERIFICATION.md`, `docs/PUBLIC-FILES.md`, `docs/PLAY-PUBLISHING.md`, `docs/ANDROID-BILLING.md` | Public research, honest evidence/limits, release checklist |

## Premium asset provenance

Professional, Creator and Business layout CSS and the outline/solid SVG path geometry were created directly for this change. Monograms are generated from the user's labels. No stock art, commercial font, downloaded logo, external image, icon package, proprietary design source or other product's code was incorporated. Existing platform abbreviations and editable symbols identify links; they do not grant platform trademark rights or imply endorsement. The sample Alex Morgan, Example Studio/College and example.com/email destinations are synthetic.

No third-party premium asset therefore needs a redistribution license in this revision. The existing repository license is **not changed**: the publisher must clarify commercial pack distribution and users' business/commercial output rights before selling or promoting a commercial release. Original artwork provenance is not itself permission to sell the repository under different terms.

## Outside the public repo / artifacts

`node_modules`, `test-results`, Gradle/Android build and cache directories, SDK paths, `.env*`, signing keystores and the legacy default JSON backup filename are ignored. Do not force-add drafts/backups, customer data, tokens, order/tester identifiers, private topology/URLs, signing keys, credentials, or Evident proprietary source. No other product is part of this implementation.

Android `stageStudio` uses an explicit five-file allowlist. Test reports, integration docs, package metadata, JSON backups and developer tooling are **not** Android web assets. Standalone HTML has inline CSS and icon geometry, no JavaScript or asset/network fetches; followed user links are the only destinations. JSON is a private editable backup that deliberately contains hidden links. APK/AAB outputs should be inspected after every release build and kept out of source control; unsigned release bundles must be signed by the publisher outside this repository.

Native billing sources: `ProfilePackBilling.java` manages the one-time product lifecycle; `PurchaseSignature.java` verifies signed receipts; `android/app/src/test/java/com/evidtech/founderlinks/PurchaseSignatureTest.java` uses generated synthetic keys. Official Play Billing 9.1.0/Google SDK terms and AndroidX/Kotlin dependency notices are separate from original premium artwork provenance; see `ANDROID-BILLING.md`. No private/licensing key value, receipt or purchase token is checked into source.

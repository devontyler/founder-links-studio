# Verification record — 2026-12-05

Base verified from current remote `main`: **9e04711fda0402b15e70993efb1bc941ae1083ca**, exactly the supplied baseline. Baseline source had an offline editor, 32 presets, themes/accessibility controls, HTML/JSON exports and native save/share; no résumé-entry model, pack, billing, Stripe or hosted account service. Historical build binaries and device tests were not treated as current proof.

The PR's implementation commit is the revision under test; any following evidence-only commit changes documentation, not runtime sources. All data used below is synthetic/public. No live transactions, hosting enrollment, provider purchase or signing commitment was made.

## Implemented and tested

- Node: 8 tests cover original unversioned backup migration/round-trip, explicit JSON preservation/default HTML exclusion/opt-in, HTML escaping and unsafe URL omission, résumé entries without URLs in all layouts, all icon/layout/brand round-trips, malformed/oversized model rejection, unknown layout fallback readable accent fallbacks and contact-first Business Card ordering.
- Chromium 156.0.8078.79 (system browser), Playwright 1.65.2 and axe 4.14.1: actual HTML/JSON downloads, markup equality between preview and standalone HTML and matching rendered `main` geometry at equal widths. All 4 layouts × 4 icon sets checked, with original custom symbols preserved in backups. Outline layouts swept at **320, 360, 390, 768, 1280 CSS pixels**, app extra-large text (125%) and high contrast. Editor checked at **320 px / 200% text**. No horizontal overflow in editor or previews/exports at tested widths.
- Keyboard add/move/remove for résumé items, focus recovery, Preview heading focus and HTML export via Enter. Mobile main action centered and hidden during input focus. Draft, layout and document scroll restored after reload. Named brand save/apply; real downloaded JSON reimport; original-format JSON import. Existing legacy link order/content retained. Browser offline editing and export after initial page load passed; no service worker or offline-first HTTP installation is claimed.
- axe WCAG 2 A/AA and 2.1 AA scans: no detected violations for each light/large/high-contrast standalone layout and for the dark editor. Automated scans cannot prove TalkBack behavior or comprehensive accessibility.
- Incoming shared URL **JavaScript offer/accept** tested in browser. Android native handler is implemented with first HTTP(S) URL extraction, bounded input, cold/warm launch path and user confirmation. Neither native Intent routing nor document providers/receiver grants are established by a browser test.
- JavaScript syntax checked. Public-file allowlist, known secret/private-URL patterns, and exact staged five-file Android web payload checked. No copied premium assets, runtime CDN/fonts, analytics, credentials, internal URLs or customer samples introduced.

## Android build evidence

Gradle 8.13, Android SDK/Build Tools 36.0.0, temporary full JDK 17. `:app:lintDebug :app:assembleDebug :app:bundleRelease` completed successfully. Debug APK and unsigned release AAB built for `0.2.0-preview` / version code 2. Tools/caches stayed outside tracked source. Default debug key is development-only, never a release upload key.

Lint has no errors. Remaining warnings concern the deliberately retained baseline Android Gradle Plugin version and the JavaScript-enabled offline WebView. JavaScript is required by the editor; only bundled allowlisted assets load, external requests/navigation are blocked, and interpolated user text/URLs are escaped. Plugin upgrades are a separate build-tool change. The older-API backup warning is addressed by explicitly disabling `fullBackupContent`, alongside no draft backup rules.

Standalone files were reopened over local HTTP because managed Cloud Chromium blocks `file://`. File bytes are independent of the editor, contain inline CSS/icons, and perform no startup external fetch. Real native file-handler compatibility remains pending.

## Explicitly not tested / not available

- `adb devices -l` reported **no attached devices**. Real Android picker/save/share, cold/warm incoming Share routing, airplane-mode WebView launch, URI receivers, keyboard/system gesture insets and TalkBack have **not** passed a device test. See [device protocol](PLAY-CHECKLIST.md).
- No Play Billing SDK, configured Console product or license tester. Pending/completed/canceled/refunded/restored purchase scenarios are all **unrun**. There is no active product, checkout, paid entitlement, live charge, Stripe setup or public Play publication. See [purchase status](PURCHASE-STATUS.md).
- Evident hosting/custom domains are research only. No public résumé page was deployed. No signed production release, publisher-approved commercial/output license or cross-device entitlement system is claimed.

Screenshots, HTML/JSON exports, logs, APK and AAB are local ignored verification artifacts, not public release attachments. The PR provides code plus reproducible tests, integration decisions, provenance/inventory and the remaining submission checklist. Publisher must complete real-device and purchase evidence before enabling a sale; alternatively a free-only release can proceed through its own device/store review.

## Local artifact integrity

Both archive inventories were opened and compared: each contains exactly the five allowlisted web assets matching source, no signing keystore or JSON backup. The AAB also includes standard D8 JSON build metadata. APK manifest dump requests no permissions; `jarsigner -verify` confirms the release AAB is unsigned.

| Artifact | Bytes | SHA-256 |
| --- | --- | --- |
| `app-debug.apk` | 40709 | `fbda76d4549801ba5885383239e9fba38f7e614ce91618cac2f4ae95d3da2a70` |
| `app-release.aab` | 28247 | `d2801f671d3d736e24d15da672abd2142db55cbc807840c10bb76e64fe247a89` |

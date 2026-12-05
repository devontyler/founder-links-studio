# Verification record — December 5, 2026

Current remote main rechecked at **9e04711fda0402b15e70993efb1bc941ae1083ca**, the originally confirmed baseline. Work builds on the free/evaluation editor at `1bd9b2e` and version 0.9 preparation at `02b6bd7`. The current revision adds the official Play Billing SDK and a default-off purchase/restore integration. **A successful build or simulator is not a published app or a verified Play purchase.**

## Current automated evidence

- **8 Node model tests:** original unversioned JSON migration and round-trip, explicit labels kept in JSON/default exclusion from HTML, safe URL/HTML escaping, résumé content without URLs, layout/icon/brand round-trips, malformed/excessive data rejection, readable accents, and contact-first Business Card order.
- **3 native JVM tests:** generated synthetic RSA receipts pass signature verification; tampered payloads, wrong keys, missing/malformed values fail. Seven-day expiry/clock-rollback boundaries are also checked. No publisher private key or genuine Play receipt is in tests.
- **Browser export matrix:** Chromium 156.0.8078.79, Playwright 1.65.2, axe 4.14.1. All 4 layouts × 4 icon sets downloaded; preview/standalone HTML bytes and equal-width geometry match. Editor/export layouts checked at 320, 360, 390, 768 and 1280 CSS pixels with extra-large text/high contrast; editor also at 320 px and 200% text. Keyboard editing/preview/export, focus recovery, old/current backup import, actual JSON download, brands, draft/scroll restore and offline browser editing/export passed. No tested horizontal overflow or detected tested WCAG A/AA violations.
- **Purchase UI simulator:** native bridge fixture tests buy/Restore, displayed price, pending/canceled/restored/revoked/unavailable states, explicit free Essential fallback, selected preview/owned-export equality, no paid entitlement/receipt in JSON, preserved drafts and accessibility. This uses simulated native messages, **not Google Play transactions**.
- **Android build:** Gradle 8.13, Android SDK/Build Tools 36, JDK 17: `:app:testDebugUnitTest :app:lintDebug :app:assembleDebug :app:bundleRelease` pass. Lint: 0 errors, 1 reviewed warning for JavaScript-enabled offline WebView. JavaScript is necessary; WebView requests/navigation still allow only five bundled files and generated content escapes user input.
- **Public boundary:** 33-file allowlist, common credential/private-address URL patterns and staged web-file equality checked. No proprietary source, internal/customer sample, account identity document, receipt/token, signing key or publisher configuration introduced. No copied premium artwork/fonts. Official SDK/AndroidX/Google dependency rights and privacy review are separate from original layout/icon provenance.

The UI/browser checks and unsigned Android build use purchase activation **off**, preserving evaluation exports. The simulator covers the enabled UI contract; it does not invoke BillingClient. A configured enabled build, real Play Store account/product/track and device still need end-to-end validation.

## Purchase implementation and limits

Play Billing **9.1.0**, researched before addition, now handles one `profile_pack` with permanent `buy` purchase option. It requests fresh Play product pricing, pending support, buy/Restore and launch/resume ownership queries; checks matching product/package and receipt signature, acknowledges before granting and never consumes. Newer ownership results supersede stale callbacks. A successful query without ownership clears the cache. Signed private receipts can support a bounded seven-day offline grace, rechecked by native code at premium export; web drafts/JSON never grant ownership.

This is client-side verification with no app account/backend. Google recommends secure server verification for stronger fraud/revocation guarantees; modified clients and instant offline revocation are outside this design's protection. See `ANDROID-BILLING.md`. Public activation requires the publisher's key/configuration, approval, and all real purchase scenarios. Price/regions are not set in Console, and no live product, purchase, invoice or hosting commitment was created.

## Manifest and artifact review

APK manifest read back: package `com.evidtech.founderlinks`, versionName **0.9**, versionCode **9**, minSdk 26, targetSdk 36. Billing integration adds **BILLING, INTERNET, ACCESS_NETWORK_STATE** and a signature-scoped dynamic receiver permission through the SDK graph. No location or broad storage permission is present. The official SDK also brings AndroidX/Play services/DataTransport classes and resources; the prior no-network-permission declaration is no longer applicable. Default configuration does not construct/connect BillingClient. SDK data safety must be reviewed before submission; the editor sends no résumé data to billing or the publisher.

Each built APK/AAB has exactly the five allowlisted web assets matching current source. No JSON backup or keystore is included; standard SDK/build metadata may be included. The debug APK is development-signed, and release AAB is **unsigned**, not upload-ready. Artifact integrity values follow below. Build/test tools, caches, logs and binaries remain ignored/outside public source.

## Still pending

- **Account:** publisher selected Organization / Evident Technologies LLC, but authenticated signup, company/D-U-N-S/contact verification, agreement/registration-fee approval and account creation have not been confirmed. Browser handoff is at Google sign-in.
- **Real Play:** pending, completed, canceled, refunded/revoked and restored transactions remain **unrun**. SDK compilation, synthetic signature tests and UI states do not close these rows. See `PURCHASE-STATUS.md`.
- **Device:** real Android save/import/Share, cold/warm incoming URL routing, airplane-mode WebView, gesture/keyboard insets and TalkBack remain **unproven**. No attached test device has been established. Use `PLAY-CHECKLIST.md`.
- **Publication:** publisher-controlled signing, active Console product/test track, accurate public privacy/support URLs, listing graphics/native screenshots, Data safety/content declarations, commercial/output license approval and Google review remain. No signed release upload, production submission or public listing is claimed.

Managed Cloud Chromium blocks `file://`; downloaded standalone files were reopened through local HTTP. Native file-handler compatibility still requires the device protocol. Default browser/offline evaluation exports remain usable; the app has no external web checkout, account connections, shared entitlement server, or hosted résumé service.

## Artifact integrity — default-off billing review build

| Artifact | Bytes | SHA-256 |
| --- | --- | --- |
| `app-debug.apk` | 3342918 | `fd498836d3f3d03afa5c50f881b9c3a1bb5a8b46ef87a371be67babbc69c52c3` |
| `app-release.aab` | 2456735 | `fc640a1dd8ebd24c471752e774e7a0672402a619f10b4e9b71f781bb91ca6e28` |

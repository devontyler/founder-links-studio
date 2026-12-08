<!-- README-STUDIO:BEGIN -->

<picture>
  <img src="../assets/readme/studio-cover.svg" alt="Founder Links Studio’s gold résumé icon and cream editorial masthead." width="640">
</picture>

<p align="center"><a href="../README.md">Studio overview</a> &nbsp;·&nbsp; <a href="app/build.gradle">Build configuration</a> &nbsp;·&nbsp; <a href="app/src/main/AndroidManifest.xml">App manifest</a></p>

<!-- README-STUDIO:END -->

# Founder Links Studio for Android

**Android review build**

Version `0.9` / code 9 bundles `index.html`, `studio.css`, `core.js`, `app.js`, and `privacy.html`. The wrapper includes official Play Billing 9.1.0, disabled by default, with buy/Restore/pending handling and locally verified signed receipts. Its transitive SDK manifest adds BILLING, INTERNET, ACCESS_NETWORK_STATE and a signature receiver permission; no location or broad storage permission is requested. WebView requests/navigation still allow only bundled assets. See [billing activation, dependencies and limitations](../docs/ANDROID-BILLING.md).

The Android document picker imports JSON with `ACTION_OPEN_DOCUMENT` and saves HTML/JSON with `ACTION_CREATE_DOCUMENT`. After a successful write, Share uses the returned content URI, ClipData and temporary read permission. Cancel does not overwrite the draft. A pending export interrupted by process death must be retried; local draft content remains saved.

`ACTION_SEND` with `text/plain` accepts the first HTTP(S) URL in bounded shared text, cold or warm launch. It stages an offer in the editor; only **Add to draft** changes the résumé. URLs are not fetched. Non-URL shares and other schemes are ignored. The JavaScript confirmation path is browser-tested; Android routing/receiver interoperability remains pending real-device evidence.

## Build

Install JDK 17+ (including javac), Android SDK 36, Build Tools 36.0.0 and Gradle 8.13. Set `ANDROID_HOME` to that SDK. Open this directory in Android Studio or run:

```sh
gradle :app:testDebugUnitTest :app:lintDebug :app:assembleDebug :app:bundleRelease
```

The release bundle is unsigned; the publisher manages signing outside this repo. Do not commit a keystore, SDK paths or provider credentials. Default debug signing is only for testing.

## Device and Play readiness

No attached Android device was available during this revision's automated checks. Use the [real-device protocol](../docs/PLAY-CHECKLIST.md#real-device-protocol-not-yet-executed) for local picker/save/share, incoming URL Share, offline, keyboard/TalkBack, largest fonts, gesture insets and rotation. A browser pass or a successful APK build cannot prove these native flows. Record sanitized actual results before claiming readiness.

Profile Pack options are evaluation previews only. The SDK integration exists but purchase activation is off. No product is active or for sale. `profile_pack` is the proposed one-time non-consumable; [purchase scenarios](../docs/PURCHASE-STATUS.md) remain unrun pending an authorized Play test track/product/tester and successful real purchase validation.

## Listing draft

**Short description:** Create a digital résumé offline. Keep a backup and export a portable page.

**Full description:** Start with a blank résumé or an optional example. Add experience, education, projects, skills and links. Adjust symbols, colors, theme, contrast and text size. Keep drafts on your device. Save an editable JSON backup or a standalone HTML résumé to share or host yourself. Preview layout options before deciding what suits your work. Saving a file does not publish a public webpage.

Review the actual release behavior, public privacy URL, Data safety, content rating and pack availability before submitting. No store publication or signed release is claimed here.

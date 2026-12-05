# Android review build

Version `0.2.0-preview` / code 2 bundles `index.html`, `studio.css`, `core.js`, `app.js`, and `privacy.html`. The wrapper has no INTERNET permission, billing SDK, account connection or external payment link. Public web requests are blocked; the editor and privacy document are served from bundled assets at a reserved `.invalid` origin.

The Android document picker imports JSON with `ACTION_OPEN_DOCUMENT` and saves HTML/JSON with `ACTION_CREATE_DOCUMENT`. After a successful write, Share uses the returned content URI, ClipData and temporary read permission. Cancel does not overwrite the draft. A pending export interrupted by process death must be retried; local draft content remains saved.

`ACTION_SEND` with `text/plain` accepts the first HTTP(S) URL in bounded shared text, cold or warm launch. It stages an offer in the editor; only **Add to draft** changes the résumé. URLs are not fetched. Non-URL shares and other schemes are ignored. The JavaScript confirmation path is browser-tested; Android routing/receiver interoperability remains pending real-device evidence.

## Build

Install JDK 17+ (including javac), Android SDK 36, Build Tools 36.0.0 and Gradle 8.13. Set `ANDROID_HOME` to that SDK. Open this directory in Android Studio or run:

```sh
gradle :app:lintDebug :app:assembleDebug :app:bundleRelease
```

The release bundle is unsigned; the publisher manages signing outside this repo. Do not commit a keystore, SDK paths or provider credentials. Default debug signing is only for testing.

## Device and Play readiness

No attached Android device was available during this revision's automated checks. Use the [real-device protocol](../docs/PLAY-CHECKLIST.md#real-device-protocol-not-yet-executed) for local picker/save/share, incoming URL Share, offline, keyboard/TalkBack, largest fonts, gesture insets and rotation. A browser pass or a successful APK build cannot prove these native flows. Record sanitized actual results before claiming readiness.

Profile Pack options are evaluation previews only. No product is active or for sale. `profile_pack` is the proposed one-time non-consumable; [purchase scenarios](../docs/PURCHASE-STATUS.md) remain unrun pending an authorized Play test track/product/tester and billing implementation.

## Listing draft

**Short description:** Create a digital résumé offline. Keep a backup and export a portable page.

**Full description:** Start with a blank résumé or an optional example. Add experience, education, projects, skills and links. Adjust symbols, colors, theme, contrast and text size. Keep drafts on your device. Save an editable JSON backup or a standalone HTML résumé to share or host yourself. Preview layout options before deciding what suits your work. Saving a file does not publish a public webpage.

Review the actual release behavior, public privacy URL, Data safety, content rating and pack availability before submitting. No store publication or signed release is claimed here.

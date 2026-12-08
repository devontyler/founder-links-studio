<!-- README-STUDIO:BEGIN -->

<picture>
  <img src="../assets/readme/studio-cover.svg" alt="Founder Links Studio’s gold résumé icon and cream editorial masthead." width="640">
</picture>

<p align="center"><a href="../README.md">Studio overview</a> &nbsp;·&nbsp; <a href="app/build.gradle">Build configuration</a> &nbsp;·&nbsp; <a href="app/src/main/AndroidManifest.xml">App manifest</a></p>

<!-- README-STUDIO:END -->

# Founder Links Studio for Android

The Android app bundles the same web editor and uses Android's document picker to import JSON and save or share exports. Website links use the browser. The manifest requests no network permission.

## Build and test

Use Android Studio with Android SDK 36, Build Tools 36.0.0, JDK 17 or later, and Gradle 8.13. Open this `android` directory as a Gradle project. With those tools installed, run:

```sh
gradle :app:lintDebug :app:assembleDebug :app:bundleRelease
```

Install the debug APK on a test device. Check airplane-mode editing, TalkBack, large fonts, narrow layouts, rotation, JSON import, canceling the file picker, HTML save and Android share. Confirm the exported HTML opens outside the app and review it before public hosting.

The release bundle is unsigned by default. Configure release signing in Android Studio with the owner's upload key. Back up the upload key outside the repository. Review the application ID with the publisher before creating a Play listing.

## Store listing draft

**Short description:** Build an accessible digital résumé, keep it on your device, and export it.

**Full description:** Create a digital résumé with grouped links for your work, portfolio, and public profiles. Customize each card with a label and symbol. Pick a light or dark theme, enlarge text, and increase contrast. Start with a blank page or load an example. Your drafts stay on your device. Save a standalone HTML page or make a JSON backup you can edit later. Exporting creates a file you can share or host yourself.

The first test release has no account or checkout. Review the actual device build and publish the privacy policy before completing the Play Console declarations.

# Version 0.9 — Play publishing worksheet

**Build target:** versionName `0.9`, versionCode `9`, application ID `com.evidtech.founderlinks`. The npm development package uses semver `0.9.0`. The official Play Billing integration is now implemented but activation remains off by default; it does not change the free/evaluation offering without a separate enabled build. No public availability is claimed until Console confirms publication.

## Publisher profile

The publisher explicitly selected **Evident Technologies LLC** as the registered company and legal owner of this app on 2026-12-05. Prepare an **Organization** account with developer display name **Evident Technologies LLC**. This records the publisher's choice, not proof that Google has created or verified the account.

Keep legal address, D-U-N-S, payment details, identity documents and verification codes outside this public repo. Enter them only in the authenticated official Google workflow, with the publisher's review of any public information. Do not invent or substitute contact details.

| Field | Prepared value / remaining action |
| --- | --- |
| Account type | Organization — publisher selected |
| Developer display name | Evident Technologies LLC — proposed to match selected owner |
| Legal entity | Evident Technologies LLC — must match company and payments verification records |
| Company D-U-N-S and legal address | Publisher supplies privately to Google; consistency/verification not established here |
| Organization website | Publisher must confirm the current official company website in Console |
| Public developer email and phone | Publisher supplies and verifies; not inferred from personal GitHub identity |
| Private Google contact name/email/phone | Publisher supplies and verifies in Console |
| Google administrator | Publisher signs in; no credential recorded here |
| Registration agreement / fee | Publisher reviews Developer Distribution Agreement and approves Google's one-time US$25 registration fee at the relevant step; neither accepted nor paid by preparing this worksheet |

Google's [registration guide](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) and [required organization information](https://support.google.com/googleplay/android-developer/answer/13628312?hl=en) were checked on 2026-12-05. Account verification and app review timing are controlled by Google. New personal-account [closed-test requirements](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) must not be misrepresented as completed or avoided with an inaccurate organization claim.

## App listing draft

- **App name:** Founder Links Studio
- **Category proposal:** Productivity / app (publisher confirms in Console)
- **Pricing proposal:** Free app. Profile Pack options are evaluation previews; no active paid unlock or checkout.
- **Short description:** Create a digital résumé offline. Keep a backup and export a portable page.
- **Full description:** Use the draft in `android/README.md`; match the actual free/evaluation build. Do not imply account connections, managed hosting, guaranteed content filtering, paid ownership or proven TalkBack support.
- **Release name:** 0.9
- **Release notes:** Create a digital résumé with experience, education, projects, skills and links. Try three Profile Pack evaluation layouts and coordinated icons. Keep drafts on your device, save JSON backups and export standalone HTML. No purchases are enabled in this release.
- **Privacy URL / support contacts:** Require verified publicly reachable publisher-owned destinations and current contact information. A bundled `privacy.html` alone is not a public privacy URL.
- **Store graphics/screenshots:** Supply original compliant graphics and accurate real Android screenshots; browser screenshots are review evidence, not a claim of native device validation.

## Release path

1. Publisher signs into the intended administrator Google account; complete Organization registration, terms/fee approval and identity/contact verification. Confirm whether an existing developer account already exists before paying for a new one.
2. Confirm application ID availability and app ownership. Create the app only in the selected developer account, with the publisher's correct locale, distribution and declarations.
3. Establish publisher-controlled upload signing/Play App Signing. A debug APK cannot be the production release, and an unsigned AAB is not upload-ready. Do not create a throwaway production identity or commit signing material. Confirm versionCode 9 is unused before upload.
4. Upload the signed 0.9 AAB to an internal test, inspect processing/pre-launch results, and complete real Android save/share, incoming URL, offline, keyboard and TalkBack tests from `PLAY-CHECKLIST.md`. Keep billing off; real purchase rows remain unrun until an approved product/test track exists.
5. Complete accurate Store listing, privacy/support links, app content/Data safety, target audience/content rating, app access, ads and current policy requirements based on the actual release. Review commercial/output license rights before promoting commercial use or selling assets.
6. Once the account and build qualify, submit the release for review and production distribution as authorized by the publisher. Report the actual Console state (draft, internal test, in review, approved, or published) and verify a live public listing before saying it is on Google Play.

The app's lack of network permissions supports its local-only design but does not by itself answer every Play declaration. User-selected document providers and sharing destinations handle files under their own terms. No account, public developer profile, signed upload or store submission is established by a successful local build alone.

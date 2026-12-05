# Before Play submission

This is a review build, not a store-ready billing release.

- [ ] Run the real-device protocol below; fix failures and record signed-off evidence. Automated browser scans do not establish TalkBack accessibility.
- [ ] Complete all real test-purchase rows in [PURCHASE-STATUS](PURCHASE-STATUS.md) **before enabling a paid pack**. Publisher approves price/regions/product configuration; verify current Billing Library and regional payment policies. Alternatively submit a free-only release with no sales claim.
- [ ] Publisher approves application ID, version, commercial/output license and asset redistribution terms. Current proposed noncommercial LICENSE needs clarification before promoting business/commercial use or selling a pack. No license or ownership terms were silently changed.
- [ ] Publisher controls upload signing key outside repo. Review unsigned bundle, enroll/verify Play App Signing as appropriate; never commit keys or service credentials.
- [ ] Review manifest, staged files and final artifact inventory; scan for secrets, private URLs and customer data. Only public/synthetic samples allowed.
- [ ] Publish accurate privacy URL and listing; complete Data safety, content rating, target audience, app access, ads and billing declarations based on the actual release. No app account, separate app analytics, ads, or draft network transfer exists. Android now includes Play Billing and its Google/AndroidX dependencies; review SDK purchase/diagnostic/device data and merged permissions before answering Data safety. Document providers/share targets handle user-selected files separately.
- [ ] Check current target API, supported devices, pre-launch report and any account-specific closed-testing requirements in Console. Do not claim public availability until approved/published.

## Real-device protocol (not yet executed)

Record app commit/version, APK SHA-256, device/model, Android API, WebView, keyboard and TalkBack version. Use only synthetic data. Repeat portrait/landscape, minimum supported API where practical and current Android, system gestures, largest system font/display scale and all app themes/text/contrast settings.

1. Install debug APK. Launch with airplane mode enabled. Start blank; load example only by choice. Enter details and résumé items; add a custom URL and platform preset. Force-stop/reopen and rotate: draft and usable reading position remain. Confirm bottom-center Preview is visible without covering content and hides while typing; keyboard/system bars/cutouts never cover active inputs.
2. Turn on TalkBack. Navigate headings/labels/landmarks. Add, move and remove items and links; confirm announcements and focus recovery. Reach Preview, read every section and return. Use an external keyboard to repeat add/move/remove/preview/export. Check any picker and native Share dialog with TalkBack.
3. Save HTML with `ACTION_CREATE_DOCUMENT` to **local Documents** offline. Cancel then retry. Confirm completion only after a write; handle a provider error/revoked grant without losing draft. Save JSON; cancel import, import old unversioned JSON and current JSON. Invalid/oversized imports must leave draft unchanged. Interrupt a picker with process death: draft survives; retry unfinished export (not promised to resume).
4. Open saved HTML outside the app in a compatible file handler/browser (some handlers refuse active HTML). Verify all three pack previews and Essential, all icon sets, large text, explicit exclusion and mailto/tel/HTTPS links. Compare with preview. Opening locally and sending a file **do not publish** a website.
5. Tap Share after successful save. Send HTML and JSON to at least two installed receiver apps. Verify recipients can read bytes via the temporary URI grant and unsupported receivers fail clearly. Check receiving files on a second device. A cloud provider/receiver may need a network even though the editor works offline.
6. From a browser share `https://example.com/` as text to Founder Links Studio: cold and warm launch; URL appears as an offer, no destination fetch or silent import. Accept adds a link; dismiss does not. Reject `javascript:`, `file:`, oversized text and unrelated payloads. Repeat offline and with TalkBack. Check old draft survives a shared launch.
7. Backup JSON containing an explicit label, then inspect HTML/preview: hidden by default. Explicitly opting in includes the card; restore default. No filter promises destination classification. Export private backup only to a location the tester controls.
8. Inspect public HTML before uploading it to a test host under publisher approval. Upload only reviewed HTML, never backup JSON. Verify public URL separately. Delete test page afterward if one was approved.

Keep detailed device evidence private if it contains tester/account identifiers. Record a sanitized pass/fail summary in this repository; leave unrun rows pending.

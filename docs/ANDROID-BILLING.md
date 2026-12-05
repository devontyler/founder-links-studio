# Android Profile Pack purchase integration

**Implemented; not purchase-tested or activated.** Default builds keep the evaluation experience and never connect BillingClient. Actual Play product creation, purchase tests and publisher activation are still required. Nothing in the source or JSON backup grants a paid entitlement.

## Dependency decision

Use the official `com.android.billingclient:billing:9.1.0` SDK from Google's Maven repository, verified against [release notes](https://developer.android.com/google/play/billing/release-notes) and [integration docs](https://developer.android.com/google/play/billing/integrate) on 2026-12-05. User benefit: Google's checkout, localized price, pending purchases and same-Play-account restoration for one non-consumable `profile_pack`. The SDK has no separate fixed integration fee; Play merchant/account registration, regional service/billing fees and user Google Play access still apply. See `INTEGRATIONS.md` for cost and policy comparisons. No Stripe, third-party billing platform, shared app account, server or subscription was added.

The SDK is provided under the [Android SDK License](https://developer.android.com/studio/terms.html), as declared in its Maven POM. It brings AndroidX, Google Play services and Google DataTransport dependencies. AndroidX is enabled; the Kotlin BOM 1.8.22 aligns transitive stdlib variants to avoid duplicate classes. JUnit 4.13.2 is test-only. No premium third-party art or font was added. Review the resolved dependency tree, SDK licenses and notices before distribution; do not assume the original app license replaces SDK terms.

Purchase identifiers, purchase state, receipt and signature are supplied by Google Play; payment details are handled in Google's UI. The editor never sends résumé content to billing. SDKs can process purchase/diagnostic/device information under Google's terms. The publisher must review [SDK data disclosure](https://developers.google.com/android/guides/play-data-disclosure), [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469) and the actual merged manifest before submission. Do not reuse the earlier no-SDK/no-data-transfer declarations for a billing-enabled release. No location API is called or location permission requested by this app, even though the official SDK has transitive Play services dependencies.

## Build and activation

The public default is `profilePackBillingEnabled=false`. It includes the integration code but makes no billing connection or offer. Free evaluation exports remain available. To prepare a **license-tester build only**, after configuring Console:

1. Obtain this app's **public licensing key** from Play Console. It is public key material, not a service-account credential, upload key or private key. Keep publisher configuration out of the source repo. Set `FOUNDER_PLAY_PUBLIC_KEY` privately in the build environment; do not paste its value into command logs here.
2. Build with `-PprofilePackBillingEnabled=true`; Gradle rejects an enabled build without the key. Publisher controls release signing separately. An unsigned AAB and debug signature do not establish production readiness.
3. In Console, create one non-consumable `profile_pack`, with one permanent purchase option whose ID is `buy`. Do not configure rentals, preorders, subscriptions, consumption or multi-quantity. Price/territory decisions require the publisher. The UI displays fresh Play `formattedPrice`; no live price is hardcoded in the app.
4. Install via an authorized internal/closed track using a license tester and test payment instruments. Complete every real scenario in `PURCHASE-STATUS.md`. Only then consider enabling a public purchase build and submitting it for review.

The same versionCode may not be reused after an upload. Confirm code 9 is unused; increment it for subsequent uploads while keeping versionName 0.9 if required.

## Ownership and offline behavior

Billing connects once, reconnects automatically, queries purchases on startup/resume and Restore, and queries ProductDetails immediately before checkout. Only `PURCHASED`, matching product/package and a valid Google receipt signature qualify. Pending does not unlock or acknowledge; cancel does not create ownership. New purchases are acknowledged before granting. Nothing is consumed. Successful owned-purchase queries with no product clear the cached entitlement (including refunds/revocations when Play reflects them). Stale query/acknowledgement callbacks cannot override newer ownership results.

Receipt verification is local RSA signature verification using the per-app Play public key. Google [recommends secure backend verification](https://developer.android.com/google/play/billing/security); this minimal client-only approach is deliberately limited to a low-value local layout pack and **is not server-grade fraud prevention**. It cannot establish immediate revocation offline or protect a modified/rooted client. No server credentials are embedded. If the publisher requires stronger anti-fraud guarantees, that becomes a separately scoped minimal verification service, not an automatic shared account system.

Only a previously verified signed receipt is cached in private Android preferences, outside the web draft and JSON backups. It can preserve paid exports through temporary outages for at most **7 days** after the last successful verification. A clock rollback or expired/invalid receipt fails closed for pack export; free editing, previews, custom symbols, Essential exports and JSON backups continue. Online account changes/refunds refresh ownership; an offline app cannot immediately learn them. Clearing app data requires Restore with the owning Play account. No support promise of indefinite offline paid ownership is made.

## Editor behavior

Every layout and icon can be previewed before purchase. In a purchase-enabled Android build, selected premium layout/icon export requires native ownership. **Save free Essential HTML** provides a clearly labeled fallback using the user's preserved custom symbols, without changing the selected preview or draft. Free layout/accessibility and JSON backup/import never depend on billing. Brands and existing draft content are preserved through pending/cancel/refund/restore; no content is deleted for an entitlement change. Browser and disabled Android builds retain evaluation export behavior. There is no web checkout or external payment link.

## Evidence boundaries

JVM tests sign synthetic receipts and verify authentic/tampered/wrong-key/malformed results, plus seven-day expiry and clock-rollback boundaries. A browser **native-bridge simulator** tests UI states, buy/Restore actions, preview/export parity when owned, pending/cancel/revocation behavior, free fallback, draft/JSON preservation and accessibility. These are regression tests, **not evidence of a Google Play transaction**. Real pending/completed/canceled/refunded/restored purchases and Android device/TalkBack/save/share tests remain unrun until Console/test-device access exists.

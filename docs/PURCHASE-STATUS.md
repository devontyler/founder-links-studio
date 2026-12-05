# Profile Pack purchase status

**Not available for purchase. No billing implementation or test transaction is represented as ready.** This repository contains working layout/icon/brand evaluation previews and standalone preview HTML exports. A JSON field is presentation data, never proof of ownership. No Play Console configuration or license-tester account was supplied; no connected purchase-test environment was available. No Stripe setup or live charge was made.

Proposed Android product: `profile_pack`, a single one-time **non-consumable** unlock. Price, territories, asset-commercial rights and Play product creation need publisher approval. No shared app account or web/Android entitlement synchronization is proposed yet.

| Real Play scenario | Required expected behavior | Evidence in this revision |
| --- | --- | --- |
| Pending → completed | Do not unlock PENDING; refresh on resume; verify PURCHASED then acknowledge, unlock once | **Not run** — requires BillingClient + configured test product/track/license tester |
| Immediate completed | Validate product/token/state, acknowledge promptly, survive restart; no duplicate charge if owned | **Not run** |
| User canceled / delayed canceled | Keep editor usable; no grant or acknowledgement; retry available | **Not run** |
| Refunded and revoked | Refresh owned purchases online; remove paid entitlement when revoked without deleting drafts or blocking free exports | **Not run** |
| Restored | Same Play account reinstall/new device restores via `queryPurchasesAsync` / Restore; no JSON entitlement; no second purchase | **Not run** |
| Offline / service unavailable | Free app works; explain inability to buy/refresh; define a documented last-verified ownership grace policy before release | **Not run** |

To close these rows: publisher approves product/price and supplies an internal-test path; integrate a supported Billing Library; configure test instruments; install from the authorized track using a license tester; record product ID, app version/SHA, device/OS, steps, expected/actual and redacted order evidence for each row. Use slow test cards for pending completion/cancellation; refund **and revoke** via Console for repeat non-consumable tests; uninstall/reinstall for restoration. Confirm acknowledgement timing and recovery after interrupted callbacks. Do not publish purchase tokens, order IDs, tester identities or credentials here.

A mock state machine or a browser preview is not Google Play purchase evidence. Until these checks pass, ship only the free/evaluation build or defer the pack's sale. Existing drafts, old JSON, free layout/accessibility and free HTML/JSON exports must remain usable throughout any future entitlement changes.

<!-- README-STUDIO:BEGIN -->

<picture>
  <img src="assets/readme/studio-cover.svg" alt="Founder Links Studio’s gold résumé icon and cream editorial masthead." width="1120">
</picture>

<p align="center"><a href="android/README.md">Android guide</a> &nbsp;·&nbsp; <a href="privacy.html">Privacy</a> &nbsp;·&nbsp; <a href="LICENSE">License</a></p>

<!-- README-STUDIO:END -->

# Founder Links Studio

Build a digital résumé you can create, keep and publish on your terms. The offline browser editor has no production dependencies, app account, tracking, web checkout or hosted service. Android now includes the official Play Billing SDK behind an activation switch that is off by default. This is a review build by [Devon Tyler Barber](https://github.com/devontyler).

## Try it

Open `index.html` in a modern browser, or serve this directory with `python3 -m http.server 3000`. Start blank, or choose **Load example** to explore synthetic content. Drafts save in local browser storage. Save JSON backups because browser/app data can be cleared. Android bundles the same five web files; see [Android](android/README.md).

The free Essential layout supports a name, headline, about text and editable sections for experience, education, projects, skills, services and more. Add, move and remove résumé items and links without dragging. Link presets fill a label, section and editable symbol; paste a full HTTP(S), mailto: or tel: URL. The 54 presets never connect an account. Entries do not need a URL; links with empty/invalid URLs remain in JSON but are excluded from HTML and preview.

On phones the main **Preview résumé** action sits at bottom center, with safe-area padding and hidden while editing. The whole document, including an auto-sized preview, uses one scrolling surface. Keyboard controls, labels, focus recovery and status announcements are implemented. Light/dark/device theme, contrast and larger text remain free. Automated accessibility checks pass; actual TalkBack/device validation is still pending.

## Profile Pack evaluation

One optional pack is proposed, containing three distinct layouts:

- **Professional Résumé**: editorial type, section rail and compact links; collapses to a single column on small screens.
- **Creator Portfolio**: bold framed identity, project panels and large link cards.
- **Independent Business Card**: centered compact identity and rounded contact rows before supporting résumé details.

Try layouts with your own content before any purchase. Outline, solid and monogram sets coordinate links while preserving custom symbols. Save up to 12 named accent/icon brand presets; JSON carries them across imports. The Essential layout and free exports remain available.

**Nothing is for sale in this build.** All pack options and preview HTML exports are evaluation capabilities, not a paid entitlement. Android purchase/restore code for the non-consumable `profile_pack` is implemented with the official SDK, but activation is disabled by default and no Play transaction has been tested. There is no Stripe or shared entitlement service. See [Android billing](docs/ANDROID-BILLING.md) for test-build configuration and limitations; see [purchase status](docs/PURCHASE-STATUS.md) for every unrun test scenario.

## Save, back up, publish

**Save HTML** produces a standalone file with inline CSS and original inline geometry/text icons. Preview uses exactly that document; only editor-side events prevent link navigation. Open saved HTML separately to follow links. System font, larger text, contrast, accent and layout travel with the file. Printing from a browser uses a simple print stylesheet.

**Save JSON backup** keeps résumé entries, all links (including explicit labels), settings, layouts, custom symbols and brand presets. Unversioned backups from the original editor import into Essential without losing links; new backups use schema version 2. Unknown future layouts fall back to Essential. Import asks before replacing a draft and rejects malformed/oversized files. Older app versions are not promised to understand new fields.

Marking a link **explicit** excludes it from preview/HTML by default. Settings can opt in to including it. JSON always preserves it. This is user-controlled labeling, not classification of a destination; see [filter research](docs/INTEGRATIONS.md#stronger-explicit-link-filtering-opt-in-research).

Saving or sharing a file **does not publish a public page**. Review HTML first; upload only the reviewed file as `index.html` to a static host you choose. Keep JSON private. The in-app guide explains the difference. [Integration comparison](docs/INTEGRATIONS.md) covers self-hosting, guided static upload, proposed Evident hosting/custom domains, APIs and payment alternatives with docs, costs, accounts and data flows. No hosting enrollment or commitment was made.

## Development and verification

Use Node 22.12+ for tests. Browser checks need Chromium (`CHROMIUM_PATH` can override `/usr/bin/chromium`) and a local server:

```sh
npm ci
npm test
python3 -m http.server 3000
# In another terminal:
npm run test:browser
npm run test:billing-ui
node tests/public-inventory.cjs
```

Browser checks download actual HTML/JSON, compare preview/export markup and geometry, sweep narrow/large-text layouts, scan accessibility with axe, exercise keyboard editing, restore scroll/drafts, import original backups and export offline. Test output and synthetic screenshots go in ignored `test-results/`. Cloud Chromium disallows `file://`, so standalone files are reopened over local HTTP; native file opening requires the device protocol. See [verification](docs/VERIFICATION.md), [public file inventory and rights](docs/PUBLIC-FILES.md), and [Play checklist](docs/PLAY-CHECKLIST.md).

## License and status

The existing [proposed noncommercial LICENSE](LICENSE) is unchanged. Original geometry and neutral text icons introduce no third-party artwork or font downloads. Commercial pack distribution and users' commercial output rights need publisher clarification before a commercial launch; this review build does not change ownership or licensing terms. No proprietary Evident source, customer data, internal links, credentials, signing keys or other product code belongs here.

<!-- README-STUDIO:BEGIN -->

<picture>
  <img src="assets/readme/studio-cover.svg" alt="Founder Links Studio’s gold résumé icon and cream editorial masthead." width="1120">
</picture>

<p align="center"><a href="android/README.md">Android guide</a> &nbsp;·&nbsp; <a href="privacy.html">Privacy</a> &nbsp;·&nbsp; <a href="LICENSE">License</a></p>

<!-- README-STUDIO:END -->

# Founder Links Studio

> **Development / pre-launch.** Release model undecided. Current source and previews are for development and review; no production readiness or commercial availability is promised. See [development policy](DEVELOPMENT.md) and [rights notice](LICENSE). Existing permissions remain unaffected.

A personal project by [Devon Tyler Barber](https://github.com/devontyler). I assembled a browser editor, a live preview, and a portable export so anyone can try building a link page. Build a digital résumé with a short bio and sections for work, projects, and profiles. Preview the page and download a single HTML file to host on your own infrastructure.

## Start

Open `index.html` in a modern browser. No build step, account, server, external libraries, or tracking is required. Add links using full `https://` or `http://` URLs, `mailto:` addresses, or `tel:` numbers. Export your data as JSON to keep a backup or move between devices; import it to resume editing. Download the HTML page and upload it to any static web host.

The editor stores drafts in your browser's local storage. Browser storage may be cleared or unavailable, so export a backup. Preview cards are read-only; links work in the exported file. New users start with a blank draft. Choose **Load example** to try a sample, or **Start blank** to clear the page while keeping your display settings. Links with invalid or empty URLs are omitted from the downloaded page.

## Build a digital résumé

Add a custom link or choose a preset for popular professional, creator, social, music, and messaging platforms. Each preset fills in a label, section, and symbol. Paste your own profile URL and replace the symbol with initials, a character, or an emoji if you prefer. Presets are link shortcuts and require no account connection.

Mark a card **explicit** to exclude it from preview and HTML export by default. Settings let you include marked cards again. JSON backups preserve all cards and their labels, including hidden cards. The editor does not inspect or classify destinations.

## Appearance and accessibility

Open **Settings** to match your device theme or select light or dark, enlarge text, increase contrast, and choose a page accent. The editor remembers your preferences locally. Downloads and JSON backups carry those preferences with them, including the device setting if selected. The page substitutes a readable accent when the selected color has insufficient contrast.

Use the skip link to jump to the editor. You can add, move, and remove cards with the keyboard. The editor announces those changes and keeps focus near the card you were editing.

## Android

The Android project bundles the same offline editor. See [Android build and testing instructions](android/README.md) for the first device build.

## Scope

This is a static single-user starter, not a hosted account service. It does not include payments, databases, analytics, user accounts, custom-domain provisioning, or a managed hosting platform. The downloaded HTML can be edited and styled as a starting point for a custom site. Colors and content are editable in the studio; broader styling can be changed in `app.js`.

## License and custom work

See [LICENSE](LICENSE) for the current prospective rights notice. The [previous noncommercial license](docs/licensing/legacy-noncommercial-2026.txt) is preserved verbatim and previously granted rights are unaffected. No final release model or additional license is selected. The sample identity and links are placeholders.

Want a link page styled for your business or built into an existing website? [Get in touch through my personal site](https://devon-tyler.com/).

## Development

Files: `index.html`, `studio.css`, and `app.js`. The code uses browser platform APIs and has no production dependencies. Serve locally with `python3 -m http.server` if preferred. Run `node --check app.js` to check JavaScript syntax.

# Founder Links Studio

A personal project by [Devon Tyler Barber](https://github.com/devontyler). I assembled a browser editor, a live preview, and a portable export so anyone can try building a link page. Edit a profile, organize links into sections, preview the page, and download a single HTML file to host on your own infrastructure.

## Start

Open `index.html` in a modern browser. No build step, account, server, external libraries, or tracking is required. Add links using full `https://` or `http://` URLs, `mailto:` addresses, or `tel:` numbers. Export your data as JSON to keep a backup or move between devices; import it to resume editing. Download the HTML page and upload it to any static web host.

The editor stores drafts in your browser's local storage. Browser storage may be cleared or unavailable, so export a backup. Preview cards are read-only; links work in the exported file. New users start with a blank draft. Choose **Load example** to try a sample, or **Start blank** to clear the page while keeping your display settings. Links with invalid or empty URLs are omitted from the downloaded page.

## Appearance and accessibility

Open **Settings** to match your device theme or select light or dark, enlarge text, increase contrast, and choose a page accent. The editor remembers your preferences locally. Downloads and JSON backups carry those preferences with them, including the device setting if selected. The page substitutes a readable accent when the selected color has insufficient contrast.

Use the skip link to jump to the editor. You can add, move, and remove cards with the keyboard. The editor announces those changes and keeps focus near the card you were editing.

## Scope

This is a static single-user starter, not a hosted account service. It does not include payments, databases, analytics, user accounts, custom-domain provisioning, or a managed hosting platform. The downloaded HTML can be edited and styled as a starting point for a custom site. Colors and content are editable in the studio; broader styling can be changed in `app.js`.

## License and custom work

See [LICENSE](LICENSE) for the proposed noncommercial terms. Commercial reuse requires separate written permission. The sample identity and links are placeholders.

Want a link page styled for your business or built into an existing website? [Get in touch through my personal site](https://devon-tyler.com/).

## Development

Files: `index.html`, `studio.css`, and `app.js`. The code uses browser platform APIs and has no production dependencies. Serve locally with `python3 -m http.server` if preferred. Run `node --check app.js` to check JavaScript syntax.

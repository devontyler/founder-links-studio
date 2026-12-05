# Founder Links Studio

A small, portable link-page builder for founders, creators, and independent people. Edit a profile, organize links into sections, preview the page, and download a single HTML file to host on your own infrastructure.

## Start

Open `index.html` in a modern browser. No build step, account, server, external libraries, or tracking is required. Add links using full `https://` or `http://` URLs, `mailto:` addresses, or `tel:` numbers. Export your data as JSON to keep a backup or move between devices; import it to resume editing. Download the HTML page and upload it to any static web host.

The editor stores drafts in your browser's local storage. Browser storage may be cleared or unavailable, so export a backup. Pages with empty or unsupported URLs show those cards as inactive. Preview links are disabled in the sandbox; links work in the exported file. The sample URLs and identity are placeholders.

## Scope

This is a static single-user starter, not a hosted account service. It does not include payments, databases, analytics, user accounts, custom-domain provisioning, or a managed hosting platform. The downloaded HTML can be edited and styled as a starting point for a custom site. Colors and content are editable in the studio; broader styling can be changed in `app.js`.

## License and commercial work

The proposed personal-use license is in `LICENSE`. It allows personal noncommercial use and modification; commercial use requires separate written permission. This is **source available**, not open source as defined by the Open Source Initiative. The license is a draft for the copyright owner to review before public release; it is not legal advice. The sample name and links are placeholders. No trademark rights are granted.

For commercial licensing, custom design or a complete website, contact [Evident Technologies](https://evidtech.com/). A paid build and any license terms should be agreed in writing before work begins.

## Development

Files: `index.html`, `studio.css`, and `app.js`. The code uses browser platform APIs and has no production dependencies. Serve locally with `python3 -m http.server` if preferred. Run `node --check app.js` to check JavaScript syntax. Do not place secrets, customer data, or private assets in a public repository.

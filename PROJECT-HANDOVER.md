# Project handover: HALFSTOP (compass-photography)

## What it is
A sample landing page for a fictional photography studio, made by Compass Digital to show on its own site.
Booking requests from the page go to Compass Digital's WhatsApp and email (CONFIG in script.js).

## Replace before a real launch
- Brand name, wordmark and favicon: `index.html` header, footer, `<title>`, JSON-LD; `assets/favicon.svg`.
- All photographs (Pexels stock, hotlinked): every `<img>` in `index.html`, `og:image`; replace with the studio's own work, saved locally.
- Contact details: `CONFIG` at the top of `script.js`.
- Sample packages (Shoots section, marked `data-sample`): `index.html`, the four `.shoots__panel` blocks.
- Concept notices: `.notice` paragraphs, footer `.foot__concept`, meta description, JSON-LD description.
- Exposure readouts on the chapters (`data-exp`) are illustrative.

## Not checked
- The 3D scene could not be viewed during the build (no WebGL in the build environment). Look at it on a real phone and laptop.

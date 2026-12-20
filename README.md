# HALFSTOP (compass-photography)

A Compass Digital portfolio concept: a fictional Colombo photography studio. Live at https://compass-photography.vercel.app/

The page is one scroll story told to the sitter. A dark studio with one lamp lights up one light at a time
(key softbox, fill reflector, rim strip, background light with a magenta gel), then everything fires.
After each light, viewfinder frame-lines open and the page moves into a real photograph of that kind of light.

Static HTML, CSS and JS, no build step for the page itself. Design rules: DESIGN.md. Credits: CREDITS.md.

## Run locally
```bash
python3 -m http.server 4173 --bind 127.0.0.1
npm test
```

## Rebuild the 3D bundle
`src/scene.js` is bundled with three.js 0.187.0 into `assets/js/studio.js`:
```bash
npm i --no-save esbuild@0.24 three@0.187.0
npx esbuild src/scene.js --bundle --format=esm --minify --target=es2020 --legal-comments=none --outfile=assets/js/studio.js
```

## Without WebGL or with reduced motion
The `is-3d` class is only set when WebGL exists and reduced motion is off. Without it, the hero and the six chapters
are ordinary stacked sections with their photographs, and every word is in the HTML.

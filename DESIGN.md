---
brand: HALFSTOP
colors:
  ground: "#e6e7e5"      # seamless backdrop paper grey (page ground)
  raised: "#f4f4f2"
  white: "#fafaf9"
  hairline: "#c4c6c3"
  set: "#141516"         # the dark studio behind the 3D scene
  text-primary: "#1c1d1f"   # graphite
  text-secondary: "#44474c"
  text-muted: "#595d63"
  accent: "#c8008f"      # gel magenta
  accent-text: "#a3007a" # accent used as text on light grounds
  accent-soft: "#f6d9ec"
  error: "#b3261e"
typography:
  display: { family: "Krona One", weight: 400, sizes: { display: "clamp(1.7rem, 3.6vw, 3.05rem)", h2: "clamp(1.35rem, 2.6vw, 2.1rem)", h3: "clamp(1.05rem, 1.6vw, 1.3rem)" }, line-height: 1.12, tracking: "-0.01em" }
  body: { family: "Be Vietnam Pro", weights: [400, 500, 600], size: "1.0625rem", line-height: 1.6 }
  mono: { family: "Space Mono", weights: [400, 700], use: "frame numbers, exposure readouts, plot labels, the printed request only" }
radius: { control: 10px, card: 14px, panel: 18px }
spacing: 4px grid
motion: { easing: "cubic-bezier(0.16, 1, 0.3, 1)", scrubbed: linear, entrance: 600ms }
breakpoints: { phone: 560px, tablet: 900px, desktop: 980px }
---

# HALFSTOP design

**Product.** A fictional Colombo photography studio for weddings, portraits, products and events (Compass Digital concept).
**Character.** Patient, exact, warm in the dark.
**World.** A studio set: seamless grey paper, light stands, softboxes, a stool waiting for the sitter.
**Moment.** The sticky 3D story where the studio is lit one light at a time.
**Signature.** The lighting plot: a top-down drawing of subject, lights and camera in graphite with magenta lights. It appears in the Shoots section and on the printed request.

## Story (first person, the sitter)
00 lights off (one warm lamp) · 01 your seat · 02 key softbox · 03 fill reflector · 04 rim strip · 05 background light with a magenta gel · 06 shutter: everything fires.
Each step: the camera moves on the set, the light switches on in 3D, the copy card shows, then viewfinder frame-lines open and the page pushes into a real photograph of that kind of light.

## Do
- Keep magenta for lights, the active state and the shutter. Everything else is graphite and paper grey.
- Mono only for numbers and the readouts a camera would show.
- Real photographs, credited, never posing as the studio's own clients.

## Don't
- No warm cream grounds, no red (the registry has two red pages).
- No card grids, no testimonials, no prices.
- No contact-sheet layouts (another page uses one for its gallery).

## Choices
- Hero: full-bleed WebGL studio with copy on its calm left side (dark set).
- 3D: three.js r187 procedural set (paper sweep, stool, octa softbox, reflector, strip box, background head, camera on tripod), RectAreaLight + shadowed SpotLight, scroll-driven state, render on demand.
- Scroll: CSS sticky stage, 7 chapters × 125svh, progress read from the page position.
- Nav: camera top plate (wordmark, rolling frame counter 00–09, advance lever) that opens a film-strip frame list.
- Form: instant camera (mode dial, day strip, time and place chips, people stepper); the shutter ejects a print with the request, sent by WhatsApp or email.
- Gallery: prints pegged on two drying lines that slide and swing with scroll.

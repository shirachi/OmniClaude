---
name: style-pixel-art
description: Pixel-art style rendered crisply at 1080x1920 — low-res buffer upscaling, palette limits, frame-stepped animation, re-pixelated dynamic camera, ornate subjects with sparkle and callout layers, plus 244 ready-made pixelfx VFX (fire, explosions, magic, holy light, weather, UI, pickups, wipes); for gaming, retro, science-explainer and faith topics. Use whenever a reel is pixel art (2D) or mixes 2D pixel with pixel3d shots.
---
# Pixel art
## Look
- Draw the world into a LOW-RES canvas (270x480 ×4 or 180x320 ×6) and upscale with `imageSmoothingEnabled = false`. This guarantees real pixels. Never draw fake pixel squares at full res.
- Use a 16–48 colour palette from `library/styles/pixel/palettes.json`, kept in style.json; `lint-pixel` strict must PASS. Use 1-px dark outlines, and dithering for gradients only (see Glow below).
- Characters are 16–32 px tall in the buffer, with big heads (chibi 1:2) for readable faces. A hero prop or creature the viewer must love (a bee, a pet) is **≥40 px wide**.

## Camera (it works now: use it)
- style.json `"depth": {"sway": 0, "parallax": {"bg": 1, "mid": 1, "fg": 1}}`. `pixelLayer` re-pixelates `api.camera` (x, y, zoom, rot) **inside the low-res buffer** (core `layer()` passes the base matrix as `ctx.__pxBase`), so rolls and zooms stay on the grid. **Parallax 0 silently ignores every camera move**: snowflake-designer v1 shipped a "straight up and down" cut because of it.
- Custom paths: `library/assets/pixel-kit/cam.mjs` provides `camPath(api, f, keys)`, with keys `{f, cx, cy, zoom, rot}` in low-res coords (neutral 135, 240, 1, 0) on a Hermite path. It also has `pulse()` for beat punches, `punchInOut()` for drops and `drift()` for ≤1.5 px handheld. Call it at the top of `render()`, before any `api.layer`.
- Taste the user approved:
  - dutch rolls of 5–12°, diagonal travel, follow-cams on the action (a zoom-in that tracks a line being traced), pulse back when a shape completes, punch in and back on drops
  - zoom range 0.8–3.2
  - calm, steady sections (rot 0, slow glide, beat pulses only) for reflective or scripture beats
- **Verify motion on every-2-frame strips** (`tools/sheet.mjs --frames a,a+2,...`). Stills never show a dead camera.

## Subjects: ornate, never skimpy
- Use solid chunky shapes with 2–3 px strokes, not 1-px line art. Shade a lit top-left edge and a dark bottom-right edge, add a 1-px outline and a glint.
- Objects that turn in 3D (a flake flipping on its x-axis, a coin): extrude a **2–3 px slab** as offset silhouette copies in a darker ramp, so edge-on reads as a solid bar, not a hairline.
- Variety: every "many of a thing" layer (falling snow, stars, crowds) needs ≥6 seeded shapes, 3 tints, its own spin, speed ±30% and a sway. Dots alone read as cheap. Give story subjects an explicit `variant` so adding new variants never re-maps them.
- Natural motion: falling flakes and leaves swing like a pendulum (rock and drift). Hovering heroes bob ±5 px over ~3.5 s and spin slowly (~12°/s).
- Sparkle layer (users always ask for "more shine"):
  - 4-point crosses that pop 3x3 → 5x5 in white, full for 6 f, then fade over 8 f; 3–8 active per subject
  - travelling 3-px specular bands every ~40 f
  - rim pixels
- Glow: a smooth `glowBlob` at low alpha **only around the subject**, on a flat background colour. Avoid strong Bayer-dithered discs (they read as checkered squares) and gradient floor bands (the glow matched the bottom band and looked cut off).

## Explainer callouts
- Boxed pixel-font label with a 1-px leader ending **exactly** on the element, appearing as that element forms:
  - ≤5 words each, staggered 4-f pop-in, ≥36 f readable
  - ≤4 on screen at once
  - outside the caption band (caption centre y 640 of 1920 = low-res y 160; keep low-res y 136–184 clear)
- Give every formed object its "why" (e.g. sunflower: 137.5° per seed, highlight one 34-spiral and one 55-spiral, Fibonacci strip). Bare numbers like "34 + 55" were called out as context-free.
- Text drawn inside a rolling camera layer goes jagged: draw labels screen-space and project anchor points through the camera. Fade callouts out before a morph.
- Add missing glyphs to `engine/lib/text.mjs` (°, ~, +, ' were added). A "?" in a sheet means a missing glyph.

## Transitions
- Morphs and transformations take **18–28 f**, eased, readable mid-way (users reject 1–10 f as "you can't even see it"). Engine `scene_morph` windows are 20 f.
- A `scene_morph` crossfades both shots for its whole window (centred on the cut). Any custom camera must return to the shared seam framing **before the window opens**, or the subject doubles (seen: the honeycomb at f544–556).
- On dark pixel scenes, `bloom_flash` gives a flat grey wash and `match_zoom` a pale blue wash. Prefer `scene_morph` or an in-scene carry.

## Motion and delivery
- Characters animate on twos or threes (`Math.floor(f / 3)`); the camera moves at 30 fps. Wings flap in 3 poses at 2 f each.
- Impacts get a 2-frame palette flash on the sprite only; shake in whole pixels.
- 60 fps delivery: scenes are frame-integer, so frame-double the 30 fps final (`ffmpeg -vf fps=60`, libx264 High level 4.2, crf 16). Never use `minterpolate`: it smears the pixels.
- Captions use the engine pixel caption kind or the crisp font; never pixelate body text. No bloom or grain on 2D pixel layers.

## Mixed 2D + pixel3d reels
- The 3D render cache keys on the shot, not the scene file. After editing `scenes3d/*.js`, run `node engine3d/render3d.mjs <slug> --shots sNN --force`.
- 2D notes over 3D plates: take ownership of the auto-generated `scenes/scXX.mjs` wrapper (delete its marker line), render the plate, then draw callouts in a `pixelLayer`.
- 3D sparkles use a crisp 4-point star texture with `NearestFilter`; soft glow sprites vanish after pixelation.
- pixel3d text and world rules (screen-space payoff text, no ocean props, only text follows the camera): `library/styles/pixel3d/ART_STYLE_BIBLE.md` §10.

## Pixel Art Style Library (Nov 2026)
Pixel art is a family, not one look. Read `library/styles/pixel/README.md` and pick ONE style per reel:
`cinematic-16bit` · `isometric` · `atmospheric-dark` · `expressive-handcrafted` · `parallax-environments` · `hd-painterly` (`library/styles/pixel/<id>.md`, reference `<id>.png`, character sheet `<id>_sheet.png`).
- style.json: `"pixel_style": "<id>"`, `"palette_source"`, and `pixel_palette` copied from `palettes.json`; depth as in Camera above.
- Kit (`lib`):
  - `pixel-kit/pixel` (buffer, sprite, dither, camera re-pixelation)
  - `palette`
  - `iso`
  - `parallax`
  - `pixel-light`
  - `figure`
  - `sheet`
  - `sprites`, `icons`
  - `cam` (import directly: `../../../library/assets/pixel-kit/cam.mjs`)
  - `pixel-nature` (snowflake with 11 variants, nautilus, sunflower, honeycomb, hex lattice)
- Characters: one `pixel` block per character in characters.json. User-supplied refs (a bee, a figure) are technique and design input; redraw them whole-pixel at the target size.
  - `pixelfx` — 244 ready-made pixel VFX (fire, explosions, magic, holy, weather, UI, pickups, critters, wipes) from patch-gg/pixelfx (MIT), recolorable and deterministic: `fxDraw(p, FX[id], f - start, {x, y, palette})` inside a `pixelLayer`. **Check its catalog before hand-drawing any sparkle, burst, glow or ambience.** Usage, fit rules and sprite sheets: [pixelfx.md](pixelfx.md).
- Check: `node tools/lint-pixel.mjs <slug>` at G2 and after S4. Third-party sprites only through `library/assets/third_party/`.
- Lessons with costs: `library/lessons/snowflake-designer.md`, `library/lessons/heavens-declare.md` (pixel3d scale zoom).
- Checkpoint (a) shows the full on-screen text table (the user rewrites strings in their own voice), the scripture beat with its formed symbol, any easter egg (one, subtle, found on a second look; never stack symbols) and which views must be photoreal.
- Text over busy art: scrim ≥80% behind verses; no white on cream or gold on gold. Meters on one line, box sized to the longest string.
- Other vendored repos (three.js, post effects, shot cards, prompt packs): skill `reference-repos`.

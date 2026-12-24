# expressive-handcrafted
Big-headed, hand-placed characters that act with faces, hands and squash-and-stretch. Warm and bouncy; every pixel of the face is chosen.
Reference: `expressive-handcrafted.png`, `expressive-handcrafted_sheet.png`. Palette: `palettes.json` → `omni-warm20`.

## Resolution and scale
- Buffer 180×320, scale 6 for full shots; faces in close-up at `px_scale` 12 (buffer 90×160) or 15 (72×128), where the face fills the frame and each pixel is big and deliberate.

## Palette
- 16–24 colors, warm and saturated: skin ramp (4), hair (3), 2 clothing ramps (3 each), warm dark outline color (deep brown-purple, never black), background pastels.
- Cheeks: one blush pixel pair (the life.mjs `tint` channel → rosy).

## Characters
- 24–40 px tall, head 1/2 to 1/3 of the height (chibi). Big eyes: 3–5 px tall with a 1–2 px highlight.
- Full dark outline (1 px) in the warm dark, broken (lighter) on the lit side for softness.
- **Expressions are the style.** Build every face from life.mjs channels on a pixel grid:
  - `brow` → brow row moves ±1–2 px; `inner` → inner end lifts 1 px (worry, sadness).
  - `lids` → eye height 5 → 3 → 1 → 0 px; `squint` → bottom lid rises 1 px.
  - `mouth` → mouth curve (3–7 px line bends up or down); `open` → mouth opens into a 2–4 px shape with a tongue pixel; `press` → line shortens.
  - `asym` → one side of the mouth or one brow higher by 1 px (smirk, doubt).
- Hands: mitten hands of 2–3 px; gestures follow acting.md (every gesture has a verb).
- Turnaround and an expression sheet of at least 8 faces (life.mjs `EXPRESSIONS` names).

## Animation
- On twos (15 fps) for acting, on threes (10 fps) for walking. Strong key poses, holds of 8–20 frames on reads.
- **Squash and stretch in whole pixels**: a jump squashes the body 2 px wider and 2 px shorter on landing.
- Smear frames for fast moves (one frame with a stretched shape). Anticipation: a 1–2 px dip before every jump or turn.
- Secondary motion: hair tufts, ears, hats lag 1–2 frames.
- Eye life from life.mjs (`blink`, `gaze` saccades of 1 px). Reactions follow acting.md (assessment 12–24 f before the big take).

## Environment
- Simple and soft so the face wins: rounded shapes, pastel backgrounds, few details, 2–3 colors per background object.
- Props are oversized and readable (a cup, a lamp, a phone) and often part of the joke.

## Lighting
- Simple: soft top light, one shadow tone per material. Mood shifts through the background color (warm happy, blue sad, red angry) rather than complex lights.

## Composition and camera
- Faces centered or on a third with big headroom; two-shots face each other. Reaction close-ups at `px_scale` 12+.
- Camera: punchy cuts and small whole-pixel shakes on comedy hits; pushes only on emotional realizations (cut to a closer `px_scale`).

## FX
- Cartoon marks drawn in pixels: sweat drop, sparkles, anger veins, motion lines, impact stars. Each lives 6–12 frames.
- No bloom, grain or blur.

## Common failures
- Dead faces: holding one expression for a whole shot. Use performance tracks.
- Symmetric faces at all times (use `asym`). Every blink identical and synchronized (life.mjs seeds per character).
- Over-detailed backgrounds stealing the eye.

## Engine recipe
`lib: ["pixel-kit/pixel", "pixel-kit/palette", "pixel-kit/sprites"]` + a character builder in `scenes/_cast.mjs` that turns `performAt()` output into pixel offsets (the `map` from acting.md profile). Close-ups render the face builder at a bigger grid, not a scaled sprite.

## Agent notes
- art-director: write the face `map` (channel → pixel rule) in `bible/characters.json` `performance.map` and `pixel`.
- storyboard: performance tracks on every character shot; close-ups for reactions.
- animation-engineer: faces from data, never hand-swapped bitmaps per shot.
- qa: acting scale ≥4 on hero shots (acting.md); expressions read in a 2-frame strip with captions hidden.

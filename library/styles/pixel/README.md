# Pixel Art Style Library
Six pixel-art looks, each with its own guide, palette, reference frame and character sheet. Pick ONE per reel, write it into `bible/style.json` as `"pixel_style": "<id>"` (next to `"style_family": "style-pixel-art"`), and keep it for the whole reel. Different reels can use different looks.

All references are original, drawn by the OmniClaude engine (`node tools/pixel-styles.mjs` regenerates every picture). No third-party sprites are in this folder. Third-party assets, when approved, live in `library/assets/third_party/` with a provenance record (skill `asset-library`).

| id | look in one line | buffer → scale | colors | hero height | engine fit | cost (S4) | best for |
|---|---|---|---|---|---|---|---|
| `cinematic-16bit` | console-era storytelling: rich ramps, layered scenery, readable sprites | 270×480 ×4 | 32–48 | 32–48 px | ★★★★★ | low–med | adventure, history, Bible stories, retro nostalgia |
| `isometric` | 2:1 diorama worlds seen from above | 270×480 ×4 | 24–32 | 16–24 px | ★★★★☆ | med | city, systems, maps, "how it works", strategy topics |
| `atmospheric-dark` | few colors, deep shadow, small pools of light | 180×320 ×6 | 8–16 | 12–24 px | ★★★★★ | low | horror, mystery, grief, faith-in-darkness, lonely journeys |
| `expressive-handcrafted` | big-headed characters acting with faces and poses | 180×320 ×6 (CU ×12) | 16–24 | 24–40 px | ★★★★☆ | med | comedy, memes, children's tales, character moments |
| `parallax-environments` | deep scrolling landscapes, 4–6 layers, atmospheric depth | 180×320 ×6 | 24–40 | 16–32 px | ★★★★★ | low | journeys, travel, nature, time passing, openers |
| `hd-painterly` | high-res pixel painting: soft clusters, many ramps, rich light | 360×640 ×3 | 48–96 | 64–96 px | ★★★☆☆ | high | epic and emotional peaks, posters, key art moments |

Files:
- `<id>.md`: the style guide (look, palette, resolution, characters, animation, environment, lighting, composition, camera, FX, failures, engine recipe, agent notes).
- `palettes.json`: the original OmniClaude palettes (ramps by role) plus well-known community palettes listed by name and link only.
- `<id>.png`: reference frame (1080×1920). `<id>_sheet.png`: character sheet (front, side, back, 4 expressions) + walk and idle strip. `gallery.png`: all six frames.

Shared rules for every pixel style (the base skill `style-pixel-art` has the engine basics):
1. **Real pixels only.** Draw into the low-res buffer (`pixelLayer`), upscale with smoothing off. Never fake big squares at full resolution. The buffer × scale must equal 1080×1920 exactly. Shot sizes come from per-shot `px_scale` (an integer), not from smooth zoom.
2. **One palette per reel**, taken from `palettes.json` (or a documented edit of one). Every color in a frame comes from it; `palette.mjs` `quantize()` can enforce it on a layer.
3. **Whole-pixel motion, live camera.** Sprite positions snap to low-res pixels; sub-pixel motion only through deliberate 1-px "nudge" frames. Set `"depth": {"sway": 0, "parallax": {"bg": 1, "mid": 1, "fg": 1}}` in style.json: since 2026-11 `pixelLayer` re-pixelates `api.camera` (pan, zoom, roll) **inside the low-res buffer** (core `layer()` passes `ctx.__pxBase`), so camera moves stay on the grid. **Parallax 0 silently ignores every camera move** (snowflake-designer v1 shipped a static cut this way). Keep `sway: 0`. Custom paths: `library/assets/pixel-kit/cam.mjs` (`camPath`, `pulse`, `punchInOut`, `drift`). In-buffer layer parallax still uses `parallax.mjs`. Verify motion on every-2-frame strips.
4. **No blur-type post FX** on the picture (bloom, grain, depth_blur, heat_haze, chromatic_edge): they smear pixels. Light is drawn in the palette (`pixel-light.mjs`). Vignette is allowed at ≤0.2.
5. **One character model per reel.** Write the `pixel` block in `bible/characters.json` (acting.md profile + `characters.json` spec in docs/contracts.md). Same height, head ratio, palette slots and outline in every shot. `node tools/lint-pixel.mjs <slug>` checks it.
6. **Animation on twos or threes** (10–15 fps) with holds; camera and parallax may move at 30 fps in whole pixels.
7. **Captions** stay in the engine's crisp font or the engine pixel caption kind; never pixelate body text.
8. Reference sites are for study only (CLAUDE.md rule 13). Lospec palettes are linked, not copied; Pixel Joint art is view-only.

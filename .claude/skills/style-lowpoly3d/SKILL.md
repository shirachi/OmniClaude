---
name: style-lowpoly3d
description: Real-time 3D "stylised low-poly game" look — rigged semi-realistic CC0 characters (walk, dance, idle, talk…), low-poly nature kit worlds, fog, bloom, gradient skies, third-person/low-angle/crane cameras — rendered by engine3d (three.js in headless Chrome) as plates under the normal 2D caption/transition/audio pipeline. Use for /lowpoly3dpixelated reels, any brief asking for 3D characters or a game-engine look, and for any edit to reels/<slug>/scenes3d/*.js.
---
# Style: lowpoly3d (true 3D)
Technique study of a user reference (`references/absolute10/style_lock.md`). This is a visual style only. It carries no format: it doesn't use the "pick one world" structure, the reference's script, worlds or characters (rule 13). Any topic or script can use it.

Full measured spec (all 5 references, confidence levels, per-reel timelines): `library/styles/pixel3d/ART_STYLE_BIBLE.md`. Enforcement checklist per stage: skill `art-style-replication`.

## The look (what makes it read)
- **Pixel filter (ON by default, measured on all 5 references).** The 3D scene renders natively into a tiny buffer with no anti-aliasing, then upscales nearest-neighbour: `--pixel 4` = 270×480 (absolute10, reel1, reel4), `--pixel 3` = 360×640 (reel2, reel3: use it for faces, interiors and small props). Interior gradients stay smooth (no posterize). A faint ordered dither shows in flat dark areas in absolute10 only (checker ratio 2.16; reels 1–4 ≈1.0, i.e. none): `grade.dither` defaults to 0.006; set `0` to match reels 1–4. Silhouettes stair-step, and foliage and crowds sparkle: that is correct. `--pixel 0` gives the old smooth look.
- **Real perspective 3D.** Depth comes from exponential fog, real shadows, and wide lenses at low heights.
- **Characters:** semi-realistic rigged humans (1:7 proportions, natural faces) in plain bold clothes: solid jackets, jeans, stripes. They move only through mocap clips: walking, dancing, idling and talking. One recurring **hero** carries a signature colour and accessory and appears in most shots. Invent a new signature for every reel. Never use the reference hero's red jacket and blue backpack (rule 13).
- **Worlds:** stylised low-poly kits. Faceted mountains, chunky grass cards, oversized flowers and mushrooms, simple houses, and props scaled up for wonder (giant mushrooms, a huge planet in the sky). Use **mass instancing** for scale: hundreds of plants or people.
- **Light:** one strong sun and a hemisphere fill. Golden hour, dusk or magenta-fantasy skies with gradients. Add bloom on the sun and on glowing bits, a soft vignette and fine grain. Night scenes get a mild posterize/dither.
- **Palette per world:** 4–5 hues, each world with its own key (dusk lavender/peach, fantasy magenta/teal, day blue/peach/green, night indigo). Saturated, but never neon.
- **Captions (`kind: "pixel3d"`):** the engine's own bitmap font (`engine/lib/pixelfont.mjs`) drawn on the plate grid. Glyph pixel = 2 plate pixels (`size: 2`), sentence case, white with a 1-px black outline, no plate, balanced 1–3 lines, centred. Karaoke: spoken words white, upcoming words dim grey `#8C8C8C`, with an optional keyword colour (`cap.words`). The references place them either just under the HUD (y≈330, reel1) or in the lower third (y≈1260–1340, reels 2–3). vo-place writes whole lines (≤12 words, split at sentence ends) with word frames when the style is pixel3d.
- **HUD counter (`timeline.hud`, FLEXIBLE, opt-in: present in reels 1–3, absent in absolute10 and reel4; use only when the topic tracks a number):** a persistent pixel-font stat at the top that ticks during shots, e.g. yellow `YEAR 2026` / `AGE 24`, with a smaller white stat line under it. See the HUD block below.

## Camera grammar (cinematographer: write these as `camKeys` / `camFollow` in scenes3d)
| move | recipe | use for |
|---|---|---|
| Follow | `S.camFollow(hero, {dist:3.4, height:1.8, side:0.5, ahead:2.5})` | exploring, travelling (the default walking shot) |
| Worm's-eye tilt-up | camera at y 0.3–0.6 looking up at a 20–60 m object, fov 50–60, slow tilt over 3 s | scale, awe, threat |
| MCU push | 3/4 front at eye height, pushing from 3 m to 1.2 m over 3–4 s, fov 40→32 | reaction, emotion, a line delivered to camera |
| High 3/4 wide | y 8–15 looking down 30° at an instanced crowd or field | "everyone", rules, systems |
| Crane-up reveal | a key going from y 2 to y 60+ while look moves down, `inOutQuint` | endings, scale reveals, loops |
| Orbit | position on a circle of radius r over time, look at the subject | showing off a place or an object |
| Slow hold push | 4–10 s, distance −15…−25 %, `inOutSine`, while the HUD ticks | the "time passes" beat (reels 1–3) |
| OTS + occluder | camera 0.4 m behind a shoulder or seat back, the occluder fills 20–35 % of frame edge | bus, train, diner, poker table interiors |
| Top-down insert | camera straight down at a prop (magazine, screen, scoreboard), 1–2 s | showing the number or the news |
| Side track | camera parallel to a walking hero at 3–4 m, same speed | travel between places |
| Pull-back reveal | dolly back down an aisle or street, 3–5 s | "the world around them" |
| Plate zoom (2D) | timeline `camera` zoom on the pixel plate: the pixels grow (reel4: 2.67→2.90 px over 16 s) | locked wides that must breathe without re-rendering |
- Keep moves slow (2–4 s eases) and add `S.drift(0.5)` for life. Cut ON a VO phrase start (73–82 % of cuts within 0.3 s of a phrase start in reels 1–3; median offset 1–2 frames after the word onset, IQR −6…+3 frames, whisper timing ±0.1 s). Not every phrase gets a cut: 36–57 % do. Median shot 2.3–3.4 s (p10 1.1–1.8 s, p90 5.1–6.9 s, max 9.7–10.6 s). Holds over 6 s carry a slow push or an in-shot event (HUD tick, FX). No VO (reel4 type): cut or flash on the beat (75 % within 2 f).
- Character facing must match screen direction across cuts (seam doctrine still applies).

## Sound and VO (sound-composer, gemini-tts)
- One calm, deadpan narrator speaking short declarative lines. Default voice: Charon (user preference). Make the pauses audible.
- A steady music bed around 110–125 BPM sits under the whole VO and ducks under the voice. Plan **one** big musical moment with about 0.6 s of near-silence before it.
- Gentle SFX only: a soft whoosh on big camera moves and cuts, footsteps when the hero walks on screen, an ambience per world (wind, birds, night insects), and one signature sting per world.

## Workflow (what changes vs a 2D reel)
- S2: art-director writes `bible/style3d.json` (per-world look preset and overrides, hero spec, crowd palette, kit props per world) and `bible/style.json` with the caption block below. There's no 2D asset drawing.
- S3b: the cinematographer writes camera intent per shot (`camera3d` block: rig and key positions in metres). `lint-camera` doesn't apply to 3D shots.
- S4a: animation-engineer writes `reels/<slug>/scenes3d/<shot>.js` (API: `api.md` in this folder), then runs `node engine3d/render3d.mjs <slug> --keyframes`. That renders the timeline.keyframes and writes partial plates, after which `node tools/sheet.mjs <slug> --keyframes` makes the KEYFRAME PROOF as usual.
- S4b: engineers finish motion. `node tools/finish.mjs <slug>` renders the 3D plates (cached per shot) and the 2D composite, then runs tier0 and the sheets. `--final` renders final-res plates.
- vfx-lighting tunes `S.look()` overrides inside scenes3d (fog, bloom, grade). Use lookdev.json stacks only for 2D overlays.
- `scenes/<shot>.mjs` for a 3D shot is AUTO-GENERATED. Never edit it. To layer 2D on top (title cards, UI), delete its first marker line, then keep `plateScene()` as the first draw call.

## Caption block (`bible/style.json`)
```json
"pixel_grid": 4,
"caption": { "kind": "pixel3d", "grid": 4, "size": 2, "y": 1300, "color": "#FFFFFF", "dim": "#8C8C8C", "karaoke": true, "highlight": "#F2CF5B", "words": { "sleep": "#7FB8F0" }, "max_width": 920 },
"depth": { "sway": 0 }
```
Set `grid` to the plate pixel size (`--pixel`). In `timeline.json` set `"caption_words_max": 12, "caption_wps_max": 4` (references speak at 3.25–3.82 words/s). `--pixel 0` reels may keep the old Courier block (`font: "Courier New", size 44, stroke 7, reveal: "none"`).

## HUD block (`timeline.json` → `hud`, drawn by `engine/lib/pixelfont.mjs` drawHud)
```json
"hud": [
  { "text": "YEAR {n}", "y": 170, "size": 3, "color": "#F2CF5B", "values": [[0, 2026], [300, 2026], [301, 2031]], "ease": "step" },
  { "text": "AWAKE {n} h", "y": 250, "size": 2, "color": "#FFFFFF", "values": [[0, 0], [900, 17032]], "commas": true, "from": 0, "to": 2700 }
]
```
`{n}` is the counter. `values` are [frame, value] keys, linear by default, `ease: "step"` holds the value. `pop` (off by default, not measured in the references) adds +1 size for 4 frames on a change. `words` colours single words, e.g. `{"sleep": "#7FB8F0"}`. Keep the HUD centred in the top 15% and the captions out of that band.

## End card and hook title (FLEXIBLE, opt-in: references 1–3 only; a format choice, so use it only when the script asks for it)
- Hook (first 2–3 s): a white pixel lead-in line, then one big keyword in a colour (`size: 4–5`), over the first shot.
- End card: black frame or a dimmed last shot (reel2 dissolves into it), a question with one coloured keyword, `YES` (green) / `NO` (red), and a small yellow `FOLLOW FOR MORE`, all pixel font. Draw it as an overlay scene with `drawPixelFont` (do not copy the reference's wording or marks).

## Budgets and limits (measured 2026-11-18)
- 3D pixel mode (default): 24–27 ms/frame (one native 270×480 plate serves preview and final). Smooth mode: 25–30 ms/frame at preview (540×960) and 50–60 ms/frame at final, with 7 characters and about 3k instanced plants. A 60 s reel takes about 1 min at final. Re-renders only touch changed shots.
- Clothing is **painted** onto the base body by height bands (`outfit`). It reads as fitted clothes: no loose jackets, skirts or hats. For real garments, download the CC0 Quaternius "Modular Character Outfits" pack (ask the user first).
- No lip-sync or facial animation. Use `Idle_Talking_Loop` for speakers, and favour backs, wides and reactions over long talking close-ups.
- Nature kit Standard has 68 of 116 models. The list is in `api.md`. Build anything else (vehicles, machines, buildings) from primitives: `house`, `rock`, `mountains`, `clouds`, boxes and cylinders through `S.THREE`.
- Determinism: never use `Math.random`. Use `S.rng(seed)`. Everything must be a pure function of t.
- Assets are CC0 (Quaternius), credited in `library/THIRD_PARTY_NOTICES.md`.

## Scale-zoom and continuous-camera reels (lessons: `library/lessons/heavens-declare.md`)
- Build a grey-box prototype first, then QA it with numbers: per-plate luma, frame-diff and `cam(t)` rates. It caught 12 defects before any art existed.
- Never hard-switch a model at a scale threshold: crossfade by size (seen as a one-frame luma pop, 96→64). Match ground luma and light at every module handoff.
- Blend framing-offset retargets by log r over ≥0.8 s, so the heading rate stays within ±8°/s.
- Empty decades need stand-in layers or speed streaks (frame-diff 0.0 means dead frames). Speed gets a texture (wind striations, a cloud pass ≤2 white frames at 60 fps), driven by distance and speed so it mirrors on the way back.
- When flying through bands or a particle symbol: hollow centres, alpha ≤0.3 from inside, particles part before the camera passes.
- Real places seen from space are photographic (`library/assets/globe3d-kit` NASA textures); low altitude may stay stylised. Physics diagrams move (a tilted, precessing gravity sheet; face-on rings read flat).
- Accuracy: never move objects closer for framing. Use an edge label with an arrow; tag artistic insets ILLUSTRATION.
- Seamless loop: `cmp` plate 0 against plate N; on-screen text fades in during the landing so the last frame equals frame 0.
- 60 fps finals: `engine/lib/mux.mjs` is fixed at 30 fps, so don't use `finish.mjs --final` (half speed). Use a reel export script like `reels/heavens-declare/qa/final_export.sh`. Music-only reels also skip the scored mix.

## Vendored references
Post effects: `vendor/github/pmndrs-react-postprocessing/src/effects/*.tsx` (param defaults) and `vendor/github/mrdoob-three.js/examples/jsm/postprocessing|shaders` (port as ShaderPass). Physics: `vendor/github/pmndrs-react-three-rapier`. Pixel VFX sprites: `library/assets/third_party/pixelfx/sheets`. Rules: skill `reference-repos`.

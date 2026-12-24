# Long-form profile (YouTube 16:9, 10–15 min) — spec v1, 2026-11-27

Applies to every project whose timeline has `"profile": "longform"`. Short reels (9:16) keep their current rules untouched.

## 0. Team (user rule: only these four agent roles)
| role | agent type | does | never |
|---|---|---|---|
| Creative Director & Storyboard Artist | storyboard | script, emotion, composition, camera intent, animation instructions: ONE complete blueprint | supervise coding steps |
| Animation & Technical Director | animation-engineer | engine, rigs, sets, actions, scenes, camera, FX, timing, technical fixes | change the approved script |
| Sound & Post-Production Director | sound-composer | Kokoro VO, timing, music, SFX, captions, mix, sync | redesign scenes, touch the engine |
| Independent QA & Revision Critic | qa | prioritised defect report after each checkpoint | edit anything |

## 1. Creative intent over literal compliance (user rule, quote in every brief)
Implement the intended visual, narrative and emotional result, not the most literal reading. Picture the result as a viewer first: common sense, physical plausibility, anatomy, cinematic convention, story context. When ambiguous, choose the most natural reading that does not contradict an explicit requirement. No motion, rotation, effect or extra action added for its own sake. Every visible movement has a believable cause and a purpose.

## 2. Format
- `timeline.json`: `"profile": "longform"`, `"format": {"w": 1920, "h": 1080}`, 30 fps. No `format` = 1080×1920 (all existing reels must render byte-identical frames).
- Preview = half size (960×540). Final = 1920×1080, H.264 high, `yuv420p`, ≤ 12 Mbit/s.
- Safe area: left/right 96, top 54, bottom 54. World art is drawn 10% past every frame edge.

## 3. Captions (subtitle style, not pop words)
- Lower-third band: caption block centred at x 960, bottom edge at y 1010, at most 2 lines, max width 1400, size 46, cream plate at 0.9 alpha, one highlight colour.
- One caption = one spoken phrase, ≤ 12 words; no per-word pop. Fade in 4 f, out 4 f.
- Nothing story-critical below y 860 (feet, props, word cards stay above the band).
- Word cards (original-language words) are scene art, not captions: original script large (Hebrew right-to-left), transliteration below, English gloss last. Font must contain Hebrew and Greek glyphs: use an installed Windows font that has both (check Segoe UI, Times New Roman, David, Arial) and verify the glyphs in a rendered image. No font downloads without the user's yes.
- Captions are generated from the measured VO timing at the very end (see §7). Until then previews carry no captions unless a brief says so.

## 4. Camera rules, landscape
- Composition in thirds across the width: single subject on a third with look-room toward the action; two-shot at 1/3 and 2/3; host on one third with the word card on the other.
- Shot sizes by figure height in frame: wide 35–45%, medium 55–70%, close-up head and shoulders, head never cropped at the top. Hero subject ≥ 30% of frame height except in an establishing wide.
- Holds are the default: 6–12 s on one set while the host talks, with a `drift` or a slow `push_in` (amount ≤ 0.08 over ≥ 90 f). One accent move per 10 s at most. Trucks (sideways) read better than cranes in 16:9.
- A new visual idea every 5–8 s (150–240 f): a card, a prop, a character entering, a reaction, a cut. Not a new scene.
- Zoom range 0.9–1.6. Cuts between sets get a simple motivated transition (match on action, wipe by a passing element, hard cut on a word). No flash stacks.
- 180° rule inside a set: characters keep their screen side for the whole scene.
- Chapter openers: 2 s title card (chapter number, headline word in original script, transliteration).

## 5. Layered cast (`library/assets/cast-layered/`)
- One folder per character: `body.png`, `head.png` (3/4, no face), `rig.json` (anchors: neck, shoulders, hips, face centre, eye line, mouth point; face style).
- Faces are drawn by code from the user's Universal Facial Expressions sheet: eyes open/closed, brows neutral/angry/sad/surprised, mouths neutral/smile/frown/open/wide, optional extras (blush, sweat, question, exclamation, anger vein, sparkle). No painted mouth or brow is ever patched over. Per-character overrides: Scholar's glasses sprite, Jesus's beard mouths and brown brows.
- Arms and legs are black sticks drawn by code from the rig anchors; painted arms on the torso art are removed at build time.
- 3/4 view only; `face: 'left'|'right'` mirrors the figure. Jesus rarely front-on.
- One drawer: `drawChar(ctx, id, pose)`; pose = position, scale, facing, expr (eyes/brows/mouth/extra), arms, legs, lean, hold.

## 6. Sets, actions, stage
- `library/assets/sets/<name>.mjs`: one set = bg/mid/fg draw functions at 1920×1080 with named marks (positions characters can stand on) and variants (day, dusk, night).
- Set module interface (fixed, so sets and the stage can be written in parallel):
  ```js
  export default {
    name: 'eden', variants: ['day', 'dusk', 'echo'],
    marks: { river_L: { x: 520, y: 840, s: 1, face: 'right' } }, // x,y = where the feet touch the ground in 1920×1080 frame space at camera identity; s = figure scale at that depth
    draw(ctx, layer, { variant, f, t, state }) {}               // layer: 'bg' | 'mid' | 'fg'. The stage draws the cast between 'mid' and 'fg'. state = per-shot data (tiles lit, lamp on, props placed)
  };
  ```
  Art covers 10% past every frame edge. A figure at s = 1 is 60% of frame height (medium shot); marks further back use smaller s.
- `library/assets/props/<name>.mjs`: `draw(ctx, x, y, s, state)`; hand-held props are passed to `drawChar` through `pose.hold`.
- `library/assets/actions/`: walk, turn to face, hand over, kneel, embrace, sit at table, point at card, crowd stand, talk (mouth cycle only when that character speaks on screen), idle (blink, breath).
- `library/assets/longform/stage.mjs`: renders a shot from data (`set`, `variant`, `cast` with marks and action tracks, `cards`). Custom scene code only for a moment the stage cannot express.

## 7. Chapters and timing
- Master folder `reels/<slug>/` holds script, blueprint, inputs, audio and the final. Each chapter is its own sub-reel `reels/<slug>/c0 … c8` with its own `timeline.json`, rendered, reviewed and locked on its own. `node tools/longform.mjs <slug>` joins locked chapters.
- Voice-over is Kokoro, run locally (`library/tts/kokoro/`). User rule: no voice-over in any render until all animation is finished. Shot lengths come from a silent timing pass: each narration line is measured once and stored in `reels/<slug>/audio/vo_timing.json` (seconds per line); the audio itself stays out of every preview.
- Music and SFX are also added after picture lock; chapter previews are silent. Shots are `locked: true` (no beat grid) until the score exists.
- Lint in the longform profile: cadence limit 240 f, no vacuum/anticipation/echo/beat-lock requirements, captions ≤ 12 words, first-change ≤ 12 f only in c0.

## 8. Checkpoints
1. Sequence (done). 2. Cast proof + key frames of c0 and c1 (direction OK?). 3. Each finished chapter: QA report, then the user locks it. 4. Picture lock → VO, captions, music, mix → final QA → export.

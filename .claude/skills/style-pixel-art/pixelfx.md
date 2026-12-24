# pixelfx: 244 ready-made pixel VFX (patch-gg/pixelfx, MIT)

Code-generated pixel effects in 21 categories: moves, fire, explosions, water, ice, lightning, sci-fi, melee, impacts,
projectiles, spawn & death, arcane, holy, shadow, status, nature, weather, ui, pickups, transitions, critters.
Every effect is deterministic (seeded), recolorable by palette, and draws a `color` buffer plus an additive `light` buffer.

| where | what |
|---|---|
| `library/assets/third_party/pixelfx/src` | runtime copy (core + all effects). Import from here. |
| `library/assets/third_party/pixelfx/CATALOG.md` | every id with size, duration, loop/one-shot and a one-line description. Grep it. |
| `library/assets/third_party/pixelfx/sheets/<cat>/<name>.png/.json` + `sheets/index.json` | pre-rendered transparent sprite sheets (Aseprite JSON, pivot, fps). For the 3D path and quick looks. |
| `library/assets/pixel-kit/pixelfx.mjs` | OmniClaude bridge: `loadFx`, `fxDraw`, `fxInfo`, `PAL`. |
| `vendor/github/patch-gg-pixelfx` | read-only upstream clone: `docs/AUTHORING.md`, `skills/pixelfx/SKILL.md`, `tools/*.mjs`. |

## Use in a 2D pixel scene
```js
import { pixelLayer } from '../../../library/assets/pixel-kit/pixel.mjs';
import { loadFx, fxDraw, fxInfo, PAL } from '../../../library/assets/pixel-kit/pixelfx.mjs';
const FX = await loadFx(['holy/sunburst', 'explosions/big-explosion']);   // top-level await, once

api.layer('mid', (ctx) => pixelLayer(ctx, 'fx', (p) => {
  fxDraw(p, FX['holy/sunburst'], f - 120, { x: 135, y: 200, palette: PAL.holy });   // local frame = f - start
  fxDraw(p, FX['explosions/big-explosion'], f - EV.boom, { x: 135, y: 330, seed: 4 });
}, { w: 270, h: 480, scale: 4 }));
```
- Frame 0 = the effect's first frame. Before 0 and after a one-shot ends it draws nothing (`hold: true` keeps the last frame). Loops wrap.
- Options: `x, y` (buffer px, effect origin = feet / impact point), `flip`, `angle`, `seed`, `palette` (dark→bright hex ramp or a `PAL.*` ramp: fire ember lava smoke dust ice water electric volt poison holy heal arcane shadow blood earth stone gold leaf wood metal bone neon cyber matrix candy night), `light` (glow 0..1+), `layer: 'back'|'front'`, `alpha`, plus each effect's `meta.options` (see `fxInfo(mod).options`).
- Simulated effects re-step from t = 0 when frames go backwards, so frame order never changes the pixels (verified both ways: 0-byte diff fresh vs backward vs forward-stepped).
- Lock hits to events: put the effect's frame 0 on the timeline event, or for acted effects use `fxInfo(mod).act` (`windup`, `hits[].t`) and start the effect `windup` early so the hit lands on the beat (Δ ≤ 1 f).

## Fit rules (OmniClaude)
- Scale: effects are drawn for a 24×38 px character. In a 270×480 buffer that is the right size for chibi heroes; for a bigger hero draw into a smaller pixelLayer (180×320 ×6) instead of scaling the effect.
- `transitions/*` (iris, blinds, diamond-wipe, pixel-dissolve, crt-off, burn-away, shatter-wipe, star-iris, glitch-wipe, slash-wipe) are 320×180 **landscape** covers: in a portrait buffer they leave uncovered bands (tested in `reels/_pixelfx_test`, f70). Not drop-in: port their math into `engine/lib/transitions.mjs` per the remocn port rules, windows ≥ 18 f.
- Effects with `meta.actor` (73: all `status/*`, `moves/*` and `melee/*`, holy blessing / divine-shield / halo / heal / resurrection, and some arcane, sci-fi, spawn, lightning, impacts; check `fxInfo(mod)` or `meta.actor`) paint the grey stock figure (seen in `reels/_pixelfx_test`: a frozen statue, legs under the halo). Never ship that figure. Either pass `actor` built from our own sprite (same shape as `stockActor()` in `third_party/pixelfx/src/core/actor.js`: `{mask, pixels, x, y, w, h, head, chest}`), or use only their `act` timing as reference.
- Budget (skill `flash-and-fx-budget`): the white "hero frame" of big explosions and `holy/smite` counts as a flash; ≤ 1 per 3 s, never stacked with `bloom_flash`. Turn `light` down to 0.4–0.6 on bright scenes.
- Style: pass a palette ramp built from the reel's `pixel_palette` (`fit()` resamples any ramp length), then run `node tools/lint-pixel.mjs <slug>` as usual.
- Good fits: holy/sunburst, holy/feather-burst, holy/holy-pillar (faith); weather/* ambience (fireflies, snow, cherry-blossoms, aurora); pickups/* and ui/* (achievement, confetti, combo counter) for explainer payoffs; critters/* (butterfly, bird, fish school) for life in the background.
- Cost: measured ~100 ms/frame for six effects at 270×480 including PNG. Simulated effects keep a pool of up to 8 instances per (effect, options), so staggered copies stay cheap.

## 3D path (pixel3d)
Load a sheet PNG as a three.js texture with `NearestFilter`, step UVs by `meta.pixelfx.columns` at `meta.pixelfx.fps`, and set the sprite pivot to `meta.pixelfx.pivot`. Glow is baked as alpha, so use `AdditiveBlending` on dark plates.

## Make a new effect
Follow upstream `docs/AUTHORING.md` and the draft → render → look → refine loop in `vendor/github/patch-gg-pixelfx/skills/pixelfx/SKILL.md`. Run its tools from the vendor folder (pure Node, no install): `node tools/new.mjs <cat>/<name>`, `node tools/render.mjs <id>` (contact sheet in `records/`), `node tools/check.mjs <id>`. Copy a finished effect into `library/assets/third_party/pixelfx/src/fx/<cat>/` and note it in `library/assets/index.json`. Skip upstream §5 (publishing to Patch): never install `pch` or publish anything.

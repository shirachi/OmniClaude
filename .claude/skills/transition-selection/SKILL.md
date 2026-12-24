---
name: transition-selection
description: Which engine transition to use where, with the pitfalls found in production (whiteouts, seams, semantic mismatches).
---
# Transition selection (engine/lib/transitions.mjs)
| type | good for | avoid when | notes |
|---|---|---|---|
| match_zoom | object → its inner world (hair lock → blade, dust → courtyard) | carrier is a bright sun or glow (whites out) | Rewritten: B starts at 1.35× over A frozen at full zoom, and the flash is 0.6 alpha for 2 frames |
| morph_carry | shape → shape continuity | two unrelated compositions (ghost double exposure) | the real morph belongs in scene code via api.shapes.morph |
| bloom_flash | masking a swap on an impact | the hit itself must be readable | the flash is 0.65 for 3 frames; scenes add none |
| whip_pan | energy, chases, direction changes | quiet emotional beats | the next scene must enter from the same side |
| continuous_camera | same location, small reframe | a big location change | Rewritten: a 12% glide + crossfade with no seams. The old one duplicated layers |
| counter_break | a number or threshold breaking a state | montages, tender scenes | shatter tiles read as violence |
| mask_wipe | caption-led beats, evening repeats | fast action | soft diagonal |
| parallax_push | prayer, revelation, slow push into a face | back-to-back with itself | |
| cut | climax readability, dialogue, montage | without a sound event | allowed by lint when it has a carrier + event |
| dissolve (3–6 f, story shorts) | joins between moving shots | the same subject is framed differently on both sides (two faces or two signs show at once: just-listen f97, f1364) | open B on A's final framing for ~6 f, then move on (fixed s06→s07, s12→s13), or cut on the action (s01→s02) |

Seam law (full doctrine and frame-exact recipes: [seams.md](seams.md)):
- Exit decides entry: same axis, same direction (on zoom, the same SIGN), matched speed, cut mid-motion on both sides.
- One "current" per reel (default: content travels left). Up, push and pull are reserved for meaning. No ping-pong.
- A `cut` boundary is a cut-the-curve: A trucks 130 px out on `inQuart`, B enters already moving on `outQuart`. Write `"vector"` on every transition.
- 3–4 types per reel; 9–22 f of stillness before the climax hit.

Check: render a strip `node tools/sheet.mjs <slug> --strips` and view only the transitions that carry story weight (≤6).

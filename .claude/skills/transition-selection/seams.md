# Seam doctrine: how one shot hands motion to the next

Adapted for OmniClaude (30 fps, 1080×1920, `engine/lib/camera.mjs` presets) from HyperFrames' motion-doctrine and cut-the-curve skills (Apache-2.0, see `library/THIRD_PARTY_NOTICES.md`). GSAP/HTML mechanics were replaced with timeline data; numbers converted to frames.

Owners: **storyboard** picks the vector and the type for every boundary. The **cinematographer** writes the exit and entry camera moves. **Engineers** do the in-scene techniques (§6–7).

## 1. The vector law
How shot A exits decides how shot B enters:
1. **Axis.** x stays x, y stays y, Z (zoom) stays Z. Never trade axes across a cut.
2. **Direction.** Never mirror it. On Z, direction is the SIGN of the zoom change: growing = push, shrinking = pull. The common violation is a pull-back exit answered by a grow-from-small entrance, the default pop-in.
3. **Speed.** Entry speed ≈ exit speed. Use mirrored halves of one ease family (exit `inQuart` + entry `outQuart`, or `inExpo` + `outExpo`), with the same distance.
4. **Phase.** Cut mid-motion on BOTH sides. Settling to rest before the cut, or starting from rest after it, is a dead beat.

**The current.** Each reel picks ONE dominant direction. Default: content travels LEFT, which is the camera moving +x. Ordinary seams ride it. Other vectors are reserved and mean something:

| vector | meaning |
|---|---|
| the current (left) | next beat, neutral progress |
| up | elevation: revelation, conclusion, the divine |
| push (Z forward) | deeper into the same thought |
| pull (Z back) | ARRIVAL: something bigger lands (payoff) |

- Never put two consecutive seams in opposite directions (ping-pong). A direction change needs a visible cause (an impact, a hit event) or a chapter boundary.
- **Carriers.** The eye follows objects. Hand a concrete carrier across the cut at matched position and speed (lint already requires a named `carrier`). With no natural carrier, the hero carries it. A plain dissolve has no carrier.
- **Causal motion.** A reaction starts ON its cause's frame, never "shortly after". Big things rebound slower and small things snap.

### Vector ledger (storyboard writes it)
Add `"vector"` to every transition object: `left|right|up|down|push|pull`, for example `"in": {"type":"cut","carrier":"lamp","vector":"left", ...}`. The engine ignores the key; it is the cinematographer's contract. Before handing over, check the run of vectors: is there a current, no ping-pong, and is every reserved vector spent on a meaning?

## 2. Seam recipes as camera data (cinematographer)
`L` = shot length in frames; moves use local frames (0…L-1), so an exit must end at `f1: L-1` to reach full speed on the last frame. Travel is partial, about 12% of the frame: **x ±130 px, y ±230 px**. Never full off-screen pushes. Set `motion_blur: true` on both shots: peak speed is above 35 px/frame.

| seam | shot A (exit), last frames | shot B (entry), first frames | use |
|---|---|---|---|
| **cut-the-curve** (default `cut` boundary) | `whip {dx:130, ease:"inQuart", f0:L-10, f1:L-1}` | `pull_out {amount:0, from:[-130,0], ease:"outQuart", f0:0, f1:12}` | ordinary scene change in the current (left). Swap signs for right; use dy ±230 for up/down |
| **zoom-through** (push) | `push_in {amount:0.2, ease:"inExpo", f0:L-7, f1:L-1}` | `pull_out {amount:-0.2, ease:"outExpo", f0:0, f1:15}` (zoom 0.8→1, still growing) | deeper into the same idea; headline swaps |
| **inverse zoom** (pull) | `push_in {amount:-0.2, ease:"inExpo", f0:L-7, f1:L-1}` (zoom 1→0.8) | `pull_out {amount:0.25, ease:"outExpo", f0:0, f1:15}` (1.25→1) | payoff / arrival beats only |

- Tested reference: `reels/_seam_test` (timeline holds all three recipes); sheet `reels/_seam_test/renders/seam_check.png` (frames either side of each cut).
- All three are `"type": "cut"` boundaries (the camera does the work). Because lint forbids a repeated type, alternate them with engine transitions (whip_pan, match_zoom, mask_wipe, ...).
- B's entry is never shorter than A's exit (cut-the-curve: entry ≈ 127% of exit).
- Zoom 0.8 needs the scene to draw ≥15% past the frame edge (camera-language: below 0.7 shows the world's edge).
- **Sign discipline.** During B's first ~15 frames, B's own elements must not pop in against the camera's sign. Either hold B's opening composed, or start the staged entrances after the seam settles.
- **Rack-focus blur-cut** (blur spike hides a hard swap) is **not available** yet. `rack_focus`/`focus` cannot ramp a whole-frame blur. Use `bloom_flash` or another seam until the engine adds it.
- `lint-timeline` forbids the same transition type twice in a row, `cut` included. Alternate cut-the-curve with the other types.

## 3. Vocabulary per reel
Use 3–4 transition types per reel and repeat them; variety for its own sake reads as a template demo. Default boundary: cut-the-curve in the current. Spend `match_zoom`, `morph_carry`, `counter_break`, `dolly_zoom` and inverse zoom on story beats.

## 4. Stillness and performance
- **Stillness before climax.** Put a 9–22 frame (0.3–0.75 s) held beat between the major action and its result. That is the stillest shot right before the biggest hit (camera-language).
- **No idle wobble as content.** Drift, breathing and sway are the floor under a shot, never its content. Every hold names one route:
  - staged reveals on VO/caption beats
  - camera with intent (establish → travel → arrive)
  - sequenced life (a counter ticks, a light spreads)
  - an acted sequence (`library/dna/acting.md`)
- **Pause test:** at any frame, something meaningful is mid-flight.

## 5. Seam render check
If a seam shows a white or black dip, both scenes must paint an opaque full-frame background (draw past the frame for zoom < 1). Check with `node tools/sheet.mjs <slug> --strips` on that boundary only.

## 6. In-scene arrivals and handoffs (engineers, scene code via `M.getEase` / `tweenAt`)
**Waterfall entry** (title cards, list intros; not a seam). Words or elements rise from below in one direction, each starting before the previous settles:

| weight | y offset | frames | overlap |
|---|---|---|---|
| anchor word / hero | 60–80 px | 5–6 | 0–2 f gap |
| normal word | 40–50 px | 4–5 | 1 f overlap |
| light word / punctuation | 30–48 px | 3–4 | 1–2 f overlap |

- Ease `outQuart` (or `outExpo` for snap), never an inOut on an entry.
- Opacity is BINARY 0→1 on the start frame. Fading fights the snap.
- Gaps shrink ×0.84 per element, and the last one snaps. Splitting the final word extends the climax.

**Waterfall cut** (text-to-text handoff inside one scene):
- Outgoing words: x −130 px over 10 f `inQuart`, fade over the first 5 f, stagger +1 f in reading order.
- Incoming words: from x +130 px, 9 f `outQuart`, starting at opacity 0.35.
- Gaps start at 1.5 f and shrink ×0.84. Never leave a frame where nothing moves.

**Zoom-through on text.** Use it for headlines and short phrases only, never body text. Never show both texts at once; swap on the peak-blur frame.

## 7. Nudge curve (repositioning a composed group to make room)
A single inOut ease smacks to a stop. Chain three tweens on one property:

| phase | ease | share of distance | share of time |
|---|---|---|---|
| ramp-in | inCubic | 10% | 20% |
| burst | linear | 65% | 18% |
| tail | outQuart | 25% | 62% |

- The tail is ≥3× the ramp-in in TIME. Reveal new content during the burst.

## Anti-patterns
| don't | instead |
|---|---|
| author each shot's entrance in isolation | write the vector ledger first |
| exit completes, then cut | cut mid-motion on both sides |
| entry starts from rest | entry already moving on its first frame |
| pull-back exit → grow-from-small entry | match the zoom sign |
| reserved vectors used as variety | ride the current; spend them on meaning |
| reaction a few frames after its cause | same-frame ignition |
| action jumps straight to result | 9–22 f stillness first |
| full-frame off-screen push | partial travel (130 / 230 px) |

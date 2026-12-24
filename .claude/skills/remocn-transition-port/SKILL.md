---
name: remocn-transition-port
description: Use remocn (MIT shadcn-style Remotion component library, cloned read-only in vendor/github/remocn-remocn) as a technique catalog for new OmniClaude transitions and text effects — which components fit which style, and how to port their math into engine/lib/transitions.mjs without installing Remotion. Use at storyboard (choosing seams), S4 (engineers) and when a reel needs a fresher transition than the 11 built-in types.
---
# remocn → OmniClaude transition port

remocn ships ~790 Remotion/React components. Remotion itself is rejected for this studio (docs/integration-2026-11-15.md), so remocn is **read-only technique reference**: read `vendor/github/remocn-remocn/registry/remocn/<name>/index.tsx` (and `config.ts`, `timeline.ts` when present), take the timing curves, masks and layer order, and re-implement them on the engine's canvas. Never run `npm`/`npx`/`bun` in that folder, never add Remotion or shadcn to package.json.

## Already ported (check `TRANSITION_TYPES` in engine/lib/transitions.mjs before planning)
Built-in: match_zoom, morph_carry, bloom_flash, whip_pan, continuous_camera, counter_break, mask_wipe, parallax_push, brush_wipe, mist_wash, page_turn. New types ported from remocn are listed in `reels/_overnight/shared_changes.md` with their option keys.

## Shortlist by style
| style | remocn components worth porting |
|---|---|
| ink-storybook / watercolor | ink-bloom (ink drop spreading into the next shot), light-burn-to-line, focus-blur-resolve |
| neon-glow | light-trail-write (a glowing line draws the next shot's shape), iris-wipe (open through a shape or an eye), light-leak, first-light, scan-reveal |
| paper-cutout | paper-tear (torn edge reveals the next layer), cloth-reveal, paper-wobble, page-turn (built-in) |
| any | crash-zoom, dolly-zoom, diagonal-split, slash-wipe, ripple-zoom, mask-reveal-up |

Text/caption ideas: caption-blur-in, caption-slice, caption-split-flap, kinetic-morph-text, shader-text-reveal, marker-highlight, ink-underline.

## Port rules
1. One new transition type per reel, additive only: a new key on the `transition` object with signature `(out, A, B, p, opt, env)`; never change an existing type's behaviour or defaults.
2. Deterministic (seeded noise from `engine/lib/math.mjs`), no per-frame allocation of large canvases, respects skill `flash-and-fx-budget` (no whiteouts, peak flash ≤ 0.6).
3. Windows ≥ 18–24 f so the move is readable (memory: transitions must be visible, never dizzying).
4. Prove it on `reels/_seam_test` (or a 2-shot test) with an every-2-frame strip before any reel uses it, then log the name, option keys and a one-line description in `reels/_overnight/shared_changes.md`.
5. Credit in `library/THIRD_PARTY_NOTICES.md` (remocn, MIT).

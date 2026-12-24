---
name: style-neon-glow
description: Glowing vector-on-dark style (neon lines, particles, light) — the engine's strongest look; ideal for science, tech, faith/divine moments and night scenes.
---
# Neon glow
## Look
- Near-black blue background (#05070F to #0B1020) with a subtle radial nebula gradient. All forms are LINES and outlines (3–8 px) in 2–3 saturated hues + white cores.
- Glow = cached radial sprites (api.sprites.glow) drawn with 'lighter' + lookdev bloom 0.35–0.5. Never per-frame blur.
- Characters as luminous line drawings (outline-only figures) or as dark silhouettes rim-lit in neon. Faces simplified to two glowing eyes.

## Motion
Lines draw on (animate stroke length with setLineDash / partial polylines). Particles stream along paths (closed-form). Pulses travel along shapes on beats. morph_carry between shapes is the signature transition.

## Engine recipes
- api.particles.emit with glow:true (≤2000). api.shapes.morph for line morphs. Strokes are cheap; avoid huge filled gradients per frame (cache them).
- Lookdev: bloom 0.4, vignette 0.25, grain 0.015, light_rays sparingly. Keep the bloom spike rule (skill `flash-and-fx-budget`).
- Captions: white with a dark stroke stay readable. The accent highlight should be the neon hue.
- Compresses well on dark backgrounds. Keep grain low or the bitrate rises.

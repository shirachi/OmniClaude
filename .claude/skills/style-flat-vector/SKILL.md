---
name: style-flat-vector
description: Flat vector motion-graphics style (Kurzgesagt-like technique, original designs) — rules for the art-director and engineers.
---
# Flat vector motion graphics
## Look
- Solid fills + 1–2 tone shading (no outlines, or a uniform 4–6 px outline). Rounded geometric forms.
- Characters: simple bean or pill bodies, dot or oval eyes, no mouths unless speaking, big readable silhouettes.
- 5–6 color palette, one saturated accent, soft long shadows at 30°, subtle radial gradient backgrounds.
- Depth from 3 flat layers with parallax and atmospheric lightening of far layers (lerpColor toward the sky by 20–40%).

## Motion
Everything springs (outBack 1.4, spring k 170 c 0.5). Staggered pops of 2–4 frames. Squash/stretch on landings. Kinetic type for key numbers. Continuous slow camera drift.

## Engine recipes
- api.shapes.roundRect / smooth / morph for shape-to-shape transitions (morph_carry shines here).
- Cache static backgrounds with api.sprites.cached. Particles = small circles or squares.
- Lookdev: light bloom 0.15–0.25, vignette 0.15, grain ≤0.015 (grain fights flat color).

## Avoid
Fake 3D boxes, realistic hands, photo textures. Stick to grain-free flat fills: they compress well, so files stay small.

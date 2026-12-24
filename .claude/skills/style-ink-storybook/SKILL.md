---
name: style-ink-storybook
description: Ink-and-wash storybook style — bold silhouettes, brush-ink lines, parchment and limited color; best for epic, tragic and mythic stories.
---
# Ink storybook
## Look
- Parchment background: cached warm paper texture plus a vignette. Figures as strong SILHOUETTES (near-black ink) with one rim of accent light.
- Brush lines: variable-width strokes (draw the stroke as a filled polygon whose width follows sin(t)·noise). Ink splatter sprites for impacts.
- Limited palette: ink black, parchment, one blood/ember red, one gold. Washes are big soft gradients at 30–60% alpha.
- Faces: minimal (profile silhouettes, a single eye glint). Emotion through pose and lighting, which avoids the "cheap face" problem samson had.

## Motion
Slow, weighty, dramatic. Long holds broken by sudden ink bursts on hits. Wind in cloth and hair silhouettes (sin-wave vertex offsets). Camera: slow pushes, silhouettes crossing the frame in the foreground.

## Engine recipes
- Silhouettes are cheap: a single fill per character, so complex poses are easy (api.shapes.smooth).
- Hits: an ink splat sprite scaling out with outExpo + a red wash at 0.2 alpha (follow skill `flash-and-fx-budget`).
- Lookdev: grain 0.02, vignette 0.25, no bloom except for fire and divine light.
- Captions: off-white with a dark stroke, or ink on a parchment plate.

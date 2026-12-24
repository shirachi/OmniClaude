---
name: style-paper-cutout
description: Paper cut-out / layered craft style — characters and sets as torn-paper layers with drop shadows; ideal for Bible and folk stories.
---
# Paper cut-out
## Look
- Every element is a flat paper piece: slightly irregular edges (seeded noise on the path, amplitude 1.5–3 px), a soft drop shadow (offset 6–10 px, blur via pre-rendered shadow sprite, 25–35% black).
- Paper grain texture: one cached noise tile multiplied at 6–10% over each piece (not full-frame grain).
- Warm, muted palette (ochre, terracotta, olive, cream, indigo), one accent (gold or red).
- Characters: jointed puppets (head, torso and limbs as separate pieces pinned at pivots, like shadow puppets). Simple eye dots and painted cheeks.

## Motion
Puppet motion: rotation around pins with slight overshoot, 1–2 frame "stop-motion" holds (step the time to 15 fps for characters only: `fChar = Math.floor(f/2)*2`) while the camera stays smooth at 30 fps. Layers slide in from off-frame like a theatre set.

## Engine recipes
- Build each piece once into a cached sprite (shape + edge noise + texture + shadow), then transform the sprites. Cheap at 1080p.
- Transitions: parallax_push (set layers), mask_wipe (paper slide), cut. Avoid bloom-heavy looks; keep bloom ≤0.1.
- Captions: plate in cream paper with a torn edge works better than a stroke.

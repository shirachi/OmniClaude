---
name: style-picker
description: Choose the art/animation style for a reel based on topic, reference, and what the 2D canvas engine renders well. Use at intake before S2; points to the style-* skills.
---
# Style picker
The engine is a 2D canvas: vectors, gradients, sprites and post FX. It looks best when the style is native 2D. Samson's pseudo-3D voxel look was the weakest fit, so every box face had to be faked.

| style skill | engine fit | best for | cost (S4) |
|---|---|---|---|
| style-flat-vector | ★★★★★ | explainers, facts, history, kinetic type | low |
| style-neon-glow | ★★★★★ | science, tech, faith/"divine" moments, night | low–med |
| style-paper-cutout | ★★★★☆ | Bible/folk stories, children's tales, history | med |
| style-ink-storybook | ★★★★☆ | epic, tragic or mythic stories (Samson would suit this) | med |
| style-watercolor (kit `watercolor-kit`, adapted from Lemo-Opuscar) | ★★★★☆ | reflective, nature, faith, "change over time" stories; journal or specimen-plate framing | med (stroke lists must be sprite-cached) |
| style-pixel-art | ★★★★☆ | gaming, retro, memes, nostalgia; with the six pixel styles also adventure, mystery, journeys, systems, epic peaks | low–med (hd-painterly: high) |
| style-lowpoly3d (true 3D, engine3d; pixel3d look by default, see skill art-style-replication) | ★★★★☆ | any story needing real 3D characters, game-engine worlds, scale, crowds; pixelated-3D references; the /lowpoly3dpixelated command | med (plates ~1 min/60 s) |
| style-voxel-chibi (2D cards of the user's chibi cast in the 3D voxel town; command /voxelchibi) | ★★★★☆ | character-led stories and skits with one expressive lead; the user's own cast | low–med (perf files only; bake + plates ~1 min per 10 s) |
| voxel 2.5D (samson assets) | ★★☆☆☆ | only for continuity with an existing voxel series | high |

## Decide
1. User reference wins on mood and palette. If the reference is true 3D, use style-lowpoly3d (engine3d renders real 3D) or pick the closest native-2D style and tell the user.
2. Match tone: tragic/epic → ink-storybook or paper-cutout · educational → flat-vector or neon · comedic/meme → pixel or flat-vector.
3. Record `"style_family": "<skill name>"` in bible/style.json. The art-director brief names the skill to follow.
4. Show the user the style frame (qa/sheets/style.png) once at S2 if the style is new to them. It's the cheapest moment to change course.

## Pixel art: pick the sub-style too
If the choice is pixel art, also pick one style from `library/styles/pixel/README.md` (show the user `library/styles/pixel/gallery.png` if they haven't chosen):
- story, adventure, history, Bible → `cinematic-16bit` · places, cities, "how it works", maps → `isometric` · mystery, horror, grief, night → `atmospheric-dark`
- comedy, memes, kids, character moments → `expressive-handcrafted` · journeys, travel, nature, time passing → `parallax-environments` · key-art peaks, epic or emotional posters → `hd-painterly` (costly: use for few, long shots).
Record `"pixel_style"` in style.json. Different reels may use different pixel styles; one reel keeps one.

# isometric
Diorama worlds seen from above on a 2:1 pixel grid: little cities, rooms, islands and machines that the camera glides across.
Reference: `isometric.png`, `isometric_sheet.png`. Palette: `palettes.json` → `omni-diorama28`.

## Resolution and scale
- Buffer 270×480, scale 4. Close views: `px_scale` 6. Very wide map shots: keep scale 4 and show more tiles, never go below 4.
- Tile 32×16 px (floor diamond). Block height 16 px per level. Use `iso.mjs` `iso(gx, gy, gz)` for every position.

## The 2:1 line
- Edges run 2 px across for 1 px down. Never use true 30° lines (they become jagged). Vertical edges stay vertical.
- Diamonds: draw with `iso.mjs tile()`; the top and bottom rows of a 32×16 diamond are 4 px wide and each row grows 2 px per side (the 2:1 step).
- Each block shows 3 faces: **top lightest, left mid, right darkest** (light from the top-left). Keep that order in every object of the reel.

## Palette
- 24–32 colors: 3 shades per material (top, left, right) + 1 edge highlight, plus a ground ramp and a water ramp.
- Edge highlight: a 1-px light line along the top-front edges of blocks gives the "toy" look.
- Background: one flat color or a soft dithered gradient; the diorama floats on it.

## Characters
- 16–24 px tall, head 1/3 of height (chibi reads best at this size). 2-px eyes or none; read emotion from pose, head tilt and motion (life.mjs `pose` channels: `cog → 1-px squat`, `headTilt → head offset`, `open → arm pixels out`).
- Directions: 4 diagonals (SE, SW, NE, NW); draw SE and NE, mirror for SW and NW.
- Feet anchor on the tile center; draw characters after the tiles in depth order.

## Animation
- 8–12 fps. Walk 4–6 frames per direction; idle 2–4 frames.
- Movement along iso axes only (2:1 steps: 2 px x, 1 px y per step) so motion never shimmers.
- Small looping life: smoke puffs, blinking windows, water shimmer as 2-frame palette swaps. A world that stands still looks like a screenshot.

## Environment
- Build scenes as data: a grid of block heights and materials, then render with `iso.mjs`. Reuse the grid across shots.
- Depth sort by `gx + gy` then `gz` (`depthSort()`).
- Detail at 1-px scale: windows, doors, plants, signs as 2–4 px marks.

## Lighting
- Fixed directional light for the whole reel (the face order above). Night: darken by palette ramp step, add pools with `pixel-light.mjs lightPool()` under lamps and windows.
- Shadows: a dark diamond offset 1 tile to the bottom-right, dithered at 50%.

## Composition and camera
- Vertical 9:16: stack the diorama (towers, layered islands, multi-floor cutaways) or show a diagonal street rising up the frame.
- Camera pans along an iso axis or straight vertical; the angle never changes. Reveal = crane up over a stacked world. Zoom = cut to a new `px_scale`.
- Cutaways (a building with the front wall removed) explain "what's inside" in one frame.

## FX
- Particles move in iso space (convert with `iso()`), so they sit on the ground correctly.
- No bloom, grain or blur.

## Common failures
- Mixing 2:1 and other angles. Mixed light directions between objects.
- Characters drawn before the blocks in front of them (sorting). Floating objects without a shadow.

## Engine recipe
`lib: ["pixel-kit/pixel", "pixel-kit/palette", "pixel-kit/iso", "pixel-kit/pixel-light"]`; inside a `pixelLayer` draw fn: build the grid, `depthSort`, `tile()` per block, characters at `iso(gx, gy, gz)`.

## Agent notes
- art-director: define materials as 3-face triples in `style.json` `pixel_palette_roles`.
- storyboard: plan shots as camera positions over one shared grid; reveals as vertical cranes.
- animation-engineer: grid data in a shared scene helper (`scenes/_world.mjs`), not copied per scene.
- qa: 2:1 edges only; face order constant; depth sort correct in every strip.

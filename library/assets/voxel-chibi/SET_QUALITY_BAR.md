# Built-set quality bar (9/10), 2026-12-12

A set ships only when every proof frame scores 9/10 against the shipped reels. Reference frames: `reels/jesus-wept/renders/keyframes3d/s09_0016.jpg`, `s20_0004.jpg`, `reels/im-fine/renders/keyframes3d/s12_0056.jpg`, `reels/call-no-father/renders/keyframes3d/s12_0056.jpg`. Flat boxes with painted canvas textures score 4/10 (user verdict on the first Jerusalem pass).

1. **Voxel surfaces.** Walls, floors, roofs, ground, trees and big furniture are instanced blocks (0.12–0.3 m) with per-block tone jitter (4–5 tones per material) and small depth jitter (±0.02–0.03). Lambert with emissive = own colour at about 0.3. Technique: `reels/jesus-wept/perf/_bethany.mjs` (`voxels()`, `tombModel`, `skyDome`). Canvas textures only for small accents (signs, posters, screens, cloth stripes).
2. **Depth in three layers.** Every camera has a foreground framing element, the actors' midground and a rich lit background. No blank wall, floor or haze over about 25% of the frame. Exteriors get a gradient sky dome, never a flat haze colour.
3. **Motivated light.** One key with warm/cool contrast, glowing practicals (bright basic materials plus soft additive glow sprites), a light pool or rim behind the actors, shafts or haze planes where they fit. Faces stay readable. No flat even light.
4. **Density at three scales.** Architecture or furniture, medium props, small clutter.
5. **Colour.** One dominant palette plus one accent. Cards separate from the background by value.
6. **Real cameras.** Check the working medium shot (eye height, dist 2.5–3.4) as well as the wide, and the orbit range az −35..35.
7. **No defects.** No see-through floors or gaps, no z-fighting, no NaN geometry, correct chibi scale (a standing chibi is about 1.0–1.1 m; tables 0.4, seats 0.24–0.28), seated actors sit on the seat.

Score each proof frame honestly out of 10 with one line of evidence. Iterate until each is ≥9.

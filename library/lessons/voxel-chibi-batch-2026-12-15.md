# Voxel-chibi batch, 2026-12-15/16 (two-words-jesus, bishop-bought-bibles, peter-breakfast)
- **One 3D render at a time for full runs.** Two `finish.mjs` runs side by side ended in `CONTEXT_LOST_WEBGL` / `ERR_INSUFFICIENT_RESOURCES` in both. A `--final` takes about 25 min alone. Ask for keep-awake: a closed app kills the queue.
- **Show the spoken line big and literally.** The user replaced a small far fire, a crate wide shot and an ink smear with: Bibles flying into a near bonfire, one fast zoom to a smirk, a clean page.
- **Bearded characters have no mouth** (rule in skill style-voxel-chibi; `rig_lineup.mjs` enforces it). Smirk without a mouth = flat heavy lids, pupils to one side, one raised brow.
- **`title_card` captions** are left to the Director by the storyboard: add them to timeline.json before the first preview; keep them inside the safe area (y 330 top, or under the caption at y 1490).
- **`LIFE.pop`** (perf, 0..1) scales the reaction bounce; use 0-0.35 in close-ups.
- **Half-lidded eyes read grumpy** unless the brows lift.
- **tier0 freeze** can fail only in the final on a deliberate silence: set `allow_hold` on the shot with the reason.
- Reusable code from all three reels is in `library/assets/voxel-chibi-perf/<slug>/` (bonfire with flying books `_u3.mjs`, lids/brows overlay and clean Bible `_u1.mjs`, plane cabin `_plane.mjs`, tomb `_tomb.mjs`...); sets are in `library/assets/voxel-chibi/set-*.js`.

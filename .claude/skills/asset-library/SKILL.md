---
name: asset-library
description: Reusable asset library in library/assets/ — how to find, load and promote characters, props, kits and scene references across reels. Use at S2 (before drawing anything) and after shipping a reel.
---
# Asset library

- Catalog: `library/assets/index.json` (id, style, kind, exports, tags, source reel, note) and `library/assets/catalog.png` (one image of every preview). List: `node tools/asset-promote.mjs --list [--style pixel-art]`.
- Kits so far: `pixel-kit` (pixel buffer + sprites + icons + palette, iso, parallax, pixel-light, figure, sheet for the Pixel Art Style Library; scene-refs with the gold infinity, bevelled cross, heart, muted timeline helpers), `voxel-kit` (2.5D human rig with expressions, biblical cast, lion, props), `vector-kit` (glow crystal).
- Load in a reel: bible/style.json `"lib": ["pixel-kit/pixel", "pixel-kit/sprites"]` → `api.assets.pixel`, `api.assets.sprites`. A file in the reel's own assets/ with the same name overrides. Library files are part of the render cache hash.
- `kind: "scene-ref"` entries are working scene code kept for reference: read the named exports and copy/adapt; do not expect a drop-in `draw()`.
- Promote after shipping: `node tools/asset-promote.mjs <slug> a.mjs,b.mjs --kit <kit> --style <style> --tags x,y --note "what it is"` then `--catalog`. It never overwrites a different library file (writes `<name>.new.mjs`). Promote things with a clean `draw(ctx, t, params)` + `preview`; whole kits must be promoted together so relative imports keep working.
- Viability check before reuse: same art style (or deliberately contrasting), palette can be re-coloured through params, no reel-specific text baked in. A reused character must keep its proportions across reels unless the brief says otherwise.
- Camera reference sheet: `reels/_camera_demo/qa/sheets/camera_presets.png`.

## Third-party assets (provenance rule, Nov 2026)
- Only after the user approves each asset. Allowed licenses: CC0-1.0, CC-BY-3.0, CC-BY-4.0, OGA-BY-3.0. Refused: share-alike (CC-BY-SA), GPL, non-commercial, no-derivatives, "free" with no license, ripped or fan art of existing games.
- Read the license on the asset's own page (not the listing). Download only image files (PNG/GIF) and the license text; never run or unpack code, never keep archives with executables.
- Record: `node tools/asset-provenance.mjs --new <kind>/<id>` creates `library/assets/third_party/<kind>/<id>/` (kinds: character, environment, prop, effect, animation) with `SOURCE.json` (source_url, creator, license, license_url, attribution_required, attribution_text, retrieved, files with sha256, approved_by_user) + `original/` (files exactly as downloaded, never edited) + `derived/` (our crops and recolors).
- Check: `node tools/asset-provenance.mjs` (PASS required). Use in a reel: copy the whole record folder to `reels/<slug>/assets/sprites/<id>/` and load with `pixel-kit/sheet` `loadSheet(...)` (it refuses images without SOURCE.json). Art made for the reel goes in `assets/own/` with `{ own: true }`.
- Credits: `node tools/asset-provenance.mjs --credits <slug>` prints the attribution lines for the final report and the post copy.

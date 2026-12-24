# Reusable assets
Assets made for one reel that are good enough to use again. See `.claude/skills/asset-library/SKILL.md`.

- `index.json` — the registry (id, style, kind, exports, tags, source reel, note, preview path).
- `catalog.png` — every preview on one sheet (`node tools/asset-promote.mjs --catalog`).
- `<kit>/` — modules that belong together (they import each other); `<kit>/previews/` holds thumbnails.

Use in a reel: `bible/style.json` → `"lib": ["pixel-kit/sprites"]`. Add: `node tools/asset-promote.mjs <slug> <file.mjs> --kit <kit> --style <style>`.

- `third_party/<kind>/<id>/` — approved outside assets only (CC0 / CC-BY / OGA-BY), each with `SOURCE.json`, `original/` (untouched) and `derived/`. Check with `node tools/asset-provenance.mjs`; rules in skill `asset-library`.

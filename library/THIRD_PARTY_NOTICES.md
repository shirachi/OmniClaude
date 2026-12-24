# Third-party notices

**What the public repository contains.** Some material credited below is used on the author's machine but is not in the public repository: downloaded model, texture and sound packs, the cloned repositories in `vendor/`, the pixelfx runtime and sheets, the Instagram and marketing skills, and the `style-watercolor` skill (adapted from CC BY-NC 4.0 text). The entries stay so the credits are complete.

OmniClaude contains text adapted from the open-source projects below. No third-party code, package or binary was installed; only written guidance was adapted. Integrated on 2026-11-15 (audit: `docs/integration-2026-11-15.md`).

## HyperFrames (HeyGen), Apache License 2.0
- Source: https://github.com/heygen-com/hyperframes: `.claude/skills/motion-doctrine`, `cut-the-curve`, `seam-craft` (as of v0.9.52).
- Used in: `.claude/skills/transition-selection/seams.md`, plus summary lines in `transition-selection/SKILL.md`, `camera-language/SKILL.md`, `library/dna/transitions.md` and `library/dna/motion.md`.
- **Changes made:**
  - condensed and rewritten for OmniClaude's canvas engine
  - GSAP/HTML mechanics replaced by `engine/lib/camera.mjs` preset recipes
  - seconds converted to frames at 30 fps, pixel travel rescaled for 1080×1920
  - verifier scripts, telemetry/"usage beacon" instructions and HeyGen service references removed
  - the rack-focus blur-cut marked as unavailable
- License text: `library/licenses/hyperframes-Apache-2.0.txt`.

## MIT-licensed sources
- **haidrrrry/claude-remotion-skill** (Copyright (c) 2025 haidrrrry): `remotion-motion-graphics/references/design-rules.md` and `motion-patterns.md`. Adapted into `library/dna/motion.md` (entrance/exit/hold rules, self-check).
- **JohnHeibel/ClaudeAnimationBase** (Copyright (c) 2026 John Heibel): `ANIMATION_GUIDE.md`. Adapted into `library/dna/acting.md` (reads-based timing, principles, emotion-change recipe). The character design and code were not used.
- **emilkowalski/skills** (Copyright (c) 2026 Emil Kowalski): `review-animations/STANDARDS.md`. Four rules adapted into `library/dna/motion.md` (no scale-0 entrances, no in* eases on entrances, blur to mask a crossfade, subtle spring bounce). Added 2026-11-15; the skills themselves were not installed.
- **calesthio/generative-media-skills** (Copyright (c) 2026 generative-media-skills contributors): `skills/production/creative-direction/performance-direction/SKILL.md`. Adapted into `library/dna/acting.md` (§performance: want/obstacle/tactic, on-screen intensity 0–5, contradiction across channels, gesture rules, eye-line continuity) and `library/dna/emotion.md`. Avatar, lip-sync provider, consent and AI-video prompt parts were not used. Added 2026-11-15.
- **zlbigger/story-video-director** (Copyright (c) 2026 zlbigger): `reference-materials/ACTING SKILL.md`. Adapted into `library/dna/acting.md` (§performance to §acting scale: business and the interrupted action, eye life, body and breath, proxemics and status, listening and reactions, inertia, the character profile with mask and crack, the acting scale) and `library/dna/emotion.md`. Its Seedance prompt formats and the "states, not transitions" rule were not used. Added 2026-11-15.
- **jtydhr88/screenwriting-skills** (Copyright (c) 2026 Terry Jia): `sw-premise-theme`, `sw-scene-craft`, `sw-story-structure`. Adapted into `library/dna/story.md`.

```
MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Pixel Art Style Library (2026-11-15)
Sources consulted for technique study only: Lospec (palette list and tutorials), Pixel Joint (galleries, view only), itch.io pixel-art asset listings, OpenGameArt, Kay Lousberg (KayKit). No images, sprites, palettes or text were copied. The six palettes in `library/styles/pixel/palettes.json` (`omni-*`) are original; community palettes there are listed by name, author and Lospec link only (no colors stored). Third-party assets, if any are approved, are listed with full attribution in `library/assets/third_party/*/SOURCE.json` (`node tools/asset-provenance.mjs --credits <slug>`).

## 3D assets (engine3d / style-lowpoly3d), added 2026-11-18
All CC0 1.0 (public domain) by Quaternius (quaternius.com), downloaded free from itch.io. Licenses are kept in `library/assets/3d/kit/licenses/`. No attribution is required; credited here anyway.
- Universal Base Characters [Standard]: rigged male/female bodies, hair and eyebrows.
- Universal Animation Library [Standard] (UAL1): 45 humanoid clips on the same rig.
- Stylized Nature MegaKit [Standard]: 68 nature models (trees, grass, flowers, mushrooms, rocks).
- Downtown City MegaKit [Standard] (Quaternius, itch.io, 2026-11-18): 153 glTF city models (modular brick/metal facades, 3 prebuilt buildings, streets, sidewalks, decals, props). License kept in `library/assets/3d/quaternius/downtown-city-megakit/License_Standard.txt`.
- Kenney (kenney.nl, CC0 1.0, downloaded 2026-11-18): Furniture Kit, Car Kit (3.1), City Kit Commercial (2.1), City Kit Suburban (2.0), City Kit Roads, City Kit Industrial (2.0). Each `License.txt` is kept in `library/assets/3d/kenney/<kit>/`.
Runtime libraries: three.js r170 (MIT) and puppeteer-core 23 (Apache-2.0), installed via npm.

## Audio analysis (tools/py/audio_analysis.py), added 2026-11-18
Python libraries used at runtime, installed with pip; none of their code is vendored into this folder:
- beat_this 1.1.0 (CPJKU, MIT). Model checkpoint `final0` (77 MB) is downloaded on first use to `~/.cache/torch/hub/checkpoints/`. Paper: Foscarin, Schlüter, Widmer, "Beat this! Accurate beat tracking without DBN postprocessing", ISMIR 2024.
- librosa 1.0.1 (ISC).
- aubio 0.4.9 (GPL-3.0), built locally from the PyPI source. It is used only as a separate library call; no aubio code is included in this repository.
- demucs 4.1.0 (Meta, MIT), htdemucs model, used optionally for the drum stem.
- FFmpeg / ffprobe (LGPL/GPL build from WinGet): decoding and EBU R128 loudness.
- Krumhansl–Kessler key profiles (published values; Krumhansl 1990).
Evaluated and not installed: Essentia (AGPL-3.0; no Windows wheels for Python 3.13), madmom (no Python 3.13 wheels), Sonic Visualiser (optional GUI; beat_timestamps.csv imports as a time-instants layer).

## Lemo-Opuscar (Watercolor Brush style), added 2026-11-27
Source: https://github.com/lemomo-ai/lemo-opuscar (commit 439b98a, sparse clone in `library/third_party/lemo-opuscar/`, untouched). Lemo-Opuscar by Lemomo (LemoLab), © 2026 SecondFirst Pty Ltd.
- Code (MIT, `LICENSES/MIT.txt`): the stroke engine `styles/watercolor/demo/engine.js` is ported to `library/assets/watercolor-kit/brush.mjs` (changed: ES module, no fixed canvas size, engine offscreen canvas, seeded RNG scoped to the kit).
- Docs (CC BY-NC 4.0, plus the library's additional permission to adapt the docs to make your own films): `styles/watercolor/STYLE.md` is adapted into `.claude/skills/style-watercolor/SKILL.md` (changed: condensed, mapped to OmniClaude's engine and transitions). The adapted text is for making reels here and is not redistributed or sold.
- Not used: the library's renderer (headless Chromium), its Kokoro voice tier, the demo film's story, shots, props, map data, music and fonts.
- Films made with the style carry no LemoLab credit (their LICENSE, "Films you make").

## Downloaded 2026-11-28 (vendor/github/, MIT unless noted)
- Jakeschincariol/instagram-agent-skill (MIT): ig-reel, ig-caption, ig-human copied to .claude/skills/ with local path edits.
- coreyhaines31/marketingskills (MIT): social (references pruned to short-form-video.md, platforms.md) and marketing-psychology copied to .claude/skills/.
- remocn/remocn (MIT, Copyright (c) 2026 Remocn): read-only technique reference (skill remocn-transition-port); no Remotion code installed or run. Ported 2026-11-28 into engine/lib/transitions.mjs as the **ink_bloom** transition (with helpers satN, farCorner, blotPath): the reveal math was rewritten for the canvas engine (seeded RNG, pure function of frame, 1080×1920 design px). License text: vendor/github/remocn-remocn/LICENSE (MIT text above).
- anthropics/skills: cloned for reference; nothing installed (its relevant skills already ship built in).

## Downloaded 2026-11-29 (vendor/github/, read-only; catalog in skill reference-repos)
- patch-gg/pixelfx (MIT, Copyright (c) 2026 Patch, Copyright (c) 2026 Hugo Duprez; parts adapted from Sprite Fusion VFX and rehan-remade/hollow-crown, both MIT): runtime copied to library/assets/third_party/pixelfx/src with LICENSE and NOTICE.md; pre-rendered sprite sheets in library/assets/third_party/pixelfx/sheets; bridge library/assets/pixel-kit/pixelfx.mjs. The Patch Pixel font (gallery/fonts) is not covered by MIT and is not used.
- mrdoob/three.js (MIT): sparse clone (src, examples/jsm, manual) as source reference for engine3d.
- pmndrs/react-postprocessing (MIT), pmndrs/react-three-rapier (MIT): technique reference only; React/R3F not installed.
- librosa/librosa (ISC): source reference for py/audio_analysis.py (the package itself is installed via pip).
- Vincentwei1021/video-shotcraft (Apache-2.0): shot recipe cards read as technique reference; Remotion code not run. NOTICE: Apache-2.0 requires keeping its LICENSE with any copied file; nothing has been copied.
- JohnHeibel/ClaudeAnimationBase (MIT): ANIMATION_GUIDE.md read as technique reference; its Clawd character is not used.
- yihui-dev/awesome-opus5-5-videos (MIT): prompt collection for idea mining.
- joeseesun/opus-video-prompts (no license, all rights reserved): read for ideas only; no text copied.
- ahujasid/mcp-for-blender (MIT): MCP server installed into the project venv .venv-blender (mcp-for-blender 2.3.4) and registered in .mcp.json as `blender` (telemetry off); Blender addon installed in the user's Blender 5.3 addons folder. Local addition: .venv-blender/Lib/site-packages/blender_mcp/config.py, a stub written 2026-11-29 because the package ships without it (telemetry always off).

- `library/fonts/Outfit-Bold.ttf`: Outfit (Bold), SIL Open Font License 1.1 (`library/fonts/Outfit-OFL.txt`); copied from vendor/github/anthropics-skills canvas-fonts for reel captions (2026-11-30).

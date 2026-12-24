# OmniClaude art styles
Each picture is a real frame rendered by the OmniClaude engine (`node tools/style-samples.mjs` regenerates them), so it shows what a reel will actually look like. All six use the same subject for easy comparison. `gallery.png` shows all six side by side.

| Style (say this name) | Picture | Engine fit | Best for | Cost |
|---|---|---|---|---|
| **flat-vector** | flat-vector.png | ★★★★★ | explainers, facts, history, everyday stories, kinetic text | lowest |
| **neon-glow** | neon-glow.png | ★★★★★ | science, tech, space, faith/"divine" moments, night, hype edits | low |
| **paper-cutout** | paper-cutout.png | ★★★★☆ | Bible and folk stories, children's tales, history, cozy topics | medium |
| **ink-storybook** | ink-storybook.png | ★★★★☆ | epic, tragic or mythic stories (best fit for Samson-type stories) | medium |
| **pixel-art** | pixel-art.png | ★★★★☆ | gaming, retro, memes, nostalgia, comedy | low |
| **voxel-2-5d** | voxel-2-5d.png | ★★☆☆☆ | only for continuity with the Samson/voxel series | highest |

## How to start a reel
```
/reel <your story or concept> — style: ink-storybook
```
Optional extras in the same message: music file path, voice (Gemini) or no voice, length (default 25–40 s), a reference video.
OmniClaude asks one round of questions if anything is unclear, shows you the script once for approval, then produces the MP4.

**Pixel art has six sub-styles** (cinematic 16-bit, isometric, atmospheric dark, hand-crafted expressive, parallax environments, HD painterly): see `library/styles/pixel/README.md` and `library/styles/pixel/gallery.png`. Say e.g. `style: pixel-art / atmospheric-dark`.

Playbooks for each style live in `.claude/skills/style-<name>/SKILL.md`, and each skill folder has a copy of its reference picture.

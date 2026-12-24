# OmniClaude

An AI animation studio that turns a topic into a finished vertical video. A director agent runs nine specialist agents in [Claude Code](https://claude.com/claude-code), a custom JavaScript engine draws every frame, and automated checks decide what is good enough to ship.

![Clips from three finished reels: a stable in Bethlehem, a man beside a pool, and a frightened king](docs/media/reels.gif)

I have made more than 20 finished reels with this pipeline. Here is a full one, 55 seconds with sound:

https://github.com/user-attachments/assets/79033150-0e40-4131-9a06-8a35a9888cee

No video model generates the footage. The agents write scenes, camera moves and acting as code and data, so every frame can be inspected, corrected and rendered again exactly the same way.

## How a reel gets made

```mermaid
flowchart TD
    A[Topic] --> B[Script]
    B --> C{I approve<br/>the script}
    C --> D[Art direction]
    D --> E[Storyboard and camera]
    E --> F[Key frames]
    F --> G{I approve<br/>the look}
    G --> H[Animation, lighting and sound]
    H --> I[Render and automated checks]
    I --> J[QA agent scores the reel]
    J -->|Below the bar| H
    J -->|Passes| K[Final video]
```

I make two decisions per reel: the script, and a sheet of key frames before the expensive animation work starts. Changing direction at that point is cheap.

![Eight key frames from one reel, shown for approval before animation](docs/media/keyframes.jpg)

## The team

The director briefs each specialist and reviews the result. Specialists never talk to each other. They hand work over through files, so any stage can be stopped, resumed or redone on its own.

| Agent | Job |
|---|---|
| [Screenwriter](.claude/agents/screenwriter.md) | Hook, story and spoken lines |
| [Art director](.claude/agents/art-director.md) | Palette, type, characters and assets |
| [Storyboard](.claude/agents/storyboard.md) | Shots, transitions and the event timeline |
| [Cinematographer](.claude/agents/cinematographer.md) | Framing and camera moves |
| [Animation engineer](.claude/agents/animation-engineer.md) | Scene code, motion and acting |
| [VFX and lighting](.claude/agents/vfx-lighting.md) | Light, atmosphere and effects |
| [Sound composer](.claude/agents/sound-composer.md) | Music, sound effects and the mix |
| [QA](.claude/agents/qa.md) | Scores the reel and lists defects, but cannot edit it |
| [Editor](.claude/agents/editor.md) | Backup for assembly, which a script normally handles |

They share 35 [skills](.claude/skills): short playbooks on topics such as camera language, captions and mixing. Many came from mistakes on earlier reels, which are written up in [`library/lessons`](library/lessons).

## What I built around the agents

- **A deterministic renderer.** Each frame depends only on its frame number, so rendering frame 500 alone gives the same picture as rendering the whole video. Finished segments are cached, and an edit re-renders only what it affects.
- **One timeline for picture and sound.** A visual hit and its sound effect come from the same event, which keeps them on the same frame.
- **Checks that cost no tokens.** Scripts measure loudness, clipping, sync, frozen frames, caption contrast and safe margins, and compare the recorded voice with the script. Agents are used for judgment, not for things code can measure.
- **A quality bar that can say no.** QA must cite a frame or a time for each score. A reel needs at least 8.0 overall, and 8.0 each for the hook, transitions and sound. Anything lower goes back for one revision round, and then to me.
- **2D and 3D in one pipeline.** The 2D engine draws on a canvas. The 3D path renders three.js scenes in a local Chrome and feeds them into the same timeline, captions and mix.

![Six of the art styles the engine can draw](docs/media/styles.jpg)

## Try the engine

The included six-second demo needs no API key and no AI. It runs the real path: mix the sound, render, check and make review sheets.

You need [Node.js](https://nodejs.org/) 20 or later and [FFmpeg](https://ffmpeg.org/) on your PATH. I develop and test on Windows 11.

```sh
git clone https://github.com/shirachi/OmniClaude.git
cd OmniClaude
npm install
npm run demo
```

The video is saved to `reels/demo/renders/preview.mp4`, with the check results in `reels/demo/qa/`. Run `npm run demo:final` for the 1080 × 1920 version.

<img src="docs/media/demo.gif" width="200" alt="The demo reel: a spark becomes a star, then a sunrise">

Try changing a color in [`style.json`](reels/demo/bible/style.json) or a shot in [`scenes`](reels/demo/scenes), then run it again.

### Run the whole studio

Open the folder in Claude Code and type `/reel <topic>`. The agents work from [`CLAUDE.md`](CLAUDE.md) and [`docs/contracts.md`](docs/contracts.md). Voice and music use Google's Gemini TTS and Lyria, which need a `GEMINI_API_KEY` environment variable and paid credit. The voice checks also need Python with `faster-whisper`.

This repository holds the pipeline, not my full asset library. The character art, 3D model packs and sound packs are left out, so the 3D styles in the clips above will not run from a fresh clone.

## Find your way around

| Folder | What is inside |
|---|---|
| [`.claude`](.claude) | Agents, commands and skills |
| [`engine`](engine) | 2D renderer, transitions, effects, captions and audio mixer |
| [`engine3d`](engine3d) | three.js renderer |
| [`tools`](tools) | Checks, review sheets, voice, music and export scripts |
| [`library`](library) | Craft guides, style references, reusable sets and lessons |
| [`docs`](docs) | The contracts between stages and the engine spec |
| [`reels/demo`](reels/demo) | The runnable example |

## Tech

Claude Code · Node.js · Canvas · three.js · FFmpeg · Python · Gemini TTS · Lyria

Credits for adapted guides and libraries are in [`THIRD_PARTY_NOTICES.md`](library/THIRD_PARTY_NOTICES.md).

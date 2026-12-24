---
name: pro-usage-saver
description: Playbook for keeping a reel inside Claude Pro session and weekly limits — where tokens actually went on samson-story and how to cut them.
---
# Pro usage saver
## Where 1.06M tokens went on samson-story
S4 engineers 70% · art + storyboard 18% · QA + revisions 17% · Director context the rest. Rendering cost 0.

## Biggest savings, in order
1. **Fewer, smarter engineers.** Scene modules (not shot modules), 2–3 scenes each, a separate agent for the set piece. A turn-cap failure costs a second agent's full context.
2. **Cap image reads.** Engineers ≤3 sheet views, QA 8, Director 1 recheck sheet. Each image is roughly 1.5–2k tokens, and re-reading context around it multiplies that.
3. **Fresh agents for revisions** (skill `revision-batching`). Never resume a >60k-context agent for a small fix.
4. **Director discipline.** Never read source, full JSON or full logs. Use `node -e` one-liners that print 1–3 numbers. `tail -n 15` only.
5. **Sonnet everywhere except screenwriter and storyboard.** Don't use Opus for the Director on long reels (`/model sonnet`).
6. **Background waits.** TTS quota resets and long renders run as background jobs. No polling turns.
7. **Short reels by default** (25–40 s). Tokens scale with seconds of animation (~12k per second on samson).
8. **Reuse.** Copy assets and helpers from earlier reels and library/ before drawing new ones (e.g. voxel characters from reels/samson-story/assets).

## Stage boundaries are safe stops
After each stage: `node tools/budget.mjs`, update state.json next_action, and run `/compact` at S3 and S5. When the usage limit hits, `/resume <slug>` continues from state.json.

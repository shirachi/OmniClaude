---
name: reel-intake-feasibility
description: Run before any spend on a new reel brief. Checks the brief against what OmniClaude can actually do and asks the user every blocking question in ONE round.
---
# Reel intake feasibility (S0, ≤15k tokens)
Lesson from samson-story: blockers (3D reference, robotic voices, drop timing, 88 s length) surfaced one by one and cost extra turns.

## Steps (zero-token checks first)
1. List the inputs the brief names, then confirm each exists (`ls`, path checks). Missing file = blocker.
2. Reference video → run skill `reference-study`. Decide the style family with skill `style-picker`.
3. Music → `node tools/music-analyze.mjs <file> --slug <slug> --cue <brief cue seconds>`. If the brief's cue is more than 3 frames from a real transient, that is a question for the user.
4. Voices → is GEMINI_API_KEY in the Windows user env? (check names only). If not, give the setup steps (skill `gemini-tts-voices`).
5. Length → reels over 45 s will exceed the default budget. Estimate tokens at ~12k per second of reel and compare with config/budget.json.
6. Ask ONE AskUserQuestion with up to 4 questions: style family, voice source, sync point, budget. Put the recommended option first.

## Output
brief.md (≤200 words) records the decisions. state.json notes the deviations from the brief, and next_action is filled in.
Never start S2 until the style family and the voice plan are settled.

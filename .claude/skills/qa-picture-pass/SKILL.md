---
name: qa-picture-pass
description: How QA is run cheaply — tier0 data plus at most 8 still sheets, an early picture pass, and Director recheck sheets instead of full re-scores.
---
# QA picture pass
QA never watches the video and never makes the engine re-render everything to "improve" it. It is:
1. **tier0 (0 tokens):** spec, freezes, black frame 0, loudness, clipping, event sync for all events, layout and contrast, loop seam.
2. **One QA agent pass (~30–40k tokens):** reads tier0.json + exactly 8 images: contact (24 frames), hook (frames 0–90), and 6 strips of the transitions that carry story weight.
3. **A defect list** routed to owners: `ID | sev | frames | owner | fix ≤25 words`.

## Timing
Run the picture pass as soon as S4 renders, BEFORE VO lands (samson: the revisions overlapped the TTS quota wait).
Exclude what isn't in yet (captions, VO) and re-check loudness after VO. LRA dropped from 8.8 to 2.3 once narration filled the quiet parts.

## Recheck (no second QA agent)
After revisions the Director renders ONE sheet of the defect frames (`--frames …12 frames… --out recheck`) and views it once. Re-run tier0. A full QA re-score only when the user wants a scored ship decision.

Before listing a caption-over-face or small-detail defect seen on a 270×480 tile, confirm it on a full-size frame (`ffmpeg -i renders/preview.mp4 -vf "select='eq(n\,F)'" -frames:v 1`). just-listen N01 was marked unconfirmed for a whole pass.

## Owner routing
Scene look or flash → owning engineer · asset proportions, hair or eye states → art-director · transition mechanics (card borders, seams) → Director/engine · loudness → sound-composer · timeline structure → storyboard.

## Beat strips (bruised-reed)
Alongside the 8 sheets, the Director renders one 2-frame strip per emotional beat (`node tools/sheet.mjs <slug> --frames a,a+2,... --out beat_<name>`, ~16 frames) and counts it toward QA's image budget; QA caps the motion score of any beat without a strip at 7.

## Brief notes (2026-12-11)
- State the ship bar in the brief: weighted 8.0 overall, hook, transitions and sound each 8.0, no sev-1/2 (user rule 2026-12-18; CLAUDE.md and docs/contracts.md agree).
- QA has 15 turns: ask for the report by turn 12. If Write refuses, the report comes back in the reply and the Director saves it.
- Say "temp files inside OmniClaude only".

**Bearded characters never show a mouth (user rule 2026-12-15).** Check every bearded close-up and speaking shot: any mouth, teeth or lips on a beard is a sev 2 defect.

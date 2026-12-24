---
name: emotional-review
description: The Emotional Impact Reviewer — scores a finished preview on 8 emotional criteria (clarity, believability, empathy, progression, pacing, cinematic execution, sound-picture sync, ending) with timestamp evidence. Run inside the QA pass (S6) and on the final; also when the user asks whether a reel "lands" emotionally.
---
# Emotional review
Part of the QA agent's pass, not a separate agent. It reuses the images QA already has (contact sheet, hook strip, the 2-frame beat strips from `qa-picture-pass`), so it costs no extra images. Its result is the rubric category **Emotional impact** (docs/contracts.md).

## Inputs (data first, zero tokens)
1. `node tools/lint-emotion.mjs <slug>`: the planned arc (INFO line), and any WARN the Director has not justified.
2. script.json `through_line` and `beats[].emotion` (what each beat is meant to make the viewer feel); timeline `shots[].performance`; audio/score.json sections and ambience; qa/sync/sync_map.json silences and peaks.
3. Images: the beat strips for every emotional beat (peak, turning points, reactions), the contact sheet and the hook strip. A beat without a strip is unverified: cap its criteria at 7 and say so.

## Two passes over the same images
- **Sound off (always, it's how most viewers start):** from the pictures alone, can you tell who wants what, what is in the way, and how it changes? Are faces, eyes, hands and posture doing the work, or only captions?
- **Sound on (from data):** do silences, breaths, heartbeats, ambience changes and the music's loudest section fall where the arc needs them? QA cannot hear tone, voice performance or musical feeling: list those for the user's ears instead of scoring them above 8.

## The 8 criteria (0–10 each, every score cites a time or frame)
| # | criterion | 9–10 looks like | ≤6 looks like |
|---|---|---|---|
| 1 | Emotional clarity | each beat's planned `feel` reads from a still strip without the caption | feelings only stated in captions; ambiguous faces |
| 2 | Character believability | acting scale ≥4: eye life, breath, hesitation, contradiction, reactions during events, consistent profile | indicating, dead eyes, synced blinks, states resetting |
| 3 | Audience empathy | want and a small human behavior shown before danger; vulnerability; the viewer knows more (suspense) | danger before we care; a hero with nothing at stake |
| 4 | Emotional progression | every beat turns its value; one through-line; the motif changes state ≥3 times | flat beats, exposition, a motif shown once |
| 5 | Pacing | one peak at 65–90%, rests before it, the peak read held long enough, a held beat before the hit | all beats equally loud; peak rushed or early |
| 6 | Cinematic execution | shot size, camera, light, color and space each match the beat's feel (emotion.md §4); stillest frame before the hit | moves with no emotional reason; same framing for every feeling |
| 7 | Sound and visual synchronization | silence, breath and music peaks land on the arc's turns; sound bridges cuts; reactions have sound | music under every frame; the loudest music off the peak; breath with no visible chest move |
| 8 | Strength of the ending | the belief breaks or the want resolves; resolution short; the last image echoes the first with new meaning | ends on information; too long, too neat or too sudden |

Category score = the mean of the 8, rounded down to 0.5. A score ≥9 needs evidence on every criterion; any criterion with no evidence caps the category at 8.

## Report format (inside qa/report.md, under its own heading)
```
## Emotional impact: 8.5
| # | criterion | score | evidence |
| 1 | clarity | 9 | b4 dread reads with captions hidden: frozen hands f198, light shrinking f180–222 (beat_b4 strip) |
...
Strongest moment: f226–248, the held breath releases as dawn breaks (beat_b5).
Weakest moment: f60–90, hope is in the caption only; face stays neutral (beat_b2 strip).
For your ears: VO warmth on line n04; whether the drone at f180 feels threatening or just loud.
```
Defects use the normal format (`ID | sev | frames | owner | fix ≤25 words`). Typical owners: screenwriter (arc, want, ending), storyboard (performance tracks, reactions, stillness), cinematographer (shot size, moves), vfx-lighting (light and color arc), animation-engineer (eyes, breath, hesitation), sound-composer (silence, ambience, breath placement).

## Rules
- No generic praise. "Emotional and moving" is not evidence; a frame number and what is visible in it is.
- Judge the viewer's experience, not the plan: if the plan says dread but the strip shows a neutral face in a bright frame, it fails clarity no matter what script.json says.
- Name the single strongest and weakest moment every time; the weakest one becomes the first revision candidate.

**Bearded characters never show a mouth (user rule 2026-12-15).** Don't mark down a bearded character for a missing mouth. A mouth drawn on a beard is a sev 2 defect.

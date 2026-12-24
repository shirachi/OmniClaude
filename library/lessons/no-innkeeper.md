# no-innkeeper (voxel-chibi, 55 s, approved 2026-12-18 at QA 7.9)

What cost time, and what to do next time:
- **Camera eases came back at QA.** The shot plan asked for "short camera steps" (0.4 s window cuts) and quick pushes, against the user's rule (eases at least 1.5 s). Write the 45 f minimum into the shot plan and the first engineer brief, and run `lint-chibi-motion` before the first full render.
- **A slower ease breaks framing.** Each 45 f stretch moved heads to the frame edge (s06, s08) or made the subject small (s20). After any camera change, look at 5 frames of the move, not just start and end.
- **Title over caption.** A title card in the middle of a spoken line needs its caption cut first: end the line caption on the last word spoken before the title.
- **Dissolve into text.** Readable text ghosts over the shot before it. Start the page blank and fade the ink in after the dissolve.
- **Night moods tint the cards.** Faces went lavender in jerusalemNight. Raise and warm `card` and check next to the neighbouring shot.
- **Gemini 3.8 TTS read comma-separated directions aloud.** Keep the direction to one short phrase.
- **De-ess:** the takes were about 6 dB hotter in sibilance than peter-breakfast; check `harsh_check.py` p99 (aim about -22) before mixing.
- **QA agent:** 15 turns is tight. Tell it to write the report by turn 10.

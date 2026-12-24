---
name: reference-study
description: Study a user-supplied reference video cheaply (stats + one contact sheet) and extract a design lock without watching it frame by frame.
---
# Reference study (≤8k tokens)
1. Stats (zero tokens): `node tools/ref-stats.mjs "<file>"`. Records resolution, fps, LUFS, true peak and hard-cut count.
2. One contact sheet (8 frames, 1 image read). Run `ffmpeg -i "<file>" -vf "fps=1/8,scale=270:480,tile=4x2" -frames:v 1 references/<name>_sheet.png`. Use `engine/lib/paths.mjs` ffmpegPath() if ffmpeg isn't on PATH.
3. View the sheet ONCE and write `references/<name>_lock.md` (≤12 lines) covering:
   - rendering family (true 3D, flat vector, pixel...), and whether the 2D engine can match it (see skill `style-picker`)
   - head:body ratio, eye size, outline, palette (5–7 hex values), lighting mood
   - caption style (case, color, stroke/plate, keyword color, y position)
   - camera grammar (static two-shots, pushes, cut rate)
4. Copy the sheet into reels/<slug>/qa/sheets/reference_sheet.png for the art-director and QA.

Rules: technique study only. Never copy the reference's characters, brand marks or layouts unless the user owns them and asks for continuity.
If the reference is true 3D, tell the user before S2 that the 2D engine will only imitate it (samson lesson).

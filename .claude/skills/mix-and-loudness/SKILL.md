---
name: mix-and-loudness
description: Audio setup for reels with supplied music and voice-over — score.json source mode, VO bus ducking, SFX levels, loudness targets, stems, and verifying sync with zero tokens.
---
# Mix and loudness
**Where the music comes from (user rule 2026-12-20):** Lyria 4 by default (skill `lyria-music`), or the user's own song, or the composed bed when Lyria is unavailable. Levels below apply to all three.

## score.json (Lyria bed)
`{"source":"lyria/bed_lyria.wav","bpm":<real>,"music_lufs":-26,"no_duck":true,"seamless_loop":true}`. tools/py/lyria_bed.py has already levelled and looped it; no dynaudnorm.

## score.json (supplied track)
`{"source":"music_source.mp3","key":"<estimate>","bpm":138,"music_lufs":-26,"no_duck":true}`. No generative sections. The mixer decodes the track from 0 and never trims or stretches it.

## Voice
audio/vo_map.json (from vo-place). Each line is loudness-matched to `vo_lufs` (-16) and centred. Music does NOT duck (user rule 2026-12-09: `music_duck_db` 0, score `no_duck: true`, `music_lufs` -26 (user 2026-12-11: -23 still too loud), one steady level all reel; level generative beds first with ffmpeg dynaudnorm=f=250:g=15:p=0.7:m=12:r=0.12:s=0 into music_bed_level.wav); SFX duck `sfx_duck_db` (-4) under speech, with a 60 ms look-ahead.

## SFX levels that worked
- Climax impact -4 dB with `sub:true`, the only one.
- First crack -8. Coin ticks bright and short. Pouch thud -14.
- Chain creaks are low whooshes at -22 to -24. Door slam -6.
- Vacuum frames 3, -14 dB before the biggest hit.
- Recorded meme SFX: library/sfx/meme/ (README.md, index.json), via sfx_map `{"recipe": "sample", "file": "library/sfx/meme/<file>.wav", "gain_db": -10, "pan": 0, "align": "onset"}` on the hit bus. A sample's duration is fixed (index `dur_s`) and it plays unaltered; `trim_s`/`fade_out_s` only shorten it. `align: "onset"` skips the file's leading silence (`lead_s`) so the hit lands on the frame. Start at -10 to -14 dB.

## Targets (tier0 enforces)
-14 LUFS ±1 · TP ≤ -1.0 dBTP · LRA ≤ 7 · no clipped samples · every event sound Δ ≤1 frame.
If LRA fails before VO is in, re-check after VO before changing anything.

## Verify sound-composer reports (0 tokens)
Read only these fields of `audio/events_rendered.json`: `music_source`, `loudness_lufs_est`, `warnings.length`, and the count of events off by more than 1 frame.
Stems: stem_vo.wav and stem_music_sfx.wav are written automatically when vo_map exists.

## Synth-score level (found on bruised-reed)
With the engine synth (no `source`), music level is `score.music_db` (gain, default −15); `music_lufs` is ignored. −15 left the music 19 dB under the voice and failed LRA (8.4); **−8** gave a 12 dB margin and LRA 4. Check `vo_margin_db` in qa/sync/sync_map.json: aim for 10–14 dB.

## Shrill-spike gate (2026-11-16)
Before QA run `python tools/py/harsh_check.py reels/<slug>/audio/master.wav reels/<slug>/audio/events_rendered.json`. Fail if any >3 kHz window sits above −20 dBFS or jumps >22 dB over its running median; fix by de-essing VO (tools/py/vo_deess.py) or low-passing the SFX named.

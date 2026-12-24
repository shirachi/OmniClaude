---
name: lyria-music
description: Make a reel's background music with Google Lyria 4 (the default since 2026-12-20), timed to the story, fitted to the exact length, looped and levelled; falls back to the in-house composed bed when Lyria has no credit or is down. Use at S4 whenever a reel needs music and the user did not supply a song, when music must be replaced, or when a reel's length changed and its bed must be refitted.
---
# Lyria music

**Rule (user, 2026-12-20):** every reel gets its music from **Lyria 4** (`lyria-4`). If it is unavailable (no credit or quota, no access, service down), make the music the old way (Fallback). Don't step down to another Lyria model unless the user asks. A song the user supplies always wins.

## Steps
1. **Facts first.** Read the frames, the beat times and `emotion.feel` in script.json, and the frame of the one big moment (the drop or swell named at the script checkpoint). Wait until the voice is placed and the length is final.
2. **Pick a tempo that puts the big moment on a bar line.** With T = length in seconds and H = the moment in seconds, look for whole numbers h/n close to H/T (n = bars in the reel). Bar length = T/n, BPM = 240 x n/T. Keep 70-125 BPM; a slow BPM with sixteenth notes still feels quick. Examples from 2026-12-20:

   | reel | T | moment | bars | BPM |
   |---|---|---|---|---|
   | win-no-ending | 51.27 s | 43.5 s | 22 of 26 | 121.7 |
   | rowed-wrong-way | 54.0 s | 35.1 s | 13 of 20 | 88.9 |
   | half-a-coat | 56.27 s | 39.7 s | 12 of 17 | 72.5 |
   | rock-tested-bible | 59.0 s | 33.0 s | 14 of 25 | 101.7 |
   | name-under-stairs | 57.77 s | 37.4 s | 11 of 17 | 70.6 |

3. **A new sound every reel (user rule 2026-12-21: "they all kinda sound the same").** Before writing, list the genres of the last few reels' prompts (`reels/*/audio/lyria/prompt_*.txt`) and pick a clearly different genre, instrument set and groove that still fits this story: e.g. lo-fi hip-hop, acoustic folk, cinematic synth, Middle-Eastern groove, world percussion, small-group jazz, Tudor lute consort, ticking thriller pulse. Strings + harp + lyre is no longer the default; use it only when nothing else fits and the last reels didn't.
3. **Write the prompt** to `audio/lyria/prompt_a.txt` (copy the structure of one of those reels' prompts, not its instruments). It needs:
   - "Instrumental only, no vocals, no singing, no voices", and "keep the middle of the sound open: no busy lead melody", because a narrator talks over it.
   - exact BPM, 4/4, bar length in seconds, number of bars, key, and the instruments of the place and period.
   - the story in one sentence, then one line per section: `[Bars 5-8, 0:09.4 - 0:18.9] Mood. What plays.`
   - sections of 2, 4 or 8 bars. Timestamps alone drift 1-2 s; **bar numbers are what it follows**.
   - the thin section before the big moment ("drums out, never silent") and "Exactly on beat 1 of bar N ...".
   - 3-4 extra bars at the end where the opening returns "and simply keeps going. No ending, no final chord, no fade out". The loop is cut from these.
   - No artist or song names.
4. **Generate:** `node tools/lyria.mjs --prompt reels/<slug>/audio/lyria/prompt_a.txt --out reels/<slug>/audio/lyria/take_a --takes 2`. It takes about a minute, and takes differ a lot, so make 2, measure them, and make a third only if neither fits. **Never more than 3 takes per reel in total, all prompts together (user rule 2026-12-20: save credits);** the tool refuses a fourth. Get the prompt and tempo right first, and fix small misses with `plan`, `hit` and `lift` instead of a new take. If none of the 3 works, use the best one or ask the user. Exit 0 = got music, 2 = prompt refused (change it), 3 = unavailable (Fallback).
5. **Measure:** `python tools/py/lyria_bed.py measure <sheet.png> --bpm <bpm> --marks <moment s>,<other s> <takes>`. Pick the take whose loudness and brightness drop before the big moment and jump on its bar, whose opening returns at the end, and with no near-silent stretch. Look at the sheet: red numbers are bars. If the takes start with silence, the printed "beat 0" can be a beat early; set `t0` to the first real downbeat.
6. **Fit:** write `audio/lyria/bed.json` (fields are at the top of the tool) and run `python tools/py/lyria_bed.py fit <bed.json>`. `plan` drops or reorders whole bars, `hit` pins the moment to its frame, `soft` holds down booms in a quiet scene, `lift` fills spots where the music nearly stops, `keep_dips` allows a small dip. Want: stretch under 2 %, spread under about 2.5 dB, loop step no bigger than typical.
7. **Use it:** back up the old bed, then set `score.json` `"source": "lyria/bed_lyria.wav"`, `"music_lufs": -26`, `"no_duck": true`, `"seamless_loop": true`, the real `bpm`, and `source_note` (model, take, prompt). Run `node engine/audio/mix.mjs <slug>`. Move any music-only timeline events (drums back, drop) onto the bar, in the storyboard generator too.
8. **Check:** voice at least 5 dB over music on every line (most 8-12), no 0.3 s stretch of stem_music.wav more than about 12 dB under its median (add a `lift`), tier0 `music-continuous`, loudness -14 LUFS. **Claude can't hear music:** say so, and ask the user to judge the feel.

If the length changes later, don't regenerate: edit `frames`, `bars` or `plan` in bed.json and fit again. Regenerate only if the stretch passes 4 %.

## Fallback (exit code 3)
Compose the bed the way reels did before 2026-12-20: engine synth layers through a small script in `audio/src/` (example: `reels/win-no-ending/audio/src/wne-bed.mjs`), levelled into `music_bed_level.wav` as in skill `mix-and-loudness`, same `score.json` keys. Tell the user in one line that Lyria was unavailable and why, and that the music can be swapped later.

## Good to know
- Needs `GEMINI_API_KEY` (paid tier). Output: 48 kHz WAV, about 45 s to 5 min, no length setting (say it in the prompt). It answers slightly differently each time.
- Whisper "hearing" phrases like "Thank you for watching" in a take is its usual mistake on music without speech, not a vocal.
- Every track carries Google's inaudible SynthID watermark, so the reel's AI-generated label stays on. Google's guide doesn't state commercial rights; its Gemini API terms apply.
- Takes, prompts and bed.json stay in `audio/lyria/`; never overwrite a take.

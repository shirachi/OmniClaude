---
name: vo-placement-captions
description: Place voice-over lines on the master clock (anchors, J-cuts, gaps), extend scenes and the reel to fit the voice (never speed it up or slow it down), check placement BEFORE storyboarding, then generate and inject speech-synced captions.
---
# VO placement + captions (0 tokens; tools do the work)
ORDER (samson lesson): music analysis → VO generated + trimmed → placement fit → storyboard. Placing VO after the storyboard caused a 2.75 s overflow at the drop.

## audio/vo_plan.json
```
{"fps":30,"first_start":0.2,"scene_lead":0.05,"gap_line":0.35,"gap_scene":0.55,
 "anchors":{"n18":{"end":69.0},"n19":{"start":72.0}},
 "early":{"b6":0.8,"b7":1.6},          // seconds a scene's first line may start before its cut (J-cut)
 "after_pause":{"n12":0.4},          // extra seconds after a line (added to gap_line; total stays ≤1.0)
 "pauses":{"n20":1.5},               // scripted PAUSE holds only: total silence after that line
 "vo_lufs":-16,"music_duck_db":-7,"sfx_duck_db":-4,
 "highlight":["CONTRACT","BETRAYAL","CASH","CHAINS","TRUST"]}
```
script.json beats carry `"vo": [line ids]`.

## Breathing room between lines (user rule 2026-12-02)
Voice lines are never back to back or crammed. Every gap between two VO lines (so between caption blocks) is **0.3–1.0 s**, chosen by what is happening:
- 0.3–0.4 s: lines inside one quick run of action or a list ("She cooks. She teaches.").
- 0.5–0.7 s: a scene change, a new place or time, a new idea.
- 0.8–1.0 s: after a heavy or emotional line, or just before a reveal or punchline, so it lands.
- Longer silence only for a scripted PAUSE hold, listed in `pauses`.
Split the script into one VO line per sentence (a long sentence may split at a natural comma), so the gap rule applies between every sentence. `vo-place` raises any gap under 0.3 s to 0.3 s and warns on a gap under 0.3 s (forced by an anchor or J-cut) or over 1.0 s that is not in `pauses`. The extra time makes the reel longer; that is expected (length follows the voice). Speaking-rate targets that include pauses (words/s over the whole reel) drop accordingly; the voice itself is never sped up.

## Length follows the voice (user rule 2026-12-02)
The Gemini take is fixed: never speed it up, slow it down or change its pitch, at any timestamp. When a line, or several lines in one window, don't fit, the window grows and the reel gets longer.
- `vo-place` pushes later lines back instead of squeezing them, so `audio/vo_map.json` is the truth for where speech lands. The planned `t` windows in script.json are estimates.
- Size each scene from vo_map: scene end ≥ its last line's `end_s` + 0.35 s, and the reel ends ≥ the last line's `end_s` + 1.5 s.
- Keep the plan's gaps (`gap_line`, `gap_scene`, `after_pause`). Don't shorten pauses, overlap lines or cut words to make room.
- Re-record only for a bad read (wrong words, artifacts, wrong emotion), never to make a line fit.
- Captions follow the real word times (`audio/vo_words.json`). If they exceed `caption_wps_max`, split them into more chunks; never speed up the audio.

## Loop
1. `node tools/vo-place.mjs <slug>`. Exit 2 means warnings.
2. Fix overflow in this order. None of these changes the speaking speed: trim silence at the ends of takes (vo-trim) → allow `early` J-cuts ≤1.6 s → move or drop an anchor (an anchor that can't be met moves later) → extend the scene until its lines fit with their gaps.
3. Extending:
   - Before the storyboard: set the beat's `t` in script.json to its vo_map span plus the 0.35 s tail, shift the later beats, re-run vo-place.
   - After the storyboard (re-record, model switch, late fix): ripple the timeline. Shift every frame field after the insertion point by the same number of frames (shots, captions, events, sync, silence, keyframes, `frames`) and the anchors in vo_plan.json. Extend the affected scene by holding its last idle state or adding a shot; don't time-scale the picture. With a beat grid, extend in whole beats (`beat_frames`) so later hits stay on it. `reels/one-body-one-christ-v2/production/slow20.mjs` shows which timeline fields carry frames. Re-run lint-timeline, caption injection and `finish.mjs`.
   - Supplied song: it is never trimmed, stretched or looped. If the longer voice now outlasts it, tell the user the song's end time against the new runtime before building more. The mixer's "vo runs past the end" warning means `timeline.frames` is too short.
4. Report the final runtime against the planned target. Its output, audio/vo_map.json, drives the mixer (voice bus and ducking).

## Captions
- vo-place writes captions_draft.json: ALL CAPS, ≤5 words per chunk, timed by character share.
- pixel3d style (`bible/style.json` caption.kind = "pixel3d"): vo-place instead writes whole sentence-case lines (≤12 words, split at . ! ?) with a `words` array of per-word frames for karaoke (exact when audio/vo_words.json matches the word count). Keep `words` when injecting, and set `"caption_words_max": 12, "caption_wps_max": 4.0`.
- Highlight only 10–15 story words. Skip names that repeat and common words like GOD.
- Inject them into timeline.captions, set `"caption_wps_max": 4.0`, then run lint.
- If the scene draws an on-screen title, don't duplicate it as a caption at the same moment.
- Keep faces, hands and key props out of the caption band: read it from `bible/style.json` caption (phrase-yellow, updated 2026-12-02: English centre y 1280 at 58 px; no Thai line since 2026-12-13, so the block is ≈ 1240–1320 (≈ 1240–1405 only on a reel the user asks to have Thai) (title and last caption may grow to ≈ 1580); faces above y 1160). The old 1330–1560 band is retired.
- Split captions where the speaker changes: captions-words merged a narrator tail with a character line ("weird noise. Sell it.", just-listen). After injection, scan each caption's `vo` against the next and split at the line boundary.

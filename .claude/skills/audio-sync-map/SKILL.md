---
name: audio-sync-map
description: How Claude "sees" audio — sync-map PNGs (spectrogram, stems, onsets, beat grid, events, VO, captions, motion on one frame axis), the faster-whisper voice check and the librosa beat tracker. Use at intake for supplied music, after every mix, and before scoring sound.
---
# Seeing audio (0 tokens to make, ~1.5k tokens per image viewed)

| When | Command | Read |
|---|---|---|
| Intake, song supplied (first) | `python tools/py/audio_analysis.py <song> --slug <slug> --start <reel start s>` (skill `audio-analysis`) | audio/analysis/analysis_report.md: BPM status, beats, sections, sync points |
| Intake, cue check | `node tools/music-analyze.mjs <song> --slug <slug> --cue <s>` then `python tools/py/beats.py <song> --slug <slug> --start <reel start s>` | music_analysis.json (`drops`, `librosa.beats` with `downbeat`, `strongest_onsets`) |
| Intake, look at the song | `node tools/audio-viz.mjs --file <song> --seconds 90 --out reels/<slug>/qa/sync` | overview.png: where energy rises, drops, quiet dips |
| After TTS | `python tools/py/vo_verify.py <slug>` | vo_words.json: WER per line, missing/extra words (catches directions read aloud, misreads), word times for captions |
| After mix / preview | `node tools/audio-viz.mjs <slug>` (finish.mjs runs it) | qa/sync/sync_map.json first; then ONE strip around the biggest hit |

Reading a strip: yellow ruler ticks = bars, grey = beats. Vertical coloured lines = timeline events (red impact, magenta drop, blue whoosh, white vacuum). A good hard hit has, on the same frame: an ONSET bar, a MOTION spike, and the event line. The vacuum shows as a dark gap in SPECTRUM and a dip in MUSIC just before the drop. VO boxes must not sit on top of the loudest MUSIC bars without a visible duck.

sync_map.json: `weak_hits` = impact/drop/pop events with no clear transient within ±1 frame (fix the SFX or justify as soft); `vo_margin_db` < 3 = voice buried (duck more); `onset_motion_corr` is informative only.

Limits (honest): whisper mishears archaic or unusual words (e.g. "vanisheth") — listen, then set `"accepted": true` on that line in vo_words.json. None of this judges tone, emotion or musical taste: tell the user those still need their ears.
First whisper run downloads the base.en model (~145 MB). faster-whisper's own decoder breaks with av ≥ 19; vo_verify.py decodes with soundfile instead.

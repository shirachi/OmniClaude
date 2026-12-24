---
name: music-sync-analysis
description: Analyse a supplied music track (tempo, beat grid, drops, quiet dips) and lock picture events to its real transients. Use at intake whenever the user supplies music or a sync cue.
---
# Music sync analysis (0 tokens for analysis)
First run skill `audio-analysis` (`python tools/py/audio_analysis.py <song> --slug <slug>`): it is the cross-validated source of truth for BPM, beats, bars and sync points. This tool stays for user cue checks (`--cue`), drops and dips.

Run: `node tools/music-analyze.mjs reels/<slug>/audio/music_source.mp3 --slug <slug> --cue <s1,s2>`

## Read the result
- `bpm`, `beat_frames` (fractional is fine with a supplied track), `beat_phase_s`. Verify the phase: a big drop should sit near an integer beat. Samson: 138 bpm, so beat 160 = 69.565 s = the real slam.
- `cues[].nearest_transient.delta_frames`. If |Δ| > 3, the user's cue is not on the hit. Samson: the brief said 69.0 s, which is a quiet dip, and the slam was 17 frames later.
- `dips`: natural vacuums. Use them as the pre-hit vacuum instead of inventing one.

## Two-event hard sync (proven pattern)
- **Event A at the user's cue frame:** first visible change (hairline crack), impact intensity ~0.7.
- **Event B at the real transient:** the main hit, intensity 1.0, the only `sub:true` impact, with a 3-frame vacuum ending on it.
- Anticipation: a riser starting 45–60 frames before B, and a whoosh 6–12 frames before.
- In the timeline set `"music": {"source": ..., "offset_frames": N}`, `"bpm"`, `"beat_frames"` and `"sync": [{frame, event}]`. lint-timeline enforces sync frames.
- Put the narration line that leads into the hit with an `end` anchor exactly on event A (skill `vo-placement-captions`).
Never trim, stretch, loop or offset the supplied track.

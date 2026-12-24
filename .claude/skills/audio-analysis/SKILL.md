---
name: audio-analysis
description: Measured music analysis for any supplied song — cross-validated BPM and beat timestamps (beat_this + librosa + aubio, Demucs drum stem on disagreement), tempo changes, bars, key, loudness, sections, accents and tiered sync points, written to reels/<slug>/audio/analysis/. Use at intake whenever the user supplies music, before any agent places a cut, camera move, hit or SFX on the music, and whenever BPM, beats, drops or song structure are discussed. Never guess any of these from a waveform, heatmap or spectrogram.
---
# Audio analysis (0 tokens to run; read the report, not the CSVs)

```
python tools/py/audio_analysis.py reels/<slug>/audio/music_source.mp3 --slug <slug> [--start <reel start s>] [--clicks]
```
- Writes `reels/<slug>/audio/analysis/`: `audio_analysis.json`, `analysis_report.md`, `beat_timestamps.csv`, `tempo_timeline.csv`, `energy_timeline.csv`, `waveform.png`, `spectrogram.png`, `beat_grid.png` (+ `beat_clicks.wav` with `--clicks`, `stems/` when Demucs ran).
- `--stems auto` (default) runs the Demucs drum stem only if the methods do not all agree. `always` / `never` force it. Runtime: ~1–2 min per song on CPU, plus ~2–4 min when stems run.
- Self-test after any change to the analyser: `python tools/py/audio_selftest.py` (synthetic tracks with known beats; must print ALL PASS).
- Full docs (install, limits): `docs/audio_analysis.md`. The older `tools/music-analyze.mjs` / `beats.py` stay for cue checks and the sync map; this module is the source of truth for BPM and beats.

## Director: read in this order
1. `analysis_report.md` header table. Check `cross_validation.status`:
   - `agree` or `majority` with confidence ≥ 0.8: use the beat grid.
   - `octave_ambiguity`, `disagree` or `needs_human_check: true`: the report lists both or all readings. Do not pick one silently. Look at `beat_grid.png` (one image), listen to `beat_clicks.wav`, or ask the user which pulse they feel. For a reel, the felt pulse is usually the one at 70–150 BPM.
   - `no_reliable_pulse` (ambient, rubato): no beat grid exists. Sync to `sections`, loudness `hit` / `vacuum` points and VO instead.
2. `tempo.changes` (real tempo changes) versus `metrical_level_switches`: the tracker changed level (half- or double-time) and the music did not. Use `bpm_folded_to_selected`.
3. `beats.gaps`: stretches with no tracked beat. Never extrapolate the grid across a gap without a listen.
4. `time_signature` and `key` are usable only when their status is `reliable`. `uncertain` means hint only.

## A beat is not a cut (tier doctrine)
`sync_points[]` are ranked tiers. Agents choose by story meaning, not by availability:

| Tier | What it is | Typical picture use |
|---|---|---|
| beat (CSV only) | metrical grid | micro motion, caption pops, cursor ticks; never a cut on every beat |
| accent | top 2 % transients | a punch-in, a prop hit, a single SFX |
| hit / vacuum | loudness jump ±6 dB / near-silence | the big reveal, a held breath before it |
| transition | section boundary | scene change, new location, a camera reset |
| emotional_shift | energy or tonal change (heuristic) | performance change, light or colour shift |
| climax | loudest section and its strongest accent | the story's single peak (one per reel) |

Cut on phrases and story beats. Beats and accents decorate inside shots. Times in the JSON are song time; `frame` already adds `--start` and `--fps`.

## Who reads what (paths only in briefs, never pasted values)
| Agent | Reads |
|---|---|
| Director | report header, `cross_validation`, `warnings`, `uncertain_or_unavailable` |
| screenwriter | `sections` (label, start, energy) to place the hook, build and peak |
| storyboard | `sync_points` (transition, hit, climax), `beats.downbeats`, `beats.gaps`; cut frames from `beat_timestamps.csv` `frame` |
| cinematographer | `tempo.beat_period_frames`, downbeats for move windows, the `climax` tier for the biggest camera change |
| animation-engineer | `beat_timestamps.csv` (`frame`, `is_downbeat`) for micro motion; accents for hits |
| sound-composer | `loudness`, `energy_timeline.csv` (gaps for SFX), accents, vacuums; never re-time the song |
| editor | report and `beat_clicks.wav` for a listen check; `--start` must match the timeline's music offset |
| qa | event Δ against `beat_timestamps.csv` / `sync_points`; cites times; states that status and key reliability came from the analyser |

## Limits (say them)
- Essentia is not installed (no Windows wheels; AGPL). Section labels (intro, build, climax, outro) are heuristics from energy and self-similarity. Key is unreliable on drum-heavy or atonal music. x/4 versus x/8 is not measurable.
- Swing, rubato and live tempo drift lower the confidence; the tool reports this and does not hide it. Musical taste and emotion still need the user's ears.

## librosa source
`vendor/github/librosa-librosa/librosa/{beat,onset,segment}.py` explain what the pipeline measures; read them when a result looks wrong, do not swap the pipeline.

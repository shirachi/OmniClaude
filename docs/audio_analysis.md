# Audio analysis module (2026-11-18)

`tools/py/audio_analysis.py` measures a supplied song so no agent has to guess BPM, beats or structure from a picture. It is a separate module: `tools/music-analyze.mjs`, `tools/py/beats.py` and `tools/audio-viz.mjs` are unchanged and still used for cue checks and sync maps. Skill: `.claude/skills/audio-analysis/SKILL.md`.

## Install (Windows 11, Python 3.13, CPU only)
Already present before this module: numpy, scipy, soundfile, librosa 1.0.1, torch 2.8 (CPU), demucs 4.1.0, Pillow, FFmpeg/ffprobe (WinGet).

Added:
```
pip install beat_this                       # MIT; pulls rotary-embedding-torch. Checkpoint final0 (77 MB) downloads on first run to ~/.cache/torch/hub/checkpoints/
```
aubio has no Python 3.13 wheel. Build it with MSVC 2019 Build Tools (already installed here):
```
cmd /c '"C:\Program Files (x86)\Microsoft Visual Studio\2019\BuildTools\VC\Auxiliary\Build\vcvars64.bat" >nul && set DISTUTILS_USE_SDK=1 && pip install aubio'
```
aubio is built without libsndfile, so the analyser feeds it numpy arrays decoded by FFmpeg.

Evaluated and not installed:
| Tool | Why not |
|---|---|
| Essentia (requested as primary) | No Windows wheels for Python 3.13, and no WSL, Docker or conda on this machine. It is AGPL-3.0. The only route is WSL2 (a system change for the user to decide). Its roles are covered here by beat_this (beats/downbeats, state of the art), librosa (tempo, chroma, spectral), aubio (onset-based tracker) and FFmpeg (EBU R128). |
| madmom | No Python 3.13 wheels; abandoned since 2018. beat_this replaces its DBN beat tracker. |
| Sonic Visualiser | Optional GUI. `beat_timestamps.csv` has time in column 1 and imports as a time-instants layer for a manual check. |

Hardware: CPU only. About 1–2 min per 3-min song, plus 2–4 min when Demucs runs. The drum stem is cached in `<out>/stems/`.

## Usage
```
python tools/py/audio_analysis.py reels/<slug>/audio/music_source.mp3 --slug <slug>       # -> reels/<slug>/audio/analysis/
python tools/py/audio_analysis.py <file> --out <dir> [--start S] [--fps 30] [--stems auto|always|never] [--clicks] [--no-neural] [--quiet]
python tools/py/audio_selftest.py                                                           # ground-truth regression test, must print ALL PASS
```
`--start` is the song time at reel frame 0; every `frame` field uses it. `--clicks` writes `beat_clicks.wav` (song plus clicks, accented downbeats) for a listen check.

Outputs: `audio_analysis.json` (everything), `analysis_report.md` (read first), `beat_timestamps.csv`, `tempo_timeline.csv`, `energy_timeline.csv` (10 Hz), `waveform.png`, `spectrogram.png`, `beat_grid.png`.

## Method
1. **Decode:** ffprobe for metadata; FFmpeg decodes to mono f32 at 44.1 kHz and 22.05 kHz.
2. **Three independent beat trackers on the mix:** beat_this (neural, also gives downbeats), the librosa dynamic-programming tracker, and the aubio `default` tracker. Per-method BPM = 60 / trimmed-mean inter-beat interval, which avoids the 20 ms grid quantisation of a median.
3. **Cross-validation:**
   - For every pair, the tempo relation (same, half, double, 3:2, 2:3, triple, third; within 4 %) and the beat F-measure (±70 ms).
   - The largest same-tempo group wins. Inside it, the medoid member (best mean F against the others) is selected. If no member reaches F 0.5, the member whose BPM best fits every method after removing octave and 3:2 factors is selected instead. The rule used is written into the JSON (`selection_rule_used`), and other readings are named in `reason`.
   - Status is one of `agree`, `majority`, `octave_ambiguity`, `disagree`, `no_reliable_pulse` (no pair F ≥ 0.3, or F < 0.4 while the tempi also disagree; tempo, beats and bars are then void) or `single_method`. `needs_human_check` is set unless the status is agree or majority with mean F ≥ 0.8.
   - If the methods do not all agree, the Demucs drum stem is separated and the three trackers run again on it (`@drums`), then the vote is repeated.
   - Disagreements are never resolved silently: all readings stay in `methods` and `pairs`.
4. **Tempo timeline:**
   - Local BPM is computed per beat. Half- and double-time stretches are folded and listed as `metrical_level_switches`, not as tempo changes.
   - Real changes need a sustained shift of more than 6 %.
   - `steady` means the p10–p90 spread of the folded local BPM is under 4 % and there are no changes.
   - `beats.gaps` lists stretches with no tracked beat.
5. **Bars:** the selected beat_this variant's downbeats are mapped onto the selected beats. If that beat_this variant runs at a different metrical level, the time signature is reported as unavailable. The time signature is `reliable` only when ≥80 % of at least 8 bars share the same length.
6. **Key:** Krumhansl–Kessler profiles on the mean CQT chroma of the HPSS harmonic part.
   - reliable: r ≥ 0.7 and margin ≥ 0.05
   - uncertain: r ≥ 0.5
   - otherwise unreliable
   - Downgraded when the percussive share is above 0.6.
7. **Loudness and spectrum:**
   - FFmpeg `ebur128`: integrated LUFS, LRA, true peak, plus momentary and short-term curves at 10 Hz.
   - RMS, centroid, flatness and 5 band energies.
   - Onsets with backtracking; accents are the top 2 % of onsets.
8. **Sections:**
   - Foote checkerboard novelty on beat-synchronous MFCC + chroma + RMS features, with a minimum section length of 8 s and boundaries snapped to downbeats.
   - Similar sections get the same letter.
   - Labels (intro, build, climax, outro, body) come from the energy curve and are heuristic.
9. **Sync points (tiers):** beat, accent, hit/vacuum, transition, emotional_shift, climax. The doctrine "a beat is not a cut" is in the skill.

## Tests (2026-11-18)
### Synthetic ground truth (`python tools/py/audio_selftest.py`, report in `cache/audio_selftest/selftest_report.md`): ALL PASS
| Track | Result |
|---|---|
| electronic_128 (4/4 kick/snare/hat/bass) | 128.01 BPM (0.01 %), beat F 0.995, 4 beats/bar, steady, status agree |
| orchestral_waltz (3/4 strings, timpani, pizzicato, D major) | 90.14 BPM (0.16 %), F 0.992, 3 beats/bar reliable, D major reliable |
| ramp_100_120 (accelerating clicks) | not steady, 3 changes; local BPM 103.4 / 117.5 against truth 103.2 / 117.8; F 1.000 |
| ambient_pad (swelling pads, no pulse) | `no_reliable_pulse`, needs_human_check, pulse clarity 0.0; tempo and beat grid void (no CSV rows, no clicks) |

### Real songs from the project
| Song (style) | Result | Manual check |
|---|---|---|
| moment-vs-eternity (electronic, sidechained; style from the brief) | 148.63 BPM, agree; flagged for a check because method phases differ (F 0.775) | **By eye:** kick notches in a low-passed zoom (0.1 s ticks, 30–34 s and 60–64 s) lie within 20 ms of the detected beats. **Independent count:** a notch detector on the low-passed bass, with intervals rounded to its own median, finds 83 beats from 30.13 to 63.70 s, which gives **148.35 BPM**; the detected beats give 148.39 over the same span. The project's older 149.87 (`music_analysis.json`) and the brief's 150 would need 84 beats there, so they are ruled out. They drift about 18–20 frames per minute. |
| samson-story (phonk, slowed; from the brief) | 137.99 BPM, majority (5 of 6, librosa hears the half at 69.2), confidence 0.84 | By eye: drum-stem kicks in three zoom windows lie within 20 ms of the detected beats. From 60.02 to 113.99 s the grid has 124 beats, every interval 0.40–0.46 s, which gives **137.85 BPM**. The count comes from the detector and is backed by the zoom windows, so it is not fully independent. The beat gap at 43.1–54.8 s (drums out) is listed in `beats.gaps`. |
| chasing-the-wind (phonk, slowed; from the brief) | 160.01 BPM, majority; both beat_this variants hear 80 (half) | Reported as needs_human_check with the half-time reading named. Slowed phonk is often felt at 80, so the Director chooses with the clicks. |
| breath-and-cain ("The Beginning"; tonal and sustained, with low percussion. The cinematic label comes from its spectrogram and is not confirmed) | 104.55 BPM (aubio), majority, needs_human_check; beat_this reads 155.97 (3:2) | Onset-strength zoom (0.1 s ticks, 3 windows): a steady ≈0.19 s subdivision. Three of them give ≈104 BPM and two give ≈156, so this is a **real 3:2 metric ambiguity**, which the report names. The brief's earlier 104.5 agrees with 104.55 and with beat_this ÷ 1.5 = 103.98. The 0.5 % between those two is below what can be read by eye. The time signature is reported as unavailable, because beat_this's downbeats belong to the other metrical level. |
| eternal-word (style not confirmed; it has breaks) | `disagree`, needs_human_check | beat_this@mix shows real tempo steps (IBI 0.76 s → 0.88 s at ~103 s → 1.02 s at ~225 s), so no single global BPM exists. The tool reports the changes and does not pick one silently. |
| **Orchestral (real):** Tchaikovsky, Symphony No. 6, III. Allegro molto vivace (Musopen Symphony, public domain, 9:53) | 140.21 BPM global, all 3 methods agree; flagged because phase F is 0.60; not steady (live tempo 136–145, 8 changes); key **G major, reliable**, which is the movement's real key | Onset-strength zoom, peaks read by eye: 64–66 s gives **143.7** against the tool's local 144.6; 481–486 s (11 beats) gives **138.4** against 136.9. Both are within reading precision. Detected beats lie within 30 ms of the eye-read peaks. The global value is an average of a tempo that really varies, and the report says so. |
| **Ambient (real):** Mesostic, "Careful palindromes (disquiet0344)" (CC0, 9:20, sparse synth) | `no_reliable_pulse`: the trackers give 106.6 / 156.2 / 135.6 BPM and the best beat agreement is F 0.32; tempo, beats and bars are void | By eye (zooms at 30, 150 and 300 s): sparse, irregular peaks with no steady pulse. This is the correct reading. |

## Limitations
- The real test tracks are in `cache/audio_selftest/real/` and come from Wikimedia Commons: the Musopen recording is public domain and the Mesostic track is CC0. Re-run with `python tools/py/audio_analysis.py cache/audio_selftest/real/<file> --out cache/audio_selftest/real_<name>`.
- Live orchestral tempo moves, so the global BPM is an average. Use `tempo_timeline.csv` for local sync.
- Essentia is not available natively (see above).
- Section labels, emotional_shift and climax are heuristics from energy and self-similarity, not musical understanding.
- Key is unreliable on drum-heavy, modal or atonal music; the status says so.
- Beats per bar only; x/4 versus x/8 and compound metres are not measurable.
- beat_this outputs on a 20 ms grid, so single beat times are ±10 ms. BPM comes from many beats and is far more precise.
- Swing, rubato and live tempo drift lower the confidence. Very slow music (<60 BPM) is often reported at double time; check the half value.
- Nothing here judges taste or emotion. The user's ears decide which pulse the picture should follow.

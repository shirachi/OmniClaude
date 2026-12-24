---
name: export-delivery
description: Final export and delivery checks — playback compatibility (bitrate vs H.264 level), file naming, final report — so the delivered MP4 actually plays everywhere.
---
# Export and delivery (S8)
## Samson lesson
The export ran at CRF 17 with no bitrate cap. Grain and fine detail pushed it to 127 Mbps (1.33 GB for 88 s) while the stream was labelled H.264 level 4.0 (max ~25 Mbps). Players choked, and the user reported "no sound" even though the audio was fine (−15 to −20 dB mean).

## Required settings
- 1080x1920, 30 fps CFR, H.264 High, yuv420p. AAC 192k 48 kHz stereo. +faststart. Two-pass loudnorm -14 LUFS, TP -1.5.
- Cap the bitrate: `-maxrate 20M -bufsize 40M` with `-level 4.2` for social uploads (~150–220 MB per 88 s). Use 30M if the user asks for a master.
- Grain amplifies bitrate. Keep global grain ≤0.025.

## Checks (0 tokens)
1. `node tools/tier0.mjs <slug> --final` must PASS.
2. ffprobe `stream=level,bit_rate`. The bitrate must be within the level's limit (4.0 ≤ 25M, 4.2 ≤ 50M, 5.1 ≤ 300M).
3. Audio present: volumedetect on 3 timestamps shows mean > -40 dB.
4. Save as the name the brief asks for (e.g. "samson story.mp4"). Don't leave a 1 GB duplicate. Rename instead of copying.
5. Write final/report.md (≤12 lines): spec, loudness, sync facts, QA status, deviations from the brief.

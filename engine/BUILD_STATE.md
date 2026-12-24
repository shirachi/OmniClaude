# OmniClaude engine build state
- M1-M5: ALL DONE. Phase 2 complete; production available via /reel <topic>.
- Smoke (reels/_smoke): mix, preview, final export, tier0 (preview and --final) all PASS. Cache re-run: 0 segments re-rendered.
- Speed: preview ~30 ms/frame, final ~110 ms/frame (smoke scenes are light; retune on real reels).
- Final spec: 1080x1920 30fps CFR H.264 High yuv420p, AAC 48k stereo, -14.2 LUFS, TP -1.4 dBTP, LRA 2.2.
- Known: final CRF 17 with grain is ~50 MB per 6 s (~66 Mbps). Consider -maxrate/-bufsize in engine/lib/mux.mjs muxLoudnorm for uploads.
- Known: smoke loop seam diff 23% (frame 0 carries an impact flash); real reels should echo frame 0 more closely.
- Convention: shot.changes are shot-local frames (0 = shot start); absolute accepted when shot.start > 0 and all in [start,end].
- npm: @napi-rs/canvas only. ffmpeg found via winget Links path.

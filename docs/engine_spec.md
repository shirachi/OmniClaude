# Engine and tools spec (Phase 2)

Dependencies: Node ≥18; the single npm dependency `@napi-rs/canvas`; ffmpeg + ffprobe on PATH. Everything is ESM (.mjs). Initialize `package.json` in OmniClaude only. Fonts: register OFL fonts from library/fonts, fall back to a system sans.

## Build order (checkpoint after each; write engine/BUILD_STATE.md, ≤10 lines)
1. Render core: timeline loader, scene loop, camera, layers, text/captions, ffmpeg pipe, segment cache, `--frames`, `--preview`.
2. Transitions and FX library (the eight transitions, bloom, vignette, grain, fog, rays, rim, sprites, particles).
3. Audio: synth, recipes, music, mixer with ducking and events_rendered.json.
4. Tools: lint-timeline, tier0, sheet, ref-stats, set-models, budget, export.
5. Smoke test and acceptance checks.
After a usage-limit stop, read engine/BUILD_STATE.md and continue at the next milestone; never rebuild finished ones.

## API section (what scenes may use)
`render(ctx, f, api)` per scene, a pure function of frame f.
- api.ease.*, api.tween(from, to, f0, f1, ease), api.spring(t, {k, c}) (closed-form), api.hash(id, ...) → [0,1) seeded float, api.noise1/noise2 (seeded value noise).
- api.camera {x, y, zoom, rot, dolly, focus}; api.layer(name, fn) (bg/mid/fg with parallax factors). Camera rig (engine/lib/camera.mjs): shot.camera.moves presets push_in, pull_out, dolly_zoom, crane, truck, arc, whip, snap_zoom, handheld, shake, rack_focus, focus, drift; camera.motion_blur averages 3 sub-frames on fast frames only; focus blur is done per layer at 1/3 res.
- Library assets: bible/style.json "lib": ["<kit>/<name>"] loads library/assets modules into api.assets.
- api.text: kinetic captions (per-word pop with overshoot, highlight swap, mask reveal, plate); logs bounding boxes and contrast.
- api.shapes: rounded rects, polylines, bezier and path-point morph helpers.
- api.particles: closed-form emitters (position = f(spawn frame, hash(id), t)).
- api.sprites: cached glow and radial sprites.
- api.fx.*: bloom (downsample, blur, additive), vignette, grain, light_rays, fog_layers, rim_light, chromatic_edge, heat_haze, depth_blur; driven by lookdev.json.
- api.transition.*: match_zoom, morph_carry, bloom_flash, whip_pan, mask_wipe, counter_break, parallax_push, continuous_camera.
- api.hit(eventId): records the event in renders/visual_events.json at the current frame.
- Optional motion-blur sub-sampling per scene.

## CLI section
- `node engine/render.mjs <slug> [--preview] [--final] [--frames 0,30,60] [--range a-b] [--style-frame] [--no-cache]`
  Preview is 540×960; final is 1080×1920. Loads timeline.json, bible, lookdev.json, scenes/*.mjs; resolves active shots per frame (with transition overlap windows); applies lookdev stacks; draws captions; pipes raw RGBA to ffmpeg (libx264, CRF 14 intermediate) in 90-frame segments cached by sha1(engine files + scene file + bible + lookdev + timeline slice); concatenates segments. Writes renders/visual_events.json and renders/layout_report.json (text boxes per frame, safe-zone violations, contrast). `--frames` writes PNGs to renders/frames/. `--style-frame` writes qa/sheets/style.png (palette chips, type samples, character expressions, signature motif).
- `node engine/audio/mix.mjs <slug>`: reads timeline events, audio/sfx_map.json, audio/score.json; writes stems and audio/master.wav (48 kHz, 32-bit float), audio/events_rendered.json; applies sidechain ducking.
- `node engine/export.mjs <slug>`: final 1080×1920 render + two-pass loudnorm (−14 LUFS, TP −1) + H.264 High, yuv420p, CRF 16–18, AAC 192k/48 kHz, +faststart → final/<slug>.mp4.
- Library modules: engine/audio/synth.mjs (osc, noise, biquad, envelopes, reverb IR, saturator), engine/audio/recipes.mjs (recipes from library/dna/audio.md), engine/audio/music.mjs (generative bed from score.json).

## Tools (zero tokens)
- `tools/lint-timeline.mjs <slug>`: the G3 checks from docs/contracts.md; prints failures only; exit code 1 on failure.
- `tools/tier0.mjs <slug> [--final]`: ffprobe spec (preview 540×960 or final 1080×1920, 30 fps CFR, duration = timeline ±1 frame, audio 48 kHz stereo); freezedetect (only where the timeline allows a hold); blackdetect (frame 0 must not be black); ebur128 (−14 ±1 LUFS, TP ≤ −1.0, LRA ≤ 7); sample clipping; event sync (visual_events.json and events_rendered.json each within ±1 frame of timeline events); layout (0 safe-zone violations, 0 overlaps, contrast ≥7:1); loop seam (first vs last frame difference, report only). Writes qa/tier0.json with pass/fail per check.
- `tools/sheet.mjs <slug> [--contact] [--strips] [--hook]`: contact sheet 4×6 at 270×480 per cell; a 7-frame strip around each transition; hook strip of frames 0–90 every 6 frames. Outputs to qa/sheets/.
- `tools/ref-stats.mjs <file>`: duration, resolution, fps, LUFS, true peak, hard-cut count as JSON (for new references in references/).
- `tools/set-models.mjs <profile>`: rewrites the `model:` line in .claude/agents/*.md from config/models.json; refuses a profile that contains FILL_ME.
- `tools/budget.mjs <slug> <stage> <tokens>`: adds to state.json tokens; prints spend vs config/budget.json; exit 2 above soft cap, 3 above hard cap.

## Smoke test (reels/_smoke, hand-written fixtures, no LLM agents)
6 s, 3 shots, one match_zoom and one morph_carry transition, 8 events (including a vacuum and an impact), captions, a minimal score.json and sfx_map.json. Run mix, preview render, final export and tier0 --final. Report ms/frame (preview and final), final spec, LUFS and true peak.

## Acceptance
- Rendering frame N alone produces an image identical to frame N in a full render (compare hashes).
- Preview ≤0.4 s/frame, final ≤1.2 s/frame on this machine; if not met, say what to optimize rather than loosening the target.
- A second render with no changes performs zero segment re-renders (cache hit).
- tier0 passes on the smoke test with no clipping and event Δ ≤1 frame.

# OmniClaude contracts (read only the slice you need)

## Stages, owners, outputs
| Stage | Owner | Outputs (under reels/<slug>/) | Gate |
|---|---|---|---|
| S0 Intake | Director | brief.md (≤200 words), state.json | brief complete |
| S1 Script | screenwriter | script.json | G1 + USER CHECKPOINT |
| S2 Art | art-director | bible/style.json, bible/characters.json, assets/*.mjs, qa/sheets/style.png | G2 |
| S3 Storyboard | storyboard | timeline.json (shots, events, captions, `keyframes[{f,note}]`; no camera moves) | G3: `node tools/lint-timeline.mjs <slug>` exits 0 |
| S3b Camera | cinematographer | bible/camera.json, `camera` block of every shot | G3b: `node tools/lint-camera.mjs <slug>` exits 0 |
| S4a Keys | animation-engineer | scenes/*.mjs drawing the key frames correctly (motion may be rough) | KEYFRAME PROOF: `tools/sheet.mjs --keyframes` + USER CHECKPOINT 2 |
| S4 Build (parallel) | animation-engineer / vfx-lighting / sound-composer | scenes/*.mjs / lookdev.json + fx/*.mjs / audio/* | G4 |
| S5 Assembly | `node tools/finish.mjs <slug>` (0 tokens; editor agent only if it fails) | renders/preview.mp4, qa/tier0.json, qa/sheets/*, qa/sync/*, audio/vo_words.json | tier0 ran |
| S6 QA | qa | qa/report.md | report complete |
| S7 Review | Director | decision in state.json | SHIP or REVISE |
| S8 Final | `node tools/finish.mjs <slug> --final`, Director writes final/report.md from final/report_data.json | final/<slug>.mp4, final/report.md | tier0 --final passes |

Ownership: an agent edits only its own outputs. Defects go to the owner through the Director. Agents never message each other.

## Gates
- G1 (Director): hook scores ≥9 on the hook-only rubric; every beat boundary names a carrier; runtime within target; claims marked verify:true are resolved or removed; `node tools/lint-emotion.mjs <slug>` has no FAIL (skill `emotional-direction`).
- G2: style.json complete (palette with one signature accent, type, safe zones, depth recipe); style frame viewed once. Pixel reels: `pixel_style` set and `node tools/lint-pixel.mjs <slug>` has no FAIL; any third-party sprite has a PASSing `node tools/asset-provenance.mjs` record.
- G3: lint-timeline passes (beat grid, carriers, no repeated transition type, anticipation events, vacuum before biggest hit, ≤90 frames without a new visual idea, first change ≤12 frames, captions ≤6 words and ≤2.5 words/s, end shot echoes start); lint-emotion has no FAIL (performance tracks, reactions, camera on the peak).
- G4: scenes, lookdev and audio exist; engineer reports ms/frame; mixer wrote audio/events_rendered.json.

## Schemas (minimal)
script.json
~~~
{ "logline": "", "target_seconds": 40, "script_skill": "skill(s) followed, from brief.md, or \"default\"",
  "hook": {"line": "", "title": "≤4 words", "visual": "", "alt": ["", ""], "why": ""},
  "through_line": {"controlling_idea":"value + cause","want":"","belief":"the mistaken belief the payoff breaks","motif":"object shown ≥3 times"},
  "beats": [{"id":"b1","t":[0,3],"purpose":"hook|setup|escalate|twist|payoff|loop",
             "caption":"≤6 words","highlight":["word"],"visual_idea":"≤20 words",
             "carrier_to_next":"object or motion bridging into the next beat","verify":false,
             "emotion":{"want":"verb aimed at someone/something","obstacle":"","tactic":"","value":"+safe → -exposed",
                        "feel":"tension|fear|dread|sadness|grief|hope|relief|awe|joy|reflection|curiosity|surprise|anger|tenderness|triumph|shame|wonder|resolve",
                        "intensity":0,"behavior":"visible action ≤20 words","subtext":"","symbol":"motif state"}}],
  "post_copy": {"title":"","caption":"","hashtags":["","","","",""]} }
~~~
timeline.json
~~~
{ "fps":30, "w":1080, "h":1920, "bpm":120, "beat_frames":15, "frames":1200,
  "shots":[{"id":"s1","start":0,"end":78,"beat":"b1","layers":["bg","mid","fg"],
            "camera":{"keys":[{"f":0,"x":0,"y":0,"zoom":1.0,"rot":0,"ease":"outExpo"}]},
            "in":{"type":"match_zoom","carrier":"quartz crystal","frames":12,"event":"e7"},
            "changes":[0,24,52], "echo":false,
            "performance":[{"who":"hero","track":[{"f":0,"state":"dread","intensity":4},{"f":30,"state":"held"}]}], "reaction":false}],
  "events":[{"id":"e1","frame":0,"kind":"impact","shot":"s1","intensity":0.8,"visual":"title slams in"}],
  "captions":[{"start":0,"end":24,"text":"","highlight":[""]}] }
~~~
Event kinds: impact, whoosh, riser, pop, tick, chime, drop, swell, vacuum, breath, heartbeat, foley (`"variant"`: breath in|out|sigh|gasp|shaky, heartbeat single, foley step|cloth|paper|wood|stone|drip).
`performance` tracks use shot-local frames and engine/lib/life.mjs STATES (optional `expr`, `pose`, `mask:{expr,k}`); see library/dna/acting.md §library.
Every event has exactly one visual binding (the engine logs renders/visual_events.json) and one sound (the mixer logs audio/events_rendered.json). Tier-0 requires both within ±1 frame of the timeline.

camera (per shot; skill `camera-language`, engine/lib/camera.mjs)
~~~
"camera": { "moves": [ {"preset":"push_in","f0":0,"f1":90,"amount":0.12}, {"preset":"snap_zoom","events":["e7"]} ],
            "keys": [], "motion_blur": false }      // f0/f1 local shot frames; moves stack on keys and hold their end state
~~~
Shot flags: allow_hold (freeze ok), allow_static (locked camera ok), allow_sparse (minimal composition ok).
bible/characters.json: each recurring character may carry `"performance": {"engine","body","tics":[{"tic","trigger"}],"mask","crack","softens_for","rest_state","map":{"brow":"…"}}` (acting.md §profile).
bible/style.json `"lib": ["pixel-kit/sprites"]` loads library/assets modules into api.assets (a reel asset of the same name overrides).

Pixel reels (Pixel Art Style Library, `library/styles/pixel/`): style.json adds `"pixel_style"` (cinematic-16bit | isometric | atmospheric-dark | expressive-handcrafted | parallax-environments | hd-painterly), `"palette_source"`, `"pixel_palette": [hex]`, `"pixel_scale"`, `"lowres": [w, h]` (w × scale = 1080, h × scale = 1920) and `"depth": {"sway": 0, "parallax": {"bg": 1, "mid": 1, "fg": 1}}` (`pixelLayer` re-pixelates the camera inside the buffer; parallax 0 silently disables every camera move). characters.json characters add `"pixel": {"h", "head_ratio", "outline", "views": [...], "palette": {role: hex in pixel_palette}, "figure": {makeFigure spec}?}`. Timeline shots may set integer `"px_scale"`. Third-party sprites live in `assets/sprites/<id>/` as full provenance records (SOURCE.json + original/ + derived/); art made for the reel in `assets/own/`.

3D reels (skill `style-lowpoly3d`, `/lowpoly3dpixelated`): a shot is 3D when `scenes3d/<shot>.js` exists (owner: animation-engineer, with vfx-lighting tuning only its `S.look()` calls). Then `scenes/<shot>.mjs` is AUTO-GENERATED by `engine3d/render3d.mjs`, so no agent edits it. Plates go to `renders/plates/<preview|final>/<shot>/` (owner: render3d). `bible/style3d.json` (owner: art-director) holds `{"worlds":{"<name>":{"look":"golden","overrides":{}}},"hero":{character spec},"crowd":{"palette":[hex]},"props":{"<world>":["CommonTree_1"]}}` and is readable in scenes as `S.style`. Timeline shots add `"camera3d": {"rig":"follow|wormseye|mcu_push|high_wide|crane|orbit","keys":[{"t","pos":[x,y,z],"look":[x,y,z],"fov"}],"note":""}` (owner: cinematographer) and optional `"keyframes3d": [local f]`. lint-camera and lint-timeline's layers rule skip 3D shots, and lint-camera warns when `camera3d` is missing.

lookdev.json
~~~
{ "shots":{"s1":{"stack":["bloom:0.35","vignette:0.2","grain:0.025"],"key":{"dir":[-0.5,-0.8],"color":"#FFB347"}}},
  "event_fx":{"impact":{"bloom_spike":{"frames":3,"alpha":0.8},"shake":{"px":4,"frames":10}}} }
~~~
audio/sfx_map.json: `{"e1":{"recipe":"impact","gain_db":-6,"pitch":"root"}}`
audio/score.json: `{"key":"A minor pentatonic","bpm":120,"duck_db":-4,"sections":[{"from":0,"to":150,"layers":["pad","kick"],"energy":0.3},{"from":150,"to":180,"layers":[]}],"ambience":[{"type":"night","from":0,"to":180,"db":-27}],"silence_note":""}` (a section with no layers, or a gap, is silent; ambience types wind|room|night|rain|cave|drone)
state.json: `{"slug":"","stage":"S0","status":"running","next_action":"","scores":{},"loops":{},"tokens":{"total":0},"dirty_ranges":[],"notes":[]}`

## Protocols
Director → agent brief (≤250 words): GOAL, INPUTS, OUTPUTS, CONSTRAINTS, DONE-WHEN, BUDGET.
Agent → Director reply (≤120 words): `STATUS: DONE|BLOCKED|NEEDS-DIRECTOR`, `FILES:`, `DECISIONS:` (≤3), `RISKS:` (≤2). No code and no file contents in replies.
Revision: QA defects are `ID | sev | frames | owner | fix ≤25 words`. Sev 1 blocker, 2 major, 3 minor. Default is 1 revision loop (config/budget.json). Owner revises only what the defect needs; renderer re-renders dirty segments; tier0 re-runs fully (cheap); QA re-checks only the affected ranges.

## Rubric (0–10 per category, with evidence)
| Category | Weight |
|---|---|
| Hook (frame 0–1.5 s, curiosity gap, first change ≤12 frames) | 15% |
| Transitions (carrier, easing, beat-lock, sound pairing, no pops) | 15% |
| Motion craft (principles, overlap, no jitter, nothing static) | 15% |
| Sound (sync, tactile layering, mix, loudness, vacuum, ducking) | 15% |
| Story and pacing (escalation, payoff at ~85%, loop seam) | 15% |
| Visual design (palette, type, safe zones, depth, lighting, continuity) | 10% |
| Technical (spec, artifacts, performance) | 5% |
| Emotional impact (skill `emotional-review`: clarity, believability, empathy, progression, pacing, cinematic execution, sound-picture sync, ending) | 10% |
Ship (user rule 2026-12-18): weighted ≥8.0, hook / transitions / sound each ≥8.0, no sev-1/2. A score ≥9 needs cited evidence; a category with unverified evidence is capped at 8. QA cannot hear audio: sound is scored from data and must say so. Sound may exceed 8 only when ALL measured checks pass: event-sync Δ ≤1 f, loudness, clipping, `vo-words` (spoken words match the script), `audio-sync` (no VO line under +3 dB over the music; every weak hit explained as intentionally soft), and one sync-map strip around the biggest hit viewed. QA scores at most 2 full passes per reel; tier0 WARN lines (composition, motion-holds, audio-sync) are fixed or justified BEFORE a QA pass is spent.

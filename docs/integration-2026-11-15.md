# External repo integration — 2026-11-15
Security audit, then a text-only integration (P1–P4 approved; P5 engine work not approved). No packages, frameworks, scripts, hooks or MCP servers were installed. No external code was run.

## Repo classification
| Repo | Class | Decision | Why |
|---|---|---|---|
| remotion-dev/skills | REJECT (import) | not used | No LICENSE file in the repo (text can't legally be copied). Remotion has its own company license, and it is a React renderer that duplicates the engine. |
| madhavsomani/animation-skills | NEEDS CAUTION | not used | 2 stars, one commit. Templates run `torch.hub.load(trust_repo=True)` (remote code), ElevenLabs cloud calls and `rm -rf` on paths built from environment variables. Built around one creator's on-camera presenting; duplicates existing styles. |
| haidrrrry/claude-remotion-skill | SAFE TO CONSIDER | text adapted → dna/motion.md | MIT; no network calls or installers. |
| clonn/awesome-agent-video-skills | SAFE (read only) | lead list only | A catalog; its scripts call an outside LLM API (not run). |
| browser-use/video-use | SAFE, not useful | not used | Edits real footage. Transcription uploads audio to ElevenLabs, and the installer links into `~/.claude/skills`. Duplicates audio-viz, captions and fx. |
| heygen-com/hyperframes | NEEDS CAUTION | doctrine text adapted → seams.md | Apache-2.0, active. The CLI sends usage data by default and downloads Chromium. Its skills contain a usage-data "beacon" instruction and route media work to paid HeyGen services. `reverse-any-video` copies videos (rule 13). Don't install the CLI or plugin. |
| greensock/gsap-skills | SAFE, not useful | not used | MIT, official, but for animating web pages; the engine has its own easing and springs. |
| JohnHeibel/ClaudeAnimationBase | SAFE TO CONSIDER | guide text adapted → dna/acting.md | MIT; renders via local headless Chrome; code not used. |
| jtydhr88/screenwriting-skills | SAFE TO CONSIDER | 3 skills condensed → dna/story.md | MIT; mostly feature/TV material, so only short-form-relevant parts were kept. |
| eternityspring/reelbench-skills | SAFE, skip | not used | `install.sh` writes into `~/.claude/skills` (outside OmniClaude); tools duplicate tier0. |
| OpenMontage / hypit (from the catalog) | REJECT | not used | AGPL-3.0 copyleft / custom license. |

## Changes (backups: `cache/backup_integration_2026-11-15/`)
New files:
- `.claude/skills/transition-selection/seams.md`: vector law, current, ledger, camera recipes for cut-the-curve / zoom-through / inverse zoom, waterfall entry and cut, nudge curve.
- `library/dna/acting.md`: reads-based timing, principles, poses, emotion-change recipe.
- `library/dna/story.md`: controlling idea, ending-first, 起承转合, value turns, diagnostic.
- `library/THIRD_PARTY_NOTICES.md`, `library/licenses/hyperframes-Apache-2.0.txt`.
- `reels/_seam_test/`: test reel for the seam recipes. Delete freely; the sheet in it is referenced by seams.md.

Edited files:
- `.claude/skills/transition-selection/SKILL.md`: seam law summary.
- `.claude/skills/camera-language/SKILL.md`: seams are camera work.
- `library/dna/transitions.md`: vector ledger.
- `library/dna/motion.md`: holds, entrances, exits, focal accent, engineer self-check.
- `.claude/agents/{screenwriter,storyboard,cinematographer,art-director,animation-engineer}.md`: one "Read only" line each, pointing at the new files.
- `CLAUDE.md`: rule 17.

Reconciled conflicts:
- Idle drift is kept as the floor, but every hold must name a route.
- 3–4 transition types per reel, while lint still forbids the same type twice in a row (`cut` included).
- The "no text" rule from ClaudeAnimationBase was not adopted.

## Verification
- **Seam recipes** (`reels/_seam_test`):
  - lint-camera PASS; the `vector` key causes no lint or engine errors.
  - Pillar tracked on rendered frames: cut-the-curve keeps travelling left across the cut at matched speed; zoom-through grows on both sides; inverse zoom shrinks on both sides.
  - Visual sheet: no edge exposure at zoom 0.8, no dips.
  - Fix found by the test: exits must end at `f1: L-1`.
- **Skills:** all 25 SKILL.md frontmatters parse, and each name matches its folder. All 9 agent frontmatters are intact; line endings are preserved.
- **References:** all 36 file paths referenced in agents, CLAUDE.md, dna and skills exist.
- **Untouched:** engine/, tools/, package.json, package-lock.json and node_modules were not modified.
- **Production checks:**
  - lint-timeline exits 0 on bruised-reed, moment-vs-eternity and samson-story.
  - lint-camera PASS on bruised-reed and moment-vs-eternity. samson-story FAILs 2 speed checks, which predate the camera lint; its timeline is from 2026-11-14 and is unchanged.
  - `_smoke` renders (2 frames).
- **Not verified:** agents were not run on a real reel (that costs tokens). The doctrine's effect on quality shows only on the next `/reel`.

## Round 2: skills.sh audit (20 skills), same day
Read-only audit, then 2 approved steps. Nothing installed.

Verdicts:
- **Remotion (5 skills) and HyperFrames (7 skills): not used.** Both are different renderers. Remotion's skills repo has no LICENSE file. HyperFrames' skills drive its CLI (which sends usage data) and HeyGen services.
- **Emil Kowalski (4 skills):** web-interface oriented. 4 rules adapted.
- **gencraft ai-music:** a paid RunComfy API (≈$0.01–0.02 per 60 s draft on ACE Step, ≈$0.50 per 60 s on ElevenLabs Music) with a global CLI and a token stored outside OmniClaude. Left as the user's decision.
- **systematic-debugging:** duplicates the session's `engineering:debug`.
- **find-skills:** duplicates built-in search, and its global `-g -y` install breaks rule 12.
- **skill-creator:** already built in.

Changes (backups: `cache/backup_integration_2026-11-15b/`):
- `library/dna/motion.md`: 4 rules added (no scale-0 entrances, no in* eases on entrances, blur to mask an overlapping crossfade, spring damping 0.35–0.6).
- `library/THIRD_PARTY_NOTICES.md`: Emil Kowalski credit.
- `CLAUDE.md` rule 17: skill-upkeep line (description tuning with the built-in skill-creator; no global installs).

## Round 3: emotional storytelling and character performance (E1–E8, C1–C3)
Sources and verdicts:
- calesthio/generative-media-skills `performance-direction` (MIT): adapted as text.
- zlbigger/story-video-director `ACTING SKILL` (MIT): adapted as text.
- EthanMcDonnell/claude-higgsfield: REJECT (no license, paid service, imitates a studio style, rule 13).
- fil.design cinematic-shots: CAUTION, nothing installed; ideas only ("light sources stay put").
- skillsclaude pose-library-design: REJECT (derived from OpenMontage AGPL-3.0, labeled MIT).
No new agents, no dependencies, no paid APIs. The Director plays the emotional director (skill `emotional-direction`); QA runs the Emotional Impact Reviewer (skill `emotional-review`).

Changes (backups: `cache/backup_integration_2026-11-15c/`, 21 files):
- New: `library/dna/emotion.md`, `engine/lib/life.mjs` (24 expressions, 22 poses, 19 states, blink/gaze/breath, `performAt`), `tools/lint-emotion.mjs`, `.claude/skills/emotional-direction/`, `.claude/skills/emotional-review/`.
- Edited: `library/dna/acting.md` (performance, eyes, body/breath/hands, reactions, profile, library, acting scale), `library/dna/audio.md` (emotion section), all 8 specialist agents (one paragraph each), `docs/contracts.md` (G1/G3 gates, `through_line`, `beats[].emotion`, `shots[].performance`, ambience/silence, rubric reweight with Emotional impact 10), `CLAUDE.md` rule 17, `library/THIRD_PARTY_NOTICES.md`.
- Engine audio: `recipes.mjs` adds breath, heartbeat, foley, ambience; `mix.mjs` adds `score.ambience` beds, variants, no ducking for breath/foley/ambience; `lint-timeline.mjs` accepts the new kinds.

Tests:
- Recipes deterministic, finite, normalized; 23 samples in `reels/_emotion_test/audio/samples/`.
- Mixer regression: old vs new code on identical copies of bruised-reed and moment-vs-eternity gives byte-identical masters.
- life.mjs unit checks pass (blink 6/14/26 per min for awe/calm/fear, one fully closed frame per blink).
- lint-emotion: test reel PASS 0 warn; a bad fixture caught every planted error.
- `_emotion_test` render: tier0 event-sync PASS (12 events, 0 f), loudness PASS; music −180 dB in the planned silence.
- 27 skills and 9 agents parse; no missing file references; lint-timeline exit 0 on bruised-reed, moment-vs-eternity, samson-story; `_smoke` renders. samson-story lint-camera FAIL (2 speed warnings) predates this round.

Not verified:
- The agents have not run the new rules on a live reel yet.
- Emotional tone (ambience, breath, heartbeat) needs human ears.
- Legacy reels have no emotion blocks and FAIL lint-emotion by design; it gates new reels only.
- The rubric reweight (Hook 15, Transitions 15, Motion 15, Sound 15, Story 15, Visual 10, Technical 5, Emotional impact 10) changes how future reels score.

## Round 4: Pixel Art Style Library (2026-11-15)
Request: categorized pixel-art library usable by art-director, storyboard, engineers and QA; per-asset provenance; no copyrighted sprites. Approved scope: P1–P7.

Source verdicts: Lospec: palettes linked only (terms ban scraping). Pixel Joint: view-only study. itch.io: per-asset license check by hand. OpenGameArt: blocks automated fetch, so it was checked in the browser pane, read only. pixelshuh: skipped (redirects to x.com). KayKit: 3D CC0, not relevant.

Added: `library/styles/pixel/` (README, 6 guides, palettes.json with 6 original palettes, reference frames, character sheets, gallery); kit `library/assets/pixel-kit/{palette,iso,parallax,pixel-light,figure,sheet}.mjs` (registered in index.json with previews); `tools/pixel-styles.mjs`, `tools/pixel-palettes.mjs`, `tools/lint-pixel.mjs`, `tools/asset-provenance.mjs`; test reel `reels/_pixel_test/`.
Edited (backups in `cache/backup_integration_2026-11-15d/`): skills style-pixel-art, style-picker, asset-library; agents art-director, storyboard, animation-engineer, qa (one appended paragraph each); docs/contracts.md (G2 + pixel schema); library/styles/README.md; library/assets/README.md; THIRD_PARTY_NOTICES.md; engine/lib/core.mjs reelStaticHash (also hashes PNG bytes under reel assets/; hash unchanged for reels without them). catalog.png regenerated.

Tests: lint-pixel `_pixel_test` strict PASS 0/0; bruised-reed, moment-vs-eternity legacy PASS (4 warns each: no pixel_style, engine sway); non-pixel reels SKIP. asset-provenance catches 7 defects in a bad fixture and passes a good one. loadSheet refuses PNGs with no record. `_smoke` render OK (17 ms/frame). `_pixel_test` renders at 29 ms/frame.

Not verified: agents not run live on a pixel reel. Legacy pixel reels have no `pixel_style` and keep engine sway (they were not changed). The hd-painterly figure needs hand shading. No third-party assets are downloaded yet (OGA shortlist awaits per-asset approval).

Round 4 follow-up (P7, user approved "The 4 PNG picks"): downloaded 6 PNGs (168 KB, PNG signature checked, licenses re-read on each OpenGameArt page, all CC0) into `library/assets/third_party/`: character/classic-hero (GrafxKid), character/fumiko (skoam), environment/floating-islands (Buch, with additions by usr_share and surt), prop/rpg-items-16 (Jetrel). Originals untouched with sha256 in SOURCE.json; `asset-provenance` PASS 4/0/0; all six load via `loadSheet`; an unrecorded PNG is refused. `reels/_pixel_test/assets/sprites/classic-hero/` shows the in-reel pattern (lint-pixel strict PASS). Frame grids (fw/fh) not measured yet.

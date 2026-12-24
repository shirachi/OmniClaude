# Voxel-chibi story playbook

Date: 2026-11-30. Source: the 7 newest Shorts on the Ricks Clips channel (uploaded 2026-11-08 to 2026-11-22). This is the rule book for every reel made with the voxel-chibi pipeline (`/voxelchibi`).

**Scope (CLAUDE.md rule 13).** This copies technique: pacing, camera grammar, joins, caption cadence and placement, acting timing, story shape, effects. It does not copy his characters, scripts, worlds, sets, titles or brand. Characters are the user's own cast; stories and words are written fresh each time.

**How to read the labels**
- **MEASURED**: computed by script on every frame of all 7 clips (12,754 frames at 30 fps): `reels/_refs/ricks/measure30.py`, word times from `tools/py/ref_audio.py`. Numbers in `reels/_refs/ricks/study/latest7_summary.json`.
- **SEEN**: I looked at numbered frame sheets. Coverage: every frame of the first 3 s of all 7 (630 frames), and every 3rd frame (10 fps) of the rest. Not viewed: about 90 frames each in two clips (f90–177 of the cart and dash-cam clips) and the last second of two clips. Shot lists per clip: `reels/_refs/ricks/study/<id>/notes.md`.
- **RULE**: what our reels do because of it.

## 1. The seven clips
| id | topic (my words) | length | views (2026-11-30) | compositions | hard cuts |
|---|---|---|---|---|---|
| NpRAk-5VKlo | flushing a toilet in space | 61.2 s | 0.87M | 23 | 4 |
| 7dGWuCeZ8Ic | a prisoner tunnels into a bank | 55.3 s | 1.2M | 21 | 0 |
| R-mWVMM-LAs | a bomb that will not go off | 59.1 s | 1.7M | 16 | 0 |
| aD73kaL_PtY | a tree beside an empty road | 59.4 s | 12.7M | 23 | 6 |
| TRUkQ1wbV2E | salting a gold mine | 61.1 s | 7.5M | 22 | 8 |
| i4hYq1oSXTg | a cart of rocket arrows | 66.8 s | 10.3M | 19 | 0 |
| e9NoHjAXYIY | brake-check insurance scam | 62.2 s | 5.4M | 18 | 4 |

"Compositions" = distinct camera ideas, counted by hand from the sheets. Views differ by age as well as quality; I draw no ranking from them.

## 2. Measured targets
| measure | 7-clip mean | range | RULE for our reels |
|---|---|---|---|
| length | 60.7 s | 55–67 s | 55–65 s |
| words | 222 | 204–238 | 200–240 |
| speaking rate | 3.68 words/s | 3.36–3.91 | 3.4–3.9 words/s |
| longest pause in the voice | 0.38 s | 0.34–0.44 | **user override 2026-12-02:** 0.3–1.0 s between every two lines (never crammed; see skill `vo-placement-captions` "Breathing room"); this lengthens the reel |
| first word | 0.00 s | all 7 | voice starts on frame 0 |
| last word to end of film | 0.28 s | 0.08–0.46 | end within 0.5 s of the last word; no outro |
| compositions | 20.3 | 16–23 | 16–24 |
| seconds per composition | 3.0 | 2.6–3.7 | a new composition every 2.5–3.7 s |
| hard cuts | 3.1 | 0–8 | 0–8; put them on a shout, an impact or a subject change |
| frames with something moving | 95% | 90–100% | never a dead frame; longest still stretch ≤ 0.7 s |
| frames with the camera travelling or zooming | 28% | 18–39% | camera moves in bursts between holds |
| words per caption | 1.28 | 1.22–1.33 | 1–3 words |
| caption changes per second | 2.9 | 2.7–3.0 | on the voice |
| caption hold (median) | 10 frames | 9–11 | |
| caption position | y = 68.5–72.6% of frame height, centred | identical in all 7 | y 1345 of 1920, centred, never moves |
| caption box | 22% of frame width (median), 2.2% of frame height | | about 62 px text at 1080 wide |
| music tempo (rough, voice mixed in) | 120 BPM | 105–140 | a steady bed, no silence |

## 3. Story
**SEEN in all 7 transcripts and sheets.**
- **Frame 0 is an action already under way** by a person, with the odd object in the frame: digging a hole in a cell floor, a hand on a flush lever, bowling a bomb, tossing a seed, loading a gun with gold, drilling a board, a foot going to the brake. Never an establishing shot, title or fade.
- **The first sentence is one concrete act that sounds wrong, plus its stake or contradiction** ("…yet it didn't lead out to freedom" is the shape; the words are his, ours must be new). 12–15 words, 3.3–4.9 s.
- **Sentence two starts the explanation of the world** (the reference channel opens it with "You see," in 4 of 7; we never use that phrase, so start straight into the time and place) or shows the first witness. Our reveal hinges are listed in skill `shorts-viral-scripts`, Step 4.
- **A doubter, on screen, with a spoken line** in 6 of 7: a cellmate, a new crewman, a captain, a buddy, a commander, an insurance agent. The line is a joke or a challenge, never exposition.
- **Escalation is repetition with a new prop or a bigger scale each time**: three crashes, six obstacles before the rockets fire, a new prop at every step of the scam.
- **The "how" is held back.** The question is asked out loud at 60–75% of the runtime ("So how…", "So what's in there?", "But why?") or shown as a reveal. The mechanism then gets 8–15 s with almost no characters on screen.
- **One everyday comparison** explains the mechanism (thread on a spool, a firecracker, a lighthouse).
- **The last line is the consequence image.** The film stops on it. No moral, no call to action.
- **Protagonist types:** a clever underdog who is laughed at (4), a fool who is wrong (2), a cheat who gets caught (1). The viewer is always ahead of somebody on screen.
- **Sentences:** 15–28 per film, 8–14 words each. Linked by "so / but / then / until / while". Time markers do the cutting: "that night", "the next morning", "eventually", "then one rainy morning".

**RULE: story skeleton for a 60 s reel (shares of runtime)**
| share | beat | on screen |
|---|---|---|
| 0–6% | hook: the wrong-looking act + its stake | a character mid-action on frame 0; 3 compositions by 3 s |
| 6–15% | the world and what is at stake | a wide or a map shot; who is threatened |
| 15–25% | the doubter speaks | two-shot, a quoted line with lip flap, a reaction shot |
| 25–65% | escalation: 3–6 steps, each a new prop or a bigger scale | time of day changes; the planted prop appears |
| 65–75% | the turn, or the question said out loud | the doubter's face; a held beat |
| 75–92% | the mechanism: how it really works, one comparison | macro and follow-through shots, in-world text, few faces |
| 92–100% | the consequence image | hero calm, doubter stunned; stop |

## 4. Camera
**MEASURED + SEEN.**
- **Shot sizes jump hard**: macro of an object ↔ face ↔ full figure ↔ very wide where the figure is a tenth of the frame ↔ aerial or cutaway "map" of the whole place. The same size is almost never used twice in a row.
- **Moves start on a word and are short**: whips 4–10 f; push-ins 8–16 f; pull-back reveals 20–30 f. Then a hold that still drifts (the life layer: a slow push, orbit or crane).
- **The camera follows objects**: behind a rolling bomb, with a thrown stick, down a hose, with a slug in slow motion, with a spark up a rope.
- **Push-through joins**: out through a window, into a hole, into an eye, through a magnifying glass, a shot that becomes a screen on the next set's wall.
- **Angles**: low and tilted (5–10° dutch) for the hook and for menace; eye level for talk; high or aerial for geography; point-of-view for the mechanism (3 clips).
- **Two-plane staging**: a big foreground character and a small one behind (the cellmate on the bunk, the hero by the bars).
- **Hypothetical or imagined scenes** get dark corners (a heavy vignette).
- **Time compression in one frame**: the light runs day → dusk → night while cars pile up.

**RULE**
- Hook: 3 compositions inside the first 3 s; the first camera change between f18 and f36.
- Every shot file uses `camPath` with moves keyed to the spoken word. **Shot cadence (user rule 2026-12-06): a new setup every 2-7 s, by scenario**: `pace: 'fast'` 2-3.5 s (gags, reactions, quick back-and-forth), `'talk'` 3-5 s (dialogue, explaining; the default), `'slow'` 4-7 s (establishing, emotional beats, reveals, the ending). The storyboard writes `pace` (or `hold: [min, max]`) per timeline shot; `node tools/lint-chibi-motion.mjs <slug>` checks it.
- **Life layer** (`library/assets/voxel-chibi/life.mjs`, on by default): every setup gets a slow orbit, push-in, crane or push+orbit (parallax), and every actor breathes (squash and stretch), blinks, tilts the head and pops on expression changes. Perf files don't add `idle()` or `drift()` for this; `export const LIFE = { cam: false }` only for a deliberate locked-off frame.
- Alternate sizes: never the same `shotCam` size twice in a row.
- At least 2 macro inserts, 1 vista or map shot, and 1 object-follow per 60 s.
- This pace is faster than the user's general "camera not dizzying" preference. It applies to voxel-chibi story shorts only, by the user's request of 2026-11-30. Other styles keep the calm rule.

## 5. Joins between compositions
**MEASURED on 7 clips (142 compositions).** Dissolves of 3–6 frames while both shots keep moving are the default (about half of all joins). Whips and follow-throughs are next. Hard cuts: 22 in total, none in three of the clips. Effect wipes are rare: a body filling the frame, a money fountain, dust, a wiper blade, a white-out explosion.

**RULE (updated 2026-12-11):** a straight cut is the default when the same person, place or sign is on both sides of the join. `"in": { "type": "dissolve", "frames": 4 }` is for joins where nothing repeats, or where B opens on A's exact camera and pose. One effect wipe per reel at most. Inside a shot file, change composition with `camPath` (whip or push).
**Double-image trap (just-listen, 2026-12-01):** a 4 f dissolve between two framings of the SAME subject shows both copies (two faces, two signs). Open shot B on shot A's final camera for ~6 f, then move on, or make the join a cut on the action.

## 6. Characters and acting
**SEEN.**
- **Never still**: breathing bob, small head tilt, an arm settling. Background characters each have their own idle.
- **Act the verb as it is spoken**, literally: "falls asleep" = topples like a plank; "dives for cover" = jumps behind the bench; "creeps over" = bent-knee creep; "shakes it" = shake by the ear; "bangs his head" = hat crushed; "slaps his hand" = shock ring and the ground jumps.
- **Faces are a swap and a hold**, with a 1–3 frame squash on the swap. In the hook 3–5 faces in the first 2.5 s; after that about one per composition, changed on the key word. Vocabulary: half-lid smug, closed-eye content, round shocked, gritted, open laugh, flat deadpan, slit side-eye.
- **Reactions come late and apart**: 2–6 frames after the cause, and members of a group 2–4 frames after each other. Reaction shots get their own composition.
- **Lip flap only on quoted lines.** The narrator is never lip-synced.
- **Status by height and costume**: the captain is taller than the hero; a costume change marks a change of state (sunglasses, a cash hat, a suit at the end).
- **Stillness is a character too**: the quiet man barely moves; his one finger and one smirk are the payoff.
- **Crowds** are many copies of one simple figure with small differences, reacting as a block with offsets.
- **Emote marks**: sweat drop, anger vein, sleep z's, sparks on impact, speed lines, red eyes and cracked ground for rage.

**RULE**: every pose is `mix(idle(f, seed), …)`; expressions through `faces()` with `pop()`; group reactions offset with `stagger()`; quoted lines use `talk()` (bearded speakers have no mouth, user rule 2026-12-15: head nods, brows and hands carry the line); verbs use the helpers in section 9 or a custom pose.

## 7. Objects, props and effects
**SEEN.**
- **The object is a co-star.** It is planted early, handled on screen, and pays off (lunchboxes, a newspaper, a coat, a sign).
- **Objects move with cartoon physics**: a wheel rolls off and wobbles to a stop, a mattress flies and sheds stuffing, a car stands on its nose, a chair tips over, a tree grows in 23 frames.
- **In-world text does the explaining**: a counter that flips from 7 to 0, a screen that says NO GO, a shop sign, a speed readout, a road sign with the name of the effect. It changes on the spoken word.
- **Exploded views** for mechanisms: the object lifts, opens and shows its inside.
- **Particles on every impact**: dust, sparks, chips, money, glitter, debris.
- **Light and weather carry the arc**: bright day for confidence, dusk for doubt, blue night for the low point or the secret, rain or storm for the fall, dawn or clear sky for the payoff.

**RULE**: every reel has one planted prop, at least two in-world text changes, one particle burst per impact, and at least three moods.

## 8. Captions
**User override (2026-11-30, love-is-patient final; changed 2026-12-02):** our reels use 3-6 word phrases, not 1-3 words, in the preset `library/styles/captions/phrase-yellow.json` (Outfit Bold 58 px, white, black outline, soft shadow, one yellow key word, y 1280, always one line; a 52 px Thai line with the same outline and shadow sits under it; only the title caption and the last caption may use more lines; Thai top sits 5 px under the English bottom). Full rules are in skill `style-voxel-chibi` (Rules, Thai captions). The measurements below describe the reference channel only.

1–3 words, white, bold, black outline, no box, centred, y = 1345 of 1920, changing on the voice. They sit over the picture, including over characters. A quoted line of up to 3 words can stay up whole. Our font is the engine's bold face, not his.

## 9. What the pipeline has for this (built 2026-11-30)
| need | tool |
|---|---|
| several characters in one shot | perf exports `ACTORS = { id: 'cast name' }` and `poses(f)`; `size` for height, `hidden` to remove |
| camera grammar | `shotCam(at, size, { az, tall, angle, dutch })`, `camPath(keys, f)` (`'whip' | 'push' | 'reveal' | 'cut'`), `drift`, `mid` |
| acting | `idle`, `faces`, `pop`, `stagger`, `faceTo`, `env`, `flinch`, `nod`, `shake`, `laugh`, `topple`, `swing`, `creep`, `run`, `mix`, plus the earlier `walk`, `jumping`, `talk`, `blink` |
| emote marks | `fx` names `anger, shock, exclaim, question, sparkle, speed, idea, drop` (code-drawn, outlined) plus the sheet's `heart, note, steam, zzz, gloom, sweat, tears`; `dust: 0..1` for a ground puff |
| held props | `hold: { R: { kind } }`: ball, box, bag, paper, cup, lantern, coin, shovel, axe, hammer, sword, torch, rod, sign |
| world props | `props.js` `kit(S, W)`: `box`, `ball`, `build` (box groups), `sign` (text that changes), `burst` (particles), `disc`, `light`; `arc` for throws |
| moods | `MOOD = 'night'` or `mood(f)` with `moodMix`: golden, day, dawn, dusk, night, storm, dream |
| joins | engine transition `dissolve` (3–6 f); `timeline.continuity: "story_short"` relaxes the repeat and 6-frame lint rules for it |
| captions | `node tools/caption-preset.mjs <slug>` (preset phrase-yellow), then `node tools/captions-words.mjs <slug>` (English only; Thai is off since 2026-12-13, `--thai` only if the user asks) |
| measuring a preview against these targets | `python reels/_refs/ricks/measure30.py --file <mp4> --out <dir>` |

## 10. What is still missing
1. **Sets.** His reels use about 10 different sets each. We have one voxel town with one checked spot. Until more sets exist, a reel must be written for the town (street, patio, shop front) with moods and props doing the variety.
2. **Interiors, cutaway "map" shots and aerials** of the story world.
3. **Push-through joins** (into a hole, through a window, into an eye) and object-follow rigs as ready-made helpers; today they are hand-built per shot.
4. **Crowds** (20+ figures) need one bake reused on many cards.
5. **Exploded-view mechanism shots** need a small 3D modelling pass per reel.
6. **Sitting, lying, climbing, carrying two-handed** poses; **costume changes** need a second sheet per character.
7. **Voice and music.** The proof is silent; sound follows the normal pipeline.

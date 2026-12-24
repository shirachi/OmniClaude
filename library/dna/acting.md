# Acting and timing DNA
For storyboard (§timing, §performance), art-director (§poses, §emotions, §profile, §library) and animation-engineer (all). Adapted from the animation guide in JohnHeibel/ClaudeAnimationBase, and (§performance to §acting scale) from calesthio/generative-media-skills `performance-direction` and zlbigger/story-video-director `ACTING SKILL` (all MIT, see `library/THIRD_PARTY_NOTICES.md`). Their characters, p5.brush code, AI-video prompt formats and the "no text" rule were not taken; OmniClaude keeps captions.

## timing: model the viewer
The viewer sees each moment once, at full speed, for the first time. Generated animation fails here most often: one brisk speed everywhere, events stacked on top of each other, moments over before they are understood.
- **Write the reads.** For each shot, list in order what the viewer must understand. Each read needs time to find it, time to understand it and a beat to register.
- Small, distant, fast or subtle things take longer than big, central, obvious ones. Starting values (tune them on the keyframe proof):
  - a big central read: ≥12 f
  - a small or off-centre read: ≥20 f
  - the climax read: ≥24 f plus the 9–22 f stillness before it
- **One read at a time.** Two things at once means the viewer sees one. Put cause and reaction in sequence, not on top of each other.
- **Fast actions, slow meanings.** A move can be very quick if it is anticipated; what it means needs held time. The quick/held contrast is the rhythm. One constant speed, fast or slow, is flat.
- **Lead the eye** before an important read: a character looks at it, the camera moves to it, or it moves or lights up first. Then give the eye time to arrive.
- **The reads set the length.** A shot with many reads cannot be short, and a shot whose reads have landed should not be padded. The last shot's final read needs time before the loop restarts.
- Storyboard: put each shot's reads in its `keyframes[].note`; the keyframe proof then shows whether each read works as a still.

## principles
- **Anticipation**: a small opposite move before a big one (crouch → jump, wind-up → throw, squint → take). It tells the eye where to look.
- **Squash and stretch** keeps volume: squash on impact, stretch at speed (0.85–1.15, motion.md).
- **Slow in, slow out**; **weight**: heavy things start and stop slowly and land with little bounce, light things snap, bounce and flutter.
- **Arcs**: living things move on arcs (thrown props, hops, head turns), not straight lines.
- **Overlap and follow-through**: the eyes lead, the body follows, and hair, cloth, tails and props drag, overshoot and settle last (offset 2–4 f per part, motion.md).
- **Avoid twinning**: code copies values. Never both arms at the same angle, both eyes blinking together, or a crowd in unison. Offset phase, timing and seed per part and per character.
- **Exaggeration**: in a 30 s reel, subtle reads as nothing. Push poses and takes past natural, then pull back only if the sheet looks like too much.
- **Show the thought**: notice → think → act, with the eyes moving first. The viewer understands a choice when they see it being made.
- **Secondary action** (a cloak stirring, a lamp flickering) supports the main action and never competes with it.

## poses
- **Strong key poses read as stills** (clear silhouette, body leaning into the action) before any in-betweening. That is exactly what the keyframe proof checks: if a key pose doesn't read, motion won't fix it.
- One focal action per shot, staged with nothing competing.
- **Turns go through drawn key views**: front → ¾ → side → back-¾ → back, over 4–8 f with a smear on the fast frames. Never fake a 3D projection of a flat character (the voxel 2.5D kit is the exception).
- **Size**: the hero is ≥20% of frame height in MS/CU (camera-language). A tiny hero is for wide establishing shots only, never for most of a reel.
- **Contacts**: feet touch the ground, held things touch the hand, thrown things leave from the hand. Check them with a crop at the keyframe proof.
- Character specs (bible/characters.json) list each character's key views, 3–5 expression keys and idle personality. Keep characters on model in every shot.

## emotions
**A mood change is a performance, never a swap of face parts between two frames:**
1. Anticipation, 3–4 f before: a squint plus a small squash.
2. Swap the face under the squint.
3. A take sized to the new emotion (big for surprise or fury, small for a sly smile).
4. The body settles into the new idle with overshoot.
5. Body tint cross-fades over 6–10 f.
6. An emote mark pops in (`!`, `?`, sweat, spark, heart, steam, a bulb).

| family | emotions | body motion | tint |
|---|---|---|---|
| joy | happy, excited, proud, hopeful, relieved, love | bouncy, upward, beat-locked | gold (pride), rosy (love) |
| sly | smug, cool, mischief, suspicious | small, slow, leaning | — |
| low | sad, cry, tired, defeated | drooping, slow, sinking | blue / desaturated |
| hot | angry, furious, determined, disgusted | forward lean, tight fast moves | flush red, green (disgust) |
| alarm | scared, nervous, surprised, confused | recoil, tremble, wide eyes | pale |
| mind | neutral, thinking, idea | stillness, the eyes move | — |

- Each emotion has its own idle, locked to the reel's beat, so the whole film shares one pulse.
- Cause → reaction: the reaction is often the best part, so give it a read's worth of time.

## performance: behavior under pressure
Acting is a character wanting something, meeting resistance and doing something about it. Emotion is the by-product; never animate the label.
- **Five questions per character per shot** (storyboard writes the answers into `shots[].performance`, the engineer plays them):
  1. Want: a verb aimed at someone or something, now ("keep the flame alive").
  2. Obstacle: what resists (wind, an empty flask, their own pride).
  3. Tactic: how they try (shield, coax, plead, hide, wait). When it fails, the tactic changes; one tactic all shot long is dead acting.
  4. Beat change: the frame where new information or failure changes the tactic. It is always VISIBLE: a pause, a posture change, a new tempo, a gaze shift. 1–2 per shot, 2–4 per scene.
  5. What leaks: the true feeling that shows despite control (eyes and hands leak first; the face is the last to give up).
- **Intensity 0–5 on screen**: 0 neutral task focus, 1 trace (eyes, breath, timing only), 2 natural, 3 a clear read, 4 heightened animation read, 5 caricature. Reels mostly play 3–4; a CU plays 1–2 points lower than a WS of the same feeling.
- **Contradiction across channels** makes a person, not a puppet: "voice steady, hands shaking", "smiles at the child, grips the doorframe". Use `mask` in the track (§library).
- **Business**: give the character a physical task (trimming a wick, writing, mending a net) and play the scene over it. **The interrupted action** is the strongest accent there is: they stop the task mid-motion on the important moment.

## eyes (the first thing the viewer reads, and the first tell of fake animation)
- Eyes are never frozen: fixations of 0.3–2 s with quick 2-frame saccades between them, small drift during a hold. Darting (short fixations) = fear, searching; a locked gaze = anger, awe, determination (chosen stillness, not a dead stare).
- **Eyes lead**: the eyes reach a target 2–4 f before the head turns, the head 2–4 f before the body. A thought is visible in the eyes before any action.
- **Blinks have meaning**: rate follows state (calm ~14/min, stress brings bursts and doubles, awe and anger are rare and slow); a blink on a realization reads as a thought landing. Never blink two characters together (twinning). Every blink shows one fully closed frame.
- **Looking away** = thinking, shame or hiding; **down** = sadness, submission, memory; **up** = hope, prayer, recall. Return to the partner or the lens on the key moment.
- Eye-line continuity: note who or what each character looks at on a shot's first and last frame so the next shot matches.

## body, breath and hands
- **Centre of gravity**: high (chest and chin up) for confidence, pride, hope; low (sinking, hunched) for fear, grief, fatigue. **Tempo**: the most dangerous or most certain characters move least; fear and nerves are quick and ragged. **Openness**: open chest and palms vs arms in, turned away.
- **Breath is the most honest signal.** Calm: slow, low, visible in the shoulders. Tension: fast and shallow. A **held breath** before the hit (state `held`), released as a visible exhale after it, is one of the cheapest strong beats in a reel. A character who just ran cannot stand still and calm.
- **Hands**: every gesture has a verb (reach, offer, shield, stop, count, point, hold self). No gesture illustrates a word ("big" + arms spread); a gesture comes just before the thought, contradicts the words, or is absent. Gesture size follows frame size: micro-gestures in CU, full-body in WS. Hands touching the face, the self or another person are big moments; save them.
- **Posture tells the backstory**: age, work, wounds and self-image are readable in the standing pose before any action.
- **Distance is drama**: closing in is escalation or intimacy, stepping back is fear or rejection, turning one's back is dismissal or hiding the face. A change of distance is a beat change.
- **Status**: high status holds the head still, moves slowly, takes space; low status fidgets, self-touches, asks permission with the eyes. A status break (the strong one shows fear for one beat) is a turning point.

## hesitation, listening and reactions
- **Thought before action**: a 4–10 f hesitation before a hard choice (a half-raised hand, a look away, a breath in). Instant uniform reactions read as mechanical.
- **The assessment moment**: after big news or an impact, give the face 12–24 f to take it in before it reacts (§timing: a read). Cinema lives on these.
- **React while it happens**: the listener's face changes mid-event, not after it ends.
- **The reaction is worth more than the action.** After every strong event, cut to or hold on the face that saw it. lint-emotion warns when a hit has no reaction within 24 f.
- **Inertia**: states don't reset. Fear decays over seconds (breath still fast, a glance back); grief carries into the next scene. Damage accumulates across a story: slower, heavier, greyer.
- **Groups react in a wave**, never in sync: first on the cause frame, the others 3–6 f apart and at different strengths (`reactionDelay`). At a threat, everything stops at once: bustle → stillness is punctuation.

## profile: one consistent performer per character (art-director, bible/characters.json `performance`)
Write once per recurring character and keep it in every shot:
- `engine`: the inner drive in one clause ("decades of keeping watch made vigilance his whole self").
- `body`: centre of gravity, tempo, openness, how age or work shows in the stance.
- `tics`: 1–3 habits, **each with its trigger** ("rubs his thumb on the lamp's brass when worried"). A tic without a trigger is decoration.
- `mask` and `crack`: the face shown to the world, and the exact trigger that breaks it ("stern calm; cracks when a child is near the flame").
- `softens_for`: one person, animal or object that genuinely softens the face (one only).
- `rest_state`: the life STATE for calm moments, so idles match the person.
- `map`: how life.mjs channels drive this character's drawing (e.g. `brow → eyebrow y and angle`, `lids → eyelid rect`, `breath → torso scaleY 1+0.02·b`, `pose.cog → hip y`). Styles with minimal faces (ink, silhouette, small pixel people) map emotion to pose, breath, head and light instead.
- **Transform, don't delete**: when a shot makes a habit impossible (seated, carrying something), the same energy moves to another outlet (a pacer who must sit taps a foot).

## library (engine/lib/life.mjs, pure seeded functions)
- `EXPRESSIONS` (24): neutral, attentive, curious, thinking, hopeful, joy, tender, relief, awe, surprise, worry, fear, dread, sad, grief, shame, anger, fury, determined, disgust, smug, suspicious, tired, resolve. Face channels: brow, inner (inner-brow lift), lids, squint, mouth, open, press, asym, tilt, lift, tint. `expression(name, intensity 0–5)`. Reference sheet: `reels/_emotion_test/renders/expressions.png`.
- `POSES` (22): neutral, idle_open, listening, reach, offer, point_out, protect, recoil, cower, slump, kneel, pray, look_up, stand_tall, stride, brace, confront, defeat, turn_away, hesitate, embrace, triumph. Body channels: cog, lean, shoulders, open, headTilt, headLift, weight, hands (named `GESTURES`).
- `STATES` (19 consistent body states): calm, attentive, curious, joy, hope, tender, relief, awe, tension, dread, fear, sad, grief, shame, anger, determined, reflection, defeat, held. Each sets the expression, pose, blink rate, breath rate and depth, gaze fixation length and spread, and movement tempo.
- `performAt(f, {seed, track})` returns everything for frame f: `face`, `pose`, `lids` (blinks included), `gaze`, `breath`, `tempo`, `anticipation`. A change between track entries follows the §emotions recipe (anticipation squint 4 f before, fast face swap, body settles with overshoot over 10 f). `mask: {expr, k}` plays two truths. `reactionDelay(i)` staggers group reactions.
- Track format (timeline `shots[].performance`, shot-local frames): `[{"who":"watchman","track":[{"f":0,"state":"dread","intensity":4},{"f":30,"state":"held"}]}]`. Overrides: `{"f":12,"state":"relief","expr":"tender","pose":"kneel","mask":{"expr":"fear","k":0.3}}`.
- Engineers: `import { performAt } from '../../../engine/lib/life.mjs'`, call it per frame with the shot-local frame and one seed per character, then pass the values into the character's draw function through its `map`. Never hand-animate blinks or breathing.

## acting scale (self-check on the keyframe proof and beat strips)
0 mannequin (moves, no behavior) · 1 indicating (faces display labels, gestures illustrate) · 2 diligent (a want is guessable, but one tactic, late reactions, empty pauses) · 3 craftsman (want, beat changes, reactions, body makes sense) · 4 alive (continuous behavior, eye life, contradiction between channels, reactions during events, one surprising-but-true choice) · 5 unforgettable (two truths at once, carried through the whole reel).
Hero shots and every emotional beat aim at 4+. A shot at 2 or below is redesigned, not polished.

## common failures (check the keyframe proof and strips for these)
- A character standing and smiling while nothing happens; a shot with no event (something must change between its first and last frame).
- One brisk speed, events stacked, no holds; reads over before they are understood.
- Faces snapping between expressions; timid poses and takes.
- Mechanical motion: linear moves, every part at once, mirrored or synced limbs and characters.
- A tiny hero in a big empty frame for most of the reel; props floating near a hand instead of touching it.
- Shots that don't link: every shot a different world, screen direction flipping (see seams.md).
- Indicating: the face shows the emotion while the body does nothing; fix it with a want and a physical task.
- Dead eyes (frozen pupils, no blinks), synced blinks, gestures that illustrate words, a reaction that waits for the action to end, a state that resets in the next shot, a close-up with big movement.

**Bearded characters never show a mouth (user rule 2026-12-15).** Their eyes, lids, brows, head, hands and body carry every expression and every spoken line.

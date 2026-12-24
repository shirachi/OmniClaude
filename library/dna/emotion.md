# Emotion DNA: making the viewer feel it
For the screenwriter (§1–3), storyboard (§2–4), cinematographer and vfx-lighting (§4), and the Director's gates (skill `emotional-direction`). Sound is in `audio.md` (section emotion), acting in `acting.md`. Partly adapted from calesthio/generative-media-skills `performance-direction` and zlbigger/story-video-director `ACTING SKILL` (both MIT, see `library/THIRD_PARTY_NOTICES.md`).

**The rule under everything: never write a feeling, write what causes it and what it makes someone do.** "She is sad" gives the engine nothing to draw and the viewer nothing to feel. "She keeps folding the letter smaller and smaller, and stops when she reaches his name" does both. The viewer feels because they watch someone want something and struggle, not because a face displays a label.

## 1. The emotional through-line (script.json `through_line`)
- `controlling_idea`: value + cause in one sentence (story.md).
- `want`: what the hero (or the viewer's stand-in: a reed, a lamp, a grain of sand) wants across the whole reel.
- `belief`: the mistaken belief that the payoff breaks. The deepest emotion in a reel is a belief breaking.
- `motif`: one object that carries the feeling. Plant it, change its state, pay it off. Show it at least 3 times. (A lamp guttering → steady → dies → replaced by dawn.) The motif is also the best transition carrier.

## 2. The emotion block on every beat (script.json `beats[].emotion`)
| key | write | example |
|---|---|---|
| `want` | a verb aimed at someone or something, right now | "make him stay" (not "be loved") |
| `obstacle` | what resists, outside or inside | "he has already packed" / "her pride" |
| `tactic` | how they try: plead, hide, shield, bargain, provoke, confess, wait | "pretends not to care" |
| `value` | `"from → to"` with a sign | `"+safe → -exposed"` |
| `feel` | what the VIEWER feels at the end of the beat (vocabulary below) | `"dread"` |
| `intensity` | viewer's felt intensity 0–5 | `4` |
| `behavior` | the visible action that carries it (≤20 words): eyes, hands, breath, posture, an interrupted task | "stops trimming the wick mid-motion; shoulders rise; he does not breathe" |
| `subtext` | what is meant but not said (optional) | "he already knows" |
| `symbol` | the motif's state in this beat (optional) | "lamp flame dies" |

`feel` vocabulary (it keys the sound palette and the cinema table): tension, fear, dread, sadness, grief, hope, relief, awe, joy, reflection, curiosity, surprise, anger, tenderness, triumph, shame, wonder, resolve.

Separate the character's emotion from the viewer's: a character can be calm while the viewer feels dread (they know what the character doesn't). That gap is suspense.

## 3. How feelings are built (screenwriter, storyboard)
- **Empathy before danger.** Show what the character wants and one small, specific, human behavior (shielding a flame, fixing a crooked frame) before anything threatens it. We fear for people whose want we've seen. Vulnerability beats perfection: one flaw, one effort that costs them.
- **Suspense = the viewer knows more.** Show the danger to the viewer first (the crack in the dam, the oil running low), then let the character not know it. Surprise lasts a second; suspense lasts the whole beat.
- **Anticipation.** Before a big turn, slow down and promise it: a held frame, a sound dropping out, a character freezing. The 9–22 f stillness before the climax (seams.md §4) is the reel-scale version of the animator's anticipation.
- **Turning points come from action or revelation**, never from a caption explaining. Each turn changes the tactic, and the change is visible (acting.md: a pause, a posture change, a new tempo, a gaze shift).
- **Emotional conflict.** The strongest beats hold two truths at once: relief that still trembles, a smile hiding grief, a hero who obeys and hates it. Write both in `behavior` ("smiles at the child; her hand won't let go of the doorframe"). The engine plays it with `mask` (acting.md, library).
- **Climax.** One peak per reel, at 65–90% of runtime, earned by the character's choice. It is the moment the belief breaks or the want is won or lost for good. Nothing else reaches the same intensity.
- **Resolution.** Short (≤10%), and lower: let the viewer breathe and feel what happened. The loop image echoes the opening with its meaning changed (the same lamp, now unneeded).
- **Subtext and symbolism.** Let objects and places say what characters can't: an empty second chair, a door left open, a light that grows as hope grows. Never explain a symbol in a caption. A symbol works when its state changes with the story.

### Emotional pacing (the intensity curve)
- Plot `intensity` across beats before writing captions. Shape: a hook spike (2–3), a build with at least one rest (a quieter beat lets the next one land harder), the single peak, a lower resolution.
- **Rests are not empty**: a rest is a reflection beat, a held look, a silence. Two high beats in a row flatten each other.
- **Fast actions, slow meanings** (acting.md). The peak gets the longest read.
- Run `node tools/lint-emotion.mjs <slug>` after writing script.json: it checks every block, the single peak and its place, rests, value turns and the motif count.

## 4. Feelings into cinema (storyboard intent; cinematographer and vfx-lighting execute)
Every choice must be traceable to the beat's `feel` and `intensity`. If you can't say which feeling a camera move serves, use a still frame.

| feel | shot size | camera | light and color | composition and space | into the next beat |
|---|---|---|---|---|---|
| tension | MCU, slightly tight | slow creeping push_in; no release | contrast up, cool shadows, a single unstable source (flicker) | subject off-center, crowded by frame edge or foreground | hold it, cut mid-motion (cut-the-curve) |
| fear | CU → sudden WS | handheld on events only, snap_zoom on the hit | hard shadow over the face, desaturate, the light source threatened | small subject, large dark negative space, danger in frame before the character sees it | hard cut on the hit, or match_zoom into darkness |
| dread | WS, static | locked off or a very slow push_in; stillness | low key, light shrinking, color draining | the threat still in the frame, the character unaware or frozen | a long hold, then a silence (vacuum) |
| sadness / grief | WS for isolation, CU on one detail (a hand, an object) | slow pull_out (the world gets bigger, the character smaller), or none | blue/desaturated, soft low light, no rim | lots of negative space, the character at the edge, an empty place where someone was | slow carriers (continuous_camera, morph_carry, a slow mask_wipe); never a whip_pan |
| hope | MS → WS | crane up, slow push toward the light | warm source appears in the frame and grows | headroom, the character facing into open space, eyes up | an upward vector (seams.md: up = elevation) |
| relief | MS | settle: a small pull_out with an ease-out, then rest | warmth returns, contrast drops | the frame opens, the subject recentered, balanced | soft transition, music returns |
| awe | EWS, the character tiny against the thing | slow pull_out or crane; dolly_zoom once for "the world shifts" | the brightest light of the reel, bloom on the source, rim on the character | symmetry, the subject small and centered, overwhelming scale | inverse zoom (pull = arrival) |
| joy | MS, energetic | punchy moves on the beat, small overshoot | saturated, warm, high key | open, dynamic diagonals | whip or match cut on the beat |
| reflection | MCU, then a held WS | none or a barely-there drift; deliberate hold | soft, low contrast, one warm practical | quiet, balanced, room around the head | slow, carrying a motif across |
| triumph / resolve | low angle MS | push_in to the face on the decision, then a rising crane | strong key from behind/side, the accent at peak | the hero tall in the frame, big headroom | cut on the action |
| tenderness | CU, two characters close | almost still; very slow push | warm, soft, rosy, low contrast | faces close (intimate distance), soft foreground | gentle carrier (a hand, a light) |

Universal rules:
- **Close-ups are for thought, not action.** The tighter the shot, the smaller the movement: in a CU only the eyes, breath and a micro-gesture move (acting.md).
- **Wide shots are for isolation, scale and consequence.** Cut wide after a loss to show how alone the character is now.
- **Camera moves follow the emotional change, not the plot.** Push in when the character realizes; pull out when they lose; rise when they hope. Don't move during a pure read.
- **Stillness and negative space** are the strongest tools in a 30 s reel. The stillest, emptiest frame goes right before the biggest hit. lint-emotion checks this.
- **Light carries the arc.** Decide one light story per reel in lookdev (a lamp dying and the dawn coming; cold to warm; one shaft widening). Light sources stay where they are from shot to shot unless the story moves them.
- **Color shifts slowly and on purpose**: palette temperature follows the intensity curve, not each shot's taste.
- **One focal accent per frame** (motion.md): during emotional beats it sits on the eyes, the hands, or the motif.
- **Transitions are emotional too**: fast transitions for energy, slow ones for loss; never a whip_pan into a quiet beat (transition-selection).

## 5. Common failures
- Generic labels ("emotional", "sad music", "dramatic lighting") instead of a cause and a behavior.
- Every beat at the same intensity; a peak in the first half; two peaks.
- Music, motion and light all saying the same thing at the same loudness all the time. Contrast is the signal: silence before sound, stillness before motion, dark before light.
- The emotion arrives with no build (free tears) or vanishes in the next shot (no inertia).
- The reaction cut short. After a big event, the most valuable shot is the face that saw it.
- Explaining the symbol or the subtext in a caption.

# Audio DNA

## events
Kinds: impact, whoosh, riser, pop, tick, chime, drop, swell, vacuum. Default recipes (starting values, tune by data):
- impact: sine 90→45 Hz exponential pitch drop over 250 ms + 8 ms noise click (high-passed 2 kHz) + low-passed noise tail 600 ms; peak ≈ −6 dBFS.
- whoosh: band-passed noise, center 250→4000 Hz exponential sweep over 12–20 frames, Q≈1.5, volume swell, pan with the object.
- riser: saw + noise, cutoff 300→8000 Hz over 0.5–1.5 s, pitch +7 semitones.
- pop / tick: sine or triangle 800–1600 Hz (key-tuned), 25–40 ms, exponential decay, light click.
- chime: 2-operator FM bell (ratio 3.5, decaying index), pentatonic, 400–900 ms, light reverb.
- swell: pad chord fade-in 0.8 s with the low-pass opening.
- drop: sub sine 55→35 Hz over 400 ms with soft saturation.
- vacuum: music and ambience −12 dB for 2–4 frames before the hit.

## mix
- Targets: −14 LUFS integrated, true peak ≤ −1 dBTP, LRA ≤ 7, high-pass at 30 Hz, final limiter.
- Music sits 6–8 dB under the SFX bus; duck 3–6 dB on events (attack ~80 ms, release ~300 ms).

## satisfying
- Layer transient + body + tail. Tune pitched sounds to the track's key.
- Humanize repeats (±3% pitch, ±1.5 dB, round-robin).
- Vacuum before the biggest hit; sub drop ≤60 Hz only on that hit.
- Stereo movement follows on-screen motion. Cut tails at zero crossings. Avoid stacking energy at 2–4 kHz.

## emotion (sound direction per `feel`; recipes in engine/audio/recipes.mjs)
**Silence is a choice, music is not a default.** Plan where music is absent before planning where it plays: a score.json section with `"layers": []` (or a gap) is silent. Silence lands hardest right before the peak, after a loss, and on a realization. lint-emotion warns when music runs under every frame (write `score.silence_note` if that is deliberate).

Tools, all generated offline (no network):
- **Ambience beds**: `score.json "ambience": [{"type":"wind|room|night|rain|cave|drone","from":f,"to":f,"db":-27,"pan":0}]`. Sustained bus (vacuums dip it, VO ducks it). A world without air reads as a slideshow; most reels need one bed, changing with the place or the mood.
- **Breath**: event kind `breath`, `"variant": "in|out|sigh|gasp|shaky"`. Bind it to a visible chest or shoulder move (api.hit). Gasp on a shock, held silence then a sigh on relief, shaky on fear or crying.
- **Heartbeat**: event kind `heartbeat` (variant `single` = lub only), one event per beat; speed up the spacing as tension rises (90 bpm calm → 140 panic), stop it dead before the hit.
- **Foley**: event kind `foley`, `"variant": "step|cloth|paper|wood|stone|drip"`. Small, close, specific sounds make the viewer lean in. Only sounds you can see.
- Breath and foley never duck the music. Variants go in the event or in sfx_map (`{"recipe":"foley","variant":"paper"}`).

| feel | music | ambience | foley / breath | silence and transitions |
|---|---|---|---|---|
| tension | pad + quiet arp, energy 0.3–0.5, no kick; a sustained note that does not resolve | drone low under room or wind | small sharp foley (wood, cloth); quick shallow breaths | thin the layers instead of adding them; riser into the turn |
| fear | strip to pad or nothing; sudden stop | wind or drone rising, then cut | gasp, heartbeat speeding up, shaky breath | vacuum, then the hit; drop everything on the scare |
| dread | no music, or one low pad | drone + night/room, slow | heartbeat single beats far apart; held breath (silence) | long silence before the hit; nothing should "comfort" |
| sadness / grief | sparse pad, slow, low energy 0.2–0.3, no rhythm | room tone or rain, distant | a sigh, one object sound (cloth, paper) | music enters late (after the loss has been felt), fades out early |
| hope | pad opens (swell), arp enters gently, rising energy | night thins, wind softens | a breath in on the realization | swell into the light; up-vector transitions |
| relief | the held music returns softly, energy steps down | the earlier bed returns, lighter | a long out-breath or sigh exactly on the release | silence → first note on the relief frame |
| awe | widest chord, slow swell, energy 0.6–1 at the reveal | strip the ambience away (or a soft drone) | a gasp or breath in | a vacuum of 2–4 f, then the swell; no busy rhythm |
| joy | full bed with kick and arp on the beat, energy 0.8–1 | lively but low | steps, pops, ticks on the beat | cut on the beat; the music carries |
| reflection | solo pad or solo chime, slow | room tone, soft night | one quiet foley (page turn, drip) | room for the voice; leave long tails |

Rules:
- **Contrast is the signal**: silence before sound, sparse before full, low before high. The loudest music section belongs to the emotional peak (lint-emotion checks it).
- **One sound idea per emotional beat**: a heartbeat, a breath, a single chime. Stacking signals dilutes them.
- **Sound transitions**: let a sound bridge the cut (an ambience that continues, a breath that starts before the cut, a J-cut of the next scene's bed 6–12 f early). A hard cut in the ambience is a statement; save it for shocks.
- **The voice is the emotion's carrier** when there is VO: duck everything under it, leave gaps around its key lines, put silence after the most important sentence.
- QA cannot hear tone or feeling. Emotional sound is judged from data (placement, silence spans, peaks) and the user's ears (skill `emotional-review`).

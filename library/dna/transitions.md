# Transition grammar
Every transition has: a carrier, an easing, a beat-locked hit frame, and a sound. Never linear. Never the same type twice in a row.

1. match_zoom (scale-through): zoom into an element until its inner structure becomes the next scene (crystal → atom lattice; hive → field). 12–24 frames, outExpo, ending in a 2–4 frame bloom_flash that masks the swap. Anchor = carrier center. Sound: riser starting ~10 frames earlier, impact on the flash frame.
2. morph_carry: one continuous shape morphs into the next scene's key shape (helix → sine chain → twin helices). 18–36 frames, inOutCubic, interpolate path points, lerp color in linear space. Sound: pitched glide in the morph direction.
3. bloom_flash: 2–4 frame additive white or accent spike (alpha 0 → 0.9 → 0) that hides a swap. Always paired with an impact.
4. whip_pan: 8–12 frame pan with directional smear; the next scene enters from the same direction. Sound: whoosh panned along the motion.
5. continuous_camera: a persistent world; the camera travels between points of interest while labels pop in and out. 24–60 frames, outCubic with slight overshoot.
6. counter_break: a number ramps (for example °C) and at the threshold the scene breaks into the next state (lattice → particles). Ticks accelerate with rising pitch; impact at the threshold.
7. mask_wipe / text_swap: caption change via mask reveal; the key word flips to the accent color. 6–10 frames. Sound: soft tick.
8. parallax_push: cinematic push-in through fg/mid/bg layers to a new framing. 20–40 frames. Sound: swell.

Vector ledger (doctrine: `.claude/skills/transition-selection/seams.md`):
- Every transition object carries `"vector": "left|right|up|down|push|pull"`.
- Pick ONE current per reel (default left) and ride it on ordinary seams. Spend up (revelation), push (deeper into the same idea) and pull (arrival/payoff) only on meaning.
- Never put opposite vectors on consecutive seams without a visible cause.
- A `cut` with a carrier is a cut-the-curve: exit and entry both mid-motion in the vector.
- Use 3–4 types per reel. Before the climax hit, hold 9–22 frames of stillness.
- Write the climax shot's reads in its `keyframes` note (`library/dna/acting.md` §timing).

Continuity rules: motion direction continues across the cut; bridge color and luminance (no jumps); keep the subject centroid within ~10% across a cut unless the shift is the effect; start anticipation sound before the visual, land the impact on the exact frame.

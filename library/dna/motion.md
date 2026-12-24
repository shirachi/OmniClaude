# Motion and look DNA

## motion
- Defaults: overshoot 8–12% (outBack ≈1.4); overlap offsets 2–4 frames; anticipation 4–6 frames; squash/stretch 0.85–1.15; caption hold ≥12 frames per word group.
- Easing names: outExpo, outCubic, inOutCubic, outBack, spring(k, c) closed-form. Linear only for looping rotation or scroll.
- Nothing is ever static: idle drift, parallax breathing, camera sway ≤0.5% amplitude. That is the floor, not the content. Every hold also needs a route: a staged reveal, camera with intent, sequenced life (a counter, a spreading light) or an acted beat. Pause test: at any frame, something meaningful is mid-flight.
- Deliberate holds are allowed and wanted: fast move → stillness → next move. Use ≥3 per reel, including 9–22 f of stillness right before the climax hit. Constant motion reads amateur; the contrast reads expensive.
- Entrances: animate 2–3 properties together (y + opacity + scale), never one alone. Stagger 3 f for words, 4–5 f for cards and icons, 6 f for big blocks, with total stagger ≤15 f. Nothing important enters on the same frame as another.
- A single entrance is ≤24 f; a longer build-up is a stagger, not one slow element. Similar elements share one ease and one duration.
- Exits are animated and run ≈75% of the entrance length (exception: cut-the-curve entries are longer than exits). Nothing just vanishes.
- Entrances never start from scale 0 (it reads as a pop): start at 0.9–0.97 with opacity 0→1. The exception is a deliberate burst from a point, such as a spark or a star birth.
- Never use in* eases (inQuad, inCubic, inExpo) on an entrance: they delay the moment the eye is watching. Entrances use out* curves; on-screen moves use inOut*. in* eases belong only to exits into a cut (seams.md).
- If a crossfade or morph shows two overlapping states, add a 2–4 px blur on its middle frames so it reads as one transformation. Keep the blur under 20 px.
- Spring bounce stays subtle (`spring(k, c)` with damping ratio c ≈ 0.35–0.6, which is about 30% down to 10% overshoot). Save bigger bounce for playful or cartoon beats.
- No outBounce or outElastic on entrances (outBack 1.4–1.7 is the overshoot). Cause and reaction start on the same frame. Big things settle slower, small things snap.
- Kinetic titles, text handoffs and group slides: waterfall entry, waterfall cut and the 3-phase nudge curve (`.claude/skills/transition-selection/seams.md` §6–7). Character acting: `library/dna/acting.md`.
- Impact shake: damped sine, 2–6 px, ~10 frames. Motion blur: 3–4 sub-samples for elements faster than ~40 px/frame.
- Counters: monospace digits, eased ramp, tick events on each step.

## look
- One signature accent color; 5–7 colors total with roles.
- Three depth layers (bg/mid/fg) with parallax; one key light direction; rim light on emissives.
- Bloom on emissives (strength 0.2–0.5), grain 2–3%, vignette 15–25%, fog for depth.
- Kinetic captions on a plate or stroke; text contrast ≥7:1; safe zones from style.json.
- The signature accent marks ONE focal element per frame, because that is where the eye goes. Ambient glow follows the style (neon-glow may glow everywhere), but only one element sits at peak bloom.
- Nothing key touches the frame edge; critical text stays in the middle ~75% vertically.

## engineer self-check (before reporting a scene done)
1. No linear eases except loops and scrolls; every tween clamped.
2. Entrances staggered on 2–3 properties; exits animated and faster.
3. Fast movers (>35–40 px/frame) are blurred; static frames have a route, not just drift.
4. ≥1 deliberate hold per scene; stillness before its biggest hit.
5. One focal accent per frame; nothing key on the frame edge.
6. Seams follow the shot's `vector`: exit still moving on the last frame, entry already moving on the first.
7. Cheap check: `node tools/sheet.mjs <slug> --strips` for the scene's seams and key motion, not the whole reel.

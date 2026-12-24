# cursed-fig-tree (voxel-chibi, 2026-12-17/18): lessons
Shipped on the user's "Looks good" after one QA loop (pass 1: 8.00, hook 7.5; not re-scored).

1. Perf files drift from the frozen timeline during S4a. Write `perf/_changes.md` while making key frames and have the storyboard update the generator from it BEFORE S4b briefs, or neighbour shots get built on stale marks. → engineer-work-split
2. Two-shots with Peter in front of Jesus: Peter's big hair covers half of Jesus' face, and moving Jesus right crops him at the frame edge. Two nudges failed; hiding Jesus and letting Peter look off-screen fixed it. Decide early: separate the heads by at least one head width, or single shots. → style-voxel-chibi
3. A push-in that loses a character mid-move pops. Use a hard in-shot cut and hide them on that frame. → camera-language
4. Flat foot prints at a low lens never showed (three tries). Prints need height/relief toward the lens. The fix lives in `reels/cursed-fig-tree/perf/_b.mjs`. → style-voxel-chibi props
5. A dissolve from a big centred prop (coin) ghosts it over the next shot's faces: end the prop low or off the faces' spot. → transition-selection
6. A tiny, still far figure with LIFE cam off trips tier0 freeze; give far shots a slow push ending on the approved framing.
7. De-ess every Gemini take (DEESS_DB=20 DEESS_HZ=3000); the composer flagged sibilance at -13.7 dBFS; after it -22.4 and WER stayed 0.
8. Usage limit hit twice mid-S4b: engineers' work survives; resume each with SendMessage, then re-run finish (shots are cached).
9. "Word and picture together" was missed on "roots" (s14 shows branches at the word). Check every literal noun's frame on the sync strip before QA.

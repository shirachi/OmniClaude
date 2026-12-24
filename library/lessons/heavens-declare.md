# Retrospective: heavens-declare (56 s pixel3d scale zoom, Nov 2026)
A true-3D pixel3d reel: one continuous camera flies from a doomscroller's apartment out to the observable universe and back (10^0 → 10^26 m), with a DISTANCE FROM YOU meter, holds H1–H6, Psalm 19:1 with a gold-particle cross and angels, and a seamless loop. Music only (song 14.5–70.56 s, 137 BPM, drop 13.36 s). Delivered 2026-11-28: 1080x1920, true 60 fps, 3364 frames, −14.1 LUFS. Total ≈2.95M tokens.

## Token spend
| Phase | Tokens |
|---|---|
| S0–S1 intake + script | 85k |
| Blueprint + QA of it | 101k |
| Grey-box prototype, its QA, its fixes | 556k |
| Bands (space, Earth, town), integration, rework | 1.10M |
| v3 user changes after the keyframe proof (§13–13c) | 835k |
| S8 final export | 250k |

The prototype paid for itself: QA on a grey box with per-frame luma, frame-diff and `cam(t)` found 12 defects before any art existed. Most of the money still went on **content changes at the keyframe proof** (labels, verse, cross, angels, the 6 7, the gravity sheet). A richer checkpoint (a) would have caught many of them.

## What the user changed, and the rule that came out of it
1. **Earth must look real from orbit.** Stylised globe rejected → NASA Blue Marble textures (`library/assets/globe3d-kit/textures`, 16k day map). Low altitude may stay stylised. *Rule: real places seen from space look photographic. Ask at intake.*
2. **Exact on-screen strings.** The user rewrote most labels and captions in their own voice ("YOUR BUM AHH…"). *Rule: show the full text table at checkpoint (a), not just the hook.*
3. **Scripture beat = big text plus a formed symbol.** The verse replaced a generic line. The cross must be solid with classic proportions; angels (Ophanim, Seraphim) must read as whole figures, not particle clouds.
4. **Hidden details must be found, not announced.** The "6 7" in the cosmic web must look naturally occurring. The hand of God was added and then **removed**. *Rule: propose an easter egg once, subtle; don't stack symbols.*
5. **Accuracy beats convenience.** Saturn and Uranus became edge labels pointing at their true direction, not moved closer. The black-hole inset is tagged ILLUSTRATION (Gaia BH1 is dormant). The Director tightened the H4 claim to "ONLY KNOWN PLANET WITH LIQUID SURFACE WATER".
6. **Speed needs a texture.** Wind striations on the fast climb and a pass through a cloud (≤2 white frames at 60 fps). Both are driven by distance and speed, so they mirror on the fall home.
7. **Physics diagrams move.** The gravity sheet tilts ~15°, precesses about a quarter turn per hold and counter-rotates against the camera. Face-on rings read as flat.
8. **Meter: one line, no dead space.** Number and unit on one line, box sized to the longest string.

## Defects found in verification (cheap to catch, expensive to miss)
- **One-frame luma pops** where a model swaps at a scale threshold (f890→891, 96→64). Crossfade by size, never a hard switch. Run frame-diff over every plate.
- **Heading whips** when the framing offset retargets (−88…+56°/s). Blend offsets by log r over ≥0.8 s.
- **Launch and landing off the music.** Lock ease start, 1 decade/s and full speed to measured audio events (13.36 / 13.57 / 13.80 s). The landing ends on the boom.
- **Dead frames in empty decades** (frame-diff 0.0). Add stand-in layers and streaks; spend less time where nothing exists.
- **Flat frames when flying through bands or the cross.** Hollow centres, band alpha ≤0.3 from inside, particles part before the camera passes.
- **Text on busy art**: white on cream, gold on gold. Scrim ≥80% behind the verse.
- **Brightness steps between modules** (town→Earth at F820, F3296). Match ground luma and light across the handoff.
- **Blown sun glint** on the ocean. Keep specular small and soft.

## Engine and pipeline notes
- `engine/lib/mux.mjs` openEncoder is fixed at 30 fps: a 60 fps reel through `tools/finish.mjs --final` plays at half speed. Use the reel's own route (`reels/heavens-declare/qa/final_export.sh`) until fixed.
- `finish.mjs --final` always builds a scored mix. Music-only reels need their own mux step.
- Loop check: `cmp` plate 0 against plate N; the last frame must equal frame 0, text included (fade it in during the landing).
- Team override that worked: Director + 2 animation-engineers (camera/meter/text vs band art) + qa, with modules (`_town`, `_earth`, `_field`, `_helio`, `_bh`, `_galaxy`, `_cosmos`, `_cross`, `_streaks`) replacing named grey-box parts. Each owner edits only its module files.
- 15 fps previews for review, true 60 fps only for the final.

## Next scale-zoom or pixel3d reel
- Build the grey-box prototype first, and QA it with numbers (luma, frame-diff, camera rates), not just looks.
- At checkpoint (a), show every on-screen string, the scripture beat, any symbols and easter eggs, and which views must be photoreal.
- Start from `library/assets/globe3d-kit` and this reel's modules. Promote them before the next reel needs them.
- Open: optional gentle SFX pass, asset promotion, `clean.mjs` dry run.

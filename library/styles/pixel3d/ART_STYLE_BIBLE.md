# ART STYLE BIBLE: pixel3d (pixelated real-time 3D)
Version 1, 2026-11-18. Applies to `/lowpoly3dpixelated` reels (pixel mode is the default there). Enforced by skill `art-style-replication`; built with skill `style-lowpoly3d`.

## 0. Sources and scope
| id | file (copy) | length | shots | role |
|---|---|---|---|---|
| A10 | `references/absolute10/ref.mp4` | 98.1 s | 31 | first reference (study: `references/absolute10/style_lock.md`) |
| R1 | `references/pixel3d/reel1.mp4` | 105.6 s | 27 | "what if" narrative, cosmic time-lapse |
| R2 | `references/pixel3d/reel2.mp4` | 96.6 s | 30 | "what if" narrative, city nights |
| R3 | `references/pixel3d/reel3.mp4` | 113.1 s | 35 | "what if" narrative, city days |
| R4 | `references/pixel3d/reel4.mp4` | 20.4 s | 13 (lightning jumps) | music loop, no VO |

- Originals stay untouched in the user's Downloads folder. These are copies.
- Per-reel evidence lives in `references/pixel3d/rN/`:
  - `timeline.md`: the per-shot table
  - `forensics.json`, `scene_scores.json`
  - `motion_K.png`: start, mid and end frames per shot
  - `native/`: full-res frames
  - `pixel_grid.json`
  - `audio.json`
  - `stems/`: Demucs output
  - `vo_cache.json`
  - `summary.json`
  - `shot_notes.json`
- Shared evidence: `references/pixel3d/colour_stats.json`.
- **Scope (user):** copy the *style*: pixel look, objects, characters, camera work. Never copy any of the following (rule 13):
  - the formats (A10's world-chooser; R1–R3's "what if" + end-card poll)
  - scripts, characters (the rust jacket + blue backpack hero)
  - layouts or brand marks (soft-drink logos, the creator's "Z"/name marks, @handles)

### Confidence labels
- **[M] measured:** a signal measurement with a tool and file named.
- **[O] observed:** seen on the motion sheets in 2 or more references.
- **[I] inferred:** consistent with the evidence but not provable from pixels.
- **[U] unknown:** cannot be determined from the references; do not invent it.

## 1. Technical render spec
| property | value | conf | evidence |
|---|---|---|---|
| Output | 720×1280 at 30 fps, H.264 platform re-encode (`AVC Coding`), HE-AAC | [M] | ffprobe, `forensics.json` stats |
| Render buffer | **270×480** (A10, R1; R4 ≈ 259 because of a 2D zoom) or **360×640** (R2, R3) | [M] | `pixel_grid.py`, FFT period 2.67 / 2.00 px at 720 |
| Upscale | nearest-neighbour, integer-like blocks; edge energy on the grid 0.49–0.55 (random 0.37–0.50) | [M] | `pixel_grid.json` edge_on_grid |
| Anti-aliasing | none (stair-stepped silhouettes; foliage and crowds sparkle between frames) | [O] | native frames, all 5 |
| Colour depth | smooth gradients, **no posterize**; 4.5k–11.3k distinct 6-bit colours per frame (R4 1.1k: a dark scene) | [M] | colours_6bit_median |
| Dither | ordered dither in flat dark areas **in A10 only** (checker ratio 2.16); R1–R4 0.62–1.0 (none) | [M] | checker_ratio |
| Film grain | not detectable after re-encode | [U] | |
| Bloom | on suns, lamps, neon, lava, laser and glowing FX | [O] | R1 #6 #17 #21, R2 #14 #16, R3 #32 |
| Fog | exponential distance fog in exteriors (graveyard, city, storm) | [O] | R1 #11 #13, R2 #5 |
| Loudness | −14 LUFS integrated (all) | [M] | ref-stats |
| Authoring engine | not identifiable (Unity, Unreal or three.js-type stock assets) | [U] | |

**OmniClaude mapping:**
- `engine3d` renders natively at 1080/`pixel` (4 → 270×480, 3 → 360×640), with `samples: 0` and PNG plates.
- The 2D engine upscales with `imageSmoothingEnabled = false`.
- `grade.dither` defaults to 0.006. Set it to 0 to match R1–R4.

## 2. Rules
### CORE (every pixel3d reel)
1. The pixel filter: native low-res render, no AA, nearest upscale, smooth gradients. Grid 4 by default; use 3 when faces, interiors or small props must read. [M]
2. True perspective 3D: rigged semi-realistic humans (about 1:7, natural faces), low-poly stylised props and buildings, real shadows, fog. [O]
3. One recurring hero in most shots. The hero visibly **ages** or changes over the reel in R1–R3; the rig stays the same. [O]
4. Captions: an own bitmap pixel font on the plate grid, sentence case, white with a 1-px black outline, no plate, 1–3 balanced lines, centred. Glyph pixel = 2 plate pixels. [M: R2 34.5 px advance, R1 41 px at 1080]
5. Camera: slow motivated moves, mostly pushes (57 of 92 shots in R1–R3 push; 19 locked; 7 track; 3 pull-back; 2 crane; 4 drift or pan). No handheld shake, except one POV beat. [O]
6. Edit: cut on VO phrase starts, using the R1–R3 numbers below.
   - 73–82 % of cuts sit within 0.3 s of a phrase start.
   - The median offset is 1–2 frames after the word onset, IQR −6…+3 frames; whisper is ±0.1 s, so the sign is [I].
   - Median shot 2.3–3.4 s; p10 1.1–1.8 s; p90 5.1–6.9 s; max 9.7–10.6 s.
   - 15–18 cuts/min. [M `summary.json` pacing_v2]
7. Lighting: one motivated key (sun, lamp, window, neon or screen) with warm/cool contrast. Night interiors are warm lamps against blue windows. [O]

### FLEXIBLE (choose per topic; do not force)
- **HUD counter** at the top that ticks during shots: R1 `YEAR` (yellow, y≈11 %), R2 `AGE` large plus `AWAKE … h` (y≈5–11 %), R3 `WINS / LOSSES`. Absent in A10 and R4. Use it only when the story tracks a number. [O]
- **Caption position:** upper (R1 y≈17 %, A10 y≈21–23 %) or lower third (R2 ≈70 %, R3 ≈69 %). [O]
- **Karaoke:** dim upcoming words, white spoken (R2, R3); R1 and A10 show whole lines. [O]
- **Keyword colour** in captions or HUD (R2 blue "SLEEP", R1 yellow header). [O]
- **Hook title:** white lead-in line + a big coloured keyword over shot 1 (R1–R3). [O]
- **End card:** question + coloured keyword + YES/NO + small "FOLLOW FOR MORE". It sits on black (R3) or dissolves over the dimmed last shot (R2). It is a format device, so use it only if the script wants it. [O]
- **World type:**
  - city and interiors, the dominant type in R1–R3: bus, train, diner, laundromat, store, apartment, office, airport, classroom, race track, poker room
  - nature/fantasy (A10, R4)
  - cosmic (R1 end)
- **Music-led mode (R4):** no VO, a locked wide, lightning or flash events on the beat (75 % within 2 f), 110 BPM. [M]

### SHOT-SPECIFIC (use when the beat calls for it)
| device | recipe | refs |
|---|---|---|
| Bird's-eye fall | camera straight down, falling with the hero toward a street | R1 #1 |
| Worm's-eye threat | camera at y 0.3–0.6 under a falling object, sky behind | R3 #1 |
| Top-down insert | 1–2 s straight down on a prop (magazine, cards, bed) | R2 #27, R3 #15 #18 |
| Screen / board insert | frontal on a TV or scoreboard, slight push | R3 #11 #27 |
| OTS + occluder | shoulder or seat back filling 20–35 % of the frame edge | R2 #8 #13 #15, R3 #6 |
| POV hands | over the hero's hands onto the action | R2 #4 |
| Side track | camera parallel to a walking or running hero | R1 #3, R2 #23, R3 #10 |
| Pull-back reveal | dolly back down an aisle or out of a scene | R1 #20 #24, R2 #26 |
| Crane-up aerial | rooftop back shot rising to an aerial city | R2 #29 |
| Time-lapse in one shot | the HUD ticks fast while the shot holds and pushes | R1 #9–#11, R2 #6 #23, R3 #31 |
| VFX transition in place | the subject evaporates or disperses on a locked frame | R1 #25 #26 |
| Plate zoom | 2D zoom on the pixel plate; pixels grow (2.67 → 2.90 px over 16 s) | R4 |
| TV-static opener | about 4 s of noise, then a hard cut | R4 #1 |

## 3. Characters [O]
- Semi-realistic, rigged, mocap-animated: idle, walk, run, sit, talk, embrace, hold, point, thumbs-up, write, gesture.
- Real clothing: jackets, jeans, shirts, dresses, sneakers.
- Faces are natural, with no toon outlines. There are no visible lip-sync close-ups. Talking is mostly in wides, MS or backs; CU reaction shots are rare (R1 #23 #27, R3 #7 #30).
- **Hero signature:** a single strong jacket colour plus a contrasting accessory, shown from behind in many shots, so it reads instantly.
  - Invent a NEW signature per reel.
  - Ageing is shown with grey hair, posture and a cane-like slowness (R2 #24–#29, R3 #31–#34).
- **Secondary cast:** partner, family, crowd and workers, in varied muted outfits. Crowds are instanced and sparse (5–30).
- **OmniClaude:** `S.character` (UAL rig, 45 clips).
  - Gap: clothing is painted on bands, so it reads as fitted clothes, not real garments.
  - Gap: there is no ageing control beyond `hairColor` and pose.

## 4. Environments and props [O]
- Stock-like low-poly but detailed props: cars and taxis, buses, desks, beds, tables, chairs, fridges, shelves, TVs, windows with lit city behind, string lights, ferris wheel, horses, palms, pools, graves, drones.
- Instanced building blocks with lit window grids for cities.
- Interiors are small sets lit from inside, with a window to a night city as the background card (R2 #7 #8 #20).
- Exteriors use wet ground reflections at night, fog depth, a big sun and gradient skies.
- **OmniClaude:** the nature kit (68 models) plus primitives (`house`, boxes).
  - **Kits (2026-11-18):** Kenney Furniture / Car / City kits and the Quaternius Downtown City MegaKit are installed. Build rooms and streets with `S.asset(...)` (see `library/assets/3d/README.md`), not box primitives. Remaining gaps: no modern garment meshes, no textured interior wall/floor set (use Kenney `wall*`/`floor*` or procedural textures).
  - **Interim:** build rooms from boxes, use emissive window-grid planes for cities, and `S.house`.

## 5. Light and colour [M + O]
- Mean saturation 0.35–0.45 (moderate, never neon-flat).
- Mean value: 0.35–0.53 for VO reels, 0.15 for R4.
- Dark-pixel share: 10–34 % (R4 73 %). [M `colour_stats.json`]
- Typical key/fill pairs:
  - warm amber lamps `#C08476` `#CCA680` against deep blue-violet shadows `#1D1E34` `#333B52`
  - near-black `#130A0C` `#160D12`
  - sunsets orange `#F59447`, rust `#C45B31`
  - cool sky `#5999B7` `#7482A1`
  - [M k-means, palette per reel in `colour_stats.json`]
- Do not copy a palette 1:1. Pick a warm key and a cool fill per world, and keep saturation ≤0.45 mean.

## 6. Animation [O]
- All human motion is mocap-like loops with crossfades. Props move with simple keyframes (beam falls, cards flip, papers fly, coin falls).
- FX: sparkle glints, lightning, lasers, embers, rain streaks, particle dispersal. Bloom carries the glow.
- Time passing is expressed by the HUD ticking during a held shot, not by fast cutting.
- **OmniClaude:** `anims` timelines, `S.onUpdate`, and particles via `S.THREE`. Rain or lightning has to be built (no kit FX yet).

## 7. Pacing and editing [M]
| | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| shots / min | 14.8 | 18.0 | 18.0 | 35.2 (flashes) |
| median shot | 3.40 s | 3.35 s | 2.27 s | 1.67 s |
| p10–p90 | 1.76–6.92 | 1.22–5.09 | 1.11–6.82 | 0.83–1.70 |
| cuts ≤0.3 s from a VO phrase start | 73 % | 79 % | 82 % | – |
| phrase starts that get a cut | 36 % | 57 % | 50 % | – |
| speech rate | 3.57 w/s | 3.82 w/s | 3.25 w/s | – |

- Transitions: hard cuts. Only one dissolve was measured (R2 into the end card). In-shot VFX dissolves appear in R1 #25–#27. No whip pans or wipes. [M/O]
- VO starts at 0.0 s. Shot 1 carries the hook title for 2.3–3.7 s. [M]

## 8. Audio [M]
- One calm male narrator, median F0 119–124 Hz, deadpan, VO at about −18 dBFS.
- The music bed sits well under it: Demucs drums −34…−44 dBFS, other −30…−39.
- R1–R3 tempograms are flat (beat confidence low; trackers return 126–144 BPM). Do not lock the edit to the beat in VO reels: lock it to the VO.
- R4: 110 BPM, bass and pad, flashes on beats.
- Delivery −14 LUFS.
- OmniClaude: Charon narrator (user pref), music ducking per `mix-and-loudness`, gentle SFX (user pref).

## 9. Typography and HUD (`engine/lib/pixelfont.mjs`)
- Font: own CC0 5×9 bitmap (caps, lowercase with descenders, digits with slashed zero, punctuation). 1-px black outline on 8 neighbours.
- Sizes at 1080 (grid 4):
  - caption `size 2` (8 px/glyph px, 48 px advance)
  - HUD main `size 3`, HUD sub `size 2`
  - hook keyword `size 4–5`
- Reference advances: R1 HUD 41 px, R2 caption 34.5 px (grid 3 × 2 = 6 px unit). [M]
- Colours: white `#FFFFFF`, dim `#8C8C8C`, HUD yellow `#F2CF5B`. Keyword blue, green or red per meaning. [O; hex values approximate under compression]

## 10. Common mistakes (seen in our own tests)
- Smooth AA'd 3D (old lowpoly3d) or thresholded system fonts. Always use the pixel plate and the bitmap font.
- Posterize, heavy grain or a CRT/scanline filter: none of these appear in the references.
- Unbalanced caption wraps with an orphan word. Solved by the balanced wrap.
- Fast cutting for time-lapses: the references hold and tick the HUD.
- Copying the reference hero (rust jacket + blue backpack), soft-drink branding or the creator's marks.
- Nature-only worlds for a city story. Say so as a limitation; don't pretend it matches.
- Measuring the pixel grid on 540-wide previews (grid 3 → 1.5-px blocks). Always measure 1080 frames re-encoded to 720 like the references.

### 10b. Production lessons (jesus-impact-world, snowflake-designer, 2026-11)
- **Payoff and stat text is never in the world depth.** On jesus-impact-world the closing line sat behind the Earth limb ("..ORLD / HANGED"), and stat particles were cut by foreground debris ("13,64€"). Render titles, stats and payoff lines in a screen-space or depth-ignored top pass, with a dark scrim, full opacity, held ≥2 s, centred in the safe zone.
- **Text goes in clear sky.** Keep roofs, pillars, wireframes, planets and ringed bodies out of the text zone, or raise the text or add a scrim. Give stacked labels time and space separation, and add 1 line of leading under date blocks.
- **Only text follows the camera.** World objects (globes, cubes, ribbons) are never camera-attached. Oceans hold zero props: route all scatter through an `isInland` coast-margin test. Remove stray floating cubes.
- **Accumulating light layers stay alive** to the end. A finale globe that is "fully lit" must never regress to dark. Ramp every network, ring and glow layer up, not off.
- **No dead spans.** An empty sky with one prop for ≥1 s reads as a mistake. Keep route lines, the globe, or the next title in frame.
- Glare bloom on lit balls was too strong: cap it. Use a coast-detail layer when the 110m borders sit near a close-up.
- Captions on 3D plates need about 1.4× the default size (about 20 px cap height at 540 w was too small on a phone).
- Caption timing follows the picture: a caption about "every number" waits for the first number.
- Continuous one-take reels: check every shot seam with `qa/seam_check.mjs`. Preview revisions at 15 fps, and lock the concept at the keyframe proof (rounds 2–4 there cost 0.9M).
- **Render cache:** `render3d.mjs` keys on the shot, not the `scenes3d/*.js` source. After any edit, run `--shots sNN --force`.
- **Sparkles in 3D** use a crisp 32-px 4-point star `CanvasTexture` with `NearestFilter` (brightness ~1.5, twinkle power 3). Soft radial glow sprites disappear after pixelation.
- **2D callouts over a 3D plate:** take ownership of `scenes/scXX.mjs` (delete the auto-generated marker), then draw boxed labels with leaders in a `pixelLayer` over the plate. Keep them out of the caption band, and don't duplicate the caption's words.

## 11. Validation targets (`tools/style-compare.mjs`)
| metric | target | tolerance |
|---|---|---|
| pixel period at 720 | 2.67 (grid 4) or 2.00 (grid 3) | ±0.1 |
| edge_on_grid | ≥ 0.45 | |
| colours_6bit | 4k–12k (bright scenes) | |
| checker_ratio | ≤ 1.1 (R1–R4) or about 2 (A10 look) | |
| mean saturation | 0.33–0.46 | |
| median shot | 2.3–3.6 s | |
| cuts ≤0.3 s from a phrase start | ≥ 70 % | |
| speech rate | 3.2–3.9 w/s | |
| caption glyph unit | 2 × plate pixel | exact |
| loudness | −14 LUFS | ±1 |

Character, environment, prop and animation fidelity are judged on a side-by-side sheet (QA rubric in `art-style-replication`), not by numbers.

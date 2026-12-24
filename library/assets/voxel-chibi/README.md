# voxel-chibi prop modules

`props.js` is the base kit (box, sign, burst, light and more). `props-home.mjs` and `props-story.mjs` are props copied from three shipped reels (im-fine, wasnt-plan-b, call-no-father). `props-bible.mjs` adds props from bridge-not-fence, jesus-wept and through-silvanus. In each one the look became an option and the reel's own words and marks were removed.

Load them from a perf's `extras(S, W)`. The imports resolve in node (bake) and in the browser:

```js
import { kit } from '../../../library/assets/voxel-chibi/props.js';
import { stool, clock } from '../../../library/assets/voxel-chibi/props-home.mjs';
import { slab, globe } from '../../../library/assets/voxel-chibi/props-story.mjs';
import { gate, board, openBible } from '../../../library/assets/voxel-chibi/props-bible.mjs';
export async function extras(S, W) { const K = kit(S, W), st = stool(K, { seat: '#e8603c' }); return (f) => { st.set({ pos: [0, -0.8, 0.1], ry: 0.3 }); }; }
```

How every prop works:
- Each prop is built by `name(K, options)` and returns `{ obj, set({...}) }`.
- `set` always takes `pos`, `s` (scale), `rx`/`ry`/`rz` and `show`.
- `pos` is the base centre unless the table says otherwise.
- `set({})` keeps the last placement.
- `set` is pure, so call it every frame.
- Sizes are chibi metres: ground y is -0.8, and a lineup figure is 0.96 m tall.

Proof: `reels/_props_test`, sheet at `qa/sheets/keyframes.png`. The `B.` (props-bible) rows are not on that sheet yet. They have only been parse- and load-checked.

| prop | call | options (default = shipped look) | set() extras | size (m) |
|---|---|---|---|---|
| panel | `H.panel(K, o)` | w h d, lines ('a\nb' or [{t,c,k,glow}]), bg ink border edge, strings | sx sy; `.lines(ls)`, `.paint(key, fn)`; pos = centre | 0.46 x 0.24 x 0.05 |
| stool | `H.stool(K, o)` | kind 'motif' \| 'plain', seat, leg | frost 0..1 | 0.22 sq, seat 0.20 |
| note | `H.note(K, o)` | color, edge | pos = note head | 0.08 x 0.15 |
| gameScreen | `H.gameScreen(K, o)` | text ('LAP 1'), frame, bar; `.screen` = panel for your own art | text | 0.33 x 0.28 |
| controller | `H.controller(K, o)` | color, a, b (button colours) | | 0.12 x 0.04 |
| thermo | `H.thermo(K, o)` | w h, bottom (1.03), lo hi warm, unit ('°C'), label ('CELSIUS'), ink hot cold | deg, level, frost; pos = pole foot | 0.52 x 1.49 tall |
| kart | `H.kart(K, o)` | label ('GO', null = none), color ink skin | | 0.14 long, 0.17 with label |
| lantern | `H.lantern(K, o)` | glass, frame, halo [r,g,b] | glow 0..1 | 0.09 x 0.17 |
| desk | `H.desk(K, o)` | w d h (0.55 0.43 0.42), wood dark knob; `.top` = h | | 0.55 x 0.43 x 0.42 |
| clock | `H.clock(K, o)` | body, face, bells, r | tick 0..1 | 0.16 x 0.2 |
| chair | `H.chair(K, o)` | seat, glowc, frame | spin (seat yaw) | 0.34 x 0.69 |
| alarmLamp | `H.alarmLamp(K, o)` | color, light, li | k 0..1 (dome, point light, halo follow pos); pos = wall plate | 0.3 x 0.15 |
| slab | `ST.slab(K, o)` | w h d (0.5 1.15 0.25), text (null = no plate), bg ink tones; `.sign` | rise 0..h, plate, lit, text | 0.5 x 1.15 |
| pedestal | `ST.pedestal(K, o)` | w d H (0.6 0.6 1.15), seed tones | h (m above the floor, 0 = flush) | 0.6 sq x 1.15 |
| bareStone | `ST.bareStone(K, o)` | size [0.55, 0.22, 0.45], tones | | 0.55 x 0.22 |
| plaque | `ST.plaque(K, o)` | w h, text ('NAME'), bg ink rim | text; pos = bottom centre | 0.56 x 0.23 |
| mug | `ST.mug(K, o)` | top ('#1'), mid ('???'), cubes (['A','B','C']), glazeRim ink red | q (shows mid), letters [[x,y,z,rx,rz,ry] world \| null]; `.cubes` | r 0.125 x 0.27 |
| scroll | `ST.scroll(K, o)` | paper roll rod ink, lines | pos = centre | 0.4 x 0.38 |
| goldSky | `ST.goldSky(K, o)` | stops [[p, colour]] | cam (required), k, dist (34; keep it inside any room wall) | fills the frame |
| globe | `ST.globe(K, o)` | r (0.19), n, standH (0.305) | sep tilt open (split), stand; pos = centre | d 0.38 |
| tower | `ST.tower(K, o)` | h w n (1.25 0.58 12), wallc glassc lit wirec; `.floors` | lift solid wire sway | 0.58 x 1.25 |
| planSheet | `ST.planSheet(K, o)` | w h res lum + drawPlan opts (tower cross big lw paper line gold) | lit 0..1; pos = centre | 0.55 x 0.75 |
| plate | `ST.plate(K, o)` | text ('TEXT'), w h bg ink edge lum | text, yaw = ry; pos = centre | 0.3 x 0.12 |
| starSky | `ST.starSky(K, o)` | pos w h (7.8 x 9.7), cols rows, cross [x, y, h], lum seed drawing paper | f, open(c, r), lines, stars, crossK, at | 7.8 x 9.7 backdrop |
| gate | `B.gate(K, o)` | text ('TEXT', null = no plate), n (3 pickets), picket post bg ink; `.sign` | open 0..1, flip, plate, text; pos = hinge foot | 0.27 x 0.5 with plate |
| coins | `B.coins(K, o)` | n (2), r (0.028), color glow | k 0..1 (drop-in pop); pos = centre | 0.11 x 0.07 |
| xMark | `B.xMark(K, o)` | len thick d angle, color glow | s 0 hides; pos = centre | 0.78 x 0.2 |
| stone | `B.stone(K, o)` | size [0.3, 0.13, 0.2], color top glow | | 0.3 x 0.14 x 0.2 |
| groundRod | `B.groundRod(K, o)` | len (0.62), r, color tip | rz (fall tilt); pos = centre on the floor | 0.62 long |
| crack | `B.crack(K, o)` | pts [[x, z]] (local), seed w seg jit twigs lift color; `.total` | k 0..1 grown; pos default [0, -0.8, 0] | follows pts |
| board | `B.board(K, o)` | w h legs (0.44 0.3 0.34), text ('TEXT'), bg ink wood, clock (true) face rim hands; `.top`, `.sign` | pop 0..1, tip 0..1, text; pos = easel foot | 0.44 x 0.64 |
| splash | `B.splash(K, o)` | n (9), seed, spot ring drop droplet, fall | f (frames from impact; drop falls at f -8..0); pos = impact point | ~0.1 wide |
| textPlate | `B.textPlate(K, o)` | text ('WORD\nmeaning'), w h bg ink font; `.sign` | cam (turns square to cam.pos), s 0 hides, text; pos = centre | 0.5 x 0.24 |
| openBible | `B.openBible(K, o)` | w d (0.66 0.46), cover paper ink lines ([11, 6]) lit seed, tag ('TEXT', null = none) tagAt tagW tagH tagBg tagInk tagEdge warmColor; `.line` | warm 0..1 (glow under the tag); pos = page surface at the spine | 0.66 x 0.46 |
| lampIcons | `B.lampIcons(K, o)` | spots [[x, y, z]] (local), size (0.15), figures (true = speaker + writer) flame bowl base edge figure; `.pos` | f, at [pop frame per icon, missing = hidden] | 0.15 per icon |

Also exported: `drawPlan(ctx, w, h, opts)` (props-story) and `NAVY`, `CREAM`, `AMBER` (props-home).

Left in the reels because they are tied to their shots: kitchen and court sets, headFrost, dust, puffs, streaks, chips, brace, jimOutline, chestSheet, titlePlate, fringe and the glow/shaft sprites. From the bible reels: hillRing, faceCam, the POSE2/EX2 poses and faces, act2, breath, and the shot-mark constants (LAW, RING, CRACK, STOP, MAPC, ICONS).

## Built sets added 2026-12-12
Each lives in its own file, built inside the set-fjallbacka.js closure (ROOMS entry + acting.mjs SPOTS_FJ spot). Perf: `export const SET = 'fjallbacka', SPOT = '<spot>'`.
- `jerusalemMarket` (set-jerusalem.js, constants acting.mjs MARKET, moods jerusalemDay / jerusalemGolden / jerusalemNight): limestone market lane, stalls, arch, Temple far off. Proof `reels/_set_jerusalem`.
- `upperRoom` (set-jerusalem.js, UPPER, moods upperRoomNight / upperRoomDay): long table, 13 seats facing the lens (`UPPER.seats`, `sitY`), three arched windows, basin. Proof `reels/_set_jerusalem`.
- `schoolHall`, `classroom` (set-school.js: SCHOOL_HALL, CLASSROOM, SCHOOL_MOODS), `livingRoom` (set-living.js: LIVING, LIVING_MOODS), `parkNight` (set-park.js: PARK, PARK_MOODS). Constants and moods are imported from the set file, not acting.mjs.

## Sets added 2026-12-15
- `galileeShore` (set-shore.js `SHORE`, moods `shoreDawn` / `shorePreDawn`, 2026-12-15): Sea of Galilee beach, fishing boat with nets, lake and hills. Charcoal fire with fish: `coals(kit(S, W)).step(f)` from set-shore.js. Orbit az -35..35; two-shots fov 42 at 3.4 m; frame tight, the lower beach is plain in wides. Proof `reels/_set_shore_proof`.
- `planeCabin` (set-plane.js `PLANE_CABIN`, `PLANE_MOODS` cabinDay / cabinDusk, 2026-12-15): passenger cabin and cockpit. Mood keys `door` 0..1, `seats: 'lens' | 'cockpit'`; `PLANE_CABIN.nose` camera shows the pilot's face at the wheel. Past az 15 keep the near row-0 aisle seat empty. Proof `reels/_set_plane_proof`.
- `printShop` (set-printshop.js `PRINT`, `PRESS_MOODS` pressDay / pressNight, 2026-12-15): 1520s timbered print shop with a working screw press. `mood = (f) => ({ ...PRESS_MOODS.pressDay, books: 0.3, ...pressStroke(f, f0) })` thumps at f0 + 13; `books` 0..1 fills the room. `dirkAtPress(k, cam(f))` = the printer's pose, hands on the bar (dirk only). Proof `reels/_set_printshop_proof`.
- `councilHall` (set-council.js `COUNCIL`, `councilMood`, moods councilNight / councilDim, 2026-12-15): the high priest's stone hall at night, accused's circle at HERE, dais and seat at left, back-wall door at right. `mood = (f) => councilMood('councilNight', { door: 0..1, doorGlow: 0..1, torch: 0..1, freeze: 0..1, freezeAt: s })`; `brazier: 0` / `scribe: 0` clear the foreground. The door is in frame with someone on the circle from az -35 to 4. `moodMix` drops the hall keys: spread them on afterwards. Crop tight below: the near floor is plain.
- `woodDock` (set-dock.js `DOCK`, moods dockDawn / dockDusk, 2026-12-15): 1520s London river dock, timber roofs and church tower across the water, nothing modern. `const ship = dockShip(kit(S, W)); ship.set({ x: 0..1 glides in, hatch: 0..1 side flap drops on rows of Bibles, f, key: 0 for dusk, rock })`; `const fire = farFire(kit(S, W)); fire.step(f, k)` is a small far bonfire, in frame at az -18. Vistas at dist 10 (15 makes figures too small).

## Sets and props added 2026-12-17 (crumbs-under-the-table)
- `tyreRoad` (set-tyre.js `TYRE_ROAD`, moods `tyreDay` / `tyreGolden`): dusty coast road, low dry-stone walls, olive trees, the sea and the island harbour town of Tyre far behind. No Temple. Checked az -32..34, dist 2.1-7.5, fov 38-46; the sea shows only from h 1.0 up (or az beyond 12), close two-shots at 3.6 m. Marks: `jesus`, `mother`, `jesusKneel`, `disciples` (3), `block` (3), `behind`, `table`, `puppy`, `walk`.
- `tyreHome` (set-tyre.js `TYRE_HOME`, moods `homeNight` / `homeDim` (same lamp-lit room, hazy day in the window; `day: 1`, which `moodMix` drops) / `homeDawn`): one plaster room, child's bed along x, oil lamp niche, window over the sea. Checked az -22..22, dist 1.9-4.8; with the mother on `bedside` stay in az -12..22 (past that she covers the girl). `...TYRE_HOME.lie` and `...TYRE_HOME.sitUp` are the girl's poses; add `blanket(K)` yourself.
- Proof for both: `reels/_set_tyre_proof`, sheets in `reels/crumbs-under-the-table/qa/sheets`.

`props-tyre.mjs` (import `* as Y`), built with `name(K, options)`, `set({...})` every frame:

| prop | call | set() | size (m) |
|---|---|---|---|
| puppy | `Y.puppy(K, { light: W.cardLight })` (same light and outline as the cast) | pos ry f, sit wag pant hop trot brow ears 0..1, tilt lookUp turn in degrees, look [x, y], blink; `.head()` = nose point. At lookUp above 20 a low lens loses the eyes behind the muzzle: lift the lens to h 0.85, lookH 0.25, dist 2.0 (dog under the table, it looks up into the lens) | 0.38 tall |
| longTable | `Y.longTable(K)` | pos, k 0..1 rises from the ground and the dishes pop on; sizes in `Y.TABLE`, crumb start `Y.crumbFrom(pos, x)`. Lens h 1.0 shows the food and the dog under it | 2.3 x 0.56, top 0.53 |
| crumb | `Y.crumb(K)` | from, to, k 0..1 (touches at 0.8), glow 0..1, f, s | torn bread, 0.042 plus halo |
| handPoint | `Y.handPoint(pose, cam(f), 'R')` | the top of martha's / martha_tyre's hand for that pose and camera: use as the crumb's `to` | |
| longShadow | `Y.longShadow(K)` | a kneeling woman's soft shadow flat on the road, toward the lens: pos, ry, k 0..1, len, w, a. `const SH = TYRE_ROAD_SHADOW` (set-tyre.js): `set({ pos: SH.pos, ry: SH.ry, k })` with `orbit(SH.at, SH.cam)` | 0.95 x 1.85 |
| wordPlate | `Y.wordPlate(K, { greek, english })` | pos, cam (turns square to the lens), s, en 0..1 pops the English line in | 0.8 x 0.42 |
| blanket | `Y.blanket(K)` | up 0 (to the chest) .. 1 (on her lap), f | fits the tyreHome bed |

Costumes: actor ids `martha_tyre` (deep purple veil) and `valerie_tyre` (dark brown hair, plain cream dress). They are cast members of their own, rebuilt by `cast-layered/recut_tyre.mjs`; `martha:tyre` / `valerie:tyre` do not exist, because `variants.mjs` reads the cream veil and the orange hair as skin and protects them.

## reel-crumbs/ (acting helpers from crumbs-under-the-table, 2026-12-17)
Copies of that reel's shared perf helpers, imports already fixed for this folder. Copy what you need into a reel's own `perf/_x.mjs`, or import from `../../../library/assets/voxel-chibi/reel-crumbs/`. Tuned for `martha_tyre`, `jesuscross`, `silas`, `peter`, `samaritan`, `valerie_tyre`.
- `_a.mjs`: `plead` (pleading face overlay: use it instead of the rig's "worried", whose brows read as angry), `claspStrokes` / `CLASP_ARMS` (clasped hands), `fingers`, `roundLoaf`, `grip`, `dust` (filled sand puffs), `pawPlate`, the hook shove (`hook`, `hookCam`, `hookExtras`).
- `_b.mjs`: `breakLoaf`, `openPalm`, `goldOn` (warm light on a face), `tableK` / `tableTop`, `restCrumb`, `bits`, `serifLine`.
- `_c.mjs`: `pawPrints` (pressed in one by one), `bag`, `bedside` (stool and bread). `_d.mjs`: `palms`, `bigScroll`, `backGlow`, `breeze`.
- Examples of use: `reels/crumbs-under-the-table/perf/*.mjs` (kept after cleaning).

## Sets and props added 2026-12-18 (no-innkeeper, Luke 2)
- Sets in `set-bethlehem.js` (header = full guide; moods bethNight, bethInside, lowerNight, lowerGlow): `bethStreet` (packed night street, window people who shake no, closing shutter, BETHLEHEM board), `bethDoor` (house front with a working door; `cut: 1` opens the room of sleepers behind it), `bethLower` (stable room: trough, steps, door light above). Use the `cams.*` presets. Proof `reels/_set_bethlehem_proof`.
- Props in `props-bethlehem.mjs`: `hangSign` (two-sided board on a bracket, `flip` turns INN into GUEST ROOM, `swing`), `trough`, `baby` (lying or held, see `holdAt`), `donkey`, `ox`, `sleeper` (blanket mound), `woodChair`, `pop` (cartoon puff).
- Helpers still inside the reel, copy from there: open stop hands and "no window people" (`reels/no-innkeeper/perf/_a.mjs` `stopHands`, `emptyWindows`); candle-lit children's hall and set upper-room table (`perf/_b.mjs` `hallNight`, `upperDress`); lamplit scroll whose ink fades in (`perf/s16.mjs`).

## Sets and props added 2026-12-18 (cursed-fig-tree)
Tagged `@reel cursed-fig-tree`: any reel can load them, but edits to them only re-bake that reel. Copy into your own file before changing anything.
- `figRoad` (set-figtree.js `FIGROAD`, moods `figDay` / `figMorning`): dusty Judean hillside road, dry-stone walls, olives, the white and gold Temple on the ridge. Range az -35..35. The tree is a prop: its place `FIGROAD.tree` is empty. `figCam(FIGROAD.camTreeFar)` and `figCam(FIGROAD.camTempleFar)` are a matched pair (tree and Temple at the same size and horizon). Actors walking up the road past z -3.5: `[roadX(z), roadY(z), z]`. Mood key `shine` 0..1 = gold glow on the Temple only; `moodMix` drops it, so spread it on afterwards.
- `templeCourt` (set-figtree.js `COURT`, mood `courtDay`): outer court at the foot of the same Temple: steps, colonnades, crates, jars, dove cages, awnings. Range az -35..35. Places: `tables` (3), `steps`, `top`, `gate`, `gateOut`, `gateCam`.
- Proofs: `reels/_set_figtree_proof` (sets), `reels/_set_figtree_props_proof` (props), sheets in `qa/sheets`. In use: `reels/cursed-fig-tree/perf/*.mjs`.

`props-figtree.mjs`, built with `name(K, options)`, `set({...})` every frame:

| prop | call | set() | size (m) |
|---|---|---|---|
| figTree | `figTree(K)` | pos s ry f, lift (low branch up, bare twigs under it), flip (leaves turn over, nothing behind), wither (from the roots; over 90+ f), fall, litter, sway, glow, one, all 0..1. `glow` yellows the leaves: keep it 0 when the tree must look healthy. `one` (last leaf) is small and can hang over a head: the reel used its own `lastLeaf()` in `perf/_fig.mjs` | 2.3 tall, crown 1 each side |
| figHand | `figHand(lift, { pos, s, ry, grab })` | world point where a hand pushes the low branch; a chibi hand only reaches it up to lift about 0.6 | |
| leaf | `leaf(K)` | pos (blade centre) rx ry rz s, dry 0..1 green to brown and curled | 0.36 |
| sellTable | `sellTable(K, { kind: 'coins' / 'doves' / 'cloth' })` | pos ry s f, flip 0..1, land 'top' / 'side', spill 0..1, jolt 0..1. Steer the coins low and away from faces | 0.8 x 0.45 x 0.42 |
| sandwich | `sandwich(K, { words: ['TREE', 'TEMPLE', 'TREE'] })` | pos s ry f, whole, cut, temple (slides in; side -1 / 1), close, bread, open, all 0..1. `words` changes the plates, the pictures stay tree / temple / bare tree | 1.05 wide, 1.26 tall closed |

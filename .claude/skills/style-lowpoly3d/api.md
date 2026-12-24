# engine3d scene API (for animation-engineer and vfx-lighting)
Source: `engine3d/runtime/kit.js`. Working example: `reels/_lowpoly3d_proof/scenes3d/s1.js` (a follow-cam walk) and `s2.js` (a crowd dance with a push-in).

```js
// reels/<slug>/scenes3d/<shot>.js — browser ES module, three.js r170
export async function setup(S, shot) { /* build the world once; await characters */ return state; }
export function update(S, t, state, f) { /* per frame: pose characters, set camera. t = shot-local seconds */ }
```
Units are metres, Y is up, and the hero is 1.78 m tall. The shot's local frame f maps to t = f/30. Plates render f = 0 … len+15, which leaves overlap for transitions.

## World
- `S.look(name, overrides)`: name is `dusk` | `bloom` (magenta fantasy) | `day` | `golden` | `night` | `space`. Override keys: `skyTop skyHorizon skyBottom sun sunElev sunAz(deg) sunI hemiSky hemiGround hemiI fog fogD bloom:[strength,radius,threshold] exposure grade:{sat,lift,gain,vignette,grain,pixel_grain,dither,posterize,pixel,contrast}`. In pixel mode (`S.pixel` = 4|3, default) grain is replaced by `pixel_grain` (default 0) and `dither` defaults to 0.006 (ordered Bayer, visible only in flat dark areas). Keep `posterize` off: the references keep smooth gradients. Put the sun in front of faces: sunAz ≈ the camera's azimuth ± 60°.
- `S.ground({color,color2,hills,freq,flatAt:[x,z],flatR,flat})`: faceted terrain. Use `S.heightAt(x,z)` to stand things on it.
- `S.mountains({color,count,radius,height:[a,b],arc})`, `S.clouds({color,count,y,radius,size,emissive})`, `S.skyPlanet({pos,radius,colors,bands})`, `S.stars({count})`.
- `S.planet({seed,radius,pixels,palette:{deep,shallow,land,land2,high,snow},sea,ice,rings,lights,atmosphere,pos})`: a pixel-texture globe.
- `S.house({pos,w,d,h,wall,roof,rotY,lit})`, `S.rock({pos,size,color,seed})`, `S.glowOrb({pos,color,size,intensity,light})`.
- `S.style`: the reel's `bible/style3d.json` (hero spec, world looks, crowd palette, props). Build the hero from it, e.g. `S.character({...S.style.hero, anims})`, so every shot matches.
- Raw three.js: `S.THREE`, `S.scene`, `S.camera`. Custom meshes need `castShadow`/`receiveShadow`.

## Nature kit (scale 1 = natural size)
`S.asset('<pack>/<model>',{pos,height|width|scale,rotY,tint,shadow,center,onLoad})` places one model from a CC0 pack (packs and model names: `library/assets/3d/README.md`). `height`/`width` are metres, the base sits on pos.y, and `grp.userData.size` is set once it loads. Use it for rooms, streets and cities instead of box primitives. `S.prop(name,{pos,scale,rotY,tint,shadow})` places one model; `S.scatter(name,{count,area:[x0,z0,x1,z1]|ring:[r0,r1,cx,cz],avoid,scale:[a,b],tint,shadow,wind,list:[{x,z,s,r}]})` instances many (with wind sway). Use `S.near(path, r)` to keep a path clear.
Models: Bush_Common(_Flowers) · Clover_1/2 · CommonTree_1–5 · DeadTree_1–5 · Pine_1–5 · TwistedTree_1–5 · Fern_1 · Flower_3/4_Group/_Single · Grass_Common_Short/Tall · Grass_Wispy_Short/Tall · Mushroom_Common · Mushroom_Laetiporus · Plant_1(_Big) · Plant_7(_Big) · Pebble_Round_1–5 · Pebble_Square_1–6 · Petal_1–5 · RockPath_Round/Square_Small_1–3/Thin/Wide · Rock_Medium_1–3.
For giants, scale up: a mushroom at `scale: 20` stands about 6 m tall. `tint` multiplies the texture colour, so keep tints light.

## Characters
```js
const hero = await S.character({ body:'male'|'female', skin:'light'|'dark', height:1.78,
  hair:'Hair_SimpleParted'|'Hair_Buzzed'|'Hair_BuzzedFemale'|'Hair_Long'|'Hair_Buns', beard:true, hairColor:'#3a2618',
  outfit:{ top, open /*shirt under an open jacket*/, bottom, shoes, sleeves:'long'|'short'|'none', topStripe, bottomStripe, stripeFreq },
  backpack:'#c9a227' /*optional accessory colour*/, anims:[{clip:'Walk_Loop', at:0}, {clip:'Dance_Loop', at:2.5, speed:1, offset:0}] });
hero.place(x, z, faceRadiansOr[x,z]);  hero.walkPath(S.path([[x,z],...]), u);  hero.anims = [...]  // 0.3 s crossfades
```
Clips (UAL1, same rig on every body): Idle_Loop · Idle_Talking_Loop · Walk_Loop · Walk_Formal_Loop · Jog_Fwd_Loop · Sprint_Loop · Dance_Loop · Crouch_Idle_Loop · Crouch_Fwd_Loop · Sitting_Enter/Idle_Loop/Talking_Loop/Exit · Interact · PickUp_Table · Fixing_Kneeling · Push_Loop · Jump_Start/Loop/Land · Roll · Hit_Chest · Hit_Head · Death01 · Punch_Jab/Cross · Spell_Simple_Enter/Idle_Loop/Shoot/Exit · Swim_Fwd/Idle_Loop · Driving_Loop · Idle_Torch_Loop · Sword_Idle/Attack · Pistol_Idle_Loop/Aim_*/Shoot/Reload · A_TPose.
- Walk speed: Walk_Loop ≈ 1.3 m/s and Jog ≈ 3 m/s. Match the path speed, or feet slide. For crowds, vary `offset` and `speed` (0.9–1.1) so they never move in sync.
- Each character costs about 2 ms/frame. Up to about 25 on screen. Fill bigger crowds with distant extras in Idle/Dance.

## Camera and time
- `S.camKeys(t, [{t, pos:[x,y,z] | (t)=>Vector3, look:[x,y,z] | fn, fov, ease}])`: ease ∈ linear, inSine, outSine, inOutSine, inCubic, outCubic, inOutCubic, inOutQuint, inExpo, outExpo. Each key's ease shapes the move arriving at that key.
- `S.camFollow(char, {dist,height,side,look,ahead,fov})`, `S.drift(0.3–0.8)`, `S.focus([x,y,z])` (shadow centre when there is no camera look point).
- `S.path(points)` returns `{at(u), dirAt(u), length}`. Use `S.onUpdate(fn(t))` for custom per-frame animation. Use `S.rng(seed)`, `S.noise3`, `S.fbm` and `S.EASE` for anything procedural.

## Commands
- `--pixel 4|3|0` on any command (default: `bible/style3d.json` `pixel`, else 4). Pixel plates are PNG in `plates/pixel/`, one native size for preview and final; the 2D engine upscales them nearest-neighbour. Set `bible/style.json` caption `grid` to the same value.
- `node engine3d/render3d.mjs <slug> --still s3:45`: one final-res still in renders/keyframes3d/ (the fastest look check).
- `node engine3d/render3d.mjs <slug> --keyframes`: the proof frames, then `node tools/sheet.mjs <slug> --keyframes`.
- `node engine3d/render3d.mjs <slug> [--final] [--shots s2,s3] [--force]`: full plates (cached by scene, kit and shot hash).
- `tools/finish.mjs` calls render3d automatically when `scenes3d/` exists.
- Browser console output and errors print as `[3d]` lines. A 404 at start is the favicon, so ignore it.

## Bone overrides and look tuning (added 2026-11-18, modern-day-king)
- Scene `update()` runs BEFORE the animation mixer, so bone rotations set there are overwritten. Put head tilts, relaxed fists or any bone offset in `S.onUpdate((t) => { … })`, which runs after the mixer each frame.
- `S.lookOverride(o)` merges overrides over the current look (used by a vfx-owned `scenes3d/_looks.js`).

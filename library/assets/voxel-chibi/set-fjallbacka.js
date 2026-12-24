// voxel-chibi set #2: the Fjällbacka harbour town (library/worlds/fjallbacka, never edited here) as a shot2d set. Browser module (engine3d).
// A perf picks it with   export const SET = 'fjallbacka';   export const SPOT = 'quay';   (or spot(f) -> name; see acting.mjs SPOTS_FJ)
// Perf coordinates stay chibi-sized and stage-local: ground y = GROUND (-0.8), the spot centre is HERE = [0, -0.8, 0], camera az 0 looks at the
// spot's landmark. Each spot is a stage transform { at: world ground point, yaw: deg, k: chibi metre -> world metres }, so shotCam `tall`,
// held props and kit props (props.js, added to W.stage) keep their sizes. Moods (acting.mjs MOODS) are hours on the world clock (env.setHour).
// Deterministic per frame: no traffic or wildlife, uTime = t, every stateful world system is reset-then-settled each frame (see frame()).
import { SPOTS_FJ, MOODS, GROUND, BARRACKS, CAMP, PRISON, POND, RIVER, VILLAGE, MISSION, HALL, BRISTOL, BEDROOM, PLATEAU, FURNACE, ASHHEAP, GOLGOTHA, CELL } from './acting.mjs';
import { jerusalemSets } from './set-jerusalem.js';
import { schoolSets } from './set-school.js';
import { livingSets } from './set-living.js';
import { parkSets } from './set-park.js';
import { farmSets } from './set-farm.js';
import { shoreSets } from './set-shore.js';
import { dockSets } from './set-dock.js';
import { councilSets } from './set-council.js';
import { bostonroomsSets } from './set-bostonrooms.js'; // @reel nobody-went-home
import { planeSets } from './set-plane.js';
import { printshopSets } from './set-printshop.js';
import { tyreSets } from './set-tyre.js'; // @reel crumbs-under-the-table
import { polycarpSets } from './set-polycarp.js'; // @reel he-fed-the-soldiers
import { bethlehemSets } from './set-bethlehem.js'; // @reel no-innkeeper
import { figtreeSets } from './set-figtree.js'; // @reel cursed-fig-tree
import { cafefrontSets } from './set-cafefront.js'; // @reel forty-minutes-late

// plateauDusk's east city reuses the real town's house and boat generators (same module instances the world imports below)
import buildDuskHouses from '/library/worlds/fjallbacka/src/buildings/houses.js';
import { boatGeometry as duskBoatGeo, TYPES as DUSK_BOATS } from '/library/worlds/fjallbacka/src/world/harbour_boats.js';
import { praetoriumSets } from './set-praetorium.js'; // @reel name-under-stairs
import { caesareaSets } from './set-caesarea.js'; // @reel name-under-stairs
import { needleroadSets } from './set-needleroad.js'; // @reel gate-never-there
import { qumranSets } from './set-qumran.js'; // @reel rock-tested-bible
import { siloamcutSets } from './set-siloamcut.js'; // @reel fell-in-the-dark
import { siloamSets } from './set-siloam.js'; // @reel fell-in-the-dark
import { dhibanSets } from './set-dhiban.js'; // @reel stone-broke-pieces
import { dhibanRoomSets } from './set-dhiban-rooms.js'; // @reel stone-broke-pieces
import { hezrecordSets } from './set-hezrecord.js'; // @reel win-no-ending
import { hezcitySets } from './set-hezcity.js'; // @reel win-no-ending
import { hezmuseumSets } from './set-hezmuseum.js'; // @reel win-no-ending
import { nileSets } from './set-nile.js'; // @reel rowed-wrong-way
import { siloamMouthSets } from './set-siloam-mouth.js'; // @reel fell-in-the-dark
import { sandBeachSets } from './set-siloam-beach.js'; // @reel fell-in-the-dark
import { amiensSets } from './set-amiens.js'; // @reel half-a-coat
import { devilgiftSets } from './set-devilgift.js'; // @reel devils-favorite-gift
import { shephillSets } from './set-shephill.js'; // @reel sky-sang
import { bethdigSets } from './set-bethesda-dig.js'; // @reel pool-five-porches
import { bethesdaSets } from './set-bethesda.js'; // @reel pool-five-porches
import { urSets } from './set-urdig.js'; // @reel prize-third-place
import { babylonSets } from './set-babylon.js'; // @reel prize-third-place
import { babylonNightSets } from './set-babylonnight.js'; // @reel prize-third-place
import { lhcHouseSets } from './set-lhchouse.js'; // @reel letter-he-carried
import { lhcRoadSets } from './set-lhcroad.js'; // @reel letter-he-carried
import { lhcRoomSets } from './set-lhcroom.js'; // @reel letter-he-carried
import { lhcDinerSets } from './set-lhcdiner.js'; // @reel letter-he-carried
import { goodnewsSets } from './set-goodnews.js'; // @reel answer-that-ended-it
import { letterslotSets } from './set-letterslot.js'; // @reel gate-never-there
import { bostonStreetSets } from './set-bostonstreet.js'; // @reel nobody-went-home
import { bostonHallSets } from './set-bostonhall.js'; // @reel nobody-went-home
const SRC = '/library/worlds/fjallbacka/src';
// main.js MODULES minus world/traffic and world/wildlife (moving traffic and animals are not frame-deterministic)
const MODULES = ['sky/sky', 'world/mountain', 'world/terrain', 'world/water', 'world/vegetation', 'world/streets', 'world/harbour', 'world/bridges', 'world/riverbank', 'buildings/houses', 'buildings/apartments', 'buildings/churches'];
const D2R = Math.PI / 180;
export const HOUR_DEFAULT = 20.5;

export async function buildFjallbacka(S, { spots = [], hour = HOUR_DEFAULT } = {}) {
  const THREE = S.THREE, scene = S.scene, camera = S.camera, renderer = S.renderer;
  // ---- strip the Studio's own look: sky.js brings its dome, sun, hemisphere, fog and environment
  for (const o of [S.skyMesh, S.hemi, S.sunLight, S.sunLight?.target]) if (o) scene.remove(o);
  S.skyMesh = null; scene.fog = null; scene.background = null;
  const g = S.grade.uniforms; g.uLift.value.set('#000000'); g.uGain.value.set('#ffffff'); g.uSat.value = 1; g.uVig.value = 0; g.uGrain.value = 0; g.uDither.value = 0; g.uPost.value = 0; g.uPix.value = 0; g.uContrast.value = 1;
  camera.near = 0.1; camera.far = 6000; camera.updateProjectionMatrix();
  S.bloom.setSize(S.W, S.H);                                                                   // main.js blooms at full size
  // ---- main.js's ctx boot, on the Studio's scene / camera / renderer
  const imp = (p) => import(`${SRC}/${p}.js`);
  const [L, U, { createMaterials }, { Batcher }, { createPhysics }, { createLights }, { createDoors }, { createInteriors }, { createArch }, { createEnv }, { createDetail }] = await Promise.all(
    ['core/layout', 'core/util', 'core/materials', 'core/batch', 'core/physics', 'core/lights', 'core/doors', 'core/interiors', 'core/arch', 'core/env', 'core/detail'].map(imp));
  const mats = createMaterials(), batch = new Batcher(mats), phys = createPhysics(), lights = createLights(scene), env = createEnv(), doors = createDoors(scene, mats);
  const ups = [], errors = []; let mod = 'core';
  const ctx = {
    THREE, scene, camera, renderer, L, U, mats, batch, phys, lights, doors, env, Batcher, focus: new THREE.Vector3(), mode: 'orbit',
    onUpdate(fn) { ups.push({ fn, mod, frozen: /b\.u\s*=\s*\(b\.u\s*\+/.test(String(fn)) }); },          // under-way boats integrate dt: they get dt 0 (parked on their route)
    error(where, e) { const m = `set-fjallbacka: ${where}: ${e?.stack || e}`; errors.push(m); console.error(m); },
  };
  ctx.arch = createArch(ctx); ctx.interiors = createInteriors(ctx); ctx.detail = createDetail(scene, mats); ctx.detail.setScale(1);
  env.setHour(hour);
  for (const path of MODULES) { mod = path.split('/').pop(); try { const m = await imp(path); await m.default(ctx); } catch (e) { ctx.error(mod, e); } }
  mod = 'furniture'; try { const f = await imp('buildings/furniture'); await f.preload?.(ctx); ctx.interiors.setFurnisher(f.furnishRoom); } catch (e) { ctx.error('furniture', e); }
  batch.finalize(scene); ctx.detail.finalize(); lights.buildDecals();
  if (errors.length) console.error(`set-fjallbacka: ${errors.length} world module error(s); the set is incomplete`);
  const sun = scene.children.find((o) => o.isDirectionalLight), hemi = scene.children.find((o) => o.isHemisphereLight), skyUp = ups.find((u) => u.mod === 'sky');

  // ---- stage: chibi space. local p -> world = at + k * Ry(yaw) * (p - [0, GROUND, 0])
  const stage = new THREE.Group(); scene.add(stage);
  const spotOf = (s) => (typeof s === 'string' ? SPOTS_FJ[s] : s) ?? SPOTS_FJ[Object.keys(SPOTS_FJ)[0]];
  const place = (sp) => { stage.position.set(sp.at[0], sp.at[1] - GROUND * sp.k, sp.at[2]); stage.rotation.set(0, (sp.yaw ?? 0) * D2R, 0); stage.scale.setScalar(sp.k); stage.updateMatrixWorld(true); };
  const toWorld = (p) => new THREE.Vector3(...p).applyMatrix4(stage.matrixWorld);
  // interiors: load the rooms near every spot this shot uses, once (never streamed per frame)
  for (const s of spots) { const sp = spotOf(s); ctx.interiors.prime(new THREE.Vector3(sp.at[0], sp.at[1] + 1.5, sp.at[2])); }

  // ---- card light: sun/moon + sky light on an unlit card, 1 = golden hour, kept under the bloom threshold
  const lightRaw = () => { const c = new THREE.Color(0, 0, 0); if (sun) c.add(sun.color.clone().multiplyScalar(sun.intensity * 0.25)); if (hemi) c.add(hemi.color.clone().multiplyScalar(hemi.intensity)); return c; };
  const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  env.setHour(MOODS.golden.hour ?? HOUR_DEFAULT); const REF = lum(lightRaw()); env.setHour(hour);
  const cardLight = new THREE.Color(1, 1, 1);
  function updateCardLight() {
    const c = lightRaw(), m = Math.max(c.r, c.g, c.b, 1e-4), b = Math.min(1, Math.max(0.4, lum(c) / REF), 0.8 * env.bloom.threshold);
    cardLight.setRGB(0.5 + 0.5 * c.r / m, 0.5 + 0.5 * c.g / m, 0.5 + 0.5 * c.b / m).multiplyScalar(b);
  }

  // ---- kit lights live in chibi space: scale their reach and power with k (props.js lights are written in chibi metres)
  function scaleLights(k) {
    stage.traverse((l) => { if ((!l.isPointLight && !l.isSpotLight) || l.userData.fjFixed) return; const u = l.userData;
      if (u.fjI === undefined || l.intensity !== u.fjIo) u.fjI = l.intensity; if (u.fjD === undefined || l.distance !== u.fjDo) u.fjD = l.distance;
      l.intensity = u.fjIo = u.fjI * k * k; l.distance = u.fjDo = u.fjD * k; });
  }

  // ---- storm (mood.rain 0..1): rain streaks around the camera (GPU, closed form in t) and a dark choppy sheet over the sea
  const NR = 3000, rg = new THREE.BufferGeometry(), rp = new Float32Array(NR * 6), rs = new Float32Array(NR * 6), rt = new Float32Array(NR * 2);
  const hh = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < NR; i++) for (let e = 0; e < 2; e++) { const j = i * 2 + e; rs.set([hh(i), hh(i + 7e3), hh(i + 1.4e4)], j * 3); rt[j] = e; }
  rg.setAttribute('position', new THREE.BufferAttribute(rp, 3)); rg.setAttribute('seed', new THREE.BufferAttribute(rs, 3)); rg.setAttribute('tip', new THREE.BufferAttribute(rt, 1));
  const rainU = { uC: { value: new THREE.Vector3() }, uT: { value: 0 }, uA: { value: 0 } };
  const rain = new THREE.LineSegments(rg, new THREE.ShaderMaterial({ uniforms: rainU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 seed; attribute float tip; uniform vec3 uC; uniform float uT; varying float vA;
      void main(){ vec3 p = vec3(uC.x + (seed.x - .5) * 28., uC.y - 6. + mod(seed.y * 16. - uT * 13., 16.), uC.z + (seed.z - .5) * 28.);
        p += vec3(.16, .75, .06) * tip; vA = .55 + .45 * seed.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform float uA; varying float vA; void main(){ gl_FragColor = vec4(vec3(.62, .7, .85) * .42 * uA * vA, 1.); }` }));
  rain.frustumCulled = false; rain.visible = false; scene.add(rain);
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; { const c2 = cv.getContext('2d'); c2.fillStyle = '#000'; c2.fillRect(0, 0, 256, 256); c2.fillStyle = '#fff';
    for (let i = 0; i < 260; i++) { c2.globalAlpha = 0.25 + 0.6 * hh(i + 3); c2.fillRect(hh(i) * 256, hh(i + 99) * 256, 2 + 9 * hh(i + 5), 1 + 1.5 * hh(i + 8)); } }
  const capTex = new THREE.CanvasTexture(cv); capTex.wrapS = capTex.wrapT = THREE.RepeatWrapping; capTex.repeat.set(90, 90);
  const seaDark = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0a121c', transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  const seaCaps = new THREE.Mesh(seaDark.geometry, new THREE.MeshBasicMaterial({ map: capTex, color: '#9fb0c8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  for (const m of [seaDark, seaCaps]) { m.position.y = 0.05; m.renderOrder = 1; m.visible = false; scene.add(m); }
  function storm(a, t, sp) {
    rain.visible = seaDark.visible = seaCaps.visible = a > 0.01; if (a <= 0.01) return;
    rainU.uA.value = a; rainU.uT.value = t; rainU.uC.value.copy(camera.position);
    for (const m of [seaDark, seaCaps]) m.position.set(sp.at[0], 0.05, sp.at[2]);
    seaDark.material.opacity = 0.5 * a; seaCaps.material.opacity = 0.32 * a; capTex.offset.set((t * 0.011) % 1, (t * 0.017) % 1); capTex.rotation = 0.35;
  }
  // world lamps near a spot can be capped (spot.cap = [radius m, max intensity]): a facade uplight by the actors would blow out the frame
  const pool = scene.children.filter((o) => o.isPointLight);
  function cap(sp) { if (!sp.cap) return; const [r, mx] = sp.cap; for (const l of pool) if (l.intensity > mx && Math.hypot(l.position.x - sp.at[0], l.position.z - sp.at[2]) < r) l.intensity = mx; }

  // ---- interior sets (spot.room): a cutaway room built in stage space, shown only while its spot is active. Day = sky through the
  // window plus a soft fill by it; night = one warm ceiling lamp. All in chibi metres around HERE (acting.mjs BATH).
  const ROOMS = {
    bath: { x: 1.9, back: -1.4, front: 7.5, h: 2.6, win: [0.15, 1.25, 0.75, 1.65], door: [-0.1, 0.7, 1.5], wall: '#e9eeea', tile: '#cfe0e3', floor: '#cfc6b6', ceil: '#f2f2ee', lamp: [0, 2.45, -0.2] },
    // built sets (make): card = card light colour, cardLv = its level, closed = no daylight gets in (the card light ignores the hour)
    barracks: { make: makeBarracks, card: [0.84, 0.88, 0.98], cardLv: 0.7, closed: true },
    camp: { make: makeCamp, card: [0.74, 0.83, 1.0], cardLv: 0.64 },
    asperenPrison: { make: makePrison, card: [0.76, 0.84, 1.0], cardLv: 0.66 },   // winter sets: moods winterNight / winterDawn (MOODS.card wins over these)
    asperenPond: { make: makePond, card: [0.76, 0.84, 1.0], cardLv: 0.66 },
    jungleRiver: { make: makeRiver }, village: { make: makeVillage }, mission: { make: makeMission, cardLv: 0.74 },   // jungle sets (2026-12-02): moods jungleDay / jungleGolden / jungleDusk / night
    orphanageHall: { make: makeOrphanageHall, card: [1.0, 0.94, 0.84], cardLv: 0.78, closed: true },                  // Bristol 1800s orphanage dining hall (2026-12-03)
    bedroom: { make: makeBedroom, cardLv: 0.76 },                                                                     // modern bedroom (2026-12-05, romans7-dont-want)
    plateau: { make: makePlateau, card: [1.0, 0.95, 0.9], cardLv: 0.9, cardMix: 0.6 },   // cardMix = share of `card` by day too (tames the orange dawn key on skin)                                              // summit plateau + cliff edge on the real mountain top (2026-12-06, judge-not s16/s17): moods dawn / golden, no lamps
    plateauDusk: { make: makePlateauDusk, card: [1.0, 0.95, 0.9], cardLv: 0.9, cardMix: 0.6 },   // the summit plateau restyled for dusk (2026-12-08, cliffside-beside-you s01-s06/s11): same walkable surfaces + the west seat outcrop
    bristolGate: { make: makeBristolGate, card: [0.98, 0.90, 0.82], cardLv: 0.78 },                                   // Bristol 1800s cobbled street & brick orphanage gate
    // Bible Part-2 sets (2026-12-08, cliffside-beside-you): closed = the card takes `card` (or the mood's) whatever the hour
    furnace: { make: makeFurnace, card: [1.0, 0.86, 0.66], cardLv: 0.8, closed: true }, ashHeap: { make: makeAshHeap, card: [1.0, 0.9, 0.74], cardLv: 0.74, closed: true },
    golgotha: { make: makeGolgotha, card: [1.0, 0.9, 0.82], cardLv: 0.8, closed: true }, stoneCell: { make: makeStoneCell, card: [1.0, 0.9, 0.74], cardLv: 0.76, closed: true },
    // Gospel sets (2026-12-12, set-jerusalem.js): moods jerusalemDay / jerusalemGolden / jerusalemNight, upperRoomNight / upperRoomDay
    jerusalemMarket: { make: (g) => JRS().makeJerusalemMarket(g), card: [1.0, 0.95, 0.86], cardLv: 0.82 }, upperRoom: { make: (g) => JRS().makeUpperRoom(g), card: [1.0, 0.84, 0.62], cardLv: 0.76, closed: true },
    // modern-life sets (2026-12-12): each file owns its builders, constants and moods
    schoolHall: { make: (g) => XS('school').makeSchoolHall(g), card: [1.0, 0.97, 0.92], cardLv: 0.78, closed: true }, classroom: { make: (g) => XS('school').makeClassroom(g), card: [1.0, 0.97, 0.92], cardLv: 0.78, closed: true },
    livingRoom: { make: (g) => XS('living').makeLivingRoom(g), card: [1.0, 0.9, 0.76], cardLv: 0.76, closed: true }, parkNight: { make: (g) => XS('park').makeParkNight(g), card: [0.82, 0.86, 1.0], cardLv: 0.7, closed: true },
    // farm field (2026-12-13, set-farm.js, eyes-on-the-post): daylight exterior like jerusalemMarket; moods farmDay / farmGolden / farmHarvest (acting.mjs FARM)
    farmField: { make: (g) => XS('farm').makeFarmField(g), card: [1.0, 0.95, 0.86], cardLv: 0.82, cardMix: 0.4 },
    // 2026-12-15 (two-words-jesus, bishop-bought-bibles, peter-breakfast)
    galileeShore: { make: (g) => shoreSets({ THREE, tools, hh }).makeGalileeShore(g), card: [1.0, 0.93, 0.85], cardLv: 0.84, closed: true },   // Sea of Galilee at dawn (set-shore.js): moods shoreDawn / shorePreDawn
    woodDock: { make: (g) => dockSets({ THREE, tools, hh }).makeWoodDock(g), card: [1.0, 0.96, 0.9], cardLv: 0.84, closed: true },   // London river dock 1529 (set-dock.js DOCK, DOCK_MOODS, dockShip, farFire): moods dockDawn / dockDusk
    councilHall: { make: (g) => councilSets({ THREE, tools, hh }).makeCouncilHall(g), card: [1.0, 0.89, 0.72], cardLv: 0.8, closed: true },   // the high priest's hall at night (set-council.js): moods councilNight / councilDim, mood keys door, doorGlow, torch, freeze 0..1
    bostonChurch: { make: (g) => bostonroomsSets({ THREE, tools, hh }).makeBostonChurch(g), card: [1.0, 0.92, 0.79], cardLv: 0.84, closed: true }, // @reel nobody-went-home
    waitRoom: { make: (g) => bostonroomsSets({ THREE, tools, hh }).makeWaitRoom(g), card: [0.74, 0.82, 0.86], cardLv: 0.84, closed: true }, // @reel nobody-went-home
    planeCabin: { make: (g) => XS('plane').makePlaneCabin(g), card: [1.0, 0.97, 0.92], cardLv: 0.78, closed: true },   // passenger cabin + cockpit (set-plane.js): PLANE_MOODS cabinDay / cabinDusk, mood keys door 0..1, seats 'lens' | 'cockpit'
    printShop: { make: (g) => XS('printshop').makePrintShop(g), card: [1.0, 0.95, 0.86], cardLv: 0.82, closed: true },   // 1520s print shop (set-printshop.js PRINT, PRESS_MOODS): press / jolt / puff / bed / books are mood keys
    tyreRoad: { make: (g) => tyreSets({ THREE, tools, hh }).makeTyreRoad(g), card: [1.0, 0.97, 0.91], cardLv: 0.84, closed: true },   // coast road to Tyre (2026-12-17, set-tyre.js TYRE_ROAD): moods tyreDay / tyreGolden // @reel crumbs-under-the-table
    tyreHome: { make: (g) => tyreSets({ THREE, tools, hh }).makeTyreHome(g), card: [1.0, 0.86, 0.68], cardLv: 0.78, closed: true },   // the girl's one-room house (2026-12-17, set-tyre.js TYRE_HOME): moods homeNight / homeDawn // @reel crumbs-under-the-table
    polycarpHouse: { make: (g) => polycarpSets({ THREE, tools, hh }).makeHouse(g), card: [1.0, 0.88, 0.71], cardLv: 0.8, closed: true },   // 2nd-century farmhouse at night (2026-12-17, set-polycarp.js HOUSE): moods houseNight / houseLate, keys late, door, front 0..1 // @reel he-fed-the-soldiers
    polycarpLoft: { make: (g) => polycarpSets({ THREE, tools, hh }).makeLoft(g), card: [0.98, 0.87, 0.74], cardLv: 0.78, closed: true },   // its upstairs room (set-polycarp.js LOFT): mood loftNight, keys torches, sweep 0..1 // @reel he-fed-the-soldiers
    polycarpArena: { make: (g) => polycarpSets({ THREE, tools, hh }).makeArena(g), card: [1.0, 0.975, 0.93], cardLv: 0.84, closed: true },   // empty Roman arena (set-polycarp.js ARENA): mood arenaDay, keys gate 0..1, shadow [x, z] // @reel he-fed-the-soldiers
    bethStreet: { make: (g) => bethlehemSets({ THREE, tools, hh }).makeBethStreet(g), card: [0.98, 0.91, 0.9], cardLv: 0.82, closed: true },   // Bethlehem night lane (2026-12-17, set-bethlehem.js BETH_STREET): mood bethNight // @reel no-innkeeper
    bethDoor: { make: (g) => bethlehemSets({ THREE, tools, hh }).makeBethDoor(g), card: [0.98, 0.91, 0.9], cardLv: 0.82, closed: true },   // house front, opening door and the full room behind it (BETH_DOOR): moods bethNight / bethInside, mood key door 0..1 // @reel no-innkeeper
    bethLower: { make: (g) => bethlehemSets({ THREE, tools, hh }).makeBethLower(g), card: [1.0, 0.86, 0.68], cardLv: 0.82, closed: true },   // the lower room with the trough (BETH_LOWER): moods lowerNight / lowerGlow // @reel no-innkeeper
    figRoad: { make: (g) => figtreeSets({ THREE, tools, hh }).makeFigRoad(g), card: [1.0, 0.97, 0.91], cardLv: 0.84, closed: true },   // roadside with the fig tree's place, Temple on the ridge (2026-12-17, set-figtree.js FIGROAD): moods figDay / figMorning, key shine // @reel cursed-fig-tree
    templeCourt: { make: (g) => figtreeSets({ THREE, tools, hh }).makeTempleCourt(g), card: [1.0, 0.97, 0.91], cardLv: 0.84, closed: true },   // outer court at the foot of the sanctuary (2026-12-17, set-figtree.js COURT): mood courtDay // @reel cursed-fig-tree
    cafeNight: { make: (g) => cafefrontSets({ THREE, tools, hh }).makeCafeNight(g), card: [1.0, 0.93, 0.83], cardLv: 0.84, closed: true },   // cafe terrace at night in the rain (2026-12-17, set-cafefront.js CAFE): moods cafeNight / cafeLow / cafeGlow, keys wet, rain, candle, lamps, glow, clock // @reel forty-minutes-late
    praetorium: { make: (g) => praetoriumSets({ THREE, tools, hh }).makePraetorium(g), card: [1.0, 0.96, 0.88], cardLv: 0.84, closed: true }, // @reel name-under-stairs
    caesarea: { make: (g) => caesareaSets({ THREE, tools, hh }).makeCaesarea(g), card: [1.0, 0.97, 0.91], cardLv: 0.84, closed: true }, // @reel name-under-stairs
    needleRoad: { make: (g) => needleroadSets({ THREE, tools, hh }).makeNeedleRoad(g), card: [1.0, 0.97, 0.91], cardLv: 0.84, closed: true }, // @reel gate-never-there
    shepHill: { make: (g) => shephillSets({ THREE, tools, hh }).makeShepHill(g), card: [1.0, 0.93, 0.87], cardLv: 0.84, closed: true }, // @reel sky-sang
    qumranCliff: { make: (g) => qumranSets({ THREE, tools, hh }).makeQumranCliff(g), card: [1.0, 0.97, 0.91], cardLv: 0.84, closed: true }, // @reel rock-tested-bible
    qumranCave: { make: (g) => qumranSets({ THREE, tools, hh }).makeQumranCave(g), card: [0.74, 0.72, 0.78], cardLv: 0.84, closed: true }, // @reel rock-tested-bible
    siloamCut: { make: (g) => siloamcutSets({ THREE, tools, hh }).makeSiloamCut(g), card: [1.0, 0.92, 0.8], cardLv: 0.84, closed: true }, // @reel fell-in-the-dark
    siloamTunnel: { make: (g) => siloamSets({ THREE, tools, hh }).makeSiloamTunnel(g), card: [0.42, 0.52, 0.9], cardLv: 0.84, closed: true }, // @reel fell-in-the-dark
    dhibanHill: { make: (g) => dhibanSets({ THREE, tools, hh }).makeDhibanHill(g), card: [0.86, 0.9, 1.04], cardLv: 0.84, closed: true }, // @reel stone-broke-pieces
    jeruStudy: { make: (g) => dhibanRoomSets({ THREE, tools, hh }).makeJeruStudy(g), card: [1.0, 0.93, 0.82], cardLv: 0.84, closed: true }, // @reel stone-broke-pieces
    louvreHall: { make: (g) => dhibanRoomSets({ THREE, tools, hh }).makeLouvreHall(g), card: [1.0, 0.95, 0.87], cardLv: 0.84, closed: true }, // @reel stone-broke-pieces
    hezRecord: { make: (g) => hezrecordSets({ THREE, tools, hh }).makeHezRecord(g), card: [1.0, 0.9, 0.76], cardLv: 0.84, closed: true }, // @reel win-no-ending
    hezWall: { make: (g) => hezcitySets({ THREE, tools, hh }).makeHezWall(g), card: [0.95, 0.91, 0.94], cardLv: 0.84, closed: true }, // @reel win-no-ending
    hezTemple: { make: (g) => hezcitySets({ THREE, tools, hh }).makeHezTemple(g), card: [1.0, 0.91, 0.82], cardLv: 0.84, closed: true }, // @reel win-no-ending
    hezMuseum: { make: (g) => hezmuseumSets({ THREE, tools, hh }).makeHezMuseum(g), card: [1.0, 0.95, 0.87], cardLv: 0.84, closed: true }, // @reel win-no-ending
    hezFish: { make: (g) => hezmuseumSets({ THREE, tools, hh }).makeHezFish(g), card: [1.0, 0.95, 0.86], cardLv: 0.84, closed: true }, // @reel win-no-ending
    babylonNight: { make: (g) => babylonNightSets({ THREE, tools, hh }).makeBabylonNight(g), card: [0.93, 0.9, 0.96], cardLv: 0.84, closed: true }, // @reel prize-third-place
    nileRiver: { make: (g) => nileSets({ THREE, tools, hh }).makeNileRiver(g), card: [1.0, 0.975, 0.92], cardLv: 0.84, closed: true }, // @reel rowed-wrong-way
    nileLanding: { make: (g) => nileSets({ THREE, tools, hh }).makeNileLanding(g), card: [1.0, 0.975, 0.92], cardLv: 0.84, closed: true }, // @reel rowed-wrong-way
    amiensGate: { make: (g) => amiensSets({ THREE, tools, hh }).makeAmiensGate(g), card: [0.86, 0.92, 1.04], cardLv: 0.84, closed: true },   // snowy Roman city gate at dusk (2026-12-19, set-amiens.js AMIENS_GATE, amiensMood): mood amiensDusk, keys snowUp, torch, door, lit, snow, snowT // @reel half-a-coat
    martinRoom: { make: (g) => amiensSets({ THREE, tools, hh }).makeMartinRoom(g), card: [0.72, 0.81, 1.02], cardLv: 0.84, closed: true },   // plain night room that opens into the gold dream (MARTIN_ROOM): mood martinNight, keys warm, open // @reel half-a-coat
    dgBedroom: { make: (g) => devilgiftSets({ THREE, tools, hh }).makeDgBedroom(g), card: [0.66, 0.75, 1.0], cardLv: 0.84, closed: true }, // @reel devils-favorite-gift
    dgOffice: { make: (g) => devilgiftSets({ THREE, tools, hh }).makeDgOffice(g), card: [1.0, 0.95, 0.88], cardLv: 0.84, closed: true }, // @reel devils-favorite-gift
    dgRoad: { make: (g) => devilgiftSets({ THREE, tools, hh }).makeDgRoad(g), card: [1.0, 0.98, 0.93], cardLv: 0.84, closed: true }, // @reel devils-favorite-gift
    bethesdaDig: { make: (g) => bethdigSets({ THREE, tools, hh }).makeBethesdaDig(g), card: [1.0, 0.96, 0.89], cardLv: 0.84, closed: true }, // @reel pool-five-porches
    bethesdaPool: { make: (g) => bethesdaSets({ THREE, tools, hh }).makeBethesdaPool(g), card: [1.0, 0.97, 0.91], cardLv: 0.84, closed: true }, // @reel pool-five-porches
    urDig: { make: (g) => urSets({ THREE, tools, hh }).makeUrDig(g), card: [1.0, 0.97, 0.91], cardLv: 0.84, closed: true }, // @reel prize-third-place
    babylonHall: { make: (g) => babylonSets({ THREE, tools, hh }).makeBabylonHall(g), card: [1.0, 0.93, 0.82], cardLv: 0.84, closed: true }, // @reel prize-third-place
    bostonHall: { make: (g) => bostonHallSets({ THREE, tools, hh }).makeBostonHall(g), card: [1.0, 0.9, 0.74], cardLv: 0.84, closed: true }, // @reel nobody-went-home
    bostonStage: { make: (g) => bostonHallSets({ THREE, tools, hh }).makeBostonStage(g), card: [1.0, 0.9, 0.74], cardLv: 0.84, closed: true }, // @reel nobody-went-home
    bostonStreet: { make: (g) => bostonStreetSets({ THREE, tools, hh }).makeBostonStreet(g), card: [0.9, 0.9, 1.0], cardLv: 0.84, closed: true }, // @reel nobody-went-home
    siloamMouth: { make: (g) => siloamMouthSets({ THREE, tools, hh }).makeSiloamMouth(g), card: [1.0, 0.97, 0.92], cardLv: 0.84, closed: true }, // @reel fell-in-the-dark
    sandBeach: { make: (g) => sandBeachSets({ THREE, tools, hh }).makeSandBeach(g), card: [1.0, 0.96, 0.9], cardLv: 0.84, closed: true }, // @reel fell-in-the-dark
    gnKitchen: { make: (g) => goodnewsSets({ THREE, tools, hh }).makeGnKitchen(g), card: [1.0, 0.95, 0.88], cardLv: 0.84, closed: true }, // @reel answer-that-ended-it
    gnStairs: { make: (g) => goodnewsSets({ THREE, tools, hh }).makeGnStairs(g), card: [1.0, 0.95, 0.88], cardLv: 0.84, closed: true }, // @reel answer-that-ended-it
    gnStudio: { make: (g) => goodnewsSets({ THREE, tools, hh }).makeGnStudio(g), card: [1.0, 0.95, 0.88], cardLv: 0.84, closed: true }, // @reel answer-that-ended-it
    lhcHouse: { make: (g) => lhcHouseSets({ THREE, tools, hh }).makeLhcHouse(g), card: [1.0, 0.97, 0.91], cardLv: 0.84, closed: true }, // @reel letter-he-carried
    lhcRoad: { make: (g) => lhcRoadSets({ THREE, tools, hh }).makeLhcRoad(g), card: [1.0, 0.97, 0.91], cardLv: 0.84, closed: true }, // @reel letter-he-carried
    lhcRoom: { make: (g) => lhcRoomSets({ THREE, tools, hh }).makeLhcRoom(g), card: [1.0, 0.86, 0.68], cardLv: 0.84, closed: true }, // @reel letter-he-carried
    lhcDiner: { make: (g) => lhcDinerSets({ THREE, tools, hh }).makeLhcDiner(g), card: [1.0, 0.94, 0.86], cardLv: 0.84, closed: true }, // @reel letter-he-carried
    slotPorch: { make: (g) => letterslotSets({ THREE, tools, hh }).makeSlotPorch(g), card: [1.0, 0.98, 0.93], cardLv: 0.84, closed: true }, // sunny front porch with the brass letter slot (set-letterslot.js PORCH, PORCH_MOODS.porchDay) // @reel gate-never-there
  };
  // ---- tools for built sets: boxes with any material, seeded plank and speckle textures, fixed lights (all sizes in chibi metres above the ground)
  function tools(grp) {
    const G = GROUND, lamCache = {};
    const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    const shade = (hex, k) => `#${new THREE.Color(hex).multiplyScalar(k).getHexString()}`;
    const lam = (m) => (typeof m === 'string' ? (lamCache[m] ??= new THREE.MeshLambertMaterial({ color: m })) : m);
    /** n planks; dir 'h' = boards lie (stripes across v), 'v' = boards stand (stripes across u) */
    const wood = (hex, n, seed, dir = 'h') => new THREE.MeshLambertMaterial({ map: canvasTex(512, 512, (c, w, h) => {
      for (let i = 0; i < n; i++) { const a = Math.round(i * w / n), b = Math.round((i + 1) * w / n); c.fillStyle = shade(hex, 0.78 + 0.44 * hh(i * 3.7 + seed)); if (dir === 'v') c.fillRect(a, 0, b - a, h); else c.fillRect(0, a, w, b - a);
        c.fillStyle = 'rgba(0,0,0,.5)'; if (dir === 'v') c.fillRect(a, 0, 2, h); else c.fillRect(0, a, w, 2);
        for (let j = 0; j < 6; j++) { c.fillStyle = `rgba(0,0,0,${0.07 + 0.12 * hh(i * 11 + j * 5 + seed)})`; const q = a + 3 + hh(i * 17 + j + seed) * Math.max(1, b - a - 6), r = hh(i + j * 9 + seed) * w, L = 60 + 180 * hh(i * 5 + j + seed); if (dir === 'v') c.fillRect(q, r, 2, L); else c.fillRect(r, q, L, 2); } } }) });
    /** blotchy surface (straw, mud): n dark and light flecks on a base colour; rep = texture repeats */
    const speck = (hex, seed, n = 500, len = 9, rep = 1) => { const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = hex; c.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) { c.fillStyle = shade(hex, 0.55 + 0.9 * hh(i * 1.3 + seed)); c.save(); c.translate(hh(i + seed * 3) * w, hh(i * 2.1 + seed) * h); c.rotate(hh(i * 5.7 + seed) * 6.28); c.fillRect(-len / 2, -1, len * (0.4 + hh(i * 9 + seed)), 1 + 2 * hh(i * 4 + seed)); c.restore(); } });
      if (rep !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); } return new THREE.MeshLambertMaterial({ map: t }); };
    const basic = (hex, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k) });
    const bx = (m, x0, x1, y0, y1, z0, z1) => { const o = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)), lam(m)); o.position.set((x0 + x1) / 2, G + (y0 + y1) / 2, (z0 + z1) / 2); o.castShadow = o.receiveShadow = true; grp.add(o); return o; };
    const light = (c, x, y, z) => { const l = new THREE.PointLight(c, 0, 0, 2); l.userData.fjFixed = true; l.position.set(x, G + y, z); grp.add(l); return l; };
    return { G, canvasTex, shade, lam, wood, speck, basic, bx, light };
  }
  // barracks (acting.mjs BARRACKS): plank box with three-tier bunks down both sides, a door gap + dark vestibule in the far wall, a night-sky window pane (no hole: the town can never show), one weak bulb
  function makeBarracks(grp) {
    const { G, wood, speck, basic, bx, light } = tools(grp), R = BARRACKS, X = R.x, B = R.back, F = R.front, H = R.h, T = 0.12, [dx0, dx1, dh] = R.door, [wx0, wx1, wy0, wy1] = R.window;
    const wallM = wood('#74736f', 9, 1), wallS = wood('#6c6c69', 9, 2), floorM = wood('#5f5c57', 14, 3, 'v'), ceilM = wood('#4a4947', 10, 4, 'v'), post = '#46423c', beam = '#33302c', deckM = wood('#5c574e', 4, 6, 'v'), straw = speck('#8b7f52', 2, 700, 10), dark = '#1d1b19';
    bx(floorM, -X - T, X + T, -T, 0, B - 1.6, F); bx(ceilM, -X - T, X + T, H, H + T, B - 1.6, F);
    for (let z = B + 0.6; z < F; z += 1.2) bx(beam, -X, X, H - 0.1, H, z - 0.05, z + 0.05);                                  // ceiling beams
    bx(wallS, -X - T, -X, 0, H, B - T, F); bx(wallS, X, X + T, 0, H, B - T, F);                                              // side walls
    bx(wallM, -X, dx0, 0, H, B - T, B); bx(wallM, dx1, X, 0, H, B - T, B); bx(wood('#74736f', 4, 7), dx0, dx1, dh, H, B - T, B);   // far wall around the door gap
    bx(beam, dx0 - 0.06, dx0, 0, dh + 0.06, B - T, B + 0.03); bx(beam, dx1, dx1 + 0.06, 0, dh + 0.06, B - T, B + 0.03); bx(beam, dx0, dx1, dh, dh + 0.06, B - T, B + 0.03);   // door frame
    bx(wood('#44403a', 5, 8, 'v'), dx0 - 0.7, dx0 - 0.07, 0.02, dh, B, B + 0.04); bx(beam, dx0 - 0.7, dx0 - 0.07, 0.3, 0.38, B + 0.04, B + 0.06); bx(beam, dx0 - 0.7, dx0 - 0.07, 0.95, 1.03, B + 0.04, B + 0.06);   // door leaf, swung open against the wall
    bx(dark, dx0 - 0.3, dx0 - 0.24, 0, dh + 0.3, B - 1.5, B - T); bx(dark, dx1 + 0.24, dx1 + 0.3, 0, dh + 0.3, B - 1.5, B - T); bx(dark, dx0 - 0.3, dx1 + 0.3, dh + 0.24, dh + 0.3, B - 1.5, B - T);   // vestibule: sides, lid
    bx(basic('#1f2835'), dx0 - 0.3, dx1 + 0.3, 0, dh + 0.3, B - 1.56, B - 1.5);                                              // the night outside the door: a flat cold panel (never the world)
    bx(basic('#101a30'), wx0, wx1, wy0, wy1, B, B + 0.012);                                                                  // window: night-sky pane on the wall
    for (const [sx, sy] of [[0.22, 0.7], [0.63, 0.35], [0.82, 0.78]]) bx(basic('#aebbd8', 0.8), wx0 + sx * (wx1 - wx0), wx0 + sx * (wx1 - wx0) + 0.012, wy0 + sy * (wy1 - wy0), wy0 + sy * (wy1 - wy0) + 0.012, B + 0.012, B + 0.016);
    bx(beam, wx0 - 0.04, wx1 + 0.04, wy0 - 0.04, wy0, B, B + 0.03); bx(beam, wx0 - 0.04, wx1 + 0.04, wy1, wy1 + 0.04, B, B + 0.03); bx(beam, wx0 - 0.04, wx0, wy0, wy1, B, B + 0.03); bx(beam, wx1, wx1 + 0.04, wy0, wy1, B, B + 0.03);
    bx(beam, (wx0 + wx1) / 2 - 0.012, (wx0 + wx1) / 2 + 0.012, wy0, wy1, B, B + 0.025); bx(beam, wx0, wx1, (wy0 + wy1) / 2 - 0.012, (wy0 + wy1) / 2 + 0.012, B, B + 0.025);
    // bunks: 4 posts, 3 plank decks with an aisle-side rail and a straw mattress each; some have a grey blanket
    const bk = R.bunk, P = 0.06;
    for (const s of [-1, 1]) for (let i = 0; i < bk.n; i++) { const z0 = bk.z0 + i * bk.pitch, z1 = z0 + bk.w, x0 = s < 0 ? -(X - 0.02) : R.aisle, x1 = s < 0 ? -R.aisle : X - 0.02, xa = s < 0 ? x1 : x0;
      for (const px of [x0, x1 - P]) for (const pz of [z0, z1 - P]) bx(post, px, px + P, 0, R.post, pz, pz + P);
      R.tiers.forEach((ty, j) => { bx(deckM, x0, x1, ty - 0.04, ty, z0, z1); bx(post, xa - 0.015, xa + 0.015, ty - 0.05, ty + 0.035, z0, z1);
        bx(straw, x0 + 0.05, x1 - 0.05, ty, ty + R.mat, z0 + 0.04, z1 - 0.04);
        const r = hh(i * 7.3 + j * 3.1 + s * 1.7); if (r < 0.5) { const a = s < 0 ? x0 + 0.05 : x1 - 0.05 - 0.55 - 0.3 * r; bx(r < 0.25 ? '#5a5e66' : '#6b675f', a, a + 0.55 + 0.3 * r, ty + R.mat, ty + R.mat + 0.02, z0 + 0.05, z1 - 0.05); } }); }
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), basic('#ffdca6')); bulb.position.set(R.bulb[0], R.bulb[1], R.bulb[2]); grp.add(bulb);
    bx(dark, R.bulb[0] - 0.006, R.bulb[0] + 0.006, R.bulb[1] - G + 0.04, H, R.bulb[2] - 0.006, R.bulb[2] + 0.006);              // cord
    const lamp = light('#ffd9a8', R.bulb[0], R.bulb[1] - G - 0.12, R.bulb[2]), fill = light('#8ea2c6', 0, 1.6, 2.6), back = light('#7f93b8', 0, 1.2, B - 0.9);
    return { frame(k2, n, M) { const b = M.bulb ?? 1; lamp.intensity = 10 * k2 * b; fill.intensity = 7 * k2 * (0.3 + 0.7 * b); back.intensity = 1.6 * k2; bulb.material.color.set('#ffdca6').multiplyScalar(0.25 + 1.25 * b); } };
  }
  // camp yard (acting.mjs CAMP), floating high over the town: mud slab, long low hut with a door and a painted 28, barbed-wire fence (through-the-wire vista
  // from z > fenceZ), and a fog ring that hides everything below and around (no harbour, boats or town at any az)
  function makeCamp(grp) {
    const { G, canvasTex, lam, wood, speck, basic, bx, light } = tools(grp), C = CAMP, hu = C.hut, Z = hu.z, hH = hu.h, [dx0, dx1, dh] = C.doorGap;
    const mud = speck('#3d362e', 11, 1400, 16, 9), wallM = wood('#4e4a43', 9, 21), wallD = wood('#47433d', 9, 22), roofM = '#26272b', trim = '#34312c';
    bx(mud, -24, 24, -0.3, 0, -24, 24).castShadow = false;
    for (let i = 0; i < 9; i++) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.35 + 0.5 * hh(i * 3.3), 14), basic('#1c2634')); p.rotation.x = -Math.PI / 2; p.scale.set(1, 0.45 + 0.4 * hh(i * 5.1), 1); p.position.set(-3.2 + 6.2 * hh(i * 7.7), G + 0.004, -1.4 + 7 * hh(i * 9.1)); grp.add(p); }   // puddles
    bx(wallM, hu.x0, dx0, 0, hH, Z - 0.1, Z); bx(wallM, dx1, hu.x1, 0, hH, Z - 0.1, Z); bx(wallD, dx0, dx1, dh, hH, Z - 0.1, Z);                        // front wall around the door
    bx(wallD, hu.x1 - 0.1, hu.x1, 0, hH, hu.back, Z - 0.1); bx(wallD, hu.x0, hu.x0 + 0.1, 0, hH, hu.back, Z - 0.1); bx(wallD, hu.x0, hu.x1, 0, hH, hu.back, hu.back + 0.1);
    bx(basic('#08080a'), hu.x0 + 0.1, hu.x1 - 0.1, 0, hH, hu.back + 0.1, Z - 0.1);                                                                      // dark inside
    bx(wood('#3a3631', 5, 23, 'v'), dx0, dx1, 0, dh, Z - 0.07, Z - 0.04); bx(trim, dx0 - 0.06, dx0, 0, dh + 0.06, Z - 0.1, Z + 0.02); bx(trim, dx1, dx1 + 0.06, 0, dh + 0.06, Z - 0.1, Z + 0.02); bx(trim, dx0 - 0.06, dx1 + 0.06, dh, dh + 0.06, Z - 0.1, Z + 0.02);   // door + frame
    bx('#5a5650', dx0 - 0.12, dx1 + 0.12, 0, 0.05, Z, Z + 0.3); bx(trim, hu.x1 - 0.06, hu.x1 + 0.02, 0, hH, Z - 0.06, Z + 0.02);                       // step, corner board
    for (const wx of [-2.3, -4.5]) { bx(basic('#0b0f18'), wx - 0.22, wx + 0.22, 0.72, 1.12, Z - 0.02, Z + 0.004); bx(trim, wx - 0.26, wx + 0.26, 0.68, 0.72, Z, Z + 0.03); bx(trim, wx - 0.26, wx + 0.26, 1.12, 1.16, Z, Z + 0.03); bx(trim, wx - 0.26, wx - 0.22, 0.72, 1.12, Z, Z + 0.03); bx(trim, wx + 0.22, wx + 0.26, 0.72, 1.12, Z, Z + 0.03); bx(trim, wx - 0.012, wx + 0.012, 0.72, 1.12, Z, Z + 0.02); }
    const zc = (Z + hu.back) / 2, hd = (Z - hu.back) / 2 + 0.22; for (let j = 0; j < 5; j++) bx(roofM, hu.x0 - 0.2, hu.x1 + 0.2, hH + j * 0.12, hH + (j + 1) * 0.12, zc - hd * (1 - j / 5), zc + hd * (1 - j / 5));   // stepped roof
    bx('#3b3833', -3.2, -2.9, hH + 0.3, hH + 0.95, zc - 0.15, zc + 0.15);                                                                              // stove pipe
    const num = new THREE.Mesh(new THREE.PlaneGeometry(C.numSize[0], C.numSize[1]), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, color: new THREE.Color(0.62, 0.62, 0.62), map: canvasTex(256, 192, (c, w, h) => {
      c.font = 'bold 170px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#e9e4d6'; c.fillText(C.numText, w / 2, h / 2 + 8);
      c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { c.globalAlpha = 0.35 + 0.5 * hh(i * 2.3); c.fillRect(hh(i * 1.7) * w, hh(i * 4.1) * h, 2 + 14 * hh(i * 6.3), 1 + 2.5 * hh(i * 8.9)); } }) }));   // worn white paint
    num.position.set(C.num[0], C.num[1], C.num[2]); grp.add(num);
    bx(trim, -0.02, 0.02, dh + 0.2, dh + 0.24, Z, Z + 0.16); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), basic('#ffd9a0')); bulb.position.set(C.lamp[0], C.lamp[1], C.lamp[2]); grp.add(bulb);
    // fence: concrete posts with an inward crook, 7 strands of wire, barbs as one instanced mesh
    const runs = [[[-11, C.fenceZ], [C.fenceX, C.fenceZ]], [[C.fenceX, C.fenceZ], [C.fenceX, -15]]], postM = lam('#6f6d67'), wire = new THREE.MeshLambertMaterial({ color: '#17171a' }), ys = [0.22, 0.46, 0.7, 0.94, 1.18, 1.42, 1.62], barbs = [];
    for (const [[ax, az], [ex, ez]] of runs) { const L = Math.hypot(ex - ax, ez - az), ux = (ex - ax) / L, uz = (ez - az) / L, n = Math.round(L / 1.45), yaw = Math.atan2(ux, uz), alongX = Math.abs(ux) > 0.5;
      for (let i = 0; i <= n; i++) { const x = ax + ux * L * i / n, z = az + uz * L * i / n; bx(postM, x - 0.05, x + 0.05, 0, 1.68, z - 0.05, z + 0.05);
        const top = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.34, 0.085), postM); top.position.set(x - (alongX ? 0 : 0.09), G + 1.8, z - (alongX ? 0.09 : 0)); top.rotation.set(alongX ? -0.6 : 0, 0, alongX ? 0 : 0.6); top.castShadow = true; grp.add(top); }
      for (const y of ys) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, L), wire); w.position.set((ax + ex) / 2, G + y, (az + ez) / 2); w.rotation.y = yaw; grp.add(w);
        for (let d = 0.11 + 0.2 * hh(y * 13); d < L; d += 0.24) barbs.push([ax + ux * d, G + y, az + uz * d, yaw, hh(d * 3.1 + y)]); } }
    const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.07, 0.012), wire, barbs.length * 2), o3 = new THREE.Object3D(); bm.frustumCulled = false;
    barbs.forEach(([x, y, z, yaw, r], i) => { for (const e of [0, 1]) { o3.position.set(x, y, z); o3.rotation.set(0, yaw, (e ? 0.9 : -0.9) + (r - 0.5) * 0.5); o3.updateMatrix(); bm.setMatrixAt(i * 2 + e, o3.matrix); } }); grp.add(bm);
    // fog: an opaque-to-clear ring that hides the horizon and everything under it, plus drifting sheets behind the actors (never between lens and faces)
    const grad = canvasTex(4, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.9)'); g.addColorStop(0.62, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(21, 21, 16, 48, 1, true), new THREE.MeshBasicMaterial({ map: grad, transparent: true, depthWrite: false, side: THREE.BackSide, fog: false })); ring.position.y = G + 7; ring.renderOrder = -2; grp.add(ring);
    const puff = () => { const t = canvasTex(256, 128, (c, w, h) => { for (let i = 0; i < 46; i++) { const x = hh(i * 1.9) * w, y = h * (0.45 + 0.5 * hh(i * 3.7)), r = 26 + 44 * hh(i * 5.3); for (const ox of [-w, 0, w]) { const g = c.createRadialGradient(x + ox, y, 0, x + ox, y, r); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x + ox - r, y - r, 2 * r, 2 * r); } } }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return t; };
    const sheets = [[Z + 0.45, 0.55, 2.4, 0.004], [hu.back - 2.5, 0.9, 5, -0.003], [-12, 1, 7, 0.002]].map(([z, a, hgt, v], i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(44, hgt), new THREE.MeshBasicMaterial({ map: puff(), transparent: true, depthWrite: false, fog: false })); m.position.set(0, G + hgt / 2 - 0.05, z); m.renderOrder = -1 + i * 0.01; m.userData = { a, v, ph: i * 0.37 }; grp.add(m); return m; });
    const lamp = light('#ffc890', C.lamp[0], C.lamp[1] - G - 0.05, C.lamp[2] + 0.25), flood = light('#9db4e6', -3.5, 7, 7.5), rim = light('#8aa0d0', 5, 3, -1);
    const fogC = new THREE.Color(), fogN = new THREE.Color('#46546a');
    return { frame(k2, n, M, t) { lamp.intensity = 1.5 * k2 * (0.3 + 0.7 * n); lamp.distance = 7 * Math.sqrt(k2); flood.intensity = 150 * k2 * n; rim.intensity = 10 * k2 * n; bulb.material.color.set('#ffd9a0').multiplyScalar(0.5 + 1.1 * n);
      fogC.set('#aab6c0').lerp(fogN, n); ring.material.color.copy(fogC);
      for (const m of sheets) { m.material.color.copy(fogC).multiplyScalar(1.25); m.material.opacity = m.userData.a; m.material.map.offset.x = (((m.userData.ph + t * m.userData.v) % 1) + 1) % 1; } } };
  }
  // summit plateau (acting.mjs PLATEAU, spot `summit`): a voxel granite cap on the real mountain top. Flat top at GROUND, a promontory whose lip is straight at
  // PLATEAU.edge for x in PLATEAU.tip and steps back toward the lens on both sides (PLATEAU.steps), sheer block-coursed faces PLATEAU.drop deep, moss / heather
  // tufts and a few boulders. No fog ring: the real town, harbour and sea lie far below past the lip. No lamps.
  function makePlateau(grp) {
    const G = GROUND, P = PLATEAU, V = [], col = new THREE.Color(), o3 = new THREE.Object3D();
    const add = (x0, x1, y0, y1, z0, z1, c, k = 1) => V.push([x0, x1, y0, y1, z0, z1, c, k]);
    const ROCK = ['#bfb5ac', '#c8beb4', '#b3aaa2', '#d0c6bb', '#bab2aa'], FACE = ['#8d8985', '#7f7b78', '#97928c', '#86827e', '#75726f'], MOSS = ['#7f8d54', '#8d9a5c', '#6f804c'], HEATH = ['#7d5a80', '#8b688c', '#6a4c6e', '#5e6d3c', '#77854a'];
    const pick = (a, r) => a[Math.floor(r * a.length) % a.length], [X0, X1] = P.x, B = P.back, D = P.drop, T = 0.25;
    const acting = (x, z) => (x > -0.45 && x < 0.15 && z < 0.55) || (x > 0.25 && x < 1.5 && z > -0.8 && z < 0);   // her backward line and his way in stay bare
    const LICHEN = ['#cfc9a4', '#b9a184', '#d6d2c2'], GRASS = ['#8a9a58', '#99a862', '#7c8f55', '#a3a86a'];
    // top: 0.25 m voxel tiles. Granite greys with slow tone drifts (1.5 m cells), darker joint tiles, lichen flecks, moss / grass patches (0.75 m cells), a paler lip course
    for (let x = X0; x < X1 - 1e-6; x += T) { const lip = P.lipAt(x + T / 2); for (let z = lip; z < B - 1e-6; z += T) {
      const r = hh(x * 31.7 + z * 17.3 + 5), r2 = hh(x * 7.3 + z * 41.9 + 2), cx = Math.floor(x / 0.75), cz = Math.floor(z / 0.75), patch = hh(cx * 12.9 + cz * 78.2), moss = patch > 0.66 && r > 0.3 && !acting(x, z);
      const tone = 0.84 + 0.2 * hh(Math.floor(x / 1.5) * 5.1 + Math.floor(z / 1.5) * 9.7) + 0.1 * hh(x * 3.1 + z * 7.7), joint = !moss && r2 < 0.07, lich = !moss && !joint && r2 > 0.92;
      add(x, x + T, -0.06, moss ? 0.012 : 0, z, z + T, moss ? pick(patch > 0.84 ? GRASS : MOSS, r) : lich ? pick(LICHEN, r) : pick(ROCK, r), moss ? 0.92 + 0.16 * r2 : joint ? 0.7 : lich ? 0.95 : (z === lip ? 1.1 : 1) * tone); } }
    // body: 0.5 m strips cut into blocks and courses (jittered faces, darker with depth) so every wall reads as jointed rock
    const bands = [0.06, 0.4, 0.95, 1.7, 2.8, 4.2, 6.2, 9, D];
    for (let x = X0; x < X1 - 1e-6; x += 0.5) { const lip = P.lipAt(x + 0.25); for (let b = 0; b < bands.length - 1; b++) { const zs = b < 5 ? 0.75 : B - lip;
      for (let z = lip; z < B - 1e-6; z += zs) { const r = hh(x * 9.1 + z * 5.3 + b * 3.7), j = b === 0 ? 0 : 0.07 * (hh(x * 4.7 + b * 8.3 + z) - 0.35), first = z === lip;
        add(x - j, x + 0.5 + j, -bands[b + 1], -bands[b], first ? z - j : z, Math.min(B, z + zs), pick(FACE, r), (1 - 0.2 * b / bands.length) * (0.92 + 0.16 * hh(r * 91))); } } }
    // ledges under the lip, terraces stepping down at the sides and back (toward the real ridge)
    add(-0.6, 0.4, -1.9, -1.6, P.edge - 0.3, P.edge, FACE[2]); add(1.0, 2.0, -3.4, -3.0, P.edge - 0.45, P.edge, FACE[0]);
    for (const [x0, x1, z0, z1, top, c] of [[X0 - 1.2, X0, 2.6, B + 2, -0.8, 0], [X1, X1 + 1.4, 1.6, B + 2, -0.6, 2], [X0 - 1.2, X1 + 1.4, B, B + 2, -0.5, 3], [X0 - 2.6, X0 - 1.2, 3.4, B + 3.5, -2.0, 1], [X1 + 1.4, X1 + 2.8, 2.6, B + 3.5, -1.9, 4], [X0 - 2.6, X1 + 2.8, B + 2, B + 3.5, -1.7, 1]]) add(x0, x1, -D, top, z0, z1, FACE[c]);
    // boulders (2-3 stacked blocks) and tufts (heather, grass), all seeded
    for (const [bxx, bz, s] of P.boulders) { const r = hh(bxx * 3.3 + bz); add(bxx - s * 0.6, bxx + s * 0.6, 0, s * 0.62, bz - s * 0.5, bz + s * 0.5, pick(ROCK, r), 0.95); add(bxx - s * 0.38 + 0.1 * s * r, bxx + s * 0.42, s * 0.62, s, bz - s * 0.34, bz + s * 0.3, pick(ROCK, r + 0.3)); add(bxx + s * 0.5, bxx + s * 0.85, 0, s * 0.3, bz - s * 0.1, bz + s * 0.3, pick(FACE, r)); }
    const spots = P.tufts.map(([x, z]) => [x, z]); for (let i = 0; i < 90; i++) { const x = X0 + 0.3 + hh(i * 2.7 + 1) * (X1 - X0 - 0.6), z = P.edge + hh(i * 5.9 + 2) * (B - P.edge); if (z >= P.lipAt(x) + 0.2 && !acting(x, z) && !(x > -1 && x < 2.2 && z < 1.2)) spots.push([x, z]); }
    spots.forEach(([x, z], i) => { const n = 5 + Math.floor(hh(i * 7.1) * 4), heath = hh(i * 3.3) < 0.5; for (let j = 0; j < n; j++) { const q = i * 13.1 + j * 4.7, w = 0.03 + 0.025 * hh(q), px = x + (hh(q + 1) - 0.5) * 0.16, pz = z + (hh(q + 2) - 0.5) * 0.16;
      add(px, px + w, 0, 0.04 + 0.06 * hh(q + 3), pz, pz + w, heath ? pick(HEATH, hh(q + 4)) : pick(GRASS, hh(q + 4)), 1); } });
    // one instanced mesh. The dawn key is orange: the diffuse part is filtered cool and half of each block's colour is a light-independent floor
    // (emissive x instance colour), so the stone stays grey-brown, the shadow sides never go black and the joints still shade
    const pmat = new THREE.MeshLambertMaterial({ color: new THREE.Color(0.34, 0.41, 0.52), emissive: new THREE.Color(0.3, 0.3, 0.31) });
    pmat.onBeforeCompile = (sh) => { const a = 'vec3 totalEmissiveRadiance = emissive;'; if (!sh.fragmentShader.includes(a)) console.error('set-fjallbacka: plateau emissive hook missed'); sh.fragmentShader = sh.fragmentShader.replace(a, 'vec3 totalEmissiveRadiance = emissive;\n#ifdef USE_COLOR\n totalEmissiveRadiance *= vColor.rgb;\n#endif'); };
    pmat.customProgramCacheKey = () => 'fjPlateau1';
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), pmat, V.length); im.frustumCulled = false; im.castShadow = im.receiveShadow = true;
    V.forEach(([x0, x1, y0, y1, z0, z1, c, k], i) => { o3.position.set((x0 + x1) / 2, G + (y0 + y1) / 2, (z0 + z1) / 2); o3.scale.set(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); im.setColorAt(i, col.set(c).multiplyScalar(k)); });
    im.instanceColor.needsUpdate = true; grp.add(im);
    return { frame() {} };
  }
  // summit plateau at dusk (spot `summitDusk`, ROOMS.plateauDusk, 2026-12-08 cliffside-beside-you). SAME walkable surfaces as makePlateau: top at GROUND, lips sampled on
  // makePlateau's 0.25 m x-grid (risers land at x -2.5 / -1.5 / -1.0 / 2.25 / 3.25 / 4.25), plus the west seat outcrop that was cliffExtras (top x -1.3..-0.9, z -1.06..-0.62).
  // Restyled: merged 0.125 m stone voxels, rose / ochre tops, coursed violet faces fading into the dusk below; the shader adds joint / AO edges, a warm top-edge rim and a
  // warm west (sea-glow) side. Moss, grass, heather, flowers, pebbles, vines and roots, a windswept pine on an outcrop ledge (below the caption band), foreground crags on the
  // cliff orbit (az -66..-20 round [-1.25, -0.65], 1.35 m from the lens) and closed-form motes on the GLOBAL clock (hidden joins s01-s06 stay continuous).
  function makePlateauDusk(grp) {
    const G = GROUND, P = PLATEAU, V = [], col = new THREE.Color(), o3 = new THREE.Object3D(), [X0, X1] = P.x, B = P.back, D = P.drop;
    const add = (x0, x1, y0, y1, z0, z1, c, k = 1) => V.push([x0, x1, y0, y1, z0, z1, c, k]);
    const pick = (a, r) => a[Math.floor(r * a.length) % a.length];
    const TOP = ['#c4927e', '#c99a6a', '#b88a80', '#d0a684', '#a98483', '#bf9a86', '#9e8a8c', '#cfa07a', '#b39184'], FACE = ['#8a8094', '#7d7589', '#958a98', '#7a7388', '#867c8f', '#6f6a80', '#9a8c92'];
    const MOSS = ['#6f8a48', '#7d9650', '#5f7a40', '#86a055'], GRASS = ['#93a85a', '#a6b465', '#7f9a50', '#b5b872'], HEATH = ['#8e5a8c', '#a06a9a', '#7a4c7c', '#b07aa6'];
    const FLOWER = ['#fff2d8', '#ffd75e', '#ff9fb4', '#f3ecff', '#ffc07a'], PEB = ['#9b8f95', '#b0a3a3', '#857b86', '#a8968c'], LEAF = ['#4f6b3a', '#5d7a40', '#3f5a34', '#6a8446'], ROOT = '#5b4433';
    const bare = (x, z) => (x > -0.45 && x < 0.15 && z < 0.55) || (x > 0.25 && x < 1.5 && z > -0.8 && z < 0) || (x > -1.75 && x < -0.72 && z < -0.12) || (x > 4.35 && z > 2.3 && z < 3.65);   // walk lines + both seat ledges (west outcrop, east lip DUSK_SEATS) stay bare stone
    const tone = (x, z) => 0.88 + 0.16 * hh(Math.floor(x / 1.2) * 5.1 + Math.floor(z / 1.2) * 9.7);
    const mossAt = (x, z) => { const p = hh(Math.floor(x / 0.6 + 0.3 * Math.sin(z * 2.1)) * 12.9 + Math.floor(z / 0.6 + 0.3 * Math.sin(x * 1.7)) * 78.2); return p > 0.7 ? p : 0; };
    /** tile a rect with merged stone voxels (1-3 cells of ~cell m), top at y0 (+ opt.step), colour opt.color(x, z, r, r2) -> [hex, k, lift] */
    const stones = (x0, x1, z0, z1, y0, opt = {}) => {
      const cell = opt.cell ?? 0.125, nx = Math.max(1, Math.round((x1 - x0) / cell)), nz = Math.max(1, Math.round((z1 - z0) / cell)), cw = (x1 - x0) / nx, cd = (z1 - z0) / nz, used = new Uint8Array(nx * nz), sd = opt.seed ?? 0;
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { if (used[j * nx + i]) continue;
        const r = hh(i * 3.17 + j * 11.3 + sd), r2 = hh(i * 7.9 + j * 2.3 + sd + 4); const mx = opt.merge ?? 1.9; let w = Math.min(1 + Math.floor(r * mx), nx - i), d = Math.min(1 + Math.floor(r2 * mx), nz - j);
        for (let a = 1; a < w; a++) if (used[j * nx + i + a]) { w = a; break; }
        for (let b = 1, stop = false; b < d && !stop; b++) for (let a = 0; a < w; a++) if (used[(j + b) * nx + i + a]) { d = b; stop = true; break; }
        for (let b = 0; b < d; b++) for (let a = 0; a < w; a++) used[(j + b) * nx + i + a] = 1;
        const sx0 = x0 + i * cw, sx1 = sx0 + w * cw, sz0 = z0 + j * cd, sz1 = sz0 + d * cd, cx = (sx0 + sx1) / 2, cz = (sz0 + sz1) / 2;
        const c = opt.color ? opt.color(cx, cz, r, r2) : [pick(TOP, r), 0.93 + 0.12 * r2, 0], up = opt.step ? opt.step(cx, cz, r, r2) : 0;
        add(sx0, sx1, y0 - (opt.th ?? 0.09), y0 + up + (c[2] ?? 0), sz0, sz1, c[0], c[1]); } };
    /** a coursed rock face on plane ax = c (normal sgn), along [a, b], from yTop down to yBot. Blocks recess only in the top `rec` m (legs hang off the seat faces) */
    const wall = (ax, c, sgn, a, b, yTop, yBot, seed, rec = 0.75, opt = {}) => {
      for (let y = yTop, i = 0; y > yBot + 1e-6; i++) { const dep = yTop - y, hg = Math.min(y - yBot, (0.08 + 0.028 * i + 0.06 * hh(seed + i * 3.1)) * (dep > 3 ? 1.6 : 1));
        for (let s = a + (i % 2 ? -0.06 * hh(seed + i) : 0), j = 0; s < b - 1e-6; j++) { const r = hh(seed * 1.7 + i * 13.3 + j * 7.1), len = Math.min(b - s, 0.1 + 0.16 * r + 0.025 * i), s0 = Math.max(a, s);
          const out = dep < rec ? -0.01 * (1 + Math.floor(3.99 * hh(r * 31))) : (Math.round((hh(r * 57) - 0.4) * 14) || (hh(r * 3) < 0.5 ? -1 : 1)) * 0.01,   // whole cm, never 0: no face ever lies on another wall's plane (z-fighting)
            n0 = c + sgn * out, n1 = c - sgn * (opt.th ?? 0.32), lo = Math.min(n0, n1), hi = Math.max(n0, n1);
          const mossy = dep < 0.8 && hh(r * 13 + seed) < 0.16, cc = pick(FACE, r), k = (0.7 + 0.46 * hh(r * 77)) * (opt.k ?? 1);
          if (ax === 'x') add(lo, hi, y - hg, y, s0, s + len, cc, k); else add(s0, s + len, y - hg, y, lo, hi, cc, k);
          if (!mossy && hh(r * 91 + seed) < 0.09) { const cn = c + sgn * (Math.max(out, 0) + 0.005), cl = Math.min(cn, cn - sgn * 0.05), ch = Math.max(cn, cn - sgn * 0.05), ys = y - hg * (1 + Math.floor(2 * hh(r * 5)));   // crack down the joint
            if (ax === 'x') add(cl, ch, Math.max(yBot, ys), y - 0.004, s0 - 0.01, s0 + 0.012, '#3b3346', 1); else add(s0 - 0.01, s0 + 0.012, Math.max(yBot, ys), y - 0.004, cl, ch, '#3b3346', 1); }
          if (mossy) { const mo = c + sgn * (Math.max(out, 0) + 0.006), ml = Math.min(mo, mo - sgn * 0.04), mh = Math.max(mo, mo - sgn * 0.04), m0 = s0 + 0.2 * len * hh(r * 3), m1 = Math.min(s + len, m0 + 0.05 + 0.1 * hh(r * 7)), md = 0.02 + 0.03 * hh(r * 9);   // moss cushion on the block's top edge
            if (ax === 'x') add(ml, mh, y - md, y + 0.012, m0, m1, pick(MOSS, r * 3), 0.9); else add(m0, m1, y - md, y + 0.012, ml, mh, pick(MOSS, r * 3), 0.9); }
          s += len; }
        y -= hg; } };
    // ---- plateau top: one stone field per lip segment (constant lip between risers), flat near the lips / walk lines / seats, small steps further back
    const RIS = [X0, -2.5, -1.5, -1.0, 2.25, 3.25, 4.25, X1], lipC = (x) => P.lipAt(X0 + (Math.floor((x - X0) / 0.25) + 0.5) * 0.25);
    for (let s = 0; s < RIS.length - 1; s++) { const xa = RIS[s], xb = RIS[s + 1], lip = lipC((xa + xb) / 2);
      stones(xa, xb, lip, B, 0, { seed: s * 17,
        color: (x, z, r, r2) => { const m = !bare(x, z) && mossAt(x, z); if (m) return [pick(m > 0.88 ? GRASS : MOSS, r), 0.88 + 0.18 * r2, 0.012];
          const jn = r2 < 0.05; return [jn ? '#8a7078' : pick(TOP, r), (jn ? 0.8 : 1) * tone(x, z) * (z - lip < 0.13 ? 1.08 : 1) * (0.92 + 0.13 * r2), 0]; },
        step: (x, z, r, r2) => (bare(x, z) || z < lip + 0.7 || r2 < 0.5 ? 0 : (0.015 + 0.02 * Math.floor(r * 3)) * (z < lip + 1.6 ? 0.6 : 1)) });
      add(xa + 0.34, xb - 0.34, -D, -0.06, lip + 0.34, B - 0.34, '#3a3550', 0.6);                                   // core fill (never seen)
      wall('z', lip, -1, xa, xb, -0.09, -D, 11 + s * 5); }
    for (const [x, z0, z1, sgn] of [[-2.5, 1.2, 2.4, -1], [-1.5, 0.2, 1.2, -1], [-1.0, -1.0, 0.2, -1], [2.25, -1.0, -0.5, 1], [3.25, -0.5, 0.3, 1], [4.25, 0.3, 1.3, 1], [X0, 2.4, B, -1], [X1, 1.3, B, 1]]) wall('x', x, sgn, z0, z1, -0.09, -D, 50 + x * 7, x === X1 ? 0.9 : 0.75);
    wall('z', B, 1, X0, X1, -0.09, -D, 77);
    // ---- the seat outcrop (was cliffExtras): tops at y 0 on the same footprints; faces recess-only near the seats, a tapering root below
    stones(-1.3, -1.0, -1.06, -0.62, 0, { seed: 301, cell: 0.1, color: (x, z, r, r2) => [pick(TOP, r), 1.04 + 0.1 * r2, 0] }); add(-1.0, -0.9, -0.09, 0, -1.06, -1.0, TOP[2], 1.06);
    add(-1.24, -1.04, -4.4, -0.06, -1.0, -0.68, '#3a3550', 0.6);
    wall('x', -1.3, -1, -1.06, -0.62, -0.09, -4.4, 303, 0.9, { th: 0.2 }); wall('z', -1.06, -1, -1.3, -0.9, -0.09, -4.4, 307, 0.9, { th: 0.2 }); wall('z', -0.62, 1, -1.3, -1.0, -0.09, -4.4, 311, 0.9, { th: 0.2 });   // th < half the depth: opposite walls never overlap (their end faces would share a plane)
    for (const [x0, x1, z0, z1, y0, y1] of [[-1.24, -1.0, -1.0, -0.68, -5.6, -4.4], [-1.16, -1.0, -0.94, -0.72, -6.8, -5.6]]) { wall('x', x0, -1, z0, z1, y1, y0, 320 + y0, 0.75, { th: 0.1 }); wall('z', z0, -1, x0, x1, y1, y0, 330 + y0, 0.75, { th: 0.1 }); wall('z', z1, 1, x0, x1, y1, y0, 340 + y0, 0.75, { th: 0.1 }); }
    // ---- lower terraces at the sides and back (toward the real ridge), stone tops + coursed fronts
    for (const [x0, x1, z0, z1, top, sx] of [[X0 - 1.2, X0, 2.6, B + 2, -0.8, -1], [X1, X1 + 1.4, 4.6, B + 2, -0.6, 1], [X0 - 1.2, X1 + 1.4, B, B + 2, -0.5, 0], [X0 - 2.6, X0 - 1.2, 3.4, B + 3.5, -2.0, -1], [X1 + 1.4, X1 + 2.8, 5.0, B + 3.5, -1.9, 1], [X0 - 2.6, X1 + 2.8, B + 2, B + 3.5, -1.7, 0]]) {
      stones(x0, x1, z0, z1, top, { cell: 0.25, seed: x0 * 3 + z0 }); add(x0 + 0.2, x1 - 0.2, -D, top - 0.06, z0 + 0.2, z1 - 0.2, '#3a3550', 0.6);
      wall('z', z0, -1, x0, x1, top - 0.09, -D, 400 + x0); if (sx) wall('x', sx < 0 ? x0 : x1, sx, z0, z1, top - 0.09, -D, 410 + x1); }
    // ---- boulders: stepped stone mounds (PLATEAU.boulders)
    for (const [bx0, bz, s] of P.boulders) { const r = hh(bx0 * 3.3 + bz);
      for (const [f, y0, y1] of [[1, 0, 0.45], [0.72, 0.45, 0.78], [0.42, 0.78, 1]]) stones(bx0 - s * 0.6 * f + 0.05 * s * r, bx0 + s * 0.6 * f, bz - s * 0.5 * f, bz + s * 0.45 * f, s * y1, { cell: Math.max(0.06, s * 0.22), th: s * (y1 - y0), seed: bx0 * 9 + f * 31 }); }
    // ---- tufts (grass blades, heather), wildflowers, pebbles: seeded, never on the walk lines or seats
    const tuftAt = P.tufts.filter(([x, z]) => !bare(x, z)).map(([x, z]) => [x, z]);
    for (let i = 0; i < 70; i++) { const x = -2.4 + hh(i * 3.9 + 21) * 3.6, z = -1.0 + hh(i * 7.7 + 5) * 2.6; if (z >= lipC(x) + 0.08 && !bare(x, z)) tuftAt.push([x, z]); }   // denser where the cliff orbit looks
    for (let i = 0; i < 260; i++) { const x = X0 + 0.3 + hh(i * 2.7 + 1) * (X1 - X0 - 0.6), z = P.edge + hh(i * 5.9 + 2) * (B - P.edge); if (z >= lipC(x) + 0.12 && !bare(x, z)) tuftAt.push([x, z]); }
    tuftAt.forEach(([x, z], i) => { const kind = hh(i * 3.3), n = 6 + Math.floor(hh(i * 7.1) * 6), near = z < lipC(x) + 0.6;
      for (let j = 0; j < n; j++) { const q = i * 13.1 + j * 4.7, px = x + (hh(q + 1) - 0.5) * 0.17, pz = z + (hh(q + 2) - 0.5) * 0.17;
        if (kind < 0.45) { const w = 0.012 + 0.008 * hh(q), h = (near ? 0.035 : 0.05) + 0.05 * hh(q + 3), lean = (hh(q + 5) - 0.6) * 0.03; add(px, px + w, 0, h * 0.55, pz, pz + w, pick(GRASS, hh(q + 4)), 0.9); add(px + lean, px + lean + w, h * 0.5, h, pz, pz + w, pick(GRASS, hh(q + 6)), 1.05); }
        else if (kind < 0.8) { const w = 0.025 + 0.02 * hh(q), h = 0.03 + 0.05 * hh(q + 3); add(px, px + w, 0, h, pz, pz + w, j % 3 ? pick(HEATH, hh(q + 4)) : pick(MOSS, hh(q + 4)), 1); }
        else { const w = 0.03 + 0.03 * hh(q); add(px, px + w, 0, 0.02 + 0.03 * hh(q + 3), pz, pz + w * (0.7 + 0.6 * hh(q + 8)), pick(PEB, hh(q + 4)), 0.9 + 0.2 * hh(q + 9)); } } });
    for (let i = 0; i < 70; i++) { const x = X0 + 0.4 + hh(i * 4.1 + 7) * (X1 - X0 - 0.8), z = P.edge + hh(i * 6.3 + 3) * (B - P.edge); if (z < lipC(x) + 0.2 || bare(x, z)) continue;
      const fc = pick(FLOWER, hh(i * 1.9)); for (let j = 0; j < 3; j++) { const q = i * 9.7 + j * 3.1, px = x + (hh(q) - 0.5) * 0.12, pz = z + (hh(q + 1) - 0.5) * 0.12, h = 0.04 + 0.04 * hh(q + 2);
        add(px, px + 0.007, 0, h, pz, pz + 0.007, GRASS[2], 0.9); add(px - 0.008, px + 0.015, h, h + 0.018, pz - 0.008, pz + 0.015, fc, 1.15); } }
    for (let i = 0; i < 110; i++) { const x = X0 + 0.2 + hh(i * 8.3 + 5) * (X1 - X0 - 0.4), z = P.edge + hh(i * 2.9 + 11) * (B - P.edge); if (z < lipC(x) + 0.06) continue;
      const w = 0.025 + 0.04 * hh(i * 3.7); add(x, x + w, 0, 0.015 + 0.025 * hh(i * 5.1), z, z + w * (0.6 + 0.8 * hh(i * 6.6)), pick(PEB, hh(i * 1.3)), 0.85 + 0.25 * hh(i * 4.4)); }
    // ---- vines (leafy) and roots dangling down the faces the orbit sees: [x, z, normal axis, normal sign, length, root?]
    const ss01 = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
    const vine = (x, z, ax, sgn, len, root, seed) => { let px = x, pz = z;
      for (let y = -0.02, i = 0; y > -len; i++) { const sw = 0.016 * Math.sin(i * 0.9 + seed) * (root ? 1.6 : 1), w = root ? 0.008 : 0.011, h = 0.045 + 0.03 * hh(seed + i);
        const tx = ax === 'x' ? 0 : sw, tz = ax === 'x' ? sw : 0, off = 0.0125 + 0.085 * ss01(0.45, 0.68, -y), ox = ax === 'x' ? sgn * off : 0, oz = ax === 'z' ? sgn * off : 0;   // off the wall before the deeper courses protrude
        add(px + tx + ox - w / 2, px + tx + ox + w / 2, y - h, y, pz + tz + oz - w / 2, pz + tz + oz + w / 2, root ? ROOT : LEAF[2], root ? 0.8 : 0.7);
        if (!root && i % 3 === 0) { const sd = i % 4 ? 1 : -1, lx = ax === 'x' ? 0 : sd * 0.03, lz = ax === 'x' ? sd * 0.03 : 0, L = 0.017 + 0.012 * hh(seed + i * 3);
          add(px + tx + ox + lx - L / 2, px + tx + ox + lx + L / 2, y - h * 0.8, y - h * 0.8 + L * 0.8, pz + tz + oz + lz - L / 2, pz + tz + oz + lz + L / 2, pick(LEAF, hh(seed * 2 + i)), 0.85); }
        y -= h; } };
    [[-1.3, -0.98, 'x', -1, 0.9, 0], [-1.3, -0.72, 'x', -1, 1.5, 0], [-1.3, -0.86, 'x', -1, 0.5, 1], [-1.24, -0.62, 'z', 1, 1.2, 0], [-1.08, -0.62, 'z', 1, 0.6, 1], [-1.0, -0.2, 'x', -1, 1.0, 0], [-1.0, 0.08, 'x', -1, 0.55, 1],
      [-1.5, 0.45, 'x', -1, 1.4, 0], [-1.5, 0.9, 'x', -1, 0.7, 1], [-2.5, 1.5, 'x', -1, 1.1, 0], [-2.5, 2.1, 'x', -1, 1.6, 0], [-2.0, 1.2, 'z', -1, 0.9, 0], [-0.4, -1.0, 'z', -1, 1.3, 0], [1.2, -1.0, 'z', -1, 0.8, 1], [X1, 2.15, 'x', 1, 1.3, 0], [X1, 2.42, 'x', 1, 0.6, 1], [X1, 3.5, 'x', 1, 1.0, 0], [X1, 3.85, 'x', 1, 1.5, 0], [X1, 1.75, 'x', 1, 0.9, 0]]
      .forEach(([x, z, ax, sgn, len, root], i) => vine(x, z, ax, sgn, len, root, i * 2.3 + 1));
    // ---- windswept pine on a ledge of the outcrop's west face, leaning out over the drop (crown below the caption band at every orbit frame)
    { const lx = -1.3, ly = -0.92, lz = -0.9; add(lx - 0.16, lx + 0.02, ly - 0.08, ly, lz - 0.12, lz + 0.1, FACE[1], 0.95); stones(lx - 0.15, lx, lz - 0.11, lz + 0.09, ly + 0.012, { cell: 0.05, th: 0.012, seed: 501, color: (x, z, r) => [pick(MOSS, r), 0.9, 0] });
      for (let i = 0; i < 7; i++) { const dx = -0.045 * Math.pow(i, 1.25) * 0.6, dy = 0.04 * i; add(lx - 0.07 + dx - 0.02, lx - 0.07 + dx + 0.02, ly + dy, ly + dy + 0.06, lz - 0.02, lz + 0.02, ROOT, 0.75 + 0.04 * i); }
      for (let i = 0; i < 64; i++) { const u = hh(i * 3.1 + 7), v = hh(i * 5.7 + 1), lev = Math.floor(u * 4), reach = 0.18 * (1 - lev * 0.2), w = 0.03 + 0.03 * hh(i * 6.1);   // needle clumps in 4 windswept tiers
        const cx = lx - 0.07 - 0.17 - lev * 0.04 + (hh(i * 2.3) - 0.72) * reach, cy = ly + 0.1 + lev * 0.065 + 0.012 * v, cz = lz + (hh(i * 4.9) - 0.5) * 0.22 * (1 - lev * 0.22);
        add(cx - w / 2, cx + w / 2, cy, cy + 0.022 + 0.01 * v, cz - w / 2, cz + w / 2, pick(LEAF, hh(i * 8.3)), 0.5 + 0.3 * v + 0.08 * lev); } }
    // ---- foreground crags on the orbit ring (r 1.8 from the orbit centre), tops below the frame's lower 15 %: dark silhouettes with a warm rim
    for (const [az, top, w, sd] of [[-63, 0.34, 0.5, 1], [-50, 0.28, 0.42, 2], [-38, 0.36, 0.55, 3], [-26, 0.3, 0.46, 4], [-15, 0.33, 0.5, 5]]) {   // each a cluster of jagged spires
      const cx = -1.25 + 1.8 * Math.sin(az * D2R), cz = -0.65 + 1.8 * Math.cos(az * D2R);
      for (let i = 0; i < 9; i++) { const a = hh(sd * 7.1 + i), b = hh(sd * 11.3 + i * 3.7), c2 = hh(sd * 5.9 + i * 7.3), px = cx + (a - 0.5) * w, pz = cz + (b - 0.5) * w, hw = 0.035 + 0.055 * c2;
        const ht = top - 0.24 * Math.min(1, Math.hypot(a - 0.5, b - 0.5) * 2) - 0.1 * hh(i * 2.9 + sd * 3);
        stones(px - hw, px + hw, pz - hw, pz + hw, ht, { cell: 0.05, th: 0.04, seed: sd * 40 + i * 7, color: (x, z, r, r2) => [pick(FACE, r), 0.42 + 0.12 * r2, 0] });
        for (const [ax, c, sgn, lo, hi] of [['x', px - hw, -1, pz - hw, pz + hw], ['x', px + hw, 1, pz - hw, pz + hw], ['z', pz - hw, -1, px - hw, px + hw], ['z', pz + hw, 1, px - hw, px + hw]]) wall(ax, c, sgn, lo, hi, ht - 0.04, -D * 0.5, sd * 100 + i * 10, 0.2, { k: 0.42, th: hw * 0.9 }); } }
    // ---- the dusk city the east seats look out at (acting.mjs DUSK_SEATS face +x, DUSK_CITY): real-town detail on the REAL low land east of the summit, bearings -85..-15 deg
    // from +x (the s11 back-quarter arc), 230-470 m (stage) out. Houses = the town's own generator (buildings/houses.js, L.HOUSES templates: plinths, trims, chimneys,
    // porches, lamps, lit / dim windows chosen per house = static), each facing the summit and only where all 4 footprint corners (+0.8 m) and the centre are dry land (world raycast + L.landDistance).
    // Jetties (town plank / pile style) and moored boats (harbour_boats hulls, static: no bob) only on the water's edge, dock lamps = static lampGlow bulbs.
    { const sp = SPOTS_FJ.summitDusk, ya = sp.yaw * D2R, ca = Math.cos(ya), sa = Math.sin(ya), rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), o3w = new THREE.Vector3(), SC = [5.08, 2.975];   // SC = DUSK_SEATS.at
      const Lw = ctx.L, cands = []; scene.traverse((ob) => { if (ob.isMesh && /^(terrain|water)/i.test(ob.name)) cands.push(ob); });
      const toW = (px, pz) => [sp.at[0] + sp.k * (px * ca + pz * sa), sp.at[2] + sp.k * (-px * sa + pz * ca)], seatW = toW(SC[0], SC[1]);
      const hitY = (wx, wz) => { o3w.set(wx, 400, wz); rc.set(o3w, dn); rc.far = 800; const h = rc.intersectObjects(cands, false)[0]; return !h ? null : /water/i.test(h.object.name) ? -1 : h.point.y; };
      const dryY = (wx, wz) => { if (Lw.landDistance(wx, wz) < 1.5) return null; const y = Lw.heightAt(wx, wz), r = hitY(wx, wz); return y < 0.6 || y > 45 || r === -1 ? null : y; };   // the town's own coast + height field, and the ray must not land on water
      const wet = (wx, wz) => Lw.landDistance(wx, wz) < -1.5 && hitY(wx, wz) === -1;
      const dirW = (th) => { const x = Math.cos(th), z = -Math.sin(th); return [x * ca + z * sa, -x * sa + z * ca]; };
      const TPL = Lw.HOUSES.filter((h) => h.kind === 'house' && h.w <= 14 && h.d <= 14), WALLS = Lw.WALL_COLORS ?? [], ROOFS = Lw.ROOF_COLORS ?? [];
      const list = [], docks = [], rej = { corner: 0, slope: 0, occ: 0 };
      for (let R = 395, ri = 0; R < 800; R += 17 + 5 * hh(ri * 7.7), ri++) { const n = Math.floor((70 * D2R) * R / 16);
        for (let j = 0; j < n; j++) { const q = 9000 + ri * 131.7 + j * 7.31, th = (-85 + 70 * (j + 0.25 + 0.5 * hh(q)) / n) * D2R, rr = R + 5 * (hh(q + 1) - 0.5), [dx, dz] = dirW(th), wx = seatW[0] + dx * rr, wz = seatW[1] + dz * rr;
          const t = TPL[Math.floor(hh(q + 2) * TPL.length) % TPL.length]; if (!t) continue;
          const rot = Math.atan2(seatW[0] - wx, seatW[1] - wz) + 0.3 * (hh(q + 3) - 0.5), c = Math.cos(rot), s2 = Math.sin(rot), ys = [];
          for (const [ax, az] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const lx = ax * (t.w / 2 + 0.8), lz = az * (t.d / 2 + 0.8), y = dryY(wx + lx * c + lz * s2, wz - lx * s2 + lz * c); if (y == null) { ys.length = 0; break; } ys.push(y); }
          if (ys.length < 5) { rej.corner++; continue; } if (Math.max(...ys) - Math.min(...ys) > 6.5) { rej.slope++; continue; }   // hillside: floor at the lowest corner, the uphill back digs into the slope if (Lw.isOccupied?.(wx, wz, 6)) { rej.occ++; continue; }
          list.push({ ...t, id: `dusk${list.length}`, x: wx, z: wz, y: Math.min(...ys), rot, kind: 'house', seed: 50000 + list.length * 17, wall: hh(q + 4) < 0.5 && WALLS.length ? WALLS[Math.floor(hh(q + 5) * WALLS.length) % WALLS.length] : t.wall, roof: hh(q + 6) < 0.4 && ROOFS.length ? ROOFS[Math.floor(hh(q + 7) * ROOFS.length) % ROOFS.length] : t.roof }); } }
      for (let i = 0; i < list.length; i += 35) { try { buildDuskHouses({ ...ctx, L: { ...Lw, HOUSES: list.slice(i, i + 35) } }); } catch (e) { console.error('set-fjallbacka: dusk city houses', e); } }   // < 40 per call: the generator never awaits, so the city is complete before frame 0
      // shore: walk out along bearings; at the first dry -> wet step put a jetty (town planks / piles) with 1-2 moored boats beside it, all checked wet
      const B2 = new ctx.Batcher(ctx.mats, { chunk: 0 }), pileGeo = new THREE.CylinderGeometry(0.13, 0.15, 1, 8), bulbGeo = new THREE.SphereGeometry(0.22, 8, 6), PLANK = ['#9c8064', '#8f7a63', '#a58a6a', '#857463', '#9a8670'], boats = {}, BT = Object.keys(DUSK_BOATS);
      for (let b = -84; b <= -16; b += 3.4) { const th = b * D2R, [dx, dz] = dirW(th); let was = false;
        for (let r = 380; r < 820; r += 4) { const wx = seatW[0] + dx * r, wz = seatW[1] + dz * r, dry = dryY(wx, wz) != null;
          if (was && !dry && wet(wx + dx * 6, wz + dz * 6) && wet(wx + dx * 14, wz + dz * 14)) { const q = b * 7.7 + r, len = 11 + 5 * hh(q), yaw = Math.atan2(dx, dz), x0 = wx - dx * 2, z0 = wz - dz * 2, deck = 1.0, px = -dz, pz = dx;
            B2.box('wood', x0 + dx * len / 2, deck - 0.03, z0 + dz * len / 2, 2.4, 0.12, len + 2, { color: PLANK[Math.floor(hh(q + 1) * 5) % 5], rot: yaw });
            for (const sd of [-1, 1]) { B2.box('wood', x0 + dx * len / 2 + px * sd * 1.24, deck - 0.14, z0 + dz * len / 2 + pz * sd * 1.24, 0.08, 0.22, len + 2, { color: '#5e4a38', rot: yaw });
              for (let k = 0; k <= len; k += 3) B2.put('wood', pileGeo, { pos: [x0 + dx * k + px * sd * 1.3, (deck + 0.25 - 3.2) / 2, z0 + dz * k + pz * sd * 1.3], scale: [1, deck + 0.25 + 3.2, 1], color: '#4f3d2e' }); }
            for (const k of [0.15, 0.95]) { const lx = x0 + dx * len * k + px * 1.05, lz = z0 + dz * len * k + pz * 1.05; B2.box('metal', lx, deck + 1.6, lz, 0.1, 3.2, 0.1, { color: '#26282b' }); B2.put('lampGlow', bulbGeo, { pos: [lx, deck + 3.3, lz], color: '#ffd9a0', cast: false }); }
            for (const [sd, k] of [[1, 0.62], [-1, 0.7]]) { if (sd < 0 && hh(q + 5) < 0.4) continue; const type = BT[Math.floor(hh(q + 6 + sd) * BT.length) % BT.length], T2 = DUSK_BOATS[type], off = 1.2 + T2.beam / 2 + 0.4;
              const bx2 = x0 + dx * len * k + px * sd * off, bz2 = z0 + dz * len * k + pz * sd * off;
              if (wet(bx2 + dx * T2.L / 2, bz2 + dz * T2.L / 2) && wet(bx2 - dx * T2.L / 2, bz2 - dz * T2.L / 2) && wet(bx2, bz2)) (boats[type] ||= []).push([bx2, bz2, yaw + (hh(q + 9) < 0.5 ? 0 : Math.PI)]); }
            docks.push([wx, wz]); break; }
          was = dry; } }
      const dockGrp = new THREE.Group(); dockGrp.name = 'duskCityDocks'; B2.finalize(dockGrp); scene.add(dockGrp);
      const bm = ctx.mats.boat || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.04 }), m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0), sea = Lw.SEA_Y ?? 0;
      for (const [type, L2] of Object.entries(boats)) { const m = new THREE.InstancedMesh(duskBoatGeo(DUSK_BOATS[type]).geo, bm, L2.length); m.castShadow = m.receiveShadow = false; m.frustumCulled = false;
        L2.forEach(([x, z, yw], i) => { m4.compose(o3w.set(x, sea, z), qq.setFromAxisAngle(up, yw), one); m.setMatrixAt(i, m4); }); scene.add(m); }
      if (!cands.length) console.error('set-fjallbacka: dusk city found no terrain / water meshes');
      console.log(`set-fjallbacka: dusk city ${JSON.stringify(rej)} ${list.length} houses, ${docks.length} jetties, ${Object.values(boats).reduce((n, l) => n + l.length, 0)} boats`); }
    // one instanced mesh. Instance colour = albedo; the shader bakes the dusk light: rose tops, violet sides, warm west faces near the top, warm rim on every course's top edge,
    // darker joints (box edges) and a contact-AO foot, a blue dusk haze down the drop. Mostly light-independent (emissive x colour), a little scene diffuse.
    const EM = 0.44, DIF = 0.22, pmat = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: new THREE.Color(EM, EM, EM) });
    pmat.onBeforeCompile = (sh) => { const vA = '#include <begin_vertex>', fA = '#include <color_fragment>'; if (!sh.vertexShader.includes(vA) || !sh.fragmentShader.includes(fA)) console.error('set-fjallbacka: plateauDusk shader hook missed');
      const vary = 'varying vec3 vFjP; varying vec3 vFjN; varying vec3 vFjS; varying float vFjY;\n';
      sh.vertexShader = vary + sh.vertexShader.replace(vA, `${vA}\n vFjP = position; vFjN = objectNormal; vFjS = vec3(1.); vFjY = position.y;\n#ifdef USE_INSTANCING\n vFjS = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vFjY = (instanceMatrix * vec4(position, 1.)).y;\n#endif\n`);
      sh.fragmentShader = vary + sh.fragmentShader.replace(fA, `${fA}
  { vec3 q = vFjP * vFjS, h = .5 * vFjS - abs(q), tint; float yy = vFjY - (${G.toFixed(2)}), e;
    if (vFjN.y > .5) { e = min(h.x, h.z); tint = vec3(1.15, .92, .78); }
    else if (vFjN.y < -.5) { e = 1.; tint = vec3(.25, .25, .38); }
    else { e = min(abs(vFjN.x) > .5 ? h.z : h.x, q.y < 0. ? h.y : 1.);
      float west = clamp(dot(vFjN.xz, vec2(-.8, -.6)), 0., 1.), hi = smoothstep(-2.8, -.15, yy);
      tint = mix(vec3(.55, .58, .95), vec3(1.05, .76, .7), west * hi * .7);
      float rim = q.y > 0. ? 1. - smoothstep(.004, .022, h.y) : 0.;
      tint = mix(tint, vec3(1.3, 1.0, .8), rim * (.3 + .5 * hi));
      tint *= q.y < 0. ? mix(.7, 1., smoothstep(0., .06, h.y)) : 1.; }
    tint *= mix(.55, 1., smoothstep(.003, .018, e));
    diffuseColor.rgb = mix(diffuseColor.rgb * tint, vec3(.06, .065, .15), .75 * smoothstep(-.8, -8., yy));
    totalEmissiveRadiance = emissive * diffuseColor.rgb; diffuseColor.rgb *= ${DIF.toFixed(2)}; }`); };
    pmat.customProgramCacheKey = () => 'fjPlateauDusk1';
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), pmat, V.length); im.frustumCulled = false; im.castShadow = im.receiveShadow = false;   // baked light: no shadow-map acne
    V.forEach(([x0, x1, y0, y1, z0, z1, c, k], i) => { o3.position.set((x0 + x1) / 2, G + (y0 + y1) / 2, (z0 + z1) / 2); o3.scale.set(Math.max(1e-3, Math.abs(x1 - x0)), Math.max(1e-3, y1 - y0), Math.max(1e-3, Math.abs(z1 - z0))); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); im.setColorAt(i, col.set(c).multiplyScalar(k)); });
    im.instanceColor.needsUpdate = true; grp.add(im);
    // motes: warm dust / firefly points round the outcrop, closed form in the global clock; faded within 1.9 m (world) of the lens
    const NM = 360, mg = new THREE.BufferGeometry(), mp = new Float32Array(NM * 3);
    for (let i = 0; i < NM; i++) mp.set(i % 2 ? [-3.4 + 4.6 * hh(i * 1.7 + 3), G - 1.6 + 3.4 * hh(i * 2.9 + 1), -2.4 + 4.2 * hh(i * 3.3 + 8)] : [3.6 + 4.2 * hh(i * 1.7 + 3), G - 1.6 + 3.4 * hh(i * 2.9 + 1), 1.0 + 4.0 * hh(i * 3.3 + 8)], i * 3);   // west outcrop / east seats
    mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
    const moteU = { uT: { value: 0 }, uPx: { value: S.H || 1920 } };
    const motes = new THREE.Points(mg, new THREE.ShaderMaterial({ uniforms: moteU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `uniform float uT, uPx; varying float vA; varying float vF;
        void main(){ vec3 s = position; float ph = fract(s.x * 13.7 + s.z * 7.3) * 6.283, fy = fract(s.y * 3.1 + s.x);
          vec3 p = s + vec3(.16 * sin(uT * .23 + ph), mod(uT * (.03 + .04 * fy) + fy * 3.4, 3.4) - fy * 3.4 + .05 * sin(uT * .9 + ph), .14 * cos(uT * .19 + ph * 1.3));
          vec4 mv = modelViewMatrix * vec4(p, 1.); float d = -mv.z; vF = step(.82, fract(s.z * 31.7));
          vA = smoothstep(1.9, 3.6, d) * (.5 + .5 * (.5 + .5 * sin(uT * (.6 + .8 * fy) + ph * 3.))) * (vF > .5 ? 1. : .45);
          gl_PointSize = clamp(uPx * (vF > .5 ? .014 : .008) / max(d, .1), 2.5, 9.); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying float vA; varying float vF; void main(){ float r = length(gl_PointCoord - .5); if (r > .5) discard; vec3 c = vF > .5 ? vec3(1., .78, .42) : vec3(1., .86, .74); gl_FragColor = vec4(c * vA * smoothstep(.5, .05, r) * .8, 1.); }` }));
    motes.frustumCulled = false; motes.renderOrder = 3; grp.add(motes);
    const t0 = (S.shot?.start ?? 0) / (S.fps || 30);
    return { frame(k2, n, M, t) { moteU.uT.value = t + t0; } };
  }
  // ---- winter sets (Asperen 1569): shared air for both. A fog ring of radius R (opaque below, clear above: no horizon, no world), drifting fog sheets
  // [[z, alpha, height, speed], ...] behind the actors, and deterministic snowfall: stage-anchored points (never on the camera), y = closed form in t.
  function winterAir(grp, R, sheetsDef) {
    const { G, canvasTex } = tools(grp), H = Math.max(16, R * 0.76);
    const grad = canvasTex(4, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.9)'); g.addColorStop(0.62, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 64, 1, true), new THREE.MeshBasicMaterial({ map: grad, transparent: true, depthWrite: false, side: THREE.BackSide, fog: false })); ring.position.y = G + H / 2 - 1; ring.renderOrder = -2; grp.add(ring);
    const puff = (seed) => { const t = canvasTex(256, 128, (c, w, h) => { for (let i = 0; i < 46; i++) { const x = hh(i * 1.9 + seed) * w, y = h * (0.45 + 0.5 * hh(i * 3.7 + seed)), r = 26 + 44 * hh(i * 5.3 + seed); for (const ox of [-w, 0, w]) { const g = c.createRadialGradient(x + ox, y, 0, x + ox, y, r); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x + ox - r, y - r, 2 * r, 2 * r); } } }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return t; };
    const sheets = sheetsDef.map(([z, a, hgt, v], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * R + 8, hgt), new THREE.MeshBasicMaterial({ map: puff(i * 7.3), transparent: true, depthWrite: false, fog: false }));
      m.position.set(0, G + hgt / 2 - 0.05, z); m.renderOrder = -1 + i * 0.01; m.userData = { a, v, ph: i * 0.37 }; grp.add(m); return m; });
    const NS = 14000, B = [2 * R * 0.7, 12, 2 * R * 0.7], sg = new THREE.BufferGeometry(), sp = new Float32Array(NS * 3);
    for (let i = 0; i < NS; i++) sp.set([hh(i * 1.31 + 5), hh(i * 2.17 + 9), hh(i * 3.71 + 2)], i * 3);
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const snowU = { uT: { value: 0 }, uA: { value: 0 }, uC: { value: new THREE.Color('#dfe7f4') }, uPx: { value: 1000 } };
    const snow = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: snowU, transparent: true, depthWrite: false,
      vertexShader: `uniform float uT, uPx; varying float vA;
        void main(){ vec3 s = position; float sp = .45 + .35 * s.z;
          vec3 p = vec3((s.x - .5) * ${B[0].toFixed(1)} + .22 * sin(uT * .7 + s.y * 40.), ${G.toFixed(2)} + mod(s.y * ${B[1].toFixed(1)} - uT * sp, ${B[1].toFixed(1)}), (s.z - .5) * ${B[2].toFixed(1)} + .22 * cos(uT * .55 + s.x * 40.));
          vec4 mv = modelViewMatrix * vec4(p, 1.); float d = -mv.z; vA = smoothstep(.8, 2.5, d) * (.55 + .45 * fract(s.x * 91.7));
          gl_PointSize = clamp(uPx * .018 * (.6 + .8 * fract(s.y * 53.1)) / max(d, .1), 1.2, 9.); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uA; uniform vec3 uC; varying float vA; void main(){ float r = length(gl_PointCoord - .5); if (r > .5) discard; gl_FragColor = vec4(uC, uA * vA * smoothstep(.5, .15, r)); }` }));
    snow.frustumCulled = false; snow.renderOrder = 3; grp.add(snow);
    const fogC = new THREE.Color(), fogN = new THREE.Color('#3a4862');
    return { fogC, frame(M, key, t) {
      if (M.fog) fogC.set(M.fog); else fogC.set('#b2a3ad').lerp(fogN, key); ring.material.color.copy(fogC);
      for (const m of sheets) { m.material.color.copy(fogC).multiplyScalar(1.22); m.material.opacity = m.userData.a; m.material.map.offset.x = (((m.userData.ph + t * m.userData.v) % 1) + 1) % 1; }
      const a = M.snow ?? 0; snow.visible = a > 0.01; snowU.uA.value = Math.min(1, a * 1.6); snowU.uT.value = t; snowU.uPx.value = S.H / (2 * Math.tan((camera.fov * D2R) / 2)); } };
  }
  // Asperen palace-prison (acting.mjs PRISON): snowy yard, two stepped brick gables with stone coping and snow on every step, a square tower, small barred windows,
  // the rope window (bars gone) with a knotted rag rope down to a coil in the snow, a low boundary wall; fog ring radius 22, no town at any az.
  function makePrison(grp) {
    const { G, canvasTex, shade, lam, speck, basic, bx, light } = tools(grp), P = PRISON, Z = P.wallZ, D = 0.4;
    const snowG = speck('#a9b4c3', 31, 700, 6, 9), snowM = lam('#bcc6d3'), stone = '#7d7770', stoneD = '#5d5853', dark = '#06080c', bar = '#17181b';
    const brickT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#2e2826'; c.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let i = -1; i < 4; i++) { c.fillStyle = shade('#5f514b', 0.78 + 0.4 * hh(r * 7.1 + i * 3.3)); c.fillRect((i + (r % 2) * 0.5) * w / 4 + 2, r * h / 8 + 2, w / 4 - 4, h / 8 - 4); } });
    brickT.wrapS = brickT.wrapT = THREE.RepeatWrapping;
    const brk = (w, h) => { const t = brickT.clone(); t.needsUpdate = true; t.repeat.set(Math.max(0.2, w), Math.max(0.2, h / 0.5)); return new THREE.MeshLambertMaterial({ map: t }); };
    bx(snowG, -26, 26, -0.3, 0, -26, 26).castShadow = false;
    // stepped gables: front blocks, roofs behind (snow), coping + snow on every shoulder, a finial on top
    for (const [x0, x1] of P.gables) {
      const n = 5, sw = (x1 - x0) / 2 / n; bx(brk(x1 - x0, P.eave), x0, x1, 0, P.eave, Z - D, Z);
      for (let i = 0; i < n; i++) { const a = x0 + i * sw, b = x1 - i * sw, y0 = P.eave + (P.apex - P.eave) * i / n, y1 = P.eave + (P.apex - P.eave) * (i + 1) / n; bx(brk(b - a, y1 - y0), a, b, y0, y1, Z - D, Z);
        const caps = i < n - 1 ? [[a, a + sw], [b - sw, b]] : [[a, b]]; for (const [ca, cb] of caps) { bx(stone, ca - 0.03, cb + 0.03, y1, y1 + 0.06, Z - D - 0.03, Z + 0.04); bx(snowM, ca - 0.01, cb + 0.01, y1 + 0.06, y1 + 0.13 + 0.03 * hh(ca), Z - D - 0.02, Z + 0.03); }
        bx(snowM, a + 0.12, b - 0.12, y0 - 0.1, y1 - 0.1, Z - 6.5, Z - D); }                                                                       // the roof behind, under snow
      bx(stone, (x0 + x1) / 2 - 0.05, (x0 + x1) / 2 + 0.05, P.apex + 0.13, P.apex + 0.55, Z - D / 2 - 0.05, Z - D / 2 + 0.05); bx(stone, (x0 + x1) / 2 - 0.12, (x0 + x1) / 2 + 0.12, P.apex + 0.13, P.apex + 0.2, Z - D / 2 - 0.12, Z - D / 2 + 0.12);
      bx(stoneD, x0, x1, 0, 0.38, Z - D, Z + 0.05); bx(stone, x0, x1, 1.86, 1.93, Z - D, Z + 0.05); bx(stone, x0, x1, P.eave - 0.06, P.eave, Z - D, Z + 0.05);   // plinth, string course, eave band
      bx(stone, x0, x0 + 0.14, 0, P.eave, Z - D, Z + 0.03); bx(stone, x1 - 0.14, x1, 0, P.eave, Z - D, Z + 0.03);                                   // quoins
    }
    // tower: taller block with a stepped spire under snow
    const [t0, t1, tH] = P.tower, tc = (t0 + t1) / 2, td = (t1 - t0); bx(brk(td, tH), t0, t1, 0, tH, Z - td, Z + 0.2); bx(stoneD, t0, t1, 0, 0.38, Z - td, Z + 0.25); bx(stone, t0 - 0.06, t1 + 0.06, tH - 0.08, tH, Z - td - 0.06, Z + 0.26);
    for (let j = 0; j < 6; j++) { const k = 1 - j / 6, hw = td / 2 * k + 0.05; bx(j % 2 ? snowM : '#9aa6b6', tc - hw, tc + hw, tH + j * 0.42, tH + (j + 1) * 0.42, Z - td / 2 + 0.1 - hw, Z - td / 2 + 0.1 + hw); }
    bx(stone, tc - 0.03, tc + 0.03, tH + 2.52, tH + 3.1, Z - td / 2 + 0.07, Z - td / 2 + 0.13);
    // windows: dark pane, stone surround, bars; the rope window's bars are gone (one bent stub left)
    const win = (x0, x1, y0, y1, zf, bars = 3) => { bx(basic(dark), x0, x1, y0, y1, zf - 0.02, zf + 0.004); bx(stone, x0 - 0.07, x1 + 0.07, y0 - 0.08, y0, zf - 0.02, zf + 0.07); bx(stone, x0 - 0.07, x1 + 0.07, y1, y1 + 0.07, zf - 0.02, zf + 0.05);
      bx(stone, x0 - 0.07, x0, y0, y1, zf - 0.02, zf + 0.04); bx(stone, x1, x1 + 0.07, y0, y1, zf - 0.02, zf + 0.04); bx(bar, x0, x1, (y0 + y1) / 2 - 0.012, (y0 + y1) / 2 + 0.012, zf, zf + 0.03);
      for (let i = 1; i <= bars; i++) { const x = x0 + (x1 - x0) * i / (bars + 1); bx(bar, x - 0.014, x + 0.014, y0, y1, zf + 0.005, zf + 0.035); } };
    const glowWin = [-6.9, -6.4, 0.9, 1.3]; win(...glowWin, Z); for (const x of [-4.3, -1.3]) win(x - 0.25, x + 0.25, 0.9, 1.3, Z); win(1.8, 2.3, 0.9, 1.3, Z);
    for (const x of [-7.2, -5.6, -4.0, -1.6, 2.4]) win(x - 0.22, x + 0.22, 2.2, 2.6, Z); win(-5.85, -5.35, 4.3, 4.65, Z, 2); win(0.15, 0.65, 4.3, 4.65, Z, 2);
    for (const y of [1.2, 2.6, 3.9]) win(tc - 0.09, tc + 0.09, y, y + 0.4, Z + 0.2, 0);
    const [rw0, rw1, ry0, ry1] = P.ropeWin; win(rw0, rw1, ry0, ry1, Z, 0); bx(bar, rw0 + 0.1, rw0 + 0.128, ry0 + 0.24, ry1, Z + 0.005, Z + 0.035);
    const stub = bx(bar, 0, 0.028, 0, 0.26, 0, 0.03); stub.position.set(rw1 - 0.16, G + ry0 + 0.12, Z + 0.07); stub.rotation.set(0.9, 0, 0.2);
    bx(basic('#ffb468', 0.85), glowWin[0], glowWin[1], glowWin[2], glowWin[3], Z - 0.02, Z + 0.006);                                                   // one guard-room window still lit
    // snow on sills and ledges, drifts along the wall foot
    for (let i = 0; i < 26; i++) { const x = -8.6 + 14.8 * hh(i * 3.3 + 1), L = 0.5 + 1.2 * hh(i * 5.1); bx(snowM, x, Math.min(6.2, x + L), 0, 0.05 + 0.1 * hh(i * 7.7), Z, Z + 0.25 + 0.35 * hh(i * 2.9)); }
    // low boundary wall to the left, a buttress, snow cap
    bx(brk(7.4, 2.0), -16, -8.6, 0, 2.0, Z - 0.4, Z - 0.05); bx(stone, -16, -8.6, 2.0, 2.08, Z - 0.46, Z + 0.01); bx(snowM, -16, -8.6, 2.08, 2.18, Z - 0.44, Z - 0.01);
    for (const x of [-12.5, -10]) { bx(stoneD, x - 0.2, x + 0.2, 0, 1.2, Z - 0.05, Z + 0.3); bx(snowM, x - 0.2, x + 0.2, 1.2, 1.27, Z - 0.05, Z + 0.3); }
    bx(brk(4, 2.2), t1, t1 + 0.4, 0, 2.2, Z - 8, Z - 0.3); bx(snowM, t1 - 0.02, t1 + 0.42, 2.2, 2.3, Z - 8, Z - 0.3);                                       // wall running back from the tower
    // the knotted rag rope: segments of mixed rags, a knot every fourth, tied at the sill; hangs a little off the wall, coil in the snow
    const rope = new THREE.Group(), RC = ['#d6c8a8', '#a99c8a', '#c4a383', '#8f8a80', '#e2d6bc', '#b39374'], top = P.rope.top - G, n = Math.ceil(top / 0.12);
    rope.position.set(P.rope.x, G + top, P.rope.z); grp.add(rope);
    for (let i = 0; i < n; i++) { const u = i / n, knot = i % 4 === 3, s = knot ? 0.085 : 0.05, m = new THREE.Mesh(new THREE.BoxGeometry(s * (0.85 + 0.3 * hh(i * 2.3)), knot ? 0.08 : 0.125, s), lam(RC[Math.floor(hh(i * 4.1 + 2) * RC.length)]));
      m.position.set(0.02 * Math.sin(i * 1.9), -(i + 0.5) * 0.12, -0.04 + 0.084 * Math.sin(Math.PI * u)); m.rotation.set(0, hh(i) * 1.2, 0.12 * (hh(i * 3.7) - 0.5)); m.castShadow = true; rope.add(m);
      if (knot) { const tail = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.07, 0.03), m.material); tail.position.copy(m.position).add(new THREE.Vector3(0.04, -0.05, 0)); tail.rotation.z = 0.5; rope.add(tail); } }
    bx(RC[0], P.rope.x - 0.07, P.rope.x + 0.07, top - 0.02, top + 0.06, Z - 0.02, Z + 0.06);                                                           // tied round the sill
    for (let i = 0; i < 4; i++) { const a = i * 1.6; bx(RC[i % RC.length], P.rope.foot[0] + 0.12 * Math.cos(a) - 0.11, P.rope.foot[0] + 0.12 * Math.cos(a) + 0.11, 0, 0.045, P.rope.foot[2] + 0.1 * Math.sin(a) - 0.04, P.rope.foot[2] + 0.1 * Math.sin(a) + 0.04).rotation.y = a; }
    const air = winterAir(grp, 22, [[Z + 0.25, 0.32, 0.9, 0.004], [Z - 7, 0.7, 6, -0.003], [-14, 0.9, 9, 0.002]]);
    const moon = light('#9db4e6', -6, 9, 9), rim = light('#8aa0d0', 6, 4, -1), dawn = light('#ffcfc0', -9, 3.5, 6), glow = light('#ffb070', (glowWin[0] + glowWin[1]) / 2, 1.1, Z + 0.6);
    return { frame(k2, n, M, t) { const key = M.key ?? n; moon.intensity = 260 * k2 * key; rim.intensity = 24 * k2 * key; dawn.intensity = 70 * k2 * (1 - key); glow.intensity = 0.5 * k2 * key; glow.distance = 2.5 * Math.sqrt(k2);
      rope.rotation.set(0.012 * Math.sin(t * 0.9), 0, 0.018 * Math.sin(t * 1.3 + 0.7)); air.frame(M, key, t); } };
  }
  // Asperen pond (acting.mjs POND): a bevelled snow bank with the pond cut out, grey-blue ice (darker thin ice in the middle), reeds along both shores (the walk line
  // left open), bare winter woods along the far bank, the roofs and church tower of Asperen far off in fog behind them; fog ring radius 34.
  function makePond(grp) {
    const { G, canvasTex, shade, lam, speck, basic, bx, light } = tools(grp), P = POND;
    const shore = Array.from({ length: 72 }, (_, i) => { const a = i / 72 * 2 * Math.PI, j = 1 + 0.035 * (hh(i * 2.7 + 4) - 0.5) + 0.02 * Math.sin(a * 5); return [P.cx + P.rx * j * Math.cos(a), P.cz + P.rz * j * Math.sin(a)]; });
    const sh = new THREE.Shape([[-38, -38], [38, -38], [38, 38], [-38, 38]].map(([x, z]) => new THREE.Vector2(x, -z))), hole = new THREE.Path(shore.map(([x, z]) => new THREE.Vector2(x, -z)).reverse()); sh.holes.push(hole);
    const bankG = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.1, bevelSegments: 2, curveSegments: 4 }); bankG.rotateX(-Math.PI / 2); bankG.translate(0, G - 0.37, 0);
    const snowG = speck('#a9b4c3', 41, 700, 6, 0.22), bank = new THREE.Mesh(bankG, snowG); bank.receiveShadow = true; grp.add(bank);
    const iceTex = canvasTex(1024, 768, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.55); g.addColorStop(0, '#3f5163'); g.addColorStop(0.55, '#5f7487'); g.addColorStop(1, '#8394a6'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(30,44,58,${0.12 + 0.18 * hh(i * 3.1)})`; c.beginPath(); c.ellipse(hh(i * 1.7) * w, hh(i * 2.3) * h, 20 + 70 * hh(i * 4.1), 8 + 30 * hh(i * 5.9), hh(i) * 3, 0, 7); c.fill(); }
      for (let i = 0; i < 140; i++) { c.strokeStyle = `rgba(200,214,228,${0.08 + 0.14 * hh(i * 6.1)})`; c.lineWidth = 1 + 2 * hh(i * 7.3); c.beginPath(); const x = hh(i * 8.3) * w, y = hh(i * 9.7) * h, a = hh(i * 1.1) * 6.28, L = 30 + 120 * hh(i * 2.9); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L * 0.6); c.stroke(); }
      for (let i = 0; i < 90; i++) { const a = hh(i * 3.9) * 6.28, d = 0.82 + 0.16 * hh(i * 4.4); const gg = c.createRadialGradient(w / 2 + Math.cos(a) * d * w / 2, h / 2 + Math.sin(a) * d * h / 2, 0, w / 2 + Math.cos(a) * d * w / 2, h / 2 + Math.sin(a) * d * h / 2, 30 + 50 * hh(i)); gg.addColorStop(0, 'rgba(170,182,196,.55)'); gg.addColorStop(1, 'rgba(170,182,196,0)'); c.fillStyle = gg; c.fillRect(0, 0, w, h); } });
    const iceG = new THREE.ShapeGeometry(new THREE.Shape(Array.from({ length: 72 }, (_, i) => { const a = i / 72 * 2 * Math.PI; return new THREE.Vector2(P.cx + (P.rx + 0.4) * Math.cos(a), -(P.cz + (P.rz + 0.4) * Math.sin(a))); })));
    iceG.rotateX(-Math.PI / 2); { const uv = iceG.attributes.uv, ps = iceG.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (ps.getX(i) - P.cx) / (2 * P.rx + 0.8) + 0.5, 0.5 - (ps.getZ(i) - P.cz) / (2 * P.rz + 0.8)); }
    const ice = new THREE.Mesh(iceG, new THREE.MeshLambertMaterial({ map: iceTex })); ice.position.y = P.iceY; ice.receiveShadow = true; grp.add(ice);
    // reeds: instanced stalks in clumps along the shores, cattail heads, snow at the foot
    const stalks = [], heads = [], open = (x, z) => z > P.cz && x > -1.8 && x < 2.4;
    const clump = (x, z, n, s) => { for (let i = 0; i < n; i++) { const a = hh(x * 3.1 + z * 1.7 + i * 2.3) * 6.28, d = 0.35 * Math.sqrt(hh(x + z * 5 + i * 7.1)), hgt = (0.45 + 0.6 * hh(x * 7 + i)) * s, lean = [(hh(i * 3 + x) - 0.5) * 0.4, (hh(i * 5 + z) - 0.5) * 0.4];
      const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; stalks.push([px, pz, hgt, lean, hh(i * 9 + x * 2)]); if (hh(i * 11 + z) < 0.25) heads.push([px + lean[1] * hgt * 0.9, pz - lean[0] * hgt * 0.9, hgt]); } };
    for (let i = 0; i < 64; i++) { const a = (i + 0.5 * hh(i * 1.3)) / 64 * 2 * Math.PI, x = P.cx + P.rx * Math.cos(a), z = P.cz + P.rz * Math.sin(a); if (open(x, z) || hh(i * 5.7) < 0.12) continue; clump(x, z, 10 + Math.floor(10 * hh(i * 2.1)), z > P.cz ? 1 : 0.8); }
    const rM = new THREE.MeshLambertMaterial({ color: '#ffffff' }), rI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.022, 1, 0.022).translate(0, 0.5, 0), rM, stalks.length), o3 = new THREE.Object3D(), col = new THREE.Color(), RCOL = ['#8a7650', '#9c8758', '#6d5e42', '#b09a6a'];
    stalks.forEach(([x, z, hgt, [lx, lz], r], i) => { o3.position.set(x, G - 0.08, z); o3.rotation.set(lz, 0, lx); o3.scale.set(1, hgt, 1); o3.updateMatrix(); rI.setMatrixAt(i, o3.matrix); rI.setColorAt(i, col.set(RCOL[Math.floor(r * 4)])); });
    rI.castShadow = true; grp.add(rI);
    const hI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.13, 0.05), lam('#4e3826'), Math.max(1, heads.length)); heads.forEach(([x, z, hgt], i) => { o3.position.set(x, G - 0.08 + hgt - 0.02, z); o3.rotation.set(0, 0, 0); o3.scale.set(1, 1, 1); o3.updateMatrix(); hI.setMatrixAt(i, o3.matrix); }); hI.count = heads.length; grp.add(hI);
    // bare winter trees: recursive branches as one instanced box mesh; along the far bank and down the sides, the near bank kept open
    const twigs = [], up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
    const branch = (p, dir, len, th, dep, sd) => { twigs.push([p.clone().addScaledVector(dir, len / 2), dir.clone(), len, th]); if (dep >= 3) return; const kids = 2 + (hh(sd) < 0.5 ? 1 : 0);
      for (let i = 0; i < kids; i++) { const f = 0.45 + 0.5 * hh(sd * 1.3 + i), a = hh(sd * 2.1 + i * 3.7) * 6.28, tilt = 0.45 + 0.45 * hh(sd * 3.3 + i), d = dir.clone().applyAxisAngle(new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), tilt).lerp(up, 0.25).normalize();
        branch(p.clone().addScaledVector(dir, len * f), d, len * (0.55 + 0.15 * hh(sd + i * 9)), th * 0.58, dep + 1, sd * 1.7 + i * 13.1); } };
    const trees = []; for (let i = 0; i < 70; i++) { const x = -30 + 60 * hh(i * 3.7 + 1), z = P.woods[0] - (P.woods[0] - P.woods[1]) * hh(i * 5.3 + 2); trees.push([x, z]); }
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = s * (12.5 + 9 * hh(i * 7.1)), z = -15 + 17 * hh(i * 4.9); trees.push([x, z]); }
    trees.forEach(([x, z], i) => branch(new THREE.Vector3(x, G - 0.1, z), new THREE.Vector3((hh(i * 2.2) - 0.5) * 0.15, 1, (hh(i * 3.1) - 0.5) * 0.15).normalize(), 1.6 + 1.6 * hh(i * 6.6), 0.13 + 0.1 * hh(i * 8.8), 0, i * 17.3 + 1));
    const tI = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: '#ffffff' }), twigs.length);
    twigs.forEach(([c, d, len, th], i) => { q.setFromUnitVectors(up, d); o3.position.copy(c); o3.quaternion.copy(q); o3.scale.set(th, len + th * 0.5, th); o3.updateMatrix(); tI.setMatrixAt(i, o3.matrix); tI.setColorAt(i, col.set(shade('#3a332d', 0.7 + 0.5 * hh(i * 0.37)))); });
    tI.castShadow = true; grp.add(tI);
    for (let i = 0; i < 40; i++) { const x = -26 + 52 * hh(i * 9.1), z = P.far - 1.2 - 10 * hh(i * 2.7); bx('#b8c2cf', x, x + 0.6 + 1.4 * hh(i), 0, 0.1 + 0.18 * hh(i * 3), z, z + 0.4 + 0.8 * hh(i * 5)); }   // snow mounds
    // Asperen far off: flat fog-tinted silhouettes (MeshBasic, recoloured from the fog every frame): stepped-gable houses and a church tower
    const townM = new THREE.MeshBasicMaterial({ color: '#888', fog: false }), townD = new THREE.MeshBasicMaterial({ color: '#777', fog: false }), [tx, , tz] = P.town, town = new THREE.Group(); grp.add(town);
    const tb = (m, x0, x1, y0, y1, z0, z1) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); o.position.set((x0 + x1) / 2, G + (y0 + y1) / 2, (z0 + z1) / 2); town.add(o); };
    for (let i = 0; i < 9; i++) { const x0 = tx - 4.5 + i * 1.05 + 0.15 * hh(i), w = 0.8 + 0.3 * hh(i * 2.3), hh0 = 1.6 + 0.9 * hh(i * 3.1), z = tz + 1.2 * hh(i * 4.4) - (i % 2) * 0.8; tb(i % 3 ? townM : townD, x0, x0 + w, 0, hh0, z - 0.6, z);
      for (let j = 0; j < 4; j++) tb(i % 3 ? townM : townD, x0 + j * w / 8, x0 + w - j * w / 8, hh0 + j * 0.22, hh0 + (j + 1) * 0.22, z - 0.6, z); }
    tb(townD, tx + 0.3, tx + 1.2, 0, 4.6, tz - 1.6, tz - 0.7); for (let j = 0; j < 6; j++) { const k = 1 - j / 6; tb(townD, tx + 0.75 - 0.5 * k, tx + 0.75 + 0.5 * k, 4.6 + j * 0.45, 4.6 + (j + 1) * 0.45, tz - 1.15 - 0.5 * k, tz - 1.15 + 0.5 * k); }
    const air = winterAir(grp, 34, [[P.far - 0.6, 0.35, 1.2, 0.003], [P.woods[1] - 1.5, 0.75, 7, -0.002], [tz + 2.3, 0.55, 5, 0.0015]]);
    const moon = light('#9db4e6', -7, 10, 11), rim = light('#8aa0d0', 6, 5, -16), dawn = light('#ffcfc0', -16, 4, -12), fill = light('#b8c6e0', 3, 3, 6);
    return { frame(k2, n, M, t) { const key = M.key ?? n; moon.intensity = 260 * k2 * key; rim.intensity = 60 * k2 * key; dawn.intensity = 120 * k2 * (1 - key); fill.intensity = 16 * k2 * (1 - 0.5 * key);
      air.frame(M, key, t); townM.color.copy(air.fogC).multiplyScalar(0.72); townD.color.copy(air.fogC).multiplyScalar(0.6); } };
  }
  // ---- jungle sets (Ecuador 1956-58, 2026-12-02): shared warm haze ring + an instanced voxel jungle (one box mesh: canopy trees, palms, broadleaf bushes, vines)
  // Haze ring of radius R (opaque below, clear above: no Fjällbacka town at any az), drifting haze sheets [[z, alpha, height, speed], ...] behind the actors. Colour = M.fog
  // (darkened toward night blue by env.night), else day haze -> night blue.
  function jungleAir(grp, R, sheetsDef) {
    const { G, canvasTex } = tools(grp), H = Math.max(16, R * 0.76);
    const grad = canvasTex(4, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.42, 'rgba(255,255,255,.85)'); g.addColorStop(0.6, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 64, 1, true), new THREE.MeshBasicMaterial({ map: grad, transparent: true, depthWrite: false, side: THREE.BackSide, fog: false })); ring.position.y = G + H / 2 - 1; ring.renderOrder = -2; grp.add(ring);
    const puff = (seed) => { const t = canvasTex(256, 128, (c, w, h) => { for (let i = 0; i < 46; i++) { const x = hh(i * 1.9 + seed) * w, y = h * (0.45 + 0.5 * hh(i * 3.7 + seed)), r = 26 + 44 * hh(i * 5.3 + seed); for (const ox of [-w, 0, w]) { const g = c.createRadialGradient(x + ox, y, 0, x + ox, y, r); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x + ox - r, y - r, 2 * r, 2 * r); } } }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return t; };
    const sheets = sheetsDef.map(([z, a, hgt, v], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * R + 8, hgt), new THREE.MeshBasicMaterial({ map: puff(i * 5.1 + 2), transparent: true, depthWrite: false, fog: false }));
      m.position.set(0, G + hgt / 2 - 0.05, z); m.renderOrder = -1 + i * 0.01; m.userData = { a, v, ph: i * 0.29 }; grp.add(m); return m; });
    const fogC = new THREE.Color(), fogN = new THREE.Color('#1c2632');
    return { fogC, frame(M, n, t) {
      if (M.fog) fogC.set(M.fog).lerp(fogN, n * 0.6); else fogC.set('#c3d1a2').lerp(fogN, n); ring.material.color.copy(fogC);
      for (const m of sheets) { m.material.color.copy(fogC).multiplyScalar(1.15); m.material.opacity = m.userData.a; m.material.map.offset.x = (((m.userData.ph + t * m.userData.v) % 1) + 1) % 1; } } };
  }
  // voxel jungle: every leaf, trunk and vine is one instance of a unit box (Lambert, instance colours). Heights above ground, chibi metres.
  function jungleVeg(grp) {
    const G = GROUND, L = [], o3 = new THREE.Object3D(), col = new THREE.Color();
    const LEAF = ['#3f7a2c', '#55952f', '#2f6127', '#6fa63a', '#4a8636', '#87b444', '#356e2e'], BARK = ['#6b5038', '#4d3a2a', '#5e4632'], PALM = ['#8a7356', '#7a6449', '#957e5e'];
    const box = (x, y, z, sx, sy, sz, rx, ry, rz, c) => L.push([x, y, z, sx, sy, sz, rx, ry, rz, c]);
    const pick = (a, r) => a[Math.floor(r * a.length) % a.length];
    /** chain of flat boxes from p along yaw a, pitch starting p0 (rad, + = down) bending by dp per segment; returns the end point */
    const chain = (p, a, p0, dp, n, len, w, th, c) => { let [x, y, z] = p, pit = p0; for (let i = 0; i < n; i++) { const dx = Math.sin(a) * Math.cos(pit), dy = -Math.sin(pit), dz = Math.cos(a) * Math.cos(pit), wi = w * (1 - 0.35 * i / n);
      box(x + dx * len / 2, y + dy * len / 2, z + dz * len / 2, wi, th, len * 1.04, pit, a, 0, c); x += dx * len; y += dy * len; z += dz * len; pit += dp; } return [x, y, z]; };
    function palm(x, z, h, s, sd) {
      const la = hh(sd) * 6.283, lean = 0.12 + 0.5 * hh(sd + 1), n = 7, tc = pick(PALM, hh(sd + 2)); let top = [x, 0, z];
      for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, o0 = lean * u0 * u0 * h, o1 = lean * u1 * u1 * h, y0 = h * u0, y1 = h * u1;
        const ax = x + Math.sin(la) * o0, az = z + Math.cos(la) * o0, bx2 = x + Math.sin(la) * o1, bz = z + Math.cos(la) * o1, sl = (o1 - o0) / (y1 - y0);
        box((ax + bx2) / 2, (y0 + y1) / 2, (az + bz) / 2, 0.15 * s, (y1 - y0) * 1.08, 0.15 * s, Math.cos(la) * sl * 0.9, 0, -Math.sin(la) * sl * 0.9, i % 2 ? tc : '#6e5a40'); top = [bx2, y1, bz]; }
      const nf = 9; for (let i = 0; i < nf; i++) chain(top, i / nf * 6.283 + hh(sd + i) * 0.5, -0.45 + 0.2 * hh(sd + i * 3), 0.36, 4, 0.36 * s, 0.24 * s, 0.03, pick(LEAF, hh(sd * 1.7 + i)));
      for (let i = 0; i < 3; i++) box(top[0] + 0.07 * s * Math.cos(i * 2.1), top[1] - 0.08 * s, top[2] + 0.07 * s * Math.sin(i * 2.1), 0.09 * s, 0.09 * s, 0.09 * s, 0, i, 0, '#5b4424');
      return top;
    }
    function tree(x, z, h, s, sd) {
      const bc = pick(BARK, hh(sd)); box(x, h / 2, z, 0.24 * s, h, 0.24 * s, 0, hh(sd + 1), 0, bc);
      for (let i = 0; i < 3; i++) { const a = i * 2.1 + hh(sd + i); box(x + Math.sin(a) * 0.16 * s, 0.2 * s, z + Math.cos(a) * 0.16 * s, 0.07 * s, 0.45 * s, 0.3 * s, 0, a, 0, bc); }   // buttress roots
      const tops = []; for (let i = 0; i < 2; i++) { const a = hh(sd + i * 4) * 6.283; tops.push(chain([x, h * (0.65 + 0.15 * i), z], a, -0.7, 0.25, 2, 0.5 * s, 0.09 * s, 0.09 * s, bc)); }
      tops.push([x, h, z]);
      for (const [tx, ty, tz] of tops) for (let i = 0; i < 4; i++) { const q = sd * 3.1 + tx + i * 1.3, c = 0.7 + 0.7 * hh(q); box(tx + (hh(q + 1) - 0.5) * 1.1 * s, ty + (hh(q + 2) - 0.3) * 0.7 * s, tz + (hh(q + 3) - 0.5) * 1.1 * s, c * s, c * 0.7 * s, c * s, 0, hh(q + 4), 0, pick(LEAF, hh(q + 5))); }
      return tops;
    }
    function bush(x, z, s, sd) {
      const n = 6 + Math.floor(4 * hh(sd)); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + hh(sd + i), p = 0.9 - 0.6 * hh(sd + i * 2); chain([x, 0.04, z], a, -p, 0.5, 2, 0.32 * s * (0.8 + 0.5 * hh(sd + i * 5)), 0.3 * s, 0.025, pick(LEAF, hh(sd * 2.3 + i))); }
      if (hh(sd + 9) < 0.4) box(x, 0.25 * s, z, 0.5 * s, 0.4 * s, 0.5 * s, 0, hh(sd), 0, pick(LEAF, hh(sd + 11)));
    }
    function vine(x, yTop, z, len, sd) {
      const c = pick(['#2d5a22', '#3d6b28', '#4a7a2e'], hh(sd)); box(x, yTop - len / 2, z, 0.035, len, 0.035, 0, 0, 0.03 * (hh(sd + 1) - 0.5), c);
      for (let y = yTop - 0.25; y > yTop - len; y -= 0.22 + 0.2 * hh(sd + y)) box(x + 0.04 * Math.sin(y * 9), y, z + 0.02, 0.1, 0.06, 0.1, 0, y * 3, 0.4, pick(LEAF, hh(sd + y * 3)));
    }
    /** dense band of jungle: n items placed by sampler(i, r1, r2) -> [x, z] (or null to skip); mix of trees, palms, bushes and vines */
    function belt(n, sampler, { palms = 0.3, bushes = 1.2, hMin = 3.2, hMax = 6.8, sd = 0 } = {}) {
      for (let i = 0; i < n; i++) { const p = sampler(i, hh(i * 1.37 + sd), hh(i * 2.91 + sd + 5)); if (!p) continue; const [x, z] = p, r = hh(i * 3.7 + sd), h = hMin + (hMax - hMin) * hh(i * 4.3 + sd), s = 0.9 + 0.5 * hh(i * 6.1 + sd);
        if (r < palms) palm(x, z, h * 0.85, s, i * 7.3 + sd); else { const tops = tree(x, z, h, s * 1.15, i * 5.9 + sd); for (let k = 0; k < 2; k++) if (hh(i * 9.1 + k + sd) < 0.6) { const t = tops[k]; vine(t[0] + 0.3, t[1] - 0.2, t[2] + 0.35, 1.2 + 2.4 * hh(i + k * 3 + sd), i + k * 17 + sd); } } }
      for (let i = 0; i < n * bushes; i++) { const p = sampler(i + 9000, hh(i * 5.37 + sd + 3), hh(i * 7.91 + sd + 1)); if (p) bush(p[0], p[1], 0.9 + 0.8 * hh(i * 2.2 + sd), i * 3.3 + sd + 100); }
    }
    function finish() {
      const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: '#ffffff' }), L.length);
      L.forEach(([x, y, z, sx, sy, sz, rx, ry, rz, c], i) => { o3.position.set(x, G + y, z); o3.rotation.set(rx, ry, rz, 'YXZ'); o3.scale.set(sx, sy, sz); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); im.setColorAt(i, col.set(c)); });
      im.castShadow = true; im.receiveShadow = true; grp.add(im); return im;
    }
    return { box, palm, tree, bush, vine, belt, finish, count: () => L.length };
  }
  /** keep the lens wedge open: true when (x, z) lies within `deg` of +z seen from HERE (where the az -35..35 cameras stand) */
  const inWedge = (x, z, deg = 50) => z > 0 && Math.abs(Math.atan2(x, z)) < deg * D2R;
  /** sun / fill / back / moon for the jungle exteriors; key = M.key (1 noon, 0.8 golden, 0.3 dusk) fading out by night */
  function jungleLights(light) {
    const sun = light('#fff0d4', -9, 13, 9), fill = light('#cfe0c0', 6, 5, 7), back = light('#ffd9a0', 2, 6, -9), moon = light('#9db4e6', -7, 10, 11);
    return (k2, n, M) => { const key = (M.key ?? 1) * (1 - n); sun.intensity = 260 * k2 * key; fill.intensity = 40 * k2 * (0.4 + 0.6 * key) * (1 - 0.7 * n); back.intensity = 60 * k2 * key; moon.intensity = 200 * k2 * n; };
  }
  // jungle river (acting.mjs RIVER): opaque flowing brown-green water everywhere, a pale sandbar island at HERE (wet rim), far bank mud lip + dense jungle wall,
  // side banks, bleached driftwood; haze ring radius 32. The water is opaque and writes depth, so a card sunk below waterY is cut at the waterline.
  function makeRiver(grp) {
    const { G, canvasTex, speck, bx, light } = tools(grp), R = RIVER, V = jungleVeg(grp);
    const flowT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#5f6338'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${hh(i) < 0.5 ? '40,44,22' : '128,124,78'},${0.1 + 0.2 * hh(i * 2.3)})`; c.fillRect(hh(i * 3.1) * w, hh(i * 4.7) * h, 30 + 160 * hh(i * 5.3), 2 + 6 * hh(i * 6.1)); } });
    flowT.wrapS = flowT.wrapT = THREE.RepeatWrapping; flowT.repeat.set(9, 9);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(72, 72).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: flowT })); water.position.y = R.waterY; water.receiveShadow = true; grp.add(water);
    const sheenT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(255,255,255,${0.25 + 0.5 * hh(i * 7.7)})`; c.fillRect(hh(i * 1.3) * w, hh(i * 2.9) * h, 12 + 70 * hh(i * 3.3), 1 + 2 * hh(i * 4.4)); } });
    sheenT.wrapS = sheenT.wrapT = THREE.RepeatWrapping; sheenT.repeat.set(7, 11);
    const sheen = new THREE.Mesh(water.geometry, new THREE.MeshBasicMaterial({ map: sheenT, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    sheen.position.y = R.waterY + 0.002; sheen.renderOrder = 1; grp.add(sheen);
    // sandbar: noisy ellipse, extruded with a bevel; a slightly larger wet rim just above the water
    const outline = (sc) => Array.from({ length: 64 }, (_, i) => { const a = i / 64 * 2 * Math.PI, j = sc * (1 + 0.05 * (hh(i * 2.3 + 7) - 0.5) + 0.04 * Math.sin(a * 3 + 1)); return new THREE.Vector2(R.cx + R.rx * j * Math.cos(a), -(R.cz + R.rz * j * Math.sin(a))); });
    const slab = (sc, top, depth, mat) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(outline(sc)), { depth, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.25, bevelSegments: 2, curveSegments: 4 }); g.rotateX(-Math.PI / 2); g.translate(0, top - depth - 0.05, 0); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; grp.add(m); return m; };
    slab(1.0, G, 0.42, speck('#e3d2a2', 61, 900, 4, 0.3)); slab(1.07, G - 0.035, 0.4, speck('#ab9264', 62, 600, 5, 0.3));
    for (const [x, z, L2, a] of [[-6.4, 1.6, 1.6, 0.4], [6.8, -0.3, 1.3, -0.7], [-5.2, -2.1, 0.8, 1.2]]) { const d = bx('#cfc2a8', -L2 / 2, L2 / 2, 0.0, 0.11, -0.06, 0.06); d.position.set(x, G + 0.03, z); d.rotation.set(0, a, 0.04);
      const br = bx('#bfb196', 0, 0.45, 0, 0.06, -0.03, 0.03); br.position.set(x + 0.2, G + 0.08, z + 0.1); br.rotation.set(0, a + 0.9, 0.3); }   // bleached driftwood
    // banks: mud with a grass top, jagged lip, roots down the face
    const mud = speck('#5e4630', 63, 900, 8, 6), grass = speck('#4f7f2e', 64, 900, 6, 6), F = R.farBank, SX = R.sideX;
    bx(mud, -36, 36, -0.7, 0.12, -36, F); bx(grass, -36, 36, 0.12, 0.17, -36, F - 0.35); bx(mud, -36, -SX, -0.7, 0.12, F, 9); bx(mud, SX, 36, -0.7, 0.12, F, 9); bx(grass, -36, -SX - 0.3, 0.12, 0.17, F, 9); bx(grass, SX + 0.3, 36, 0.12, 0.17, F, 9);
    bx(mud, -36, 36, -0.7, 0.12, 20, 36); bx(grass, -36, 36, 0.12, 0.17, 20.3, 36);
    for (let i = 0; i < 40; i++) { const x = -32 + 64 * hh(i * 2.7 + 3), w = 0.8 + 2 * hh(i * 3.9), d = 0.2 + 0.5 * hh(i * 5.1); bx(i % 3 ? mud : '#4a3626', x, x + w, -0.5, 0.05 + 0.1 * hh(i), F, F + d); }
    for (let i = 0; i < 46; i++) { const x = -30 + 60 * hh(i * 4.3 + 9); const r = bx('#3b2b1e', -0.03, 0.03, -0.35, 0.05, -0.03, 0.03); r.position.set(x, G - 0.05, F + 0.18 + 0.2 * hh(i)); r.rotation.set(-0.6 - 0.5 * hh(i * 2), hh(i * 3) * 0.8, 0.3 * (hh(i * 5) - 0.5)); }
    // jungle: far wall (palms lean out over the water at the edge), side banks, a near bank outside the lens wedge, a dark mass at the back so no gaps show
    V.belt(110, (i, a, b) => [-31 + 62 * a, F - 1.0 - 11 * b * b], { palms: 0.32, sd: 1 });
    V.belt(34, (i, a, b) => [-30 + 60 * a, F - 0.6 - 0.8 * b], { palms: 0.8, bushes: 2.2, hMin: 2.6, hMax: 4.4, sd: 2 });
    V.belt(56, (i, a, b) => { const s = a < 0.5 ? -1 : 1; return [s * (SX + 0.8 + 13 * ((a * 2) % 1)), F + (9 - F) * b]; }, { palms: 0.35, sd: 3 });
    V.belt(40, (i, a, b) => { const x = -30 + 60 * a, z = 21 + 8 * b; return inWedge(x, z, 52) ? null : [x, z]; }, { palms: 0.3, sd: 4 });
    for (let i = 0; i < 26; i++) { const x = -30 + 60 * hh(i * 3.3 + 2), s = 2.4 + 2.2 * hh(i * 4.4); V.box(x, 2.5 + 3 * hh(i * 5.5), -24.5 - 2 * hh(i), s * 1.4, s, s, 0, hh(i), 0, ['#28501f', '#2f5a24', '#244a1c'][i % 3]); }
    V.finish();
    const air = jungleAir(grp, 32, [[F - 2.2, 0.28, 1.6, 0.003], [F - 9, 0.55, 6, -0.002], [-23, 0.85, 10, 0.0015]]), lit = jungleLights(light);
    return { frame(k2, n, M, t) { lit(k2, n, M); flowT.offset.set(-((t * 0.02) % 1), 0); sheenT.offset.set(-((t * 0.045) % 1), 0); sheen.material.opacity = 0.08 + 0.16 * (1 - n); air.frame(M, n, t); } };
  }
  // Waorani village clearing (acting.mjs VILLAGE): grass ground, a packed-earth clearing, three A-frame palm-thatch longhouses (thatch to the ground, crossed ridge poles,
  // low dark doorways), a log bench, clay pots, firewood, a drying rack; jungle ring open toward the lens; haze ring radius 30. The cooking fire is a prop (K.fire at VILLAGE.fire).
  function makeVillage(grp) {
    const { G, canvasTex, shade, lam, speck, basic, bx, light } = tools(grp), VL = VILLAGE, V = jungleVeg(grp);
    bx(speck('#56853a', 71, 1100, 6, 7), -36, 36, -0.3, 0, -36, 36).castShadow = false;
    const ear = new THREE.Shape(Array.from({ length: 56 }, (_, i) => { const a = i / 56 * 2 * Math.PI, j = VL.r * (1 + 0.07 * (hh(i * 3.1 + 2) - 0.5) + 0.05 * Math.sin(a * 4)); return new THREE.Vector2(j * Math.cos(a), -(j * Math.sin(a) - 1.5)); }));
    const earthT = speck('#a27c52', 72, 1400, 5, 1); earthT.map.wrapS = earthT.map.wrapT = THREE.RepeatWrapping; earthT.map.repeat.set(0.25, 0.25);
    const eg = new THREE.ShapeGeometry(ear); eg.rotateX(-Math.PI / 2); const earth = new THREE.Mesh(eg, earthT); earth.position.y = G + 0.004; earth.receiveShadow = true; grp.add(earth);
    const path = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 7).rotateX(-Math.PI / 2), earthT); path.position.set(VL.edge[0] - 1.6, G + 0.003, VL.edge[2] - 2.2); path.rotation.y = 0.75; grp.add(path);
    const thatch = (base, sd) => new THREE.MeshLambertMaterial({ map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { c.fillStyle = shade(base, 0.45 + 0.95 * hh(i * 1.7 + sd)); c.fillRect(hh(i * 2.3 + sd) * w, hh(i * 3.1 + sd) * h - 40, 2 + 3 * hh(i * 4.7), 50 + 90 * hh(i * 5.9)); } }) });   // straw strands running down the slope (v)
    const tile = (m) => { m.map.wrapS = THREE.RepeatWrapping; m.map.repeat.set(4, 1); return m; };
    const TH = [thatch('#c9a35a', 1), thatch('#b8904a', 2), thatch('#d4b06a', 3)].map(tile), fringe = tile(thatch('#7a5a2a', 4)), TUFT = ['#a88442', '#c9a35a', '#8a6a34', '#d4b06a'], pole = '#5a4228', dark = basic('#140d07');
    // longhouse = steep A-frame of overlapping palm-thatch courses down to the ground (each course's lower edge a darker fringe line), thatched gable ends, dark doorway at both gable ends
    for (const [cx, cz, Lh, W, Hh, yaw] of VL.houses) {
      const sub = new THREE.Group(); sub.position.set(cx, 0, cz); sub.rotation.y = yaw * D2R; grp.add(sub); const T = tools(sub), n = 7, sl = Math.hypot(W / 2, Hh), ov = 0.22;
      for (const s of [-1, 1]) { const dy = Hh / sl, dz = -s * (W / 2) / sl, ny = (W / 2) / sl, nz = s * Hh / sl, th = Math.atan2(-dy, dz);
        for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, out = 0.035 * i + 0.04, cl = sl / n * 1.45;
          const row = T.bx(TH[(i + Math.round(Math.abs(cx))) % 3], -Lh / 2 - ov, Lh / 2 + ov, -0.04, 0.04, -cl / 2, cl / 2); row.position.set(0, G + Hh * u + ny * out, s * (W / 2) * (1 - u) + nz * out); row.rotation.set(th, 0, 0);
          const u0 = i / n, fo = out + 0.05, fr = T.bx(fringe, -Lh / 2 - ov - 0.02, Lh / 2 + ov + 0.02, -0.05, 0.05, -0.05, 0.05); fr.position.set(0, G + Hh * u0 + ny * fo + 0.02, s * (W / 2) * (1 - u0) + nz * fo - s * 0.02); fr.rotation.set(th, 0, 0);
          const cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);   // ragged straw tufts hanging over the course's lower edge (in the jungle box mesh, world space)
          for (let x = -Lh / 2 - ov + 0.04; x < Lh / 2 + ov; x += 0.07) { const r = hh(x * 13.1 + i * 7 + s * 3 + cx), lz = s * (W / 2) * (1 - u0) + nz * (fo + 0.02) + s * 0.05 * (1 + r) * (W / 2) / sl, ly = Hh * u0 + ny * (fo + 0.02) - 0.05 * (1 + r) * Hh / sl;
            if (ly < 0.03) continue; V.box(cx + cy * x + sy * lz, ly, cz - sy * x + cy * lz, 0.04, 0.03, 0.12 + 0.1 * r, th, yaw * D2R, 0, TUFT[Math.floor(r * 4) % 4]); } } }
      T.bx('#8a6430', -Lh / 2 - ov - 0.05, Lh / 2 + ov + 0.05, Hh + 0.1, Hh + 0.26, -0.2, 0.2);                                                                         // ridge bundle
      for (const s of [-1, 1]) for (const e of [-1, 1]) { const p = T.bx(pole, -0.03, 0.03, 0, 0.75, -0.03, 0.03); p.position.set(s * (Lh / 2 + ov + 0.06), G + Hh, 0); p.rotation.set(e * 0.55, 0, 0); }   // crossed ridge poles past the ridge
      for (const s of [-1, 1]) { for (let j = 0; j < 8; j++) { const y0 = Hh * j / 8, hw = (W / 2) * (1 - (j + 0.5) / 8); T.bx(TH[j % 3], s * (Lh / 2) - 0.06, s * (Lh / 2) + 0.06, y0, Hh * (j + 1) / 8 + 0.02, -hw, hw); }   // thatched gable end
        T.bx(dark, s * (Lh / 2 + 0.07) - 0.02, s * (Lh / 2 + 0.07) + 0.02, 0, 0.72, -0.3, 0.3); T.bx(pole, s * (Lh / 2 + 0.09) - 0.03, s * (Lh / 2 + 0.09) + 0.03, 0.72, 0.78, -0.36, 0.36);   // dark doorway + lintel
        for (const e of [-1, 1]) T.bx(pole, s * (Lh / 2 + 0.09) - 0.03, s * (Lh / 2 + 0.09) + 0.03, 0, 0.75, e * 0.33 - 0.03, e * 0.33 + 0.03); }
    }
    // log bench, clay pots, firewood stack, a drying rack with bananas and manioc
    const log = bx('#6d5236', -0.55, 0.55, 0, 0.16, -0.09, 0.09); log.position.set(VL.log[0], G, VL.log[2]); log.rotation.y = 0.5;
    for (const [x, z, s] of [[-1.6, -4.3, 1], [-1.25, -4.5, 0.75], [5.4, -4.6, 0.9]]) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.14 * s, 8, 6), lam('#a5603a')); p.scale.set(1, 0.85, 1); p.position.set(x, G + 0.12 * s, z); p.castShadow = true; grp.add(p); bx('#7a4428', x - 0.06 * s, x + 0.06 * s, 0.2 * s, 0.26 * s, z - 0.06 * s, z + 0.06 * s); }
    for (let i = 0; i < 7; i++) { const w = bx(i % 2 ? '#7a5a38' : '#5f4429', -0.32, 0.32, 0, 0.07, -0.035, 0.035); w.position.set(-2.4 + 0.02 * i, G + 0.035 + 0.07 * Math.floor(i / 3), -3.6 + 0.08 * (i % 3)); w.rotation.y = 0.2; }
    for (const x of [5.2, 6.2]) bx(pole, x - 0.03, x + 0.03, 0, 0.9, -3.0, -2.94); bx(pole, 5.2, 6.2, 0.85, 0.9, -3.0, -2.94); for (let i = 0; i < 4; i++) bx(i % 2 ? '#d8c27a' : '#8aa04a', 5.35 + i * 0.22, 5.45 + i * 0.22, 0.55, 0.85, -3.0, -2.94);
    // jungle ring r 11..26 (open toward the lens), bushes on the clearing edge, a tall back mass
    V.belt(150, (i, a, b) => { const r = VL.r + 1.5 + 15 * b, ang = a * 6.283, x = r * Math.sin(ang), z = 1.5 + r * Math.cos(ang); return inWedge(x, z, 52) ? null : [x, z]; }, { palms: 0.32, bushes: 0.6, sd: 11 });
    V.belt(40, (i, a, b) => { const r = VL.r + 0.4 + 1.2 * b, ang = a * 6.283, x = r * Math.sin(ang), z = 1.5 + r * Math.cos(ang); return inWedge(x, z, 56) ? null : [x, z]; }, { palms: 0.5, bushes: 2.5, hMin: 2.4, hMax: 4.2, sd: 12 });
    for (let i = 0; i < 22; i++) { const x = -26 + 52 * hh(i * 3.7 + 6), s = 2.4 + 2.2 * hh(i * 4.1); V.box(x, 2.5 + 3 * hh(i * 5.2), -24 - 2 * hh(i), s * 1.4, s, s, 0, hh(i), 0, ['#28501f', '#2f5a24', '#244a1c'][i % 3]); }
    V.finish();
    const air = jungleAir(grp, 30, [[-10.5, 0.25, 1.6, 0.003], [-17, 0.55, 6, -0.002], [-23, 0.85, 10, 0.0015]]), lit = jungleLights(light);
    return { frame(k2, n, M, t) { lit(k2, n, M); air.frame(M, n, t); } };
  }
  // mission-house room (acting.mjs MISSION): plank cutaway (no wall toward the lens; side walls, floor and ceiling run on to z 8), painted jungle pane behind an open-shuttered
  // window, a door gap on daylight, table, stool, shelf with books, hanging kerosene lamp. Day = window fill + front fill; dusk / night = the lamp. Radio = K.radio at MISSION.radio.
  function makeMission(grp) {
    const { G, canvasTex, wood, basic, bx, light } = tools(grp), R = MISSION, X = R.x, B = R.back, F = R.front, H = R.h, T = 0.1, [wx0, wx1, wy0, wy1] = R.win, [dz0, dz1, dh] = R.door;
    const wallM = wood('#a37d54', 10, 81), wallS = wood('#987350', 10, 82), floorM = wood('#7b5a3c', 14, 83, 'v'), ceilM = wood('#6e5238', 10, 84, 'v'), beam = '#4e3a26', trim = '#5c4430';
    bx(floorM, -X - T, X + T, -T, 0, B - T, F); bx(ceilM, -X - T, X + T, H, H + T, B - T, F); for (let z = B + 0.5; z < F; z += 1.1) bx(beam, -X, X, H - 0.09, H, z - 0.05, z + 0.05);
    bx(wallM, -X, wx0, 0, H, B - T, B); bx(wallM, wx1, X, 0, H, B - T, B); bx(wallM, wx0, wx1, 0, wy0, B - T, B); bx(wallM, wx0, wx1, wy1, H, B - T, B);
    bx(wallS, -X - T, -X, 0, H, B - T, F); bx(wallS, X, X + T, 0, H, B - T, dz0); bx(wallS, X, X + T, 0, H, dz1, F); bx(wallS, X, X + T, dh, H, dz0, dz1);
    for (const x of [-X + 0.01, X - 0.08]) bx(beam, x, x + 0.07, 0, H, B, B + 0.07); bx(beam, -X, X, 0, 0.08, B, B + 0.03);                                                 // corner posts, skirting
    // window: painted jungle pane set back 0.3 (never the world), reveal, frame, cross bars, open shutters, sill with a plant
    const paneT = canvasTex(512, 384, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#bfe0f0'); g.addColorStop(0.55, '#e8f0d8'); g.addColorStop(1, '#cfe0b0'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (const [y0, cl, amp, sd] of [[0.42, '#7fae6a', 40, 1], [0.55, '#5b9445', 50, 2], [0.7, '#3f7a30', 60, 3], [0.86, '#2e6326', 40, 4]]) { c.fillStyle = cl; c.beginPath(); c.moveTo(0, h);
        for (let x = 0; x <= w; x += 16) c.lineTo(x, h * y0 - amp * (0.5 + 0.5 * Math.sin(x * 0.03 + sd * 2)) * hh(x * 0.1 + sd) - 10); c.lineTo(w, h); c.fill(); }
      c.strokeStyle = '#2b4a22'; c.lineWidth = 6; for (const px of [90, 380]) { c.beginPath(); c.moveTo(px, h); c.quadraticCurveTo(px + 10, h * 0.5, px + 24, h * 0.32); c.stroke(); c.fillStyle = '#356b2a'; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; c.beginPath(); c.ellipse(px + 24 + Math.cos(a) * 34, h * 0.32 + Math.sin(a) * 12 + 8, 36, 7, a, 0, 7); c.fill(); } } });
    const pane = bx(new THREE.MeshBasicMaterial({ map: paneT }), wx0 - 0.3, wx1 + 0.3, wy0 - 0.25, wy1 + 0.25, B - T - 0.3, B - T - 0.28);
    const rv = '#3a2b1d'; bx(rv, wx0 - 0.02, wx1 + 0.02, wy0 - 0.02, wy0, B - T - 0.28, B - T); bx(rv, wx0 - 0.02, wx1 + 0.02, wy1, wy1 + 0.02, B - T - 0.28, B - T); bx(rv, wx0 - 0.02, wx0, wy0, wy1, B - T - 0.28, B - T); bx(rv, wx1, wx1 + 0.02, wy0, wy1, B - T - 0.28, B - T);   // reveal
    bx(trim, wx0 - 0.07, wx1 + 0.07, wy0 - 0.07, wy0, B, B + 0.09); bx(trim, wx0 - 0.07, wx1 + 0.07, wy1, wy1 + 0.07, B, B + 0.05); bx(trim, wx0 - 0.07, wx0, wy0, wy1, B, B + 0.05); bx(trim, wx1, wx1 + 0.07, wy0, wy1, B, B + 0.05);
    bx(trim, (wx0 + wx1) / 2 - 0.02, (wx0 + wx1) / 2 + 0.02, wy0, wy1, B - 0.04, B + 0.02); bx(trim, wx0, wx1, (wy0 + wy1) / 2 - 0.02, (wy0 + wy1) / 2 + 0.02, B - 0.04, B + 0.02);
    const shM = wood('#6f8a5a', 4, 85, 'v'); bx(shM, wx0 - 0.62, wx0 - 0.08, wy0, wy1, B, B + 0.04); bx(shM, wx1 + 0.08, wx1 + 0.62, wy0, wy1, B, B + 0.04);
    bx('#a5603a', wx1 - 0.3, wx1 - 0.16, wy0, wy0 + 0.12, B + 0.02, B + 0.12); for (let i = 0; i < 5; i++) { const l = bx('#4f8a36', -0.02, 0.02, 0, 0.18, -0.06, 0.06); l.position.set(wx1 - 0.23, G + wy0 + 0.12, B + 0.07); l.rotation.set(0, i * 1.2, 0.5); }
    // door gap on bright daylight (a flat panel in a short dark vestibule: never the world)
    const doorOut = bx(new THREE.MeshBasicMaterial({ color: '#cfe3b4' }), X + T + 0.4, X + T + 0.42, 0, dh + 0.3, dz0 - 0.3, dz1 + 0.3);
    bx(trim, X - 0.02, X + T + 0.02, 0, dh + 0.06, dz0 - 0.06, dz0); bx(trim, X - 0.02, X + T + 0.02, 0, dh + 0.06, dz1, dz1 + 0.06); bx(trim, X - 0.02, X + T + 0.02, dh, dh + 0.06, dz0, dz1);
    bx('#2c2118', X + T, X + T + 0.4, 0, dh + 0.3, dz0 - 0.3, dz0 - 0.28); bx('#2c2118', X + T, X + T + 0.4, 0, dh + 0.3, dz1 + 0.28, dz1 + 0.3); bx('#2c2118', X + T, X + T + 0.4, dh, dh + 0.3, dz0 - 0.3, dz1 + 0.3);
    // table (top tableH), stool, shelf with books, a paper on the wall, hanging lamp
    const [tx, , tz] = R.table, tH = R.tableH, tw = 0.55, td = 0.27; bx(wood('#6b4a2e', 5, 86), tx - tw, tx + tw, tH - 0.05, tH, tz - td, tz + td);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx('#4f3520', tx + sx * (tw - 0.05) - 0.025, tx + sx * (tw - 0.05) + 0.025, 0, tH - 0.05, tz + sz * (td - 0.05) - 0.025, tz + sz * (td - 0.05) + 0.025);
    bx('#6b4a2e', tx + 0.55, tx + 0.85, 0.26, 0.3, tz + 0.35, tz + 0.65); for (const sx of [0.58, 0.79]) for (const sz of [0.38, 0.59]) bx('#4f3520', tx + sx, tx + sx + 0.03, 0, 0.26, tz + sz, tz + sz + 0.03);
    bx('#5c4430', -X, -X + 0.25, 1.25, 1.29, -1.2, -0.1); const BK = ['#7a2e2a', '#2f4d6b', '#3e5a2e', '#8a6a2a', '#4a3a5a', '#6b2f2f']; let z0 = -1.15; for (let i = 0; i < 9; i++) { const w = 0.05 + 0.04 * hh(i * 3.3), h2 = 0.18 + 0.08 * hh(i * 5.1); bx(BK[i % BK.length], -X + 0.02, -X + 0.2, 1.29, 1.29 + h2, z0, z0 + w); z0 += w + 0.01; }
    bx('#efe6cf', -X + 0.005, -X + 0.012, 0.95, 1.18, 0.2, 0.42);
    const [lx, ly, lz] = R.lamp; bx('#2a2018', lx - 0.004, lx + 0.004, ly - G + 0.12, H, lz - 0.004, lz + 0.004); bx('#3b2d22', lx - 0.06, lx + 0.06, ly - G + 0.1, ly - G + 0.13, lz - 0.06, lz + 0.06);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.12, 10), basic('#ffd9a0')); glass.position.set(lx, ly + 0.03, lz); grp.add(glass); bx('#5a4a32', lx - 0.07, lx + 0.07, ly - G - 0.07, ly - G - 0.03, lz - 0.07, lz + 0.07);
    const lamp = light('#ffc890', lx, ly - G - 0.1, lz), win = light('#e8f2d8', (wx0 + wx1) / 2, 1.3, B + 0.7), front = light('#fff1dc', 0, 1.7, 3.2), door = light('#dfeccb', X - 0.4, 1.0, (dz0 + dz1) / 2);
    const paneC = new THREE.Color(), white = new THREE.Color('#ffffff');
    return { frame(k2, n, M) { const key = (M.key ?? 1) * (1 - n), day = Math.max(key, 0.15 * (1 - n)), lt = Math.max(n, 1 - (M.key ?? 1));
      lamp.intensity = 7 * k2 * lt; win.intensity = 10 * k2 * day; front.intensity = 9 * k2 * (0.35 + 0.65 * day); door.intensity = 3 * k2 * day; glass.material.color.set('#ffd9a0').multiplyScalar(0.5 + 1.1 * lt);
      if (M.fog) paneC.set(M.fog).lerp(white, 0.55); else paneC.copy(white); pane.material.color.copy(paneC).multiplyScalar(0.25 + 0.75 * day); doorOut.material.color.set('#cfe3b4').multiplyScalar(0.2 + 0.8 * day); } };
  }
  // ---- Bristol orphanage dining hall (acting.mjs HALL, 2026-12-03): cutaway 1800s dining hall with two long oak tables & benches,
  // tall mullioned dawn windows, heavy oak double door at back centre, and an open bare wooden cupboard on the left wall.
  function makeOrphanageHall(grp) {
    const { G, canvasTex, lam, wood, basic, bx, light } = tools(grp), R = HALL, T = 0.16, X = R.x, B = R.back, F = R.front, H = R.h;
    const floorM = wood('#6d4d32', 14, 91), wainM = wood('#523925', 10, 92, 'v'), trim = '#3c281a', plaster = '#e6dcc6';
    bx(floorM, -X - T, X + T, -T, 0, B - T, F); bx('#5c422c', -X - T, X + T, H, H + T, B - T, F);   // oak floor + timber ceiling
    for (let z = B + 0.8; z <= F - 1; z += 1.4) bx('#442f1e', -X, X, H - 0.14, H, z - 0.08, z + 0.08);   // exposed ceiling beams
    // side walls (plaster + wainscot)
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -X - T : X, x1 = s < 0 ? -X : X + T;
      bx(plaster, x0, x1, 0.95, H, B, F); bx(wainM, x0, x1, 0, 0.95, B, F);
      bx(trim, s < 0 ? -X : X - 0.04, s < 0 ? -X + 0.04 : X, 0.92, 0.99, B, F);   // dado rail
    }
    // back wall around two tall windows ([-2.5..-1.1] and [1.1..2.5], y 0.9..2.35) and centre oak door ([-0.58..0.58], y 0..1.75)
    bx(wainM, -X, -0.58, 0, 0.9, B - T, B); bx(wainM, 0.58, X, 0, 0.9, B - T, B);
    bx(plaster, -X, -2.5, 0.9, H, B - T, B); bx(plaster, -1.1, -0.58, 0.9, H, B - T, B);
    bx(plaster, 0.58, 1.1, 0.9, H, B - T, B); bx(plaster, 2.5, X, 0.9, H, B - T, B);
    bx(plaster, -2.5, -1.1, 2.35, H, B - T, B); bx(plaster, 1.1, 2.5, 2.35, H, B - T, B);
    bx(plaster, -0.58, 0.58, 1.75, H, B - T, B);
    // tall mullioned windows with golden dawn sky panes
    const panes = [];
    for (const [wx0, wx1] of [[-2.5, -1.1], [1.1, 2.5]]) {
      const p = bx(basic('#ffe4b5', 1.0), wx0 - 0.05, wx1 + 0.05, 0.88, 2.38, B - T - 0.14, B - T - 0.1); panes.push(p);
      bx(trim, wx0 - 0.06, wx1 + 0.06, 0.86, 0.92, B - 0.04, B + 0.08); bx(trim, wx0 - 0.06, wx1 + 0.06, 2.33, 2.4, B - 0.04, B + 0.05);
      bx(trim, wx0 - 0.06, wx0, 0.9, 2.35, B - 0.04, B + 0.05); bx(trim, wx1, wx1 + 0.06, 0.9, 2.35, B - 0.04, B + 0.05);
      const xm = (wx0 + wx1) / 2; bx(trim, xm - 0.025, xm + 0.025, 0.9, 2.35, B - 0.02, B + 0.03);
      for (const wy of [1.38, 1.86]) bx(trim, wx0, wx1, wy - 0.022, wy + 0.022, B - 0.02, B + 0.03);
    }
    // heavy oak double doorway at back centre (hinged so s09 can swing both leaves wide open into golden dawn light!)
    const doorM = wood('#4c321f', 6, 93, 'v');
    // warm dawn backdrop behind the open doorway (never shows Fjällbacka)
    bx(basic('#ffe2a8', 1.05), -1.4, 1.4, 0, 2.5, B - 1.65, B - 1.6);
    bx('#7a6f62', -1.3, 1.3, -0.05, 0.01, B - 1.65, B);   // stone threshold extending behind the doorway
    const doorL = new THREE.Group(), doorR = new THREE.Group();
    doorL.position.set(-0.56, G, B - 0.04); doorR.position.set(0.56, G, B - 0.04);
    const leaf = (par, dir) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.562, 1.74, 0.08), doorM);
      m.position.set(dir * 0.281, 0.87, 0); m.castShadow = m.receiveShadow = true; par.add(m);
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.06), lam('#262220'));
      h.position.set(dir * 0.48, 0.86, 0.045); par.add(h);
      for (const y of [0.37, 1.37]) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.04, 0.025), lam('#262220'));
        st.position.set(dir * 0.16, y, 0.045); par.add(st);
      }
    };
    leaf(doorL, 1); leaf(doorR, -1); grp.add(doorL, doorR);
    hallDoorSet = (open = 0) => { const a = Math.max(0, Math.min(1, open)) * 1.65; doorL.rotation.y = a; doorR.rotation.y = -a; };
    bx(trim, -0.64, -0.56, 0, 1.82, B - 0.06, B + 0.06); bx(trim, 0.56, 0.64, 0, 1.82, B - 0.06, B + 0.06); bx(trim, -0.64, 0.64, 1.74, 1.84, B - 0.06, B + 0.06);
    // open bare kitchen cupboard against left wall (x = -3.6..-3.05, z = -3.6..-1.8): wide-open doors, empty shelves!
    const cupM = wood('#5d4129', 6, 94), cupBack = '#342417';
    bx(cupBack, -X, -X + 0.06, 0, 1.78, -3.6, -1.8); bx(cupM, -X, -X + 0.52, 1.72, 1.8, -3.64, -1.76);
    bx(cupM, -X, -X + 0.5, 0, 1.76, -3.64, -3.56); bx(cupM, -X, -X + 0.5, 0, 1.76, -1.84, -1.76);
    for (const sy of [0.12, 0.58, 1.04, 1.46]) bx(cupM, -X + 0.04, -X + 0.48, sy, sy + 0.045, -3.56, -1.84);   // bare empty shelves
    // open cupboard doors swung outward so the emptiness is unmistakably visible
    const d1 = bx(cupM, 0, 0.45, 0, 1.68, -0.025, 0.025); d1.position.set(-X + 0.5, G + 0.86, -3.58); d1.rotation.y = 0.65;
    const d2 = bx(cupM, 0, 0.45, 0, 1.68, -0.025, 0.025); d2.position.set(-X + 0.5, G + 0.86, -1.82); d2.rotation.y = -0.65;
    // two long wooden dining tables & benches
    const tblM = wood('#7b5738', 6, 95), legM = '#4f3520', [tz0, tz1] = R.tableZ, tH = R.tableH, tw = R.tableW / 2;
    for (const tx of R.tableX) {
      bx(tblM, tx - tw, tx + tw, tH - 0.055, tH, tz0, tz1);
      for (const lz of [tz0 + 0.25, (tz0 + tz1) / 2, tz1 - 0.25]) {
        for (const sx of [-1, 1]) bx(legM, tx + sx * (tw - 0.07) - 0.03, tx + sx * (tw - 0.07) + 0.03, 0, tH - 0.055, lz - 0.03, lz + 0.03);
        bx(legM, tx - tw + 0.06, tx + tw - 0.06, 0.12, 0.17, lz - 0.025, lz + 0.025);
      }
      for (const bxOff of [-0.62, 0.62]) {
        bx(tblM, tx + bxOff - 0.13, tx + bxOff + 0.13, 0.24, 0.28, tz0 + 0.1, tz1 - 0.1);
        for (const lz of [tz0 + 0.35, (tz0 + tz1) / 2, tz1 - 0.35]) bx(legM, tx + bxOff - 0.03, tx + bxOff + 0.03, 0, 0.24, lz - 0.03, lz + 0.03);
      }
    }
    // subtle morning sunbeam shafts slanting from the two tall windows across the dining tables
    const beamT = canvasTex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,232,175,0.22)'); g.addColorStop(0.7, 'rgba(255,225,160,0.08)'); g.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const beams = [-1.8, 1.8].map((bx2) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 3.8), new THREE.MeshBasicMaterial({ map: beamT, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      m.position.set(bx2, G + 1.25, B + 1.6); m.rotation.set(0.62, 0, 0); m.renderOrder = 2; grp.add(m); return m; });
    const sunL = light('#ffe4b0', -1.8, 2.0, B + 1.2), sunR = light('#ffe4b0', 1.8, 2.0, B + 1.2), fill = light('#fff2dc', 0, 2.2, 2.0), cupL = light('#ffe8c4', -2.2, 1.4, -2.5);
    return { frame(k2, n, M) { const key = (M.key ?? 0.85) * (1 - n * 0.7);
      sunL.intensity = 16 * k2 * key; sunR.intensity = 16 * k2 * key; fill.intensity = 14 * k2 * (0.45 + 0.55 * key); cupL.intensity = 5 * k2 * (0.4 + 0.6 * key);
      for (const p of panes) p.material.color.set('#ffe4b5').multiplyScalar(0.45 + 0.7 * key);
      for (const b of beams) b.material.opacity = 0.25 + 0.55 * key; } };
  }
  // ---- Bristol orphanage exterior & cobbled street (acting.mjs BRISTOL, 2026-12-03): red-brick Victorian orphanage facade,
  // stone steps & arched wooden doorway, wrought-iron gate & brick pillars, cobbled street, morning mist ring (no Fjällbacka town).
  function makeBristolGate(grp) {
    const { G, canvasTex, shade, lam, wood, speck, basic, bx, light } = tools(grp), P = BRISTOL, Z = P.wallZ, GZ = P.gateZ;
    // cobbled street texture
    const cobT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#4e4944'; c.fillRect(0, 0, w, h);
      for (let r = 0; r < 16; r++) for (let col = 0; col < 10; col++) { const x = (col + (r % 2) * 0.5) * (w / 10), y = r * (h / 16);
        c.fillStyle = shade('#706a62', 0.78 + 0.42 * hh(r * 13 + col * 7)); c.fillRect(x + 2, y + 2, w / 10 - 4, h / 16 - 4); } });
    cobT.wrapS = cobT.wrapT = THREE.RepeatWrapping; cobT.repeat.set(16, 16);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(76, 76).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: cobT })); ground.position.y = G; ground.receiveShadow = true; grp.add(ground);
    // stone sidewalk & courtyard between facade (z -2.6) and gate (z 0.2)
    bx(speck('#9b958b', 96, 500, 8, 4), -14, 14, 0, 0.06, Z - 0.5, GZ + 0.15);
    // red-brown Victorian brick texture
    const brkT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#5a4d45'; c.fillRect(0, 0, w, h);
      for (let r = 0; r < 24; r++) for (let col = 0; col < 10; col++) { const x = (col + (r % 2) * 0.5) * (w / 10), y = r * (h / 24);
        c.fillStyle = shade('#8f4d3b', 0.75 + 0.48 * hh(r * 17 + col * 5)); c.fillRect(x + 1.5, y + 1.5, w / 10 - 3, h / 24 - 3); } });
    brkT.wrapS = brkT.wrapT = THREE.RepeatWrapping;
    const brk = (rw, rh) => { const t = brkT.clone(); t.needsUpdate = true; t.repeat.set(rw / 2.2, rh / 2.2); return new THREE.MeshLambertMaterial({ map: t }); };
    const stone = '#9c958a', slate = '#434952', trim = '#3b281c';
    // main orphanage building facade
    bx(brk(17, 4.4), -8.5, 8.5, 0, 4.4, Z - 2.4, Z);
    bx(stone, -8.6, 8.6, 4.35, 4.52, Z - 2.45, Z + 0.12);   // stone cornice
    for (let i = 0; i < 6; i++) bx(slate, -8.5 + i * 0.2, 8.5 - i * 0.2, 4.52 + i * 0.26, 4.52 + (i + 1) * 0.26, Z - 2.3 + i * 0.18, Z - i * 0.14);   // pitched slate roof
    for (const cx of [-5.2, 4.8]) { bx(brk(0.7, 1.4), cx - 0.35, cx + 0.35, 5.4, 6.7, Z - 1.5, Z - 0.9); bx(stone, cx - 0.4, cx + 0.4, 6.7, 6.82, Z - 1.55, Z - 0.85); }   // chimneys
    // heavy wooden orphanage doorway & stone steps at x = -0.58..0.58
    bx(stone, -0.82, 0.82, 0.06, 0.16, Z, Z + 0.55); bx(stone, -0.72, 0.72, 0.16, 0.25, Z, Z + 0.32);
    bx(stone, -0.72, -0.58, 0.25, 1.92, Z - 0.02, Z + 0.14); bx(stone, 0.58, 0.72, 0.25, 1.92, Z - 0.02, Z + 0.14); bx(stone, -0.78, 0.78, 1.92, 2.12, Z - 0.02, Z + 0.18);
    bx(wood('#4d321f', 6, 97, 'v'), -0.58, 0.58, 0.25, 1.92, Z - 0.06, Z + 0.04);
    bx('#d4a84f', 0.38, 0.44, 0.96, 1.08, Z + 0.04, Z + 0.08);   // brass door knocker
    // warm glowing orphanage windows
    for (const wx of [-5.2, -2.8, 2.8, 5.2]) for (const wy of [0.95, 2.65]) {
      bx(stone, wx - 0.52, wx + 0.52, wy - 0.08, wy, Z, Z + 0.12); bx(stone, wx - 0.52, wx + 0.52, wy + 1.05, wy + 1.15, Z, Z + 0.1);
      bx(basic('#ffd99a', 0.9), wx - 0.44, wx + 0.44, wy, wy + 1.05, Z - 0.02, Z + 0.03);
      bx(trim, wx - 0.025, wx + 0.025, wy, wy + 1.05, Z + 0.03, Z + 0.06); bx(trim, wx - 0.44, wx + 0.44, wy + 0.5, wy + 0.55, Z + 0.03, Z + 0.06);
    }
    // wrought-iron orphanage gate & brick pillars along z = GZ (0.2), open gate gap x = -1.15..1.15
    for (const sx of [-1, 1]) {
      bx(brk(0.5, 1.65), sx * 1.4 - 0.25, sx * 1.4 + 0.25, 0, 1.65, GZ - 0.25, GZ + 0.25);
      bx(stone, sx * 1.4 - 0.31, sx * 1.4 + 0.31, 1.65, 1.77, GZ - 0.31, GZ + 0.31);
      // low brick wall + iron railings running outward
      const x0 = sx < 0 ? -9.5 : 1.65, x1 = sx < 0 ? -1.65 : 9.5;
      bx(brk(7.8, 0.58), x0, x1, 0, 0.58, GZ - 0.14, GZ + 0.14); bx(stone, x0, x1, 0.58, 0.65, GZ - 0.18, GZ + 0.18);
      bx('#232528', x0, x1, 1.32, 1.36, GZ - 0.02, GZ + 0.02); bx('#232528', x0, x1, 0.72, 0.75, GZ - 0.02, GZ + 0.02);
      for (let rx = x0 + 0.18; rx < x1 - 0.1; rx += 0.22) bx('#232528', rx - 0.015, rx + 0.015, 0.65, 1.46, GZ - 0.015, GZ + 0.015);
    }
    // iron street lantern on the left gate pillar
    bx('#232528', -1.42, -1.38, 1.77, 2.02, GZ - 0.02, GZ + 0.02);
    const lGlass = bx(basic('#ffdfa0', 1.1), -1.49, -1.31, 2.02, 2.24, GZ - 0.09, GZ + 0.09);
    bx('#232528', -1.52, -1.28, 2.24, 2.31, GZ - 0.12, GZ + 0.12);
    // soft morning mist ring (hides Fjällbacka town at any az)
    const air = jungleAir(grp, 32, [[Z + 0.35, 0.22, 1.4, 0.002], [-9, 0.5, 6, -0.0015]]);
    const sun = light('#ffe4c0', -8, 10, 10), fill = light('#d8e2ee', 6, 5, 8), lamp = light('#ffd088', -1.4, 2.1, GZ + 0.3);
    return { frame(k2, n, M, t) { const key = (M.key ?? 0.8) * (1 - n * 0.7);
      sun.intensity = 220 * k2 * key; fill.intensity = 42 * k2 * (0.45 + 0.55 * key); lamp.intensity = 4 * k2 * (1.1 - 0.6 * key);
      lGlass.material.color.set('#ffdfa0').multiplyScalar(0.7 + 0.6 * (1 - key));
      air.frame(M, n, t); } };
  }

  // ---- modern bedroom (acting.mjs BEDROOM, 2026-12-05): plaster walls, wood floor, city window (night lights / day sky / dawn glow), desk with an open drawer slot, desk lamp, bed, shelf, rug, ceiling light
  function makeBedroom(grp) {
    const { G, canvasTex, lam, wood, basic, bx, light } = tools(grp), R = BEDROOM, X = R.x, B = R.back, F = R.front, H = R.h, T = 0.12, [wx0, wx1, wy0, wy1] = R.win;
    const wallB = '#b9c6d3', wallS = '#aebccb', floorM = wood('#a57a50', 12, 101), trim = '#f2efe8';
    bx(floorM, -X - T, X + T, -T, 0, B - T, F); bx('#ecebe6', -X - T, X + T, H, H + T, B - T, F);
    bx(wallB, -X, wx0, 0, H, B - T, B); bx(wallB, wx1, X, 0, H, B - T, B); bx(wallB, wx0, wx1, 0, wy0, B - T, B); bx(wallB, wx0, wx1, wy1, H, B - T, B);
    bx(wallS, -X - T, -X, 0, H, B - T, F); bx(wallS, X, X + T, 0, H, B - T, F); bx(trim, -X, X, 0, 0.06, B, B + 0.02); bx(trim, -X, -X + 0.02, 0, 0.06, B, F); bx(trim, X - 0.02, X, 0, 0.06, B, F);
    // window: painted city pane set back 0.3; a night overlay (lit windows + stars) fades in by night
    const city = (c, w, h, night) => { const bl = [[0.0, 0.1, 0.55], [0.09, 0.2, 0.38], [0.2, 0.32, 0.62], [0.31, 0.4, 0.45], [0.4, 0.55, 0.7], [0.55, 0.63, 0.5], [0.63, 0.78, 0.6], [0.78, 0.88, 0.42], [0.88, 1.0, 0.58]];
      for (const [a, b, ht] of bl) { const x0 = a * w, x1 = b * w, y0 = h * (1 - ht); if (!night) { c.fillStyle = '#7d8ea3'; c.fillRect(x0, y0, x1 - x0, h - y0); c.fillStyle = '#93a3b6'; c.fillRect(x0, y0, 6, h - y0); }
        else for (let y = y0 + 14; y < h - 10; y += 22) for (let x = x0 + 8; x < x1 - 10; x += 18) if (hh(x * 0.37 + y * 1.3) > 0.55) { c.fillStyle = hh(x + y) > 0.5 ? '#ffd88a' : '#ffe9b8'; c.fillRect(x, y, 8, 10); } }
      if (night) { c.fillStyle = '#ffffff'; for (let i = 0; i < 70; i++) { const x = hh(i * 3.1) * w, y = hh(i * 7.7) * h * 0.4; c.fillRect(x, y, 2 + 2 * hh(i), 2 + 2 * hh(i)); } c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(w * 0.78, h * 0.16, 18, 0, 7); c.fill(); } };
    const dayT = canvasTex(512, 420, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9ccbf0'); g.addColorStop(1, '#e4f1fb'); c.fillStyle = g; c.fillRect(0, 0, w, h); city(c, w, h, false); });
    const nightT = canvasTex(512, 420, (c, w, h) => { c.clearRect(0, 0, w, h); city(c, w, h, true); });
    const pane = bx(new THREE.MeshBasicMaterial({ map: dayT }), wx0 - 0.3, wx1 + 0.3, wy0 - 0.25, wy1 + 0.25, B - T - 0.3, B - T - 0.28);
    const paneN = bx(new THREE.MeshBasicMaterial({ map: nightT, transparent: true, depthWrite: false }), wx0 - 0.3, wx1 + 0.3, wy0 - 0.25, wy1 + 0.25, B - T - 0.27, B - T - 0.265); paneN.renderOrder = 2;
    const rv = '#8b98a6'; bx(rv, wx0 - 0.02, wx1 + 0.02, wy0 - 0.02, wy0, B - T - 0.28, B - T); bx(rv, wx0 - 0.02, wx1 + 0.02, wy1, wy1 + 0.02, B - T - 0.28, B - T); bx(rv, wx0 - 0.02, wx0, wy0, wy1, B - T - 0.28, B - T); bx(rv, wx1, wx1 + 0.02, wy0, wy1, B - T - 0.28, B - T);
    bx(trim, wx0 - 0.06, wx1 + 0.06, wy0 - 0.08, wy0, B, B + 0.1); bx(trim, wx0 - 0.06, wx1 + 0.06, wy1, wy1 + 0.06, B, B + 0.04); bx(trim, wx0 - 0.06, wx0, wy0, wy1, B, B + 0.04); bx(trim, wx1, wx1 + 0.06, wy0, wy1, B, B + 0.04); bx(trim, (wx0 + wx1) / 2 - 0.02, (wx0 + wx1) / 2 + 0.02, wy0, wy1, B - 0.03, B + 0.02);
    for (const [a, b] of [[wx0 - 0.42, wx0 - 0.08], [wx1 + 0.08, wx1 + 0.42]]) { bx('#d9b65e', a, b, 0.55, wy1 + 0.18, B + 0.03, B + 0.09); for (let x = a + 0.06; x < b; x += 0.08) bx('#c49f48', x, x + 0.02, 0.55, wy1 + 0.18, B + 0.09, B + 0.1); }
    bx('#7a7f86', wx0 - 0.5, wx1 + 0.5, wy1 + 0.18, wy1 + 0.21, B + 0.04, B + 0.08);
    // desk: top, side panels, back, kick plate; the drawer slot stays open (dark recess) for the reel's drawer prop
    const [dx0, dx1, dz0, dz1] = R.desk, dH = R.deskH, dM = wood('#d8b98e', 6, 102), [drx, dry, drz] = R.drawer, dw = R.drawerW / 2, dh = R.drawerH / 2, y1 = dry - G;
    bx(dM, dx0, dx1, dH - 0.04, dH, dz0, dz1 + 0.02); bx(dM, dx0, dx0 + 0.04, 0, dH - 0.04, dz0, dz1); bx(dM, dx1 - 0.04, dx1, 0, dH - 0.04, dz0, dz1); bx(dM, dx0, dx1, 0.1, dH - 0.04, dz0, dz0 + 0.03);
    bx(dM, drx - dw - 0.06, drx - dw - 0.01, 0.12, dH - 0.04, dz0, dz1); bx(dM, drx + dw + 0.01, drx + dw + 0.06, 0.12, dH - 0.04, dz0, dz1);
    bx(dM, drx - dw - 0.06, drx + dw + 0.06, 0.12, y1 - dh - 0.01, dz0, dz1); bx('#2a2622', drx - dw, drx + dw, y1 - dh, y1 + dh + 0.02, dz0 + 0.05, dz0 + 0.07);
    for (const [a, b] of [[dx0 + 0.04, drx - dw - 0.06], [drx + dw + 0.06, dx1 - 0.04]]) bx(dM, a, b, 0.12, dH - 0.04, dz1 - 0.02, dz1);
    // desk lamp (bulb at R.lamp), a mug, a small stack of books
    const [lx, ly, lz] = R.lamp; bx('#3c4652', lx - 0.06, lx + 0.06, dH, dH + 0.02, lz - 0.06, lz + 0.06); bx('#3c4652', lx - 0.012, lx + 0.012, dH, ly - G + 0.05, lz - 0.012, lz + 0.012);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.09, 12, 1, true), lam('#2f6f8f')); shade.material.side = THREE.DoubleSide; shade.position.set(lx + 0.03, ly + 0.04, lz + 0.02); shade.rotation.z = -0.35; grp.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), basic('#ffe0a8')); bulb.position.set(lx + 0.04, ly + 0.0, lz + 0.03); grp.add(bulb);
    bx('#e8e2d6', dx1 - 0.2, dx1 - 0.14, dH, dH + 0.07, dz0 + 0.12, dz0 + 0.18); bx('#7a2e2a', dx0 + 0.32, dx0 + 0.58, dH, dH + 0.04, dz0 + 0.06, dz0 + 0.24); bx('#2f4d6b', dx0 + 0.34, dx0 + 0.56, dH + 0.04, dH + 0.075, dz0 + 0.08, dz0 + 0.22);
    // bed: frame, mattress, blanket, pillow, headboard on the right wall; shelf with books above it; rug
    const [bx0, bx1, bz0, bz1] = R.bed, bH = R.bedH; bx('#8c6a48', bx0, bx1, 0.03, bH - 0.07, bz0, bz1); for (const x of [bx0 + 0.04, bx1 - 0.04]) for (const z of [bz0 + 0.04, bz1 - 0.04]) bx('#6e5238', x - 0.03, x + 0.03, 0, 0.04, z - 0.03, z + 0.03);
    bx('#f1efe9', bx0 + 0.02, bx1 - 0.02, bH - 0.07, bH, bz0, bz1 - 0.01); bx('#4f6fa8', bx0, bx1 - 0.38, bH - 0.06, bH + 0.025, bz0 - 0.005, bz1 + 0.02); bx('#456299', bx0, bx1 - 0.38, bH - 0.11, bH - 0.04, bz1 + 0.01, bz1 + 0.025);
    bx('#ffffff', bx1 - 0.34, bx1 - 0.06, bH, bH + 0.07, bz0 + 0.08, bz1 - 0.1); bx('#8c6a48', bx1 - 0.04, bx1, 0, bH + 0.42, bz0, bz1);
    bx('#8c6a48', bx0 + 0.2, bx1 - 0.2, 1.28, 1.31, B, B + 0.16); const BK = ['#7a2e2a', '#2f4d6b', '#3e5a2e', '#c9a03a', '#4a3a5a', '#d06a3a']; let x0 = bx0 + 0.26; for (let i = 0; i < 11; i++) { const w = 0.04 + 0.03 * hh(i * 3.3), h2 = 0.14 + 0.07 * hh(i * 5.1); bx(BK[i % BK.length], x0, x0 + w, 1.31, 1.31 + h2, B + 0.02, B + 0.14); x0 += w + 0.008; }
    const rugT = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#c86b4a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f1d9a8'; c.lineWidth = 8; c.strokeRect(14, 14, w - 28, h - 28); c.lineWidth = 4; c.strokeRect(30, 30, w - 60, h - 60); });
    bx(new THREE.MeshLambertMaterial({ map: rugT }), -1.0, 1.0, 0, 0.008, -1.15, 0.2);
    // poster on the left wall, ceiling light
    const posT = canvasTex(256, 360, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#20395e'); g.addColorStop(1, '#e4875a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#f6d36b'; c.beginPath(); c.arc(w / 2, h * 0.58, 50, 0, 7); c.fill(); c.fillStyle = '#16233a'; c.beginPath(); c.moveTo(0, h); c.lineTo(w * 0.35, h * 0.62); c.lineTo(w * 0.6, h * 0.8); c.lineTo(w * 0.8, h * 0.55); c.lineTo(w, h * 0.75); c.lineTo(w, h); c.fill(); });
    bx(new THREE.MeshBasicMaterial({ map: posT }), -X + 0.005, -X + 0.015, 0.95, 1.55, -0.6, -0.18).material.color.setScalar(0.8);
    bx('#dedbd2', -0.16, 0.16, H - 0.05, H, 0.3, 0.62); const ceil = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 8, 0, 6.29, 0, 1.6), basic('#fff2d6')); ceil.position.set(0, G + H - 0.05, 0.46); ceil.rotation.x = Math.PI; grp.add(ceil);
    const desk = light('#ffc77e', lx + 0.05, ly - G - 0.05, lz + 0.15), win = light('#dcebff', (wx0 + wx1) / 2, (wy0 + wy1) / 2 + 0.3, B + 1.6), front = light('#fff3e2', 0, 1.7, 3.2), top = light('#ffe6c2', 0, H - 0.25, 0.46), moon = light('#9fb6e8', (wx0 + wx1) / 2, wy0 + 0.2, B + 0.9);
    const paneC = new THREE.Color(), white = new THREE.Color('#ffffff'), dawn = new THREE.Color('#ffc9a0');
    return { frame(k2, n, M) { const key = (M.key ?? 1) * (1 - n), day = Math.max(key, 0.12 * (1 - n)), dn = M.hour != null && (M.hour < 8 || (M.hour > 18 && M.hour < 22)) ? 1 - n : 0;
      desk.intensity = 0.8 * k2 * n; top.intensity = 0; moon.intensity = 2.5 * k2 * n; win.intensity = 7 * k2 * day; front.intensity = 8 * k2 * (0.12 + 0.88 * day);
      bulb.material.color.set('#ffe0a8').multiplyScalar(0.4 + 0.5 * n); ceil.material.color.set('#fff2d6').multiplyScalar(0.35 + 0.55 * day - 0.15 * n);
      paneC.copy(white).lerp(dawn, Math.min(1, 1.4 * dn)).multiplyScalar(0.12 + 0.88 * day); pane.material.color.copy(paneC); paneN.material.opacity = n * (1 - 0.7 * dn); } };
  }
  // ---- Bible Part-2 sets (2026-12-08, cliffside-beside-you; layouts FURNACE / ASHHEAP / GOLGOTHA / CELL in acting.mjs). Ringed sets built for an orbit camera
  // (eye h 1.3, lookH 0.35: the ground and the far ring are the backdrop). Flames, the cross, stocks and light beams are props (props.js K.flames / K.cross / K.stocks / K.beam).
  /** voxel batch: boxes [x0, x1, y0, y1, z0, z1, colour] (heights above ground) -> one instanced mesh */
  function voxels(grp) {
    const V = [], o3 = new THREE.Object3D(), col = new THREE.Color();
    return { add(x0, x1, y0, y1, z0, z1, c) { V.push([x0, x1, y0, y1, z0, z1, c]); },
      finish(mat) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat ?? new THREE.MeshLambertMaterial({ color: '#ffffff' }), V.length);
        V.forEach(([x0, x1, y0, y1, z0, z1, c], i) => { o3.position.set((x0 + x1) / 2, GROUND + (y0 + y1) / 2, (z0 + z1) / 2); o3.scale.set(Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); im.setColorAt(i, col.set(c)); });
        im.instanceColor.needsUpdate = true; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; grp.add(im); return im; } };
  }
  const pickC = (a, r) => a[Math.floor(r * a.length) % a.length];
  /** soft glow / mist sheet (radial puff texture), facing +z */
  function glowSheet(grp, { x = 0, y = 1, z = -3, w = 8, h = 3, color = '#ffffff', opacity = 0.4, add = false } = {}) {
    const { canvasTex } = tools(grp), t = canvasTex(256, 128, (c, W, H) => { for (let i = 0; i < 30; i++) { const px = W * (0.15 + 0.7 * hh(i * 2.3 + 1)), py = H * (0.35 + 0.4 * hh(i * 3.1 + 2)), r = 30 + 40 * hh(i * 4.7); const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(px - r, py - r, 2 * r, 2 * r); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color, transparent: true, opacity, depthWrite: false, fog: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
    m.position.set(x, GROUND + y, z); m.renderOrder = -1; grp.add(m); return m;
  }
  // fiery furnace (FURNACE): coal-brick floor with glowing seams, a soot-blackened brick wall ring behind (open toward the lens), heat haze, warm flickering lights
  function makeFurnace(grp) {
    const { G, canvasTex, light } = tools(grp), F = FURNACE;
    const bricks = (c, w, h, seam, dark) => { c.fillStyle = seam; c.fillRect(0, 0, w, h); const bw = 64, bh = 32; for (let y = 0, row = 0; y < h; y += bh, row++) for (let x = -(row % 2) * bw / 2; x < w; x += bw) { const r = hh(x * 0.37 + y * 1.31 + 3); c.fillStyle = dark(r, y / h); c.fillRect(x + 3, y + 3, bw - 6, bh - 6); } };
    const floorMap = canvasTex(512, 512, (c, w, h) => bricks(c, w, h, '#8a3c16', (r) => `rgb(${70 + 40 * r | 0},${32 + 14 * r | 0},${18 + 6 * r | 0})`));
    const floorGlow = canvasTex(512, 512, (c, w, h) => bricks(c, w, h, '#d8601c', (r) => (r > 0.86 ? '#5a1c06' : '#000000')));
    for (const t of [floorMap, floorGlow]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 16); }
    const floorM = new THREE.MeshLambertMaterial({ map: floorMap, emissive: '#ffffff', emissiveMap: floorGlow, emissiveIntensity: 0.55 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(28, 28).rotateX(-Math.PI / 2), floorM); floor.position.y = G; floor.receiveShadow = true; grp.add(floor);
    const wallMap = canvasTex(512, 512, (c, w, h) => { bricks(c, w, h, '#2a1a12', (r, v) => { const k = 0.35 + 0.65 * Math.min(1, v * 1.4); return `rgb(${(110 + 60 * r) * k | 0},${(48 + 24 * r) * k | 0},${(30 + 10 * r) * k | 0})`; }); });
    const wallGlow = canvasTex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#000000'); g.addColorStop(0.62, '#000000'); g.addColorStop(1, '#a8400c'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    wallMap.wrapS = THREE.RepeatWrapping; wallMap.repeat.set(1.6, 3);
    const wallM = new THREE.MeshLambertMaterial({ map: wallMap, emissive: '#ffffff', emissiveMap: wallGlow, emissiveIntensity: 0.7 });
    const N = 30, segW = 2 * Math.PI * F.r / N * 1.06;
    for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * 360, d = ((a + 540) % 360) - 180; if (d > F.open[0] && d < F.open[1]) continue;
      const m = new THREE.Mesh(new THREE.BoxGeometry(segW, F.h, 0.45), wallM); m.position.set(F.r * Math.sin(a * D2R), G + F.h / 2, F.r * Math.cos(a * D2R)); m.rotation.y = a * D2R; m.receiveShadow = true; grp.add(m);
      const lip = new THREE.Mesh(new THREE.BoxGeometry(segW, 0.22, 0.3), wallM); lip.position.set((F.r - 0.3) * Math.sin(a * D2R), G + 0.11, (F.r - 0.3) * Math.cos(a * D2R)); lip.rotation.y = a * D2R; grp.add(lip); }
    const V = voxels(grp), COAL = ['#2a120a', '#3a1a0c', '#1e0e08', '#4a1e0a'];   // loose coal lumps round the wall foot
    for (let i = 0; i < 160; i++) { const a = hh(i * 1.7 + 4) * 360, d = ((a + 540) % 360) - 180; if (d > F.open[0] - 10 && d < F.open[1] + 10) continue; const r = F.r - 0.6 - 1.2 * hh(i * 2.9), s = 0.06 + 0.08 * hh(i * 3.3), x = r * Math.sin(a * D2R), z = r * Math.cos(a * D2R); V.add(x, x + s, 0, s * 0.7, z, z + s, pickC(COAL, hh(i * 5.1))); }
    V.finish(new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#3a1004' }));
    const air = winterAir(grp, 11, [[-3.6, 0.22, 2.2, 0.004], [-6.5, 0.5, 5, -0.003]]);
    const back = light('#ff8a30', 0, 0.9, -3.2), left = light('#ff9a40', -3.0, 0.8, -1.2), right = light('#ff9a40', 3.0, 0.8, -1.6), front = light('#ffc890', 0.3, 2.0, 3.4);
    return { frame(k2, n, M, t) { const fl = (p) => 1 + 0.09 * Math.sin(t * 11 + p) + 0.06 * Math.sin(t * 23.7 + p * 2.3);
      back.intensity = 26 * k2 * fl(0); left.intensity = 12 * k2 * fl(1.3); right.intensity = 12 * k2 * fl(2.6); front.intensity = 5 * k2;
      floorM.emissiveIntensity = 0.16 * fl(4.1); wallM.emissiveIntensity = 0.65 * fl(5.2); air.frame({ ...M, fog: M.fog ?? '#3a1a0c' }, 0, t); } };
  }
  // Job's ash heap (ASHHEAP): dusty plain, a grey ash mound at HERE (voxel columns), potsherds, a broken pot, a ruined mud-brick wall and dead trees, storm-cloud ring
  function makeAshHeap(grp) {
    const { G, canvasTex, speck, bx, light } = tools(grp), A = ASHHEAP, V = voxels(grp);
    bx(speck('#6b645c', 91, 1600, 10, 10), -26, 26, -0.3, 0, -26, 26).castShadow = false;
    const ASH = ['#74716d', '#7b7874', '#6f6c68', '#807d79', '#777470'], [fbx, fbz] = A.foot, footY = (x, z) => 0.085 * Math.max(0, 1 - (Math.hypot(x - fbx, (z - fbz) / 1.3) / 0.42) ** 2), CHAR = ['#55524f', '#4c4946'], T = 0.12;
    for (let x = -A.r; x < A.r; x += T) for (let z = -A.r; z < A.r; z += T) { const d = Math.hypot(x + T / 2, z + T / 2) * (1 + 0.12 * Math.sin(Math.atan2(z, x) * 3 + 1)); if (d > A.r) continue;
      const r = hh(x * 13.1 + z * 7.7 + 1), fy = footY(x + T / 2, z + T / 2), y = A.top * Math.pow(1 - (d / A.r) ** 2, 1.4) + fy + (fy > 0.02 ? 0.006 : 0.025) * (hh(x * 5.3 + z * 9.1) - 0.5); if (y < 0.012) continue; V.add(x, x + T, -0.05, y, z, z + T, r > 0.95 ? pickC(CHAR, r) : pickC(ASH, r)); }
    for (let i = 0; i < 70; i++) { const a = hh(i * 2.1) * 6.283, r = A.r + 0.2 + 3.5 * hh(i * 3.7), x = r * Math.cos(a), z = r * Math.sin(a), s = 0.15 + 0.4 * hh(i * 4.9); V.add(x, x + s, -0.05, 0.012, z, z + s * 0.7, pickC(ASH, hh(i * 6.1))); }   // drifted ash
    const SH = ['#a5603a', '#8a4a2a', '#b8714a'];
    for (let i = 0; i < 16; i++) { const a = hh(i * 3.3 + 2) * 6.283, r = 0.6 + 1.6 * hh(i * 1.9), x = r * Math.cos(a), z = r * Math.sin(a); if (z > 0.2 && Math.abs(x) < 0.6) continue;   // potsherds (keep the front of him clear)
      const m = bx(pickC(SH, hh(i * 5.5)), -0.05, 0.05, 0, 0.015, -0.035, 0.035); const y = Math.max(0, A.top * Math.pow(Math.max(0, 1 - (r / A.r) ** 2), 1.4)); m.position.set(x, G + y + 0.01, z); m.rotation.set(0.3 * (hh(i) - 0.5), hh(i * 7) * 6, 0.4 * (hh(i * 9) - 0.5)); }
    { const [px, , pz] = A.pot, p = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8, 0, Math.PI * 1.3), lam2('#9a5634')); p.material.side = THREE.DoubleSide; p.rotation.set(1.2, 0.6, 0.3); p.position.set(px, G + 0.09, pz); p.castShadow = true; grp.add(p); }
    const MUD = ['#7a6650', '#6b5845', '#857058', '#5f4e3e'], [wx0, wx1, wz] = A.wall;   // ruined mud-brick wall: ragged courses with gaps, fallen bricks
    for (let x = wx0; x < wx1; x += 0.2) { const top = 0.15 + 0.75 * Math.pow(hh(Math.floor(x * 2.5) * 3.1 + 7), 1.5) * (1 - Math.abs((x - (wx0 + wx1) / 2) / (wx1 - wx0)) * 0.6); for (let y = 0, row = 0; y < top; y += 0.1, row++) { const o = (row % 2) * 0.1; V.add(x + o - 0.1, x + o + 0.09, y, y + 0.095, wz, wz + 0.22, pickC(MUD, hh(x * 7 + y * 13))); } }
    for (let i = 0; i < 14; i++) { const x = wx0 + (wx1 - wx0) * hh(i * 2.7), z = wz + 0.3 + 0.7 * hh(i * 3.9); V.add(x, x + 0.18, 0, 0.09, z, z + 0.1, pickC(MUD, hh(i * 4.4))); }
    for (const [tx, tz, th] of [[3.4, -4.8, 2.2], [-5.2, -6.5, 2.6], [6.5, -9, 3.0]]) { V.add(tx, tx + 0.12, 0, th, tz, tz + 0.12, '#2e2824');   // dead trees
      for (let j = 0; j < 4; j++) { const y = th * (0.5 + 0.12 * j), s = j % 2 ? 1 : -1, L2 = 0.3 + 0.4 * hh(tx + j); V.add(s > 0 ? tx + 0.12 : tx - L2, s > 0 ? tx + 0.12 + L2 : tx, y, y + 0.06, tz + 0.03, tz + 0.09, '#2a2420'); V.add(s > 0 ? tx + 0.06 + L2 : tx - L2, s > 0 ? tx + 0.12 + L2 : tx - L2 + 0.06, y, y + 0.25, tz + 0.03, tz + 0.09, '#2a2420'); } }
    { const [x0, x1, z0, z1, top] = A.block, ST = ['#bdb8b0', '#b2ada5', '#c6c1b9', '#aaa59d'].map((c2) => new THREE.MeshLambertMaterial({ color: c2, emissive: '#35322e' }));   // the seat: a pale ash-grey stone bench behind the sitter's back (hips on its +x end, sit: 1, y sitY); self-lit a little so it never goes black
      const nx = 3, nz = 3, dx = (x1 - x0) / nx, dz = (z1 - z0) / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const r = hh(i * 9.1 + j * 5.3 + 2), m = bx(ST[Math.floor(r * 4) % 4], x0 + i * dx, x0 + (i + 1) * dx, 0, top - (i === nx - 1 ? 0 : 0.014 * r), z0 + j * dz, z0 + (j + 1) * dz); m.castShadow = m.receiveShadow = true; }
      V.add(x1, x1 + 0.3, 0, A.sitY - 0.003, z0 + 0.06, z1 + 0.02, ASH[3]); }                                                                                         // packed ash under the feet
    V.finish();
    const air = winterAir(grp, 18, [[-4.5, 0.35, 1.4, 0.003], [-12, 0.8, 4, -0.002], [-15, 0.95, 10, 0.0012]]);
    { const [sz, y0, y1] = A.sky, W = A.skyW, H2 = y1 - y0, [gx, gy] = A.gap, gu = (gx - A.skyX + W / 2) / W, gv = (y1 - gy) / H2, base = (y1 - A.cloudBase) / H2;   // low storm ceiling: one cloud plane; a heavy dark billow mass above cloudBase, a pale band under it, a warm lit gap where the beam pours out
      const t = canvasTex(2048, Math.round(2048 * H2 / W), (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1e222a'); g.addColorStop(base, '#3a414d'); g.addColorStop(Math.min(0.97, base + 0.07), '#8f99a8'); g.addColorStop(1, '#a6afbb'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        const gx2 = gu * w, gy2 = gv * h, q0 = c.createRadialGradient(gx2, gy2, 0, gx2, gy2, 170); q0.addColorStop(0, 'rgba(255,244,214,1)'); q0.addColorStop(0.45, 'rgba(255,220,160,.95)'); q0.addColorStop(1, 'rgba(255,205,140,0)'); c.fillStyle = q0; c.fillRect(gx2 - 170, gy2 - 170, 340, 340);
        const DK = ['#2b303a', '#323844', '#272b34'], rows = 7, per = 34;
        for (let j = 0; j < rows; j++) for (let i = 0; i < per; i++) { const n = j * per + i, r = 46 + 62 * hh(n * 4.1 + 3), x = w * (i + hh(n * 1.3 + 2)) / per, y = base * h * (j + 0.35 + 0.5 * hh(n * 2.9 + 4)) / rows - (j === rows - 1 ? r * 0.35 : 0), d = Math.hypot((x - gx2) / 1.35, y - gy2);
          if (d < 62 + r * 0.85) continue; const warm = Math.max(0, Math.min(1, 1 - (d - r - 62) / 230)), ux = (gx2 - x) / (d * 1.35 || 1), uy = (gy2 - y) / (d || 1);
          c.save(); c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.clip(); c.fillStyle = pickC(DK, hh(n * 3.3)); c.fillRect(x - r, y - r, 2 * r, 2 * r);
          const q = c.createRadialGradient(x - 0.3 * r, y - 0.42 * r, 0, x - 0.3 * r, y - 0.42 * r, r * 1.15); q.addColorStop(0, 'rgba(118,128,146,.75)'); q.addColorStop(1, 'rgba(118,128,146,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r);
          const s = c.createLinearGradient(0, y, 0, y + r); s.addColorStop(0, 'rgba(10,12,16,0)'); s.addColorStop(1, 'rgba(10,12,16,.6)'); c.fillStyle = s; c.fillRect(x - r, y, 2 * r, r);
          if (warm > 0) { const px = x + ux * r * 0.85, py = y + uy * r * 0.85, k = c.createRadialGradient(px, py, 0, px, py, r * 0.95); k.addColorStop(0, `rgba(255,216,152,${0.85 * warm})`); k.addColorStop(1, 'rgba(255,216,152,0)'); c.fillStyle = k; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
          c.restore(); } });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); m.position.set(A.skyX, G + (y0 + y1) / 2, sz); m.renderOrder = -1; grp.add(m); }
    const fill = light('#8a9ab8', -3, 3.5, 4), rim = light('#7f8eb0', 2, 3, -4), front = light('#a9b4cc', 0.8, 2.4, 2.6), back = light('#9aa6c0', -0.6, 2.0, -1.4);
    return { frame(k2, n, M, t) { fill.intensity = 10 * k2; rim.intensity = 9 * k2; front.intensity = 9 * k2; back.intensity = 7 * k2; air.frame({ ...M, fog: M.fog ?? '#2a3038' }, 0, t); } };
  }
  function lam2(c) { return new THREE.MeshLambertMaterial({ color: c }); }
  // the hill (GOLGOTHA): dark rocky ground rising behind the cross foot, wet stones, dark grass tufts, a pale mist sheet behind the cross (silhouette), cold rim light, rain from the mood
  function makeGolgotha(grp) {
    const { G, speck, bx, light } = tools(grp), P = GOLGOTHA, V = voxels(grp), [cx, , cz] = P.cross;
    bx(speck('#3a3733', 93, 1500, 8, 10), -26, 26, -0.3, 0, -26, 26).castShadow = false;
    const ROCK = ['#45413c', '#3d3a35', '#4c4841', '#37342f', '#524d46'], GRASS = ['#3e4932', '#475238', '#36402c'], T = 0.25;
    const hill = (x, z) => { let y = z < P.hillZ ? 0.11 * Math.pow(P.hillZ - z, 1.25) : 0; y = Math.min(y, 3.2) * (1 - 0.25 * Math.min(1, Math.abs(x) / 12)); const d = Math.hypot(x - cx, z - cz); if (d < 0.9) y += P.mound * (1 - (d / 0.9) ** 2) * 2; return y; };
    for (let x = -13; x < 13; x += T) for (let z = -15; z < 2.5; z += T) { const r = hh(x * 11.3 + z * 5.9 + 3), y = hill(x + T / 2, z + T / 2) + 0.05 * hh(x * 3.7 + z * 8.3); if (y < 0.02) continue; V.add(x, x + T, -0.3, y, z, z + T, r > 0.8 ? pickC(GRASS, r) : pickC(ROCK, r)); }
    for (let i = 0; i < 40; i++) { const x = -8 + 16 * hh(i * 2.3 + 5), z = -12 + 13 * hh(i * 3.1 + 2); if (Math.abs(x - cx) < 1.2 && z > cz - 0.8) continue; const s = 0.1 + 0.25 * hh(i * 4.3), y = hill(x, z); V.add(x, x + s * 1.3, y, y + s * 0.8, z, z + s, pickC(ROCK, hh(i * 6.7) * 0.6 + 0.4)); }
    for (let i = 0; i < 60; i++) { const x = -6 + 12 * hh(i * 5.7 + 1), z = -9 + 11.5 * hh(i * 7.1 + 4); if (Math.abs(x) < 1.4 && z > -1.4) continue; const y = hill(x, z); for (let j = 0; j < 4; j++) { const q = i * 7 + j, px = x + 0.08 * (hh(q) - 0.5), pz = z + 0.08 * (hh(q + 1) - 0.5); V.add(px, px + 0.025, y, y + 0.05 + 0.07 * hh(q + 2), pz, pz + 0.025, pickC(GRASS, hh(q + 3))); } }
    V.finish();
    const mist = glowSheet(grp, { x: cx, y: 1.0, z: cz - 1.1, w: 6, h: 2.6, color: '#aab6d4', opacity: 0.5 });
    const sky = glowSheet(grp, { x: cx, y: 1.9, z: cz - 1.6, w: 5, h: 2.4, color: '#7c8cb8', opacity: 0.45, add: true });   // faint cold sky glow behind the crossbeam (QA D11)
    const air = winterAir(grp, 16, [[-7, 0.45, 2.8, 0.002], [-11.5, 0.8, 6, -0.0015]]);
    const rim = light('#a8b8e0', cx + 0.6, 2.6, cz - 2.2), fill = light('#8a96b8', -0.5, 2.6, 2.6), side = light('#8090b8', -3, 1.5, -1);
    return { frame(k2, n, M, t) { rim.intensity = 18 * k2; fill.intensity = 30 * k2; side.intensity = 12 * k2; mist.material.opacity = 0.62 + 0.06 * Math.sin(t * 0.6); sky.material.opacity = 0.6 + 0.04 * Math.sin(t * 0.4 + 1); air.frame({ ...M, fog: M.fog ?? '#1e2534' }, 0, t); } };
  }
  // stone cell (CELL): cutaway (no wall toward the lens), stone-block walls, the back wall close behind a stone bench, a high barred window on warm light, chains with wall rings,
  // flagstone floor with straw, a plank door with iron straps in the right wall, dark ceiling beams. Light: window glow + warm fill (K.beam adds the shaft and the warmth ramp).
  function makeStoneCell(grp) {
    const { G, canvasTex, speck, basic, bx, light } = tools(grp), C = CELL, X = C.x, B = C.back, F = C.front, H = C.h, T = 0.2, [wx0, wx1, wy0, wy1] = C.win;
    const stone = (base, seed) => { const t = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#1c1714'; c.fillRect(0, 0, w, h); for (let y = 0, row = 0; y < h; row++) { const bh = 44 + 26 * hh(row * 3.1 + seed); let x = -60 * hh(row + seed); while (x < w) { const bw = 70 + 70 * hh(x * 0.13 + row * 7 + seed), r = hh(x * 0.31 + row * 1.7 + seed); const k = 0.72 + 0.4 * r, b = new THREE.Color(base).multiplyScalar(k); c.fillStyle = `#${b.getHexString()}`; c.fillRect(x + 3, y + 3, bw - 6, bh - 6); for (let j = 0; j < 5; j++) { c.fillStyle = `rgba(0,0,0,${0.08 + 0.1 * hh(j + x + row)})`; c.fillRect(x + 6 + (bw - 20) * hh(j * 3 + x), y + 6 + (bh - 16) * hh(j * 5 + row), 6 + 10 * hh(j), 3); } x += bw; } y += bh; } });
      t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
    const wallT = stone('#6e6358', 1); wallT.repeat.set(2.2, 2); const wallM = new THREE.MeshLambertMaterial({ map: wallT }), sideT = stone('#665c52', 2); sideT.repeat.set(3, 2); const sideM = new THREE.MeshLambertMaterial({ map: sideT });
    const flagT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#211c18'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const r = hh(i * 7.1 + j * 3.3); c.fillStyle = `rgb(${84 + 30 * r | 0},${76 + 26 * r | 0},${66 + 22 * r | 0})`; c.fillRect(i * w / 6 + 4 + 4 * r, j * h / 6 + 4, w / 6 - 8 - 4 * r, h / 6 - 8); } }); flagT.wrapS = flagT.wrapT = THREE.RepeatWrapping; flagT.repeat.set(5, 5);
    bx(new THREE.MeshLambertMaterial({ map: flagT }), -X - T, X + T, -T, 0, B - T, F); bx('#241e19', -X - T, X + T, H, H + T, B - T, F); for (let z = B + 0.5; z < F; z += 1.0) bx('#2e241c', -X, X, H - 0.12, H, z - 0.07, z + 0.07);
    bx(wallM, -X, wx0, 0, H, B - T, B); bx(wallM, wx0, wx1, 0, wy0, B - T, B); bx(wallM, wx0, wx1, wy1, H, B - T, B);
    const [d0, d1, dh] = C.door, VD = 0.85;   // back-wall doorway (user round 2: Jesus stands in it, in warm light, behind the bench): a short stone vestibule, open barred door leaf
    bx(wallM, wx1, d0, 0, H, B - T, B); bx(wallM, d1, X, 0, H, B - T, B); bx(wallM, d0, d1, dh, H, B - T, B);
    bx(sideM, d0 - 0.12, d0, 0, dh + 0.1, B - T - VD, B - T); bx(sideM, d1, d1 + 0.12, 0, dh + 0.1, B - T - VD, B - T); bx(sideM, d0 - 0.12, d1 + 0.12, dh, dh + 0.12, B - T - VD, B - T);
    bx(new THREE.MeshLambertMaterial({ map: flagT }), d0 - 0.12, d1 + 0.12, -T, 0, B - T - VD, B - T); bx('#8a7458', d0 - 0.12, d1 + 0.12, 0, dh + 0.12, B - T - VD - 0.06, B - T - VD);
    bx('#3a2e24', d0, d0 + 0.03, 0, dh, B - T - 0.02, B - T + 0.02); bx('#3a2e24', d1 - 0.03, d1, 0, dh, B - T - 0.02, B - T + 0.02); bx('#3a2e24', d0, d1, dh - 0.03, dh, B - T - 0.02, B - T + 0.02);
    { const lx = d0 - 0.1; for (let i = 0; i < 5; i++) bx('#24201c', lx - 0.012, lx + 0.012, 0.02, dh - 0.06, B - T - 0.08 - i * 0.11, B - T - 0.06 - i * 0.11); bx('#24201c', lx - 0.012, lx + 0.012, 0.2, 0.24, B - T - 0.56, B - T - 0.06); bx('#24201c', lx - 0.012, lx + 0.012, dh - 0.3, dh - 0.26, B - T - 0.56, B - T - 0.06); }
    bx(sideM, -X - T, -X, 0, H, B - T, F); bx(sideM, X, X + T, 0, H, B - T, 0.7); bx(sideM, X, X + T, 0, H, 1.6, F); bx(sideM, X, X + T, 1.3, H, 0.7, 1.6);
    const pane = bx(basic('#ffe0a8'), wx0 - 0.1, wx1 + 0.1, wy0 - 0.1, wy1 + 0.1, B - T - 0.05, B - T - 0.04);   // the dawn outside: a flat warm panel
    for (let i = 1; i < 4; i++) { const x = wx0 + (wx1 - wx0) * i / 4; bx('#1a1614', x - 0.014, x + 0.014, wy0, wy1, B - T + 0.02, B - T + 0.05); } bx('#1a1614', wx0, wx1, (wy0 + wy1) / 2 - 0.012, (wy0 + wy1) / 2 + 0.012, B - T + 0.02, B - T + 0.05);
    bx('#4a4038', wx0 - 0.04, wx1 + 0.04, wy0 - 0.06, wy0, B - 0.02, B + 0.08);   // sill
    const [bz0, bz1] = C.bench, bh = C.benchH; for (let x = -2.2, i = 0; x < 2.2; x += 0.44, i++) bx(i % 2 ? '#5d544b' : '#665c52', x, x + 0.43, 0, bh, B, bz1 - 0.01 * (i % 3));   // stone bench (blocks)
    bx('#4f463e', -2.2, 2.2, bh, bh + 0.025, B, bz1 + 0.02);
    for (const x of [-1.0, 1.0, -1.9]) { bx('#2a2622', x - 0.05, x + 0.05, 1.05, 1.13, B, B + 0.03); for (let j = 0; j < 7; j++) { const y = 1.03 - j * 0.085; bx('#3a3532', x - (j % 2 ? 0.012 : 0.03), x + (j % 2 ? 0.012 : 0.03), y - 0.07, y, B + 0.02, B + 0.05 + (j % 2 ? 0.02 : 0)); } }   // chains
    bx(speck('#9a8250', 94, 500, 10, 1), -2.3, -1.2, 0, 0.02, 0.6, 1.5); bx(speck('#8a7448', 95, 500, 10, 1), 1.0, 2.2, 0, 0.02, -0.15, 0.9); bx(speck('#9a8250', 96, 400, 10, 1), -0.9, 0.9, 0, 0.012, bz1 + 0.05, bz1 + 0.5);   // straw
    const door = bx(new THREE.MeshLambertMaterial({ color: '#4a3424' }), X - 0.04, X, 0, 1.3, 0.7, 1.6); for (const y of [0.25, 1.0]) bx('#24201c', X - 0.06, X - 0.04, y, y + 0.06, 0.7, 1.6);
    bx('#ffffff', 0, 0.001, 0, 0.001, 0, 0.001).visible = false; void door;
    const vest = light('#ffd8a0', (C.door[0] + C.door[1]) / 2, 1.1, B - T - 0.35), win = light('#ffcf90', (wx0 + wx1) / 2, wy0 - 0.1, B + 0.5), front = light('#ffdcb0', 0.3, 1.9, 3.0), cold = light('#6f7f9c', 1.8, 1.6, 1.5);
    return { frame(k2, n, M, t) { const w = M.bulb ?? 1; win.intensity = 6 * k2 * w; vest.intensity = 2.2 * k2 * (0.6 + 0.4 * w); front.intensity = 4.5 * k2 * (0.5 + 0.5 * w); cold.intensity = 1.2 * k2; pane.material.color.set('#ffe0a8').multiplyScalar(0.7 + 0.35 * w); } };
  }
  const xsets = {}, XF = { school: schoolSets, living: livingSets, park: parkSets, farm: farmSets, plane: planeSets, printshop: printshopSets }; function XS(k) { return (xsets[k] ??= XF[k]({ THREE, tools, hh, jungleAir })); }
  let jrs; function JRS() { return (jrs ??= jerusalemSets({ THREE, tools, hh, jungleAir })); }
  const rooms = {};
  let hallDoorSet = () => {};
  function buildRoom(name) {
    const R = ROOMS[name], grp = new THREE.Group(), G = GROUND; stage.add(grp);
    if (R.make) return { grp, ...R.make(grp) };
    const box = (c, x0, x1, y0, y1, z0, z1) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), new THREE.MeshLambertMaterial({ color: c })); o.position.set((x0 + x1) / 2, G + (y0 + y1) / 2, (z0 + z1) / 2); o.castShadow = o.receiveShadow = true; grp.add(o); return o; };
    const T = 0.12, [wx0, wx1, wy0, wy1] = R.win, [dz0, dz1, dh] = R.door, X = R.x, B = R.back, F = R.front, H = R.h;
    box(R.floor, -X - T, X + T, -T, 0, B - T, F); box(R.ceil, -X - T, X + T, H, H + T, B - T, F);                          // floor, ceiling
    box(R.wall, -X, wx0, 0, H, B - T, B); box(R.wall, wx1, X, 0, H, B - T, B); box(R.wall, wx0, wx1, 0, wy0, B - T, B); box(R.wall, wx0, wx1, wy1, H, B - T, B);   // back wall around the window
    box(R.tile, -X, X, 0, 0.55, B - 0.005, B + 0.01);                                                                     // tiled band (back)
    box(R.wall, -X - T, -X, 0, H, B, F); box(R.tile, -X, -X + 0.01, 0, 0.55, B, F);                                          // left wall
    box(R.wall, X, X + T, 0, H, B, dz0); box(R.wall, X, X + T, 0, H, dz1, F); box(R.wall, X, X + T, dh, H, dz0, dz1); box(R.tile, X - 0.01, X, 0, 0.55, B, dz0); box(R.tile, X - 0.01, X, 0, 0.55, dz1, F);   // right wall with door gap
    box('#ffffff', wx0 - 0.05, wx1 + 0.05, wy0 - 0.05, wy0, B - T, B + 0.06); box('#ffffff', wx0 - 0.05, wx0, wy0, wy1, B - T, B + 0.03); box('#ffffff', wx1, wx1 + 0.05, wy0, wy1, B - T, B + 0.03); box('#ffffff', wx0 - 0.05, wx1 + 0.05, wy1, wy1 + 0.05, B - T, B + 0.03);   // window frame
    box('#ffffff', X - 0.03, X + 0.02, 0, dh + 0.05, dz0 - 0.05, dz0); box('#ffffff', X - 0.03, X + 0.02, 0, dh + 0.05, dz1, dz1 + 0.05); box('#ffffff', X - 0.03, X + 0.02, dh, dh + 0.05, dz0, dz1);     // door frame
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 10), new THREE.MeshBasicMaterial({ color: '#ffe2b0' })); bulb.position.set(R.lamp[0], G + R.lamp[1], R.lamp[2]); grp.add(bulb);
    box('#d9d4c8', R.lamp[0] - 0.13, R.lamp[0] + 0.13, R.lamp[1] + 0.04, H, R.lamp[2] - 0.13, R.lamp[2] + 0.13);                // lamp shade
    const mk = (c) => { const l = new THREE.PointLight(c, 0, 0, 2); l.userData.fjFixed = true; grp.add(l); return l; };
    const lamp = mk('#ffc98a'), fill = mk('#dfe8ff'); lamp.position.set(R.lamp[0], G + R.lamp[1] - 0.15, R.lamp[2] + 0.3); fill.position.set((wx0 + wx1) / 2, G + (wy0 + wy1) / 2, B + 0.6);
    return { grp, lamp, fill, bulb };
  }
  for (const s of spots) { const sp = spotOf(s); if (sp.room && !rooms[sp.room]) rooms[sp.room] = buildRoom(sp.room); }
  function roomFrame(sp, M, t) {
    for (const [n, r] of Object.entries(rooms)) r.grp.visible = n === sp.room;
    const r = rooms[sp.room]; if (!r) return; const k2 = sp.k * sp.k, n = env.night;
    if (r.frame) { r.frame(k2, n, M, t); return; }
    r.lamp.intensity = 6 * k2 * n; r.lamp.distance = 0; r.fill.intensity = 5 * k2 * (1 - n); r.bulb.material.color.set('#ffe2b0').multiplyScalar(0.6 + 0.9 * n);
  }

  // ---- per frame
  let curHour = null; const camPos = new THREE.Vector3(), m4 = new THREE.Matrix4();
  const runUps = (t, dt) => { for (const u of ups) { try { u.fn(u.frozen ? 0 : dt, t); } catch (e) { ctx.error(`update ${u.mod}`, e); } } };
  const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /** once per frame. t = seconds (uTime, water, flags, boats); cam = stage-local { pos, look, fov, roll }; o.spot = name | spot; o.mood = MOODS entry; o.hour overrides */
  function frame(t, cam, o = {}) {
    const sp = spotOf(o.spot), M = o.mood ?? MOODS.golden, h = o.hour ?? M.hour ?? HOUR_DEFAULT, dt = 1 / (S.fps || 30);
    place(sp); scaleLights(sp.k);
    // camera: stage-local -> world, same basis and roll as set.js camRec
    const P = toWorld(cam.pos), Lk = toWorld(cam.look), p = P.toArray(), lk = Lk.toArray();
    const fwd = norm([lk[0] - p[0], lk[1] - p[1], lk[2] - p[2]]); let right = norm(cross(fwd, [0, 1, 0])), up = cross(right, fwd);
    if (cam.roll) { const c = Math.cos(cam.roll), s = Math.sin(cam.roll); const r2 = right.map((v, i) => v * c + up[i] * s), u2 = up.map((v, i) => v * c - right[i] * s); right = r2; up = u2; }
    camera.position.copy(P); camera.quaternion.setFromRotationMatrix(m4.makeBasis(new THREE.Vector3(...right), new THREE.Vector3(...up), new THREE.Vector3(...fwd).negate()));
    if (camera.fov !== (cam.fov ?? 40)) { camera.fov = cam.fov ?? 40; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld(true); ctx.focus.copy(Lk); S.focus(lk);
    // hour: on a change, force the sky's environment re-bake now (with uTime 0, so the bake is a function of the hour alone)
    if (h !== curHour) { env.setHour(h + 12); env.setHour(h); curHour = h; env.uniforms.uTime.value = 0; if (skyUp) for (let i = 0; i < 7; i++) skyUp.fn(dt, 0); }
    env.uniforms.uTime.value = t;
    // settle: once with the camera 2 km up (resets vegetation LOD, cover streaming, shadow-size hysteresis), then for real
    camPos.copy(camera.position); camera.position.y += 2000; camera.updateMatrixWorld(true); runUps(t, dt);
    camera.position.copy(camPos); camera.updateMatrixWorld(true); runUps(t, dt);
    mats.update(env);
    for (const l of [...lights.all]) { lights.remove(l); lights.all.add(l); }                 // empty the light pool, then refill it from this focus only
    for (let i = 0; i < 8; i++) lights.update(1, ctx.focus, env);
    cap(sp); storm(M.rain ?? 0, t, sp);
    roomFrame(sp, M, t);
    ctx.detail.setScale(0); ctx.detail.update(camera); ctx.detail.setScale(1); ctx.detail.update(camera);
    renderer.toneMappingExposure = env.exposure * (M.fjExposure ?? 1); S.bloom.strength = env.bloom.strength; S.bloom.radius = env.bloom.radius; S.bloom.threshold = env.bloom.threshold;
    const gr = S.grade.uniforms; gr.uSat.value = (M.sat ?? 1.05) / 1.05; gr.uVig.value = Math.max(0, (M.vig ?? 0.18) - 0.18); gr.uGain.value.set(M.fjGain ?? '#ffffff');   // only the non-clock part of a mood (storm, dream)
    updateCardLight(); if (sp.room) { const n = env.night, R = ROOMS[sp.room] ?? {}, cc = M.card ?? R.card ?? [1, 0.86, 0.72]; cardLight.lerp(new THREE.Color(cc[0], cc[1], cc[2]).multiplyScalar(Math.min(R.cardLv ?? 0.78, 0.8 * env.bloom.threshold)), R.closed ? 1 : Math.max(n, R.cardMix ?? 0)); }   // indoors at night the card takes the warm lamp
    return { pos: p, look: lk, fov: camera.fov };
  }
  /** world ground y under (x, z): first surface below yTop (decks, bridges, quays; not the stage). For scouting new spots. */
  const ray = new THREE.Raycaster();
  function groundY(x, z, yTop = 60) { stage.visible = false; ray.set(new THREE.Vector3(x, yTop, z), new THREE.Vector3(0, -1, 0)); ray.far = yTop + 50; const hit = ray.intersectObjects(scene.children, true).find((h) => h.object.visible && !h.object.isSprite && h.object.material?.depthWrite !== false); stage.visible = true; return hit ? hit.point.y : L.heightAt(x, z); }
  return { fj: true, stage, frame, ctx, env, L, THREE, cardLight, groundY, errors, get k() { return stage.scale.x; }, spotOf, hallDoor: (open) => hallDoorSet(open) };
}
// Checked 2026-11-30: reels/_fjallbacka_set_test (A/B vs tools/shot.mjs within 0.1/255 mean per channel; keyframe = sequential frame).
// Checked 2026-12-01: winter sets asperenPrison / asperenPond (reels/_asperen_set_test, az -30..30); _fjallbacka_set_test s4_0010 and s6_0040 keyframes identical (0/255) after the change.

// set-farm.js: farm field set for the Fjällbacka adapter (spot `farmField`, ROOMS.farmField, 2026-12-13, eyes-on-the-post).
//   Two plowed fields side by side along the lens axis, a split-rail fence and gate between them at HERE: the plowman's field (x < 0) has dead-straight ridges and one
//   fresh dark hero furrow running to ONE tall post with a red rag at the far end (az 0, the tallest thing in the set); the neighbour's field (x > 0) has wiggly ridges and
//   missed strips. Grass headlands, a far hedge, a barn (right) and a farmhouse (left), voxel trees, patchwork hills in haze rings, a gradient sky with voxel clouds.
//   Mood key `harvest` (0..1): the plowman's ridges grow tall gold wheat, the neighbour's show patchy, short, mixed stalks, weeds and bare soil (between = growing).
// Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp) (bx, canvasTex, shade, basic, light) and hh. Layout constants: acting.mjs FARM, farmRowX.
// This file imports only acting.mjs and touches no browser global at top level: perf modules import plow() from it in node for the bake.
// Voxel build (SET_QUALITY_BAR.md): every surface is instanced blocks with tone jitter (one InstancedMesh per tone, Lambert, emissive = own tone at E0 x the mood's key).
// Proof: reels/_set_farm_proof (wide day, two-shot at the fence, low toward the post, overhead, harvest wide, az extremes).
import { FARM, farmRowX } from './acting.mjs';

/** Hand plow (push plow) as K.build parts [x, y, z, w, h, d, colour]: origin = the blade's ground point, plowing toward -z (the wheel leads), the T handle trails at +z
 *  (FARM.plowGrip = [0, 0.45, 0.56]: grip height and distance behind the blade). Chibi scale: grip at hip-to-chest height of a 1.0 m chibi. */
const IRON = '#55504c', STEEL = '#a4a6a8', WOOD = '#a8743e', WOOD2 = '#8c5c30', GRIP = '#6a4424', TURN = '#3e2a1a';
export const PLOW_PARTS = [
  [0, -0.01, -0.3, 0.04, 0.3, 0.12, IRON], [0, 0.08, -0.3, 0.04, 0.12, 0.3, IRON], [0, 0.03, -0.3, 0.041, 0.23, 0.23, IRON], [0, 0.125, -0.3, 0.08, 0.05, 0.05, '#c8c0b0'],   // wheel (voxel octagon) + hub
  [-0.035, 0.12, -0.2, 0.014, 0.03, 0.2, IRON], [0.035, 0.12, -0.2, 0.014, 0.03, 0.2, IRON], [0, 0.11, -0.04, 0.032, 0.035, 0.2, IRON],                                       // fork + beam
  [0, -0.03, 0.0, 0.026, 0.16, 0.04, STEEL], [0, -0.03, -0.045, 0.05, 0.035, 0.08, STEEL], [0.03, -0.01, 0.015, 0.02, 0.075, 0.1, STEEL],                                       // shank, share point, mouldboard
  [0.075, 0, 0.0, 0.07, 0.035, 0.15, TURN], [0.11, 0, 0.06, 0.05, 0.025, 0.08, '#4a3220'], [0.07, 0, 0.1, 0.04, 0.02, 0.05, TURN],                                                // the soil it turns
  ...Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [0, 0.1 + 0.32 * t, 0.04 + 0.49 * t, 0.04, 0.065, 0.075, i % 2 ? WOOD : WOOD2]; }),                         // stepped wooden shaft
  [0, 0.43, 0.56, 0.3, 0.035, 0.04, WOOD2], [-0.155, 0.425, 0.56, 0.06, 0.045, 0.05, GRIP], [0.155, 0.425, 0.56, 0.06, 0.045, 0.05, GRIP],                                       // T handle, grips
  [0, 0.25, 0.27, 0.022, 0.022, 0.14, IRON],                                                                                                                                     // brace
];
/** Place a hand plow: plow(K, { pos: FARM.plowStart, ry }) -> { obj, set({ pos, ry, show }) }. pos = blade ground point; ry (rad) 0 = plowing toward -z (the far post). Call set() each frame to move it. */
export function plow(K, { pos = FARM.plowStart, ry = 0, show = true } = {}) {
  const g = K.build({ pos, parts: PLOW_PARTS }).obj; g.traverse((o) => { if (o.material?.emissive) { o.material.emissive.copy(o.material.color); o.material.emissiveIntensity = 0.38; } });   // self-lit like the set voxels: reads against the low sun
  const api = { obj: g, set({ pos: p, ry: r, show: s = true } = {}) { if (p) g.position.set(p[0], p[1], p[2]); if (r != null) g.rotation.set(0, r, 0); g.visible = s; return api; } };
  return api.set({ pos, ry, show });
}

export function farmSets({ THREE, tools, hh }) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
  const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  /** voxel kit: add(colour, x, y0, z, w, h, d) with x, z = centre and y0 = bottom above ground; one InstancedMesh per tone; Lambert, emissive = own tone at E0 (glow(k) scales it) */
  function kit(grp, G, { E0 = 0.3, shadow = true, cast = shadow, fog = true } = {}) {
    const by = new Map(), mats = [], geo = new THREE.BoxGeometry(1, 1, 1), M4 = new THREE.Matrix4();
    return { mats,
      add(c, x, y0, z, w, h, d) { let L = by.get(c); if (!L) by.set(c, (L = [])); L.push(x, y0 + h / 2, z, w, h, d); },
      done() { for (const [c, L] of by) { const m = new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: E0, fog }), n = L.length / 6, im = new THREE.InstancedMesh(geo, m, n);
          for (let i = 0; i < n; i++) { M4.makeScale(L[i * 6 + 3], L[i * 6 + 4], L[i * 6 + 5]); M4.setPosition(L[i * 6], G + L[i * 6 + 1], L[i * 6 + 2]); im.setMatrixAt(i, M4); }
          im.instanceMatrix.needsUpdate = true; im.castShadow = cast; im.receiveShadow = shadow; im.frustumCulled = false; grp.add(im); m.userData.base = m.color.clone(); mats.push(m); } by.clear(); },
      glow(k) { for (const m of mats) m.emissiveIntensity = E0 * k; } };
  }

  // =============================================================================================================================
  function makeFarmField(grp) {
    const { G, canvasTex, shade, basic, light } = tools(grp), F = FARM;
    const V = kit(grp, G), FAR = kit(grp, G, { E0: 0.36, shadow: false }), CL = kit(grp, G, { E0: 0.85, shadow: false, fog: false });   // near voxels (shadows), hills + far (no shadows), clouds
    const tcache = {}, tones = (hex, n = 5, a = 0.86, b = 1.14) => (tcache[`${hex}${n}${a}${b}`] ??= Array.from({ length: n }, (_, i) => shade(hex, a + (b - a) * i / (n - 1))));
    const [PX0, PX1] = F.plowField, [NX0, NX1] = F.nbField, [FZ0, FZ1] = F.fieldZ, P = F.pitch, R0 = F.row0, NR = F.rows, FX = F.fence.x;
    const SOIL = ['#3a281b', '#412d1e', '#352418', '#46311f', '#3d2a1b'], RIDGE = ['#5b3e26', '#66472b', '#523822', '#6e4e2f', '#604229'], RIDGE2 = ['#6c4b2d', '#775433', '#634429', '#7f5b37'];
    const FRESH = ['#22160e', '#271a10', '#1e130c', '#2b1d12'], FRESH2 = ['#3a2616', '#432c1a', '#342214'], STONE = ['#8a857c', '#9a958a', '#7a756e', '#a8a296'];
    const GRASS = ['#48722e', '#507e36', '#40682a', '#58863c', '#4a7432'], GRASS2 = ['#5c8638', '#669240', '#547e34', '#6e9a46'], TUFT = ['#6a9a3e', '#7aa84a', '#5e8c38', '#88b456'];
    const FLOWER = ['#f4f0e2', '#f2d64a', '#c99ae0', '#f0a0b8', '#fff6c8'], LEAF = ['#2f5a2a', '#376632', '#40723a', '#4a8040', '#558a46', '#62984e'], BARK = ['#4a3a2c', '#54422f', '#403226'];
    const FENCEW = ['#8a7a64', '#7e6e58', '#968670', '#74644f', '#a09078'];

    // ---- sky: gradient dome (day / golden), sun halo, voxel clouds. Hides the host town at every az.
    const SKY = { day: [[0, '#2f6cc0'], [0.3, '#3f82d0'], [0.42, '#69a4de'], [0.475, '#a8cdec'], [0.497, '#dce9ef'], [0.52, '#b8ccaa'], [1, '#5a7a3a']],
      golden: [[0, '#3f5c94'], [0.3, '#6f86b6'], [0.4, '#b4a2b4'], [0.45, '#eab48e'], [0.485, '#fcd2a0'], [0.5, '#ffe4b4'], [0.52, '#d8b07a'], [1, '#7a6a3a']] };
    const SW = 1024, SH = 512, skyT = canvasTex(SW, SH, () => {}); let skyCur = '';
    const sky = new THREE.Mesh(new THREE.SphereGeometry(70, 48, 24), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false })); sky.position.y = G; sky.renderOrder = -3; grp.add(sky);
    const paintSky = (name) => { if (name === skyCur) return; skyCur = name; const c = skyT.image.getContext('2d'), g = c.createLinearGradient(0, 0, 0, SH); for (const [p, col] of SKY[name]) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, SW, SH); skyT.needsUpdate = true; };
    const radialT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.6)'); g.addColorStop(0.5, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const addM = (hex, a) => ({ map: radialT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: hex, fog: false, opacity: a });
    const halo = new THREE.Sprite(new THREE.SpriteMaterial(addM('#fff2d8', 0.5))); halo.position.set(16, G + 9, -52); halo.scale.set(30, 30, 1); halo.renderOrder = -2; grp.add(halo);
    const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial(addM('#fff6e0', 0.9))); sunDisc.position.set(16, G + 9, -52); sunDisc.scale.set(5, 5, 1); sunDisc.renderOrder = -2; grp.add(sunDisc);
    const cloud = (cx, cy, cz, s, sd) => { for (let j = 0; j < 7; j++) { const w = (2.2 + 2.6 * hh(sd + j * 1.7)) * s, x = cx + (hh(sd + j * 3.1) - 0.5) * 7 * s, y = cy + (j < 3 ? 0 : 0.9 * s * hh(sd + j)), d = (1.6 + 1.6 * hh(sd + j * 5.3)) * s;
      CL.add(j < 3 ? '#e6ecf2' : '#ffffff', x, y, cz + (hh(sd + j * 2.3) - 0.5) * 2 * s, w, (0.9 + 0.5 * hh(sd + j)) * s, d); } };
    for (let i = 0; i < 14; i++) { const a = (-0.66 + i * 0.1) * Math.PI / 2, r = 56 + 6 * hh(i * 3.3); cloud(Math.sin(a) * r, 6.5 + 9 * hh(i * 1.9), -Math.cos(a) * r, 0.6 + 0.45 * hh(i * 4.4), i * 11.3); }
    for (let i = 0; i < 4; i++) cloud(-30 + i * 20 + 6 * hh(i * 7.1), 28 + 5 * hh(i), -30 - 8 * hh(i * 2.2), 1.3, 90 + i * 7.7);
    for (let i = 0; i < 9; i++) { const a = (-0.42 + i * 0.105) + 0.05 * hh(i * 5.5), r = 50 + 8 * hh(i * 2.1); cloud(Math.sin(a) * r, 4.2 + 3.2 * i % 9 + 1.5 * hh(i * 1.3), -Math.cos(a) * r, 0.5 + 0.35 * hh(i * 6.6), 200 + i * 13.1); }
    for (let i = 0; i < 7; i++) { const a = -0.36 + i * 0.12 + 0.04 * hh(i * 3.5), r = 46 + 6 * hh(i * 4.1); cloud(Math.sin(a) * r, 13 + 9 * hh(i * 2.9), -Math.cos(a) * r, 0.75 + 0.4 * hh(i * 1.1), 300 + i * 9.7); }   // higher row over the corridor (low-angle shots)   // the band over the post (az 0 corridor)
    // haze sheets between the hill rows (aerial depth), coloured from mood.fog; transparent at the top
    const hazeT = canvasTex(4, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const sheets = [[-31, 0.22, 4], [-41, 0.36, 7], [-52, 0.5, 10]].map(([z, a, h], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(130, h), new THREE.MeshBasicMaterial({ map: hazeT, transparent: true, depthWrite: false, fog: false, opacity: a })); m.position.set(0, G + h / 2 - 0.3, z); m.renderOrder = -1 + i * 0.01; m.userData.a = a; grp.add(m); return m; });
    const sideSheets = [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(70, 7), new THREE.MeshBasicMaterial({ map: hazeT, transparent: true, depthWrite: false, fog: false, opacity: 0.32, side: THREE.DoubleSide })); m.rotation.y = Math.PI / 2; m.position.set(s * 27, G + 3.2, -12); m.renderOrder = -1; m.userData.a = 0.32; grp.add(m); return m; });

    // ---- ground: base plane, voxel meadow (fine at the headland and fence strip, coarse beyond), patchwork hills in a ring
    const base = new THREE.Mesh(new THREE.PlaneGeometry(160, 160).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#4c7232' })); base.position.y = G - 0.04; base.receiveShadow = true; grp.add(base);
    const inField = (x, z, m = 0) => z > FZ0 - m && z < FZ1 + m && ((x > PX0 - m && x < PX1 + m) || (x > NX0 - m && x < NX1 + m));
    const grass = (K, x, z, s, k = 1) => K.add(pick(hh(x * 1.3 + z * 2.9) < 0.3 ? GRASS2 : GRASS, hh(x * 7.3 + z * 3.1)), x, -0.07, z, s, 0.09 + 0.04 * hh(x * 1.7 + z * 9.3) * k, s);
    for (let x = -9 + 0.125; x < 9; x += 0.25) for (let z = FZ1 + 0.125; z < 10.5; z += 0.25) grass(V, x, z, 0.25);                                    // near headland (lens end)
    for (let x = -F.strip + 0.115; x < F.strip; x += 0.23) for (let z = FZ0 + 0.12; z < FZ1; z += 0.24) grass(V, x, z, 0.235);                             // fence strip
    for (let x = -24 + 0.25; x < 24; x += 0.5) for (let z = -30 + 0.25; z < 14; z += 0.5) { if (Math.abs(x) < 9 && z > FZ1) continue; if (Math.abs(x) < F.strip + 0.05 && z > FZ0 && z < FZ1) continue; if (inField(x, z, 0.24)) continue; grass(Math.hypot(x, z) < 14 ? V : FAR, x, z, 0.5, 1.4); }
    // field edges: a grass lip along the long sides and ends
    for (const [x0, x1] of [F.plowField, F.nbField]) { for (let z = FZ0; z < FZ1; z += 0.25) for (const x of [x0 - 0.12, x1 + 0.12]) grass(V, x, z + 0.125, 0.25, 2.2); for (let x = x0; x < x1; x += 0.25) for (const z of [FZ0 - 0.12, FZ1 + 0.12]) grass(V, x + 0.125, z, 0.25, 2.2); }
    // hills: patchwork columns rising outside the farm, highest far away; hedgerow lines and tiny trees on them
    const PATCH = [['#5f8c3c', '#689644', '#577f36'], ['#7a9a46', '#86a650', '#6e8e40'], ['#9aa458', '#a8b064', '#8e9850'], ['#4e7a36', '#56843c', '#486f32'], ['#b8a85c', '#c4b468', '#aa9a52']];
    const HB = 1.25, hillH = (x, z) => { const d = Math.hypot(x / 21, (z + 8) / 23), m = ss(1.0, 1.75, d); return m * (1.3 + 0.9 * Math.sin(x * 0.11 + 1.3) * Math.sin(z * 0.09 + 0.4) + 0.7 * Math.sin(x * 0.05 - z * 0.07) + 0.9 * ss(1.6, 2.6, d)) * (0.85 + 1.1 * ss(6, 30, Math.abs(x))); };
    for (let x = -66 + HB / 2; x < 66; x += HB) for (let z = -66 + HB / 2; z < 40; z += HB) { if (Math.hypot(x, z + 4) > 66) continue; const h = hillH(x, z); if (h < 0.12) continue; const pc = PATCH[Math.floor(hh(Math.floor(x / 7.5) * 3.1 + Math.floor(z / 6.25) * 7.7) * PATCH.length)];
      FAR.add(pick(pc, hh(x * 3.3 + z * 1.7)), x, -0.5, z, HB, h + 0.5, HB); }
    for (let i = 0; i < 70; i++) { const a = (i / 70) * Math.PI * 2 + 0.3 * hh(i * 9.1), r = 30 + 26 * hh(i * 2.7), x = Math.sin(a) * r * 0.95, z = -4 - Math.cos(a) * r; if (z > 10 || Math.abs(Math.atan2(x - FARM.farPost[0], -z)) < 0.2) continue; const h = hillH(x, z), s = 0.55 + 0.35 * hh(i);
      FAR.add(pick(BARK, hh(i)), x, h, z, 0.25 * s, 0.6 * s, 0.25 * s); FAR.add(pick(LEAF, hh(i * 3.1)), x, h + 0.5 * s, z, 1.1 * s, 0.55 * s, 1.1 * s); FAR.add(pick(LEAF.slice(1), hh(i * 5.1)), x + 0.1 * s, h + 1.0 * s, z, 0.85 * s, 0.45 * s, 0.85 * s); FAR.add(pick(LEAF.slice(3), hh(i * 7.1)), x - 0.05 * s, h + 1.4 * s, z, 0.5 * s, 0.35 * s, 0.5 * s); }
    for (let i = 0; i < 6; i++) { const z0 = -34 - i * 4.5, sx = -40 + 80 * hh(i * 1.3); for (let x = sx - 9; x < sx + 9; x += 0.9) FAR.add(pick(LEAF.slice(0, 3), hh(x + i)), x, hillH(x, z0) - 0.1, z0, 0.95, 0.45 + 0.25 * hh(x * 3 + i), 0.7); }

    // ---- soil: trough tiles between the ridges (tone jitter), straight ridges (plowman), wiggly ridges with missed strips (neighbour), the fresh hero furrow
    const segs = (fn) => { for (let z = FZ1; z > FZ0 + 1e-6;) { const L = z > -9 ? 0.24 : 0.48, z0 = Math.max(FZ0, z - L); fn(z0, z, (z0 + z) / 2, z - z0); z = z0; } };
    for (const [x0, x1, sd] of [[PX0, PX1, 1], [NX0, NX1, 2]]) segs((z0, z1, zc, L) => { const n = Math.round((x1 - x0) / 0.34), w = (x1 - x0) / n; for (let i = 0; i < n; i++) V.add(pick(SOIL, hh(i * 7.7 + zc * 3.3 + sd)), x0 + (i + 0.5) * w, -0.08, zc, w + 0.004, 0.09 + 0.012 * hh(i + zc * 5.1), L + 0.004); });
    const ridge = (x, zc, L, sd, k = 1, T1 = RIDGE, T2 = RIDGE2) => { const j = hh(sd); V.add(pick(T1, j), x, -0.01, zc, 0.24, 0.07 + 0.015 * hh(sd + 1) * k, L - 0.006); V.add(pick(T2, hh(sd + 2)), x + 0.012 * (hh(sd + 3) - 0.5), 0.06, zc, 0.13, 0.04 + 0.02 * hh(sd + 4) * k, L - 0.01); };
    const HERO = 1;   // the hero furrow is plowman row 1 (x = FARM.plowStart[0])
    for (let i = 0; i < NR; i++) { const x = -(R0 + i * P); segs((z0, z1, zc, L) => { if (i === HERO) { V.add(pick(FRESH, hh(zc * 3.7)), x, -0.01, zc, 0.26, 0.06, L - 0.004); V.add(pick(FRESH2, hh(zc * 5.3 + 1)), x, 0.05, zc, 0.15, 0.05, L - 0.006); }
      else ridge(x, zc, L, i * 13.7 + zc * 3.1); }); }
    const missed = (i, z) => hh(Math.floor(z / 1.4) * 3.7 + i * 1.9) < 0.07;   // a few unplowed lumps in the neighbour's rows
    for (let i = 0; i < NR; i++) segs((z0, z1, zc, L) => { const x = farmRowX(i, zc); if (x > NX1 - 0.1) return; if (missed(i, zc)) { V.add(pick(GRASS, hh(zc + i)), x, -0.02, zc, 0.24, 0.09, L); if (hh(zc * 9 + i) < 0.5) V.add(pick(TUFT, hh(zc * 3 + i)), x, 0.07, zc, 0.06, 0.12, 0.06); return; }
      ridge(x, zc, L, i * 17.3 + zc * 2.3 + 50, 1.6); });
    // clods and stones on both fields; turned clods along the hero furrow
    for (let i = 0; i < 1500; i++) { const nb = hh(i * 1.31) < 0.5, z = FZ1 - 0.1 - (FZ1 - FZ0 - 0.2) * hh(i * 2.71) ** 1.6, x = nb ? NX0 + 0.05 + (NX1 - NX0 - 0.1) * hh(i * 3.97) : PX0 + 0.05 + (PX1 - PX0 - 0.1) * hh(i * 3.97);
      const st = hh(i * 5.3) < 0.16, s = (st ? 0.04 : 0.03) + 0.04 * hh(i * 7.1); V.add(st ? pick(STONE, hh(i * 1.7)) : pick(RIDGE2, hh(i * 1.9)), x, 0.02 + 0.04 * hh(i * 4.4), z, s, s * 0.7, s * (0.8 + 0.4 * hh(i))); }
    for (let i = 0; i < 260; i++) { const z = FZ1 - (FZ1 - FZ0) * hh(i * 2.3) ** 1.4, s = 0.035 + 0.035 * hh(i * 5.1), x = F.plowStart[0] + (hh(i * 3.9) < 0.5 ? -1 : 1) * (0.1 + 0.05 * hh(i * 7.7)); V.add(pick(FRESH2, hh(i)), x, 0.03, z, s, s * 0.8, s); }
    // weeds and tufts along the neighbour's rows (more of them: he looks around, not at the rows), a few on the plowman's edges
    for (let i = 0; i < 220; i++) { const ri = Math.floor(hh(i * 1.7) * NR), z = FZ1 - 0.2 - (FZ1 - FZ0 - 0.4) * hh(i * 3.3) ** 1.3, x = farmRowX(ri, z) + P / 2, c = pick(TUFT, hh(i * 2.9)); if (x > NX1 - 0.1) continue;
      for (let j = 0; j < 3; j++) V.add(c, x + 0.03 * (j - 1), -0.01, z + 0.02 * (hh(i + j) - 0.5), 0.028, 0.08 + 0.07 * hh(i * 4.1 + j), 0.028); }
    for (let i = 0; i < 1400; i++) { const x = (hh(i * 4.3 + 0.5) - 0.5) * 2 * (F.strip - 0.03), z = FZ0 + (FZ1 - FZ0) * hh(i * 6.7 + 0.2) ** 0.8, c = pick(TUFT, hh(i * 3.9)), hg = 0.05 + 0.11 * hh(i * 8.1); if (Math.abs(x - FX) < 0.07) continue; V.add(c, x, 0.0, z, 0.03, hg, 0.03); if (hh(i * 2.2) < 0.5) V.add(c, x + 0.025, 0.0, z - 0.02, 0.025, hg * 0.6, 0.025); }
    // headland + fence strip clutter: tufts, wildflowers, stones (foreground for wides)
    for (let i = 0; i < 900; i++) { const strip = hh(i * 1.9) < 0.3, x = strip ? (hh(i * 2.3) - 0.5) * 2 * (F.strip - 0.04) : (hh(i * 2.3) - 0.5) * 17, z = strip ? FZ0 + (FZ1 - FZ0) * hh(i * 3.7) : FZ1 + 0.25 + 5.8 * hh(i * 3.7);
      if (strip && Math.abs(x - FX) < 0.08) continue; const r = hh(i * 7.7);
      if (r < 0.16) { V.add(pick(FLOWER, hh(i * 4.1)), x, 0.07 + 0.05 * hh(i), z, 0.04, 0.04, 0.04); V.add(pick(TUFT, hh(i * 5.3)), x, 0.01, z, 0.018, 0.07 + 0.05 * hh(i), 0.018); }
      else if (r < 0.2) V.add(pick(STONE, hh(i * 6.1)), x, -0.02, z, 0.08 + 0.06 * hh(i), 0.06, 0.07 + 0.05 * hh(i * 2));
      else { const c = pick(TUFT, hh(i * 2.9)), hgt = 0.08 + 0.12 * hh(i * 4.1); V.add(c, x, 0.0, z, 0.035, hgt, 0.035); V.add(c, x + 0.03, 0.0, z + 0.01, 0.03, hgt * 0.7, 0.03); } }
    for (const [x, z, n] of [[-2.6, 6.9, 9], [3.1, 7.4, 11], [-4.8, 8.6, 8], [1.6, 9.2, 7], [5.2, 6.2, 8], [-6.4, 5.6, 9]]) for (let j = 0; j < n; j++) { const a = j * 2.39, r = 0.12 * Math.sqrt(j), hgt = 0.22 + 0.2 * hh(x + j * 1.3);   // tall grass clumps: lens-side framing
      V.add(pick(TUFT, hh(x * 3 + j)), x + Math.cos(a) * r, 0.0, z + Math.sin(a) * r, 0.05, hgt, 0.05); if (j % 3 === 0) V.add(pick(FLOWER.slice(1, 3), hh(z + j)), x + Math.cos(a) * r, hgt, z + Math.sin(a) * r, 0.045, 0.045, 0.045); }

    // ---- fence: posts every pitch (two stacked blocks + cap), two rails in short jittered lengths, the gate opening with taller gate posts
    const FE = F.fence, [GZ0, GZ1] = F.gate.z, inGate = (z) => z > GZ0 + 0.05 && z < GZ1 - 0.05;
    const fpost = (z, hgt, s = 1) => { V.add(pick(FENCEW, hh(z * 3.1)), FX, -0.02, z, 0.075 * s, hgt * 0.55, 0.075 * s); V.add(pick(FENCEW, hh(z * 5.7)), FX + 0.004 * (hh(z) - 0.5), hgt * 0.53 - 0.02, z, 0.07 * s, hgt * 0.47 + 0.02, 0.07 * s); V.add('#5e5244', FX, hgt, z, 0.085 * s, 0.025, 0.085 * s); };
    for (let z = FE.z[1]; z > FE.z[0] - 0.01; z -= FE.pitch) if (!inGate(z) && Math.abs(z - GZ0) > 0.2 && Math.abs(z - GZ1) > 0.2) fpost(z, FE.h + 0.04);
    fpost(GZ0, F.gate.h + 0.14, 1.35); fpost(GZ1, F.gate.h + 0.14, 1.35);
    for (const ry of [0.19, FE.h - 0.07]) for (let z = FE.z[0]; z < FE.z[1] - 1e-6; z += 0.3) { const zc = z + 0.15; if (inGate(zc)) continue; V.add(pick(FENCEW, hh(zc * 2.3 + ry)), FX + 0.042 * (ry > 0.3 ? 1 : -1), ry + 0.008 * Math.sin(zc * 2.1 + ry * 9), zc, 0.032, 0.045, 0.3); }
    // gate leaf: planks, stiles, stepped diagonal brace, latch; hinged at the near gate post, swung 24 deg toward the neighbour side
    const gateG = new THREE.Group(); gateG.position.set(FX, G, GZ1 - 0.06); gateG.rotation.y = -0.42; grp.add(gateG);
    const GK = kit(gateG, 0), GL = GZ1 - GZ0 - 0.14;
    for (const y of [0.1, 0.24, 0.38]) GK.add(pick(FENCEW, hh(y * 7)), 0, y, -GL / 2, 0.03, 0.06, GL);
    for (const z of [-0.03, -GL + 0.03]) GK.add(FENCEW[3], 0, 0.04, z, 0.04, 0.42, 0.05);
    for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7; GK.add(FENCEW[1], 0.018, 0.09 + 0.3 * t, -0.06 - (GL - 0.12) * t, 0.026, 0.07, (GL - 0.12) / 7 + 0.02); }
    GK.add('#2a2622', 0, 0.3, -GL + 0.005, 0.05, 0.04, 0.03); GK.done();
    // ---- the far post: the tallest thing in the set, stacked weathered blocks, white band and a red rag at the top, a stone cairn at its foot
    const [PPX, , PPZ] = F.farPost, PH = F.postH, PW = 0.2;
    for (let y = 0, i = 0; y < PH - 1e-6; y += 0.24, i++) { const hgt = Math.min(0.24, PH - y); V.add(i % 2 ? '#6e5a44' : '#7a654c', PPX + 0.008 * (hh(i * 3.1) - 0.5), y, PPZ + 0.008 * (hh(i * 5.3) - 0.5), PW - 0.01 * hh(i), hgt, PW - 0.01 * hh(i * 2)); }
    V.add('#f2eee2', PPX, PH - 0.62, PPZ, PW + 0.012, 0.18, PW + 0.012); V.add('#5a4836', PPX, PH, PPZ, PW + 0.04, 0.05, PW + 0.04);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.16 + 0.1 * hh(i); V.add(pick(STONE, hh(i * 1.7)), PPX + Math.cos(a) * r, -0.02, PPZ + Math.sin(a) * r, 0.12 + 0.05 * hh(i), 0.08 + 0.06 * hh(i * 2), 0.11); }
    const ragG = new THREE.Group(); ragG.position.set(PPX + PW / 2, G + PH - 0.3, PPZ); grp.add(ragG); const RK = kit(ragG, 0, { E0: 0.45 });
    RK.add('#a82a22', -0.02, 0.04, 0, 0.05, 0.14, PW + 0.02);
    const rag0 = [], rag = [0, 1, 2, 3, 4].map((i) => { const g = new THREE.Group(); g.position.set(i ? 0.12 : 0.02, 0, 0); (i ? rag0[i - 1] : ragG).add(g); rag0.push(g); const k = kit(g, 0, { E0: 0.45 }); k.add(i % 2 ? '#d23c2e' : '#bf3328', 0.06, 0.0 - i * 0.014, 0, 0.12, 0.17 - i * 0.022, 0.024); k.done(); return g; });
    RK.done();

    // ---- far hedge with gaps, a farm track beyond it, the field ends
    for (let x = -24; x < 24; x += 0.2) { if (hh(Math.floor(x / 2.2) * 5.1) < 0.18) continue; for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) { const j = hh(x * 3.7 + r * 5.1 + q);
      if (r === 2 && j < 0.4) continue; (Math.abs(x) < 12 ? V : FAR).add(pick(LEAF, clamp(Math.floor(r * 1.6 + j * 2.2), 0, 5) / 6 + 0.01), x + 0.1, r * 0.17, F.hedgeZ - q * 0.2 + 0.04 * (j - 0.5), 0.21, 0.18 + 0.06 * j, 0.22); } }
    for (let x = -24; x < 24; x += 0.5) FAR.add(pick(['#a08a64', '#968058', '#aa9470'], hh(x * 1.9)), x + 0.25, -0.06, F.hedgeZ - 1.1, 0.5, 0.075, 0.9);

    // ---- voxel trees: stacked bark, grid-snapped leaf shell (dark below, light on top). Kept under 2.4 m: the post stays the tallest thing.
    function leaves(K, cx, cy, cz, rx, ry, g, sd) { const nx = Math.ceil(rx / g) + 1, ny = Math.ceil(ry / g) + 1;
      for (let ix = -nx; ix <= nx; ix++) for (let iy = -ny; iy <= ny; iy++) for (let iz = -nx; iz <= nx; iz++) { const x = ix * g, y = iy * g, z = iz * g, d = Math.hypot(x / rx, y / ry, z / rx), q = sd + ix * 7.13 + iy * 13.37 + iz * 3.71;
        if (d > 1 + 0.2 * (hh(q) - 0.5) || d < 0.5 || hh(q + 1) < 0.08) continue; K.add(LEAF[clamp(Math.floor((y / ry * 0.5 + 0.5) * 3.6 + hh(q + 4) * 2.4), 0, 5)], cx + x, cy + y - g / 2, cz + z, g, g, g); } }
    for (const [tx, tz, s] of F.trees) { const sd = tx * 3.3 + tz * 7.1, K = Math.hypot(tx, tz) < 16 ? V : FAR;
      for (let i = 0; i < 6; i++) K.add(pick(BARK, hh(sd + i * 1.7)), tx + 0.025 * s * Math.sin(i * 1.3 + sd), i * 0.19 * s, tz + 0.025 * s * Math.cos(i * 1.7 + sd), (0.22 - 0.014 * i) * s, 0.195 * s, (0.22 - 0.014 * i) * s);
      for (let i = 0; i < 3; i++) { const a = sd + i * 2.1; K.add(BARK[i % 3], tx + Math.cos(a) * 0.12 * s, 0, tz + Math.sin(a) * 0.12 * s, 0.1 * s, 0.1 * s, 0.1 * s); }
      leaves(K, tx, 1.62 * s, tz, 0.82 * s, 0.62 * s, 0.17 * s, sd); }

    // ---- barn (neighbour side, right) and farmhouse (left): plank / plaster blocks, stepped roofs, doors, windows. Ridges under 2.4 m.
    function building(cx, cz, w, d, wallH, roofH, WALL, ROOF, trim, door, sd) {
      const bs = 0.2, x0 = cx - w / 2, z0 = cz - d / 2;
      for (let y = 0, r = 0; y < wallH - 1e-6; y += bs, r++) { for (let x = x0; x < x0 + w - 1e-6; x += bs) for (const z of [z0, z0 + d]) { const xc = x + bs / 2, isDoor = z > cz && Math.abs(xc - (cx + door)) < 0.3 && y < 1.0, win = z > cz && Math.abs(xc - (cx - door)) < 0.2 && y > 0.5 && y < 0.95;
          if (isDoor) continue; if (win) { V.add('#2a3240', xc, y, z, bs, bs, 0.12); continue; } V.add(pick(WALL, hh(xc * 3.1 + y * 7.7 + z + sd)), xc, y, z + 0.02 * (hh(xc + y * 3) - 0.5), bs, bs, 0.16); }
        for (let z = z0 + bs; z < z0 + d - 1e-6; z += bs) for (const x of [x0 + bs / 2, x0 + w - bs / 2]) V.add(pick(WALL, hh(z * 3.1 + y * 7.7 + x + sd)), x, y, z + bs / 2, 0.16, bs, bs); }
      for (const s of [-1, 1]) V.add(trim, cx + door + s * 0.32, 0, z0 + d + 0.02, 0.06, 1.06, 0.06); V.add(trim, cx + door, 1.0, z0 + d + 0.02, 0.7, 0.06, 0.06); V.add('#2a1e16', cx + door, 0, z0 + d - 0.04, 0.56, 1.0, 0.04);
      V.add(trim, cx - door, 0.44, z0 + d + 0.04, 0.5, 0.05, 0.1);
      const steps = Math.round(roofH / 0.12); for (let i = 0; i < steps; i++) { const t = i / steps, half = (w / 2 + 0.18) * (1 - t); V.add(pick(ROOF, hh(i * 3.3 + sd)), cx, wallH + i * 0.12, cz, half * 2, 0.12, d + 0.3);
        V.add(pick(WALL, hh(i * 5.1 + sd)), cx, wallH + i * 0.12, z0 + d + 0.02, Math.max(0.1, half * 2 - 0.5), 0.12, 0.08); V.add(pick(WALL, hh(i * 6.1 + sd)), cx, wallH + i * 0.12, z0 - 0.02, Math.max(0.1, half * 2 - 0.5), 0.12, 0.08); }
      V.add(shade(ROOF[0], 0.8), cx, wallH + roofH, cz, 0.16, 0.06, d + 0.34); }
    const [BXc, , BZc] = F.barn; building(BXc, BZc, 2.4, 2.0, 1.3, 0.9, tones('#8a3a2c'), tones('#4a4440', 4), '#e8e0d0', -0.4, 3);
    for (let i = 0; i < 4; i++) V.add(i % 2 ? '#e6c46a' : '#d8b458', BXc - 1.45, i * 0.22, BZc + 0.6 + 0.1 * (i % 2), 0.42, 0.22, 0.3);   // hay bales stacked at the barn side
    const [HXc, , HZc] = F.house; building(HXc, HZc, 2.2, 1.8, 1.25, 0.85, tones('#e6dcc6'), tones('#a24a32', 4), '#5a4032', 0.45, 7);
    V.add('#7a6a5c', HXc + 0.6, 1.6, HZc - 0.3, 0.22, 0.75, 0.22); V.add('#5a4a40', HXc + 0.6, 2.35, HZc - 0.3, 0.28, 0.05, 0.28);   // chimney
    for (let x = HXc - 1.6; x < HXc + 1.8; x += 0.5) { V.add(FENCEW[0], x, 0, HZc + 1.6, 0.06, 0.38, 0.06); } V.add(FENCEW[2], HXc + 0.1, 0.28, HZc + 1.6, 3.4, 0.035, 0.03);   // garden picket
    for (let i = 0; i < 40; i++) { const x = HXc - 1.4 + 3 * hh(i * 2.1), z = HZc + 1.1 + 0.4 * hh(i * 3.3); V.add(pick(FLOWER, hh(i * 4.4)), x, 0.1 + 0.08 * hh(i), z, 0.06, 0.06, 0.06); V.add(pick(LEAF.slice(2), hh(i)), x, 0, z, 0.08, 0.1, 0.08); }

    // ---- by the gate (midground behind the two-shot): hay bales, seed sack, bucket, milk can; a water trough on the neighbour side
    const HAY = ['#e2c068', '#d6b25a', '#ecca74', '#c8a450'];
    for (const [x, y, z] of [[0.27, 0, -3.35], [0.27, 0, -3.82], [0.27, 0.24, -3.58]]) { V.add(pick(HAY, hh(z * 3 + y)), x, y, z, 0.27, 0.24, 0.42); V.add('#9a7a3a', x + 0.137, y + 0.08, z, 0.006, 0.02, 0.42); V.add('#9a7a3a', x + 0.137, y + 0.16, z, 0.006, 0.02, 0.42); for (let j = 0; j < 5; j++) V.add(pick(HAY, hh(j + z)), x + 0.08 * (hh(j * 3 + z) - 0.5), y + 0.24, z - 0.18 + 0.09 * j, 0.05, 0.015, 0.07); }   // hay bales on the neighbour's side of the fence strip
    { const sx = -0.27, sz = -3.1; V.add('#c8b088', sx, 0, sz, 0.16, 0.22, 0.2); V.add('#b89c74', sx, 0.22, sz, 0.12, 0.05, 0.15); V.add('#8a6a42', sx, 0.27, sz, 0.06, 0.03, 0.06); V.add('#d8c49c', sx - 0.081, 0.08, sz + 0.03, 0.004, 0.06, 0.08);   // seed sack (fence strip, plowman side)
      V.add('#6a5038', sx, 0, sz - 0.36, 0.15, 0.15, 0.15); V.add('#4a3a2c', sx, 0.05, sz - 0.36, 0.16, 0.02, 0.16); V.add('#3a3634', sx, 0.15, sz - 0.36, 0.01, 0.08, 0.12);   // bucket + handle
      V.add('#b8bcc0', sx, 0, sz + 0.3, 0.13, 0.22, 0.13); V.add('#9a9ea2', sx, 0.22, sz + 0.3, 0.08, 0.06, 0.08); V.add('#c8ccd0', sx, 0.28, sz + 0.3, 0.1, 0.02, 0.1); }   // milk can
    { const tx = 0.27, tz = -5.6; V.add('#6a5a48', tx, 0, tz, 0.3, 0.2, 0.9); V.add('#4a8aa8', tx, 0.19, tz, 0.22, 0.02, 0.8); }   // water trough on the fence strip

    V.done(); FAR.done(); CL.done();

    // ---- harvest (mood.harvest 0..1): a group grown from the ground (scale.y = harvest): tall gold wheat on the plowman's ridges, patchy stalks + weeds on the neighbour's
    const harvG = new THREE.Group(); harvG.position.y = G; grp.add(harvG); const HV = kit(harvG, 0, { E0: 0.34 }), HF = kit(harvG, 0, { E0: 0.4, shadow: false });
    const WHEAT = ['#d8a63a', '#e2b448', '#cc9a32', '#e8c05a', '#d4a03c'], HEAD = ['#c8902a', '#d49c34', '#b8822a', '#dcaa40'], DRY = ['#b8a070', '#a89060', '#c4ac7a'], SICK = ['#8a9a4a', '#9aa456', '#7e8c42'];
    for (let i = 0; i < NR; i++) { const x0 = -(R0 + i * P);
      for (let z = FZ1 - 0.04; z > FZ0; z -= z > -8 ? 0.055 : 0.2) { const near = z > -8, sd = i * 31.7 + z * 17.3;
        if (near) for (const dx of [-0.045, 0.045]) { const x = x0 + dx + 0.02 * (hh(sd + dx) - 0.5), hgt = 0.4 + 0.1 * hh(sd + dx * 9), zz = z + (dx > 0 ? 0.027 : 0); HV.add(pick(WHEAT, hh(sd + dx * 3)), x, 0.05, zz, 0.018, hgt, 0.018);
          HV.add(pick(HEAD, hh(sd * 1.3 + dx)), x + 0.006, 0.05 + hgt, zz, 0.034, 0.085, 0.034); if (hh(sd * 2.1 + dx) < 0.3) HV.add(pick(WHEAT, hh(sd + 7)), x + 0.03, 0.12 + 0.15 * hh(sd), zz, 0.05, 0.012, 0.012); }
        else { const hgt = 0.42 + 0.08 * hh(sd); HF.add(pick(WHEAT, hh(sd)), x0, 0.05, z - 0.1, 0.16, hgt, 0.19); HF.add(pick(HEAD, hh(sd + 1)), x0 + 0.01 * (hh(sd + 2) - 0.5), 0.05 + hgt, z - 0.1, 0.15, 0.08, 0.18); } } }
    for (let i = 0; i < NR; i++) for (let z = FZ1 - 0.05; z > FZ0; z -= z > -8 ? 0.11 : 0.3) { const sd = i * 23.1 + z * 11.7, x = farmRowX(i, z), patch = hh(Math.floor(z / 1.1) * 5.3 + i * 2.7); if (x > NX1 - 0.1) continue;
      if (patch < 0.55 || hh(sd) < 0.45) { if (hh(sd * 3.3) < 0.12) HV.add(pick(SICK, hh(sd)), x, 0.04, z, 0.12, 0.05 + 0.06 * hh(sd + 1), 0.1); continue; }   // bare soil, now and then a weed clump
      const hgt = 0.14 + 0.22 * hh(sd + 2), T = hh(sd + 3) < 0.45 ? SICK : hh(sd + 3) < 0.75 ? DRY : WHEAT, lean = 0.04 * (hh(sd + 4) - 0.5);
      HV.add(pick(T, hh(sd + 5)), x + lean, 0.05, z, 0.02, hgt, 0.02); if (hh(sd + 6) < 0.6) HV.add(pick(T === SICK ? DRY : HEAD, hh(sd + 7)), x + lean * 2, 0.05 + hgt, z, 0.03, 0.05, 0.03); }
    HV.done(); HF.done();

    // ---- lights: a warm key from the sun side, a cool sky fill from the lens side, a low bounce on the two-shot; all well clear of any block
    const key = light('#fff0d6', 9, 14, -10), fill = light('#cfe0f4', -3, 6, 9), bounce = light('#ffe2b8', 0, 1.6, 2.6);
    const fogC = new THREE.Color(), hz = new THREE.Color(), soilK = new THREE.Color();
    return { frame(k2, n, M, t) {
      const kk = clamp(M.key ?? 1), gold = 1 - ss(0.82, 0.98, kk), hv = clamp(M.harvest ?? 0);
      paintSky(kk > 0.9 ? 'day' : 'golden');
      V.glow(0.62 + 0.3 * kk); FAR.glow(0.8 + 0.3 * kk); CL.glow(1); HV.glow(0.85 + 0.3 * kk); HF.glow(0.85 + 0.3 * kk);
      for (const m of CL.mats) { const under = m.userData.base.r < 0.95; m.color.copy(m.userData.base).lerp(hz.set(under ? '#a07e98' : '#ffd6a0'), 0.85 * gold); m.emissive.copy(m.color); }
      key.intensity = 60 * k2 * (0.5 + 0.5 * kk); fill.intensity = 14 * k2 * (0.4 + 0.6 * kk); bounce.intensity = 2.2 * k2;
      key.color.set('#fff0d6').lerp(hz.set('#ffb468'), gold);
      fogC.set(M.fog ?? '#c9dcea'); for (const m of [...sheets, ...sideSheets]) { m.material.color.copy(fogC); m.material.opacity = m.userData.a * (0.85 + 0.3 * gold); }
      halo.material.color.set(gold > 0.5 ? '#ffc070' : '#fff2d8'); halo.material.opacity = 0.35 + 0.35 * gold; sunDisc.material.opacity = 0.6 + 0.3 * gold;
      const sy = 9 - 5.2 * gold, sx = 16 - 9 * gold; halo.position.set(sx, G + sy, -52 - 6 * gold); sunDisc.position.copy(halo.position);
      harvG.visible = hv > 0.02; harvG.scale.y = Math.max(0.02, hv);
      // the rag flutters (closed form in t): each strip bends a little more than the one before
      rag.forEach((g, i) => { g.rotation.y = 0.22 * Math.sin(t * 5.1 - i * 0.9) + 0.1 * Math.sin(t * 8.3 + i); g.rotation.z = -0.08 - 0.05 * Math.sin(t * 3.7 - i * 0.7); });
      void soilK; void n; void basic; } };
  }
  return { makeFarmField };
}

// @reel prize-third-place
// set-babylon.js: King Belshazzar's banquet hall at night (spot babylonHall, room babylonHall, 2026-12-22, prize-third-place). Proof: reels/_set_ptp_hall_proof.
//   Deep lapis glazed brick with gold rosettes and striding gold lions, a bare cream plaster panel with a gold lampstand, an arched window on night hills with campfires, red and gold hangings,
//   cedar beams, a cedar gallery above the wall with more rows of feasting guests in warm haze, through columns with long tables down both sides, two near tables, the king's table, an inlaid floor.
// HOW TO USE
//   export const SET = 'fjallbacka', SPOT = 'babylonHall', mood = (f) => hallMood('hallParty');
//   import { HALL, hallMood } from '../../../library/assets/voxel-chibi/set-babylon.js';     cam = () => HALL.cams.hook    or orbit(HALL.cams.hook.at, { ...HALL.cams.hook, az: 8 })
//   mood keys (give them to hallMood, which also dims the grade and the cards; moodMix drops them):
//     torch 0..1  level of every fire (default 1)
//     out   0..1  the fires gutter out one by one, far end first, each with a last flare and a smoke wisp; 1 = dark blue hall, still readable
//     table 0|1   0 = king's table, benches, near tables and near clutter gone (bare inlaid floor, for the podium at the origin)
//     cold  0..1  blue-white light from the panel on wall and floor while the hall dims
//     crowd 0..1  share of the background guests present (default 1)
//     pool  0..1  warm pool of light at the origin, dark round it (hallStage = 1)
//   moods: hallParty, hallCold, hallDark, hallStage (strings work too; hallMood(name, keys) is better).
//   marks: king (stands in front of the table), guests (5, behind the table at z -1.35), wallMark (reader before the writing), wise (3, z -1.9), dance (on the table's right end,
//     which is kept clear of dishes), corner (the small figure in front of the table, lower in the wall cam), panel { x, y0, y1, w, z = face of the plaster: the writing prop goes just in front of it }, window, table { x, z, top }, lamp (the lampstand).
//   cams: hook, wide, wall, wise, knees, stage (orbit az -35..35).
// Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp) and hh (hash 0..1). This file imports nothing and touches no browser global at top level:
// perf modules and acting.mjs import its constants in node for the bake. Everything that moves is closed form in t.
export const GROUND = -0.8;
const G = GROUND;
const D2R = Math.PI / 180;
/** a camera: plain orbit numbers plus the finished pos / look, so `cam = () => C` works and so does orbit(C.at, { ...C, az }) */
const cam0 = (at, az, dist, h, lookH, fov) => ({ at, az, dist, h, lookH, fov, roll: 0, pos: [at[0] + dist * Math.sin(az * D2R), at[1] + h, at[2] + dist * Math.cos(az * D2R)], look: [at[0], at[1] + lookH, at[2]] });

export const HALL = {
  wallZ: -3.2, halfW: 3.6, h: 3.4,
  panel: { x: 0.75, w: 2.5, y0: G + 0.95, y1: G + 2.35, z: -3.1 },
  window: { x: -1.75, w: 1.1, sill: G + 0.85, top: G + 2.75 },
  lamp: [-0.62, G, -3.0],
  table: { x: [-1.7, 1.7], z: -1.0, depth: 0.42, top: G + 0.42 },
  king: [0, G, 0],
  guests: [[-1.2, G, -1.35], [-0.56, G, -1.35], [0.1, G, -1.35], [0.58, G, -1.35], [1.2, G, -1.35]],
  wallMark: [0.1, G, -2.3],
  wise: [[0.22, G, -1.9], [0.74, G, -1.9], [1.26, G, -1.9]],
  dance: [1.38, G + 0.42, -1.0],
  corner: [0.2, G, -0.45],
  cams: {
    hook: cam0([0, G, 0], 0, 2.55, 0.5, 0.58, 40),
    wide: cam0([-0.1, G, -1.0], 0, 6.3, 2.05, 1.2, 58),
    wall: cam0([0.72, G, -2.6], 0, 5.6, 1.4, 0.9, 42),
    wise: cam0([0.74, G, -1.9], 0, 3.7, 1.25, 0.9, 47),
    knees: cam0([0, G, 0], 0, 3.0, 0.3, 0.52, 40),
    stage: cam0([0, G, 0], 0, 4.6, 0.62, 1.2, 56),
  },
};
export const HALL_SPOT = { at: [-110, 150, -100], yaw: 20, k: 1.7, ok: [-35, 35], room: 'babylonHall' };
const BASE = { gain: '#fff0dc', lift: '#080402', sat: 1.06, exposure: 1.0, vig: 0.3, hour: 23.5, fjGain: '#fff0dc', fjExposure: 1.1, card: [1.0, 0.93, 0.82], fog: '#1c0f0a', key: 0, torch: 1, out: 0, table: 1, cold: 0, crowd: 1, pool: 0 };
const cl = (v) => Math.min(1, Math.max(0, v)), mx = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), hex = (a) => '#' + a.map((v) => Math.round(cl(v / 255) * 255).toString(16).padStart(2, '0')).join('');
const PRESET = { hallParty: {}, hallCold: { cold: 1, torch: 0.85 }, hallDark: { out: 1 }, hallStage: { pool: 1, table: 0, torch: 0.75 } };
/** a mood of the hall with its keys set; grade and card light follow out / cold: hallMood('hallDark', { out: 0.5 }) */
export function hallMood(name = 'hallParty', o = {}) {
  const M = { ...BASE, ...PRESET[name], ...o }, out = cl(M.out), cold = cl(M.cold), dk = cl((out - 0.15) / 0.85);
  const gain = hex(mx(mx([255, 240, 220], [222, 232, 255], cold * 0.6), [190, 208, 255], dk));
  return { ...M, gain, fjGain: gain, card: o.card ?? mx(mx(mx([1.0, 0.93, 0.82], [0.9, 0.87, 0.82], M.pool * 0.3), [0.7, 0.82, 1.02], cold * 0.85), [0.55, 0.66, 0.95], dk), vig: 0.3 + 0.05 * Math.max(dk, cold, M.pool) };
}
export const HALL_MOODS = { hallParty: hallMood('hallParty'), hallCold: hallMood('hallCold'), hallDark: hallMood('hallDark'), hallStage: hallMood('hallStage') };

export function babylonSets({ THREE, tools, hh }) {
  const pick = (a, r) => a[Math.floor(r * a.length) % a.length], lerp = (a, b, k) => a + (b - a) * k;
  const LAPIS = ['#1f3f8c', '#1a367c', '#254b9c', '#17306e', '#2a55a6'], LAPD = ['#152a5e', '#112350', '#19316a'], GOLD = '#e8ae3e', GOLD2 = '#c4842a', GOLD3 = '#ffd46e', CREAM = '#ecd9a8',
    CEDAR = ['#6e3c22', '#5f321c', '#7c4628', '#532b18'], RED = ['#9c2620', '#861d1c', '#ae2f24', '#751718'], STONE = ['#a9714a', '#9a6440', '#b57e52', '#8d5a3a', '#a26b46'], INK = '#241309';

  function makeBabylonHall(grp) {
    const { canvasTex, light } = tools(grp), R = HALL, WZ = R.wallZ, H = R.h;
    const geo = new THREE.BoxGeometry(1, 1, 1), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3();
    const mats = [];   // every block material: [material, base colour, class] (0 hall, 1 plaster, 2 gallery)
    /** block kit: add(x, yBottom, z, w, h, d, hex, ry), one InstancedMesh per tone; heights above ground */
    function kit(parent, cls = 0, E = 0.26) {
      const by = new Map();
      const add = (x, y, z, w, h, d, c, ry = 0) => { let L = by.get(c); if (!L) by.set(c, (L = [])); L.push([x, y, z, w, h, d, ry]); };
      const done = () => { for (const [c, L] of by) { const m = new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: E }); mats.push([m, new THREE.Color(c), cls]);
        const im = new THREE.InstancedMesh(geo, m, L.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
        L.forEach(([x, y, z, w, h, d, ry], i) => im.setMatrixAt(i, M4.compose(P.set(x, G + y + h / 2, z), Q.setFromAxisAngle(UP, ry), S.set(w, h, d)))); im.instanceMatrix.needsUpdate = true; parent.add(im); } };
      return { add, done };
    }
    const K = kit(grp), gT = new THREE.Group(); grp.add(gT); const KT = kit(gT);   // gT = everything that goes with table 0
    const put = (o, rn = 1, parent = grp) => { o.renderOrder = rn; parent.add(o); return o; };
    const gradT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.3, 0.55], [0.65, 0.15], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const ringT = canvasTex(256, 256, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 0], [0.22, 0], [0.55, 0.75], [1, 0.92]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const soft = (color, opacity, additive = true, map = gradT) => new THREE.MeshBasicMaterial({ map, color, opacity, transparent: true, depthWrite: false, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide });
    const plane = (m, w, h, x, y, z, rx = 0, rn = 1, parent = grp) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.rotation.x = rx; o.position.set(x, G + y, z); return put(o, rn, parent); };
    const sprite = (color, s, x, y, z, parent = grp) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradT, color, opacity: 0.5, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); o.scale.setScalar(s); o.position.set(x, G + y, z); return put(o, 3, parent); };

    // ---------------- floor: inlaid glazed tiles, a great medallion round the king's mark
    { K.add(0, -0.5, 1.6, 8.4, 0.39, 10, '#4a2a1a');
      const t = 0.125;
      for (let i = -32; i < 32; i++) for (let j = -26; j < 44; j++) { const x = (i + 0.5) * t, z = (j + 0.5) * t; if (z < WZ - 0.1) continue;
        const r = Math.hypot(x, z), a = Math.atan2(x, z), q = hh(i * 3.7 + j * 9.1);
        let c;
        if (r < 0.2) c = GOLD2; else if (r < 0.62) c = Math.abs(Math.sin(a * 4)) > 0.35 + r ? '#c9a15a' : pick(LAPIS, q); else if (r < 0.74) c = GOLD2; else if (r < 1.22) c = pick(['#9a3a26', '#8c311f', '#a5432c'], q); else if (r < 1.34) c = (Math.floor(a * 14) & 1) ? CREAM : GOLD2;
        else if (r < 1.56) c = pick(LAPD, q); else if (r < 1.66) c = GOLD2; else { const u = ((i % 8) + 8) % 8, v = ((j % 8) + 8) % 8; c = u === 0 || v === 0 ? pick(LAPD, q) : (u === 4 && v === 4) ? GOLD2 : pick(STONE, q); }
        K.add(x, -0.11, z, t - 0.008, 0.11 + 0.006 * (q - 1), t - 0.008, c); } }

    // ---------------- back wall: glazed brick round the arched window, bands of rosettes and striding lions, pilasters
    const W = R.window, wx0 = W.x - W.w / 2, wx1 = W.x + W.w / 2, sill = W.sill - G, spring = W.top - G - W.w / 2;
    const inWin = (x, y) => x > wx0 && x < wx1 && y > sill && (y < spring || Math.hypot(x - W.x, y - spring) < W.w / 2);
    { const bw = 0.17, bh = 0.095;
      for (let r = 0, y = 0; y < H - 0.001; y += bh, r++) for (let x = -R.halfW - (r % 2) * bw / 2; x < R.halfW; x += bw) {
        const xc = x + bw / 2, yc = y + bh / 2, q = hh(x * 13.3 + r * 7.1);
        const n = 4, cw = bw / n;
        if (xc > wx0 - bw && xc < wx1 + bw && yc > sill - bh && yc < spring + W.w / 2 + bh) { for (let i = 0; i < n; i++) { const sx = x + (i + 0.5) * cw; if (!inWin(sx, yc)) K.add(sx, y, WZ - 0.1 + 0.012 * q, cw - 0.002, bh - 0.007, 0.2, pick(LAPIS, q)); } }
        else K.add(xc, y, WZ - 0.1 + 0.014 * q, bw - 0.008, bh - 0.007, 0.2, pick(y < 0.3 ? LAPD : LAPIS, q)); }
      // mortar behind, with the hole left for the night
      for (const [x0, x1, y0, y1] of [[-R.halfW - 0.2, wx0, -0.3, H], [wx1, R.halfW + 0.2, -0.3, H], [wx0, wx1, -0.3, sill], [wx0, wx1, spring + W.w / 2, H]]) K.add((x0 + x1) / 2, y0, WZ - 0.21, x1 - x0, y1 - y0, 0.06, LAPD[1]); }
    const free = (x, y) => !(x > wx0 - 0.14 && x < wx1 + 0.14 && y > sill - 0.14 && y < spring + W.w / 2 + 0.14);
    const strip = (y, h, c, d = 0.035) => { for (let x = -R.halfW + 0.05; x < R.halfW; x += 0.1) if (free(x, y)) K.add(x, y, WZ + d / 2 - 0.005, 0.098, h, d, c); };
    const cells = (map, cx, y0, u, pal, z, d = 0.03, mirror = false) => map.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') { const k = mirror ? row.length - 1 - i : i; K.add(cx + (k + 0.5 - row.length / 2) * u, y0 + (map.length - 1 - j) * u, z + (ch === 'K' ? 0.004 : 0), u - 0.001, u - 0.001, d, pal[ch]); } }));
    const ROSE = ['..O.O..', '.OCOCO.', 'OCCGCCO', '.OGRGO.', 'OCCGCCO', '.OCOCO.', '..O.O..'], RPAL = { O: GOLD2, C: CREAM, G: GOLD3, R: '#a8341f' };
    const rosettes = (y, gap) => { for (let x = -R.halfW + 0.2; x < R.halfW; x += gap) if (free(x, y + 0.08) && free(x - 0.1, y + 0.08) && free(x + 0.1, y + 0.08)) cells(ROSE, x, y, 0.024, RPAL, WZ + 0.012); };
    const LION = ['........MMMM....', '.T.....MMMMHHM..', 'T.....MMMMHHHHH.', 'T..BBBMMMMHHKHH.', '.TBBBBBMMMHHHHHH', '..BBBBBBMMMHKKK.', '..BBBBBBBMMM....', '..BB.BB..BB.BB..', '.BB..B...B...BB.', '.BB.BB..BB...BB.'],
      LPAL = { M: GOLD2, H: GOLD3, B: GOLD, T: GOLD2, K: INK };
    // upper frieze above the panel
    strip(2.45, 0.028, GOLD); strip(3.0, 0.028, GOLD); rosettes(3.07, 0.3); strip(3.27, 0.04, GOLD2, 0.05);
    for (const x of [-0.45, 0.33, 1.11, 1.89, 2.67]) cells(LION, x, 2.52, 0.043, LPAL, WZ + 0.015, 0.04);
    cells(LION, -2.95, 2.52, 0.043, LPAL, WZ + 0.015, 0.04, true);
    // dado behind the table
    strip(0.3, 0.025, GOLD2); rosettes(0.4, 0.33); strip(0.66, 0.025, GOLD2); strip(0.76, 0.035, GOLD, 0.05);
    // arch trim and sill
    { for (const s of [-1, 1]) for (let y = sill, i = 0; y < spring - 0.01; y += 0.11, i++) K.add(W.x + s * (W.w / 2 + 0.05), y, WZ + 0.02, 0.1, Math.min(0.105, spring - y), 0.12, i % 2 ? GOLD : GOLD2);
      for (let i = 0; i <= 22; i++) { const a = i * Math.PI / 22, r = W.w / 2 + 0.05; K.add(W.x - r * Math.cos(a), spring + r * Math.sin(a) - 0.05, WZ + 0.02 + 0.002 * (i % 2), 0.1, 0.1, 0.12, i % 2 ? GOLD : GOLD3); }
      K.add(W.x, sill - 0.09, WZ + 0.06, W.w + 0.3, 0.09, 0.24, GOLD2); K.add(W.x, sill - 0.12, WZ + 0.04, W.w + 0.2, 0.035, 0.2, CEDAR[0]); }

    // ---------------- the night outside the window: sky, moon, stepped hills, campfires
    const winFires = [];
    { const skyT = canvasTex(128, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1440'); g.addColorStop(0.55, '#25427e'); g.addColorStop(1, '#5a5a8c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,240,${0.3 + 0.7 * hh(i * 3.1)})`; const s = hh(i * 7) > 0.85 ? 2 : 1; c.fillRect(hh(i) * w, hh(i * 5.7) * h * 0.55, s, s); }
        c.fillStyle = '#e8ecff'; c.beginPath(); c.arc(w * 0.7, h * 0.22, 8, 0, 7); c.fill(); c.fillStyle = '#25376e'; c.beginPath(); c.arc(w * 0.75, h * 0.205, 7, 0, 7); c.fill(); });
      plane(new THREE.MeshBasicMaterial({ map: skyT, fog: false }), W.w + 0.5, 2.3, W.x, sill + 0.9, WZ - 0.6);
      const hill = (z, base, amp, c, sd) => { const m = new THREE.MeshBasicMaterial({ color: c, fog: false }); for (let i = 0; i < 22; i++) { const x = W.x - 0.75 + i * 0.07, t = base + amp * (0.5 + 0.5 * Math.sin(i * 0.37 + sd)) + 0.04 * hh(i + sd * 9);
          const b = new THREE.Mesh(geo, m); b.scale.set(0.072, t - 0.4, 0.04); b.position.set(x, G + (t + 0.4) / 2, z); grp.add(b); } };
      hill(WZ - 0.5, sill + 0.34, 0.3, '#1c2450', 1.2); hill(WZ - 0.42, sill + 0.14, 0.24, '#121636', 4.1); hill(WZ - 0.34, sill - 0.04, 0.16, '#0b0c20', 2.2);
      const fm = new THREE.MeshBasicMaterial({ color: '#ffb244', fog: false });
      [[-0.34, 0.42, -0.45], [-0.12, 0.3, -0.37], [0.12, 0.4, -0.37], [0.34, 0.27, -0.29], [-0.25, 0.15, -0.29], [0.02, 0.11, -0.29], [0.42, 0.52, -0.45], [0.2, 0.62, -0.47], [-0.4, 0.6, -0.47]].forEach(([dx, dy, dz], i) => {
        const b = new THREE.Mesh(geo, fm), s = 0.022 + 0.012 * hh(i); b.position.set(W.x + dx, G + sill + dy, WZ + dz); b.scale.set(s, s * 1.3, 0.01); grp.add(b); winFires.push({ b, s, g: sprite('#ff9234', 0.17, W.x + dx, sill + dy + 0.01, WZ + dz + 0.02) }); }); }

    // ---------------- the bare plaster panel (calm and empty: the writing is a prop), gold border, lampstand
    const pn = R.panel, py0 = pn.y0 - G, py1 = pn.y1 - G, px0 = pn.x - pn.w / 2, px1 = pn.x + pn.w / 2;
    { const pt = canvasTex(512, 288, (c, w, h) => { c.fillStyle = '#d9c292'; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 260; i++) { const x = hh(i * 1.7) * w, y = hh(i * 4.3) * h, r = 8 + 34 * hh(i * 2.9), g = c.createRadialGradient(x, y, 0, x, y, r), col = hh(i * 8.1) < 0.5 ? '255,240,205' : '150,112,66'; g.addColorStop(0, `rgba(${col},.11)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
        const e = c.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.62); e.addColorStop(0, 'rgba(90,55,25,0)'); e.addColorStop(1, 'rgba(90,55,25,.34)'); c.fillStyle = e; c.fillRect(0, 0, w, h); });
      const m = new THREE.MeshLambertMaterial({ map: pt, emissive: new THREE.Color('#ffffff'), emissiveMap: pt, emissiveIntensity: 0.3 }); mats.push([m, new THREE.Color('#ffffff'), 1]);
      const slab = new THREE.Mesh(geo, m); slab.scale.set(pn.w, py1 - py0, 0.1); slab.position.set(pn.x, G + (py0 + py1) / 2, pn.z - 0.05); slab.receiveShadow = true; grp.add(slab);
      for (const [y, h] of [[py0 - 0.06, 0.06], [py1, 0.06]]) { K.add(pn.x, y, pn.z - 0.02, pn.w + 0.12, h, 0.1, GOLD2); for (let x = px0; x < px1; x += 0.125) K.add(x + 0.062, y + 0.017, pn.z + 0.032, 0.05, 0.028, 0.02, GOLD3); }
      for (const s of [-1, 1]) { const x = pn.x + s * (pn.w / 2 + 0.03); K.add(x, py0, pn.z - 0.02, 0.06, py1 - py0, 0.1, GOLD2); for (let y = py0 + 0.04; y < py1 - 0.05; y += 0.125) K.add(x, y, pn.z + 0.032, 0.028, 0.05, 0.02, GOLD3); } }

    // ---------------- hangings: red and gold, folded, with a fringe
    const hanging = (x, w, y0, y1, z) => { const n = Math.max(3, Math.round(w / 0.07)), sw = w / n; for (let i = 0; i < n; i++) { const xx = x - w / 2 + (i + 0.5) * sw, d = 0.03 + 0.03 * Math.sin(i * 1.9), c = RED[i % 4];
        K.add(xx, y0, z + d / 2, sw, y1 - y0, 0.04 + d, c); for (const [y, h, q] of [[y0 + 0.06, 0.05, GOLD], [y0 + 0.14, 0.02, GOLD3], [y1 - 0.2, 0.05, GOLD], [(y0 + y1) / 2 - 0.02 + Math.abs((i % 4) - 2) * 0.05, 0.05, GOLD2]]) K.add(xx, y, z + d / 2, sw, h, 0.048 + d, q); if (i % 2) K.add(xx, y0 - 0.07, z + d / 2, 0.028, 0.07, 0.03, GOLD3); }
      K.add(x, y1, z + 0.07, w + 0.1, 0.05, 0.07, CEDAR[2]); for (const s of [-1, 1]) K.add(x + s * (w / 2 + 0.08), y1 - 0.01, z + 0.07, 0.07, 0.07, 0.09, GOLD3); };
    hanging(-0.86, 0.5, 0.9, 2.36, WZ); hanging(2.36, 0.56, 0.9, 2.36, WZ); hanging(-2.72, 0.5, 0.9, 2.36, WZ); hanging(3.2, 0.4, 0.9, 2.36, WZ);

    // ---------------- the cedar lintel and the gallery above: more tables and rows of guests going back into warm haze
    const KG = kit(grp, 2, 0.34);
    for (let x = -R.halfW - 0.4, i = 0; x < R.halfW + 0.4; x += 0.4, i++) { K.add(x, H, WZ - 0.06, 0.395, 0.16, 0.36, CEDAR[i % 4]); K.add(x, H + 0.035, WZ + 0.13, 0.09, 0.09, 0.02, GOLD); }
    K.add(0, H + 0.16, WZ, 8, 0.035, 0.3, GOLD2);
    for (let x = -R.halfW; x < R.halfW; x += 0.17) { K.add(x, H + 0.19, WZ + 0.08, 0.055, 0.2, 0.055, GOLD2); K.add(x, H + 0.25, WZ + 0.08, 0.085, 0.08, 0.085, GOLD); }
    K.add(0, H + 0.39, WZ + 0.08, 8, 0.05, 0.12, CEDAR[2]);
    const TIER = [0, 1, 2, 3].map((k) => ({ z: WZ - 0.4 - 0.55 * k, y: H - 0.02 + 0.27 * k }));
    for (const { z, y } of TIER) { for (let x = -4.2, i = 0; x < 4.2; x += 0.3, i++) { KG.add(x, y - 0.4, z, 0.298, 0.4, 0.55, pick(CEDAR, hh(x * 3 + y))); KG.add(x, y + 0.2, z + 0.2, 0.3, 0.05, 0.18, i % 4 ? RED[i % 4] : GOLD2); KG.add(x, y, z + 0.29, 0.3, 0.22, 0.02, RED[(i + 1) % 4]);
        if (hh(x * 7 + y) < 0.6) KG.add(x, y + 0.25, z + 0.2, 0.05, 0.07, 0.05, hh(x + y) < 0.6 ? GOLD3 : '#b8422a'); } }
    // haze wall behind the last tier: warm arches
    { const ht = canvasTex(512, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a1a2c'); g.addColorStop(0.55, '#7a3e28'); g.addColorStop(1, '#d88a3c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 12; i++) { const x = (i + 0.5) * w / 12; c.fillStyle = 'rgba(255,190,100,.55)'; c.beginPath(); c.arc(x, h * 0.6, 13, Math.PI, 0); c.rect(x - 13, h * 0.6, 26, h * 0.4); c.fill(); c.fillStyle = 'rgba(40,18,30,.5)'; c.fillRect(x + w / 24 - 6, h * 0.2, 12, h); } });
      const hm = new THREE.MeshBasicMaterial({ map: ht, fog: false }); mats.push([hm, new THREE.Color('#ffffff'), 3]); plane(hm, 10, 3.0, 0, H + 1.45, WZ - 2.8);
      plane(soft('#ff9c48', 0.16), 9, 1.6, 0, H + 0.95, WZ - 1.55, 0, 2); }
    // gallery columns, upper beam, red swags, ceiling beams
    const column = (x, z, y0, y1, s, KK = K) => { KK.add(x, y0, z, 0.34 * s, 0.1, 0.34 * s, GOLD2); KK.add(x, y0 + 0.1, z, 0.28 * s, 0.07, 0.28 * s, GOLD);
      for (let y = y0 + 0.17, i = 0; y < y1 - 0.3; y += 0.14, i++) { const h = Math.min(0.136, y1 - 0.3 - y), band = i % 6 === 5; KK.add(x, y, z, (band ? 0.25 : 0.21) * s, h, (band ? 0.25 : 0.21) * s, band ? GOLD : pick(LAPIS, hh(x * 3 + i * 1.3 + z)));
        if (!band) for (const d of [-1, 1]) KK.add(x + d * 0.055 * s, y, z, 0.035 * s, h, 0.235 * s, LAPD[(i + 1) % 3]); }
      KK.add(x, y1 - 0.3, z, 0.27 * s, 0.08, 0.27 * s, GOLD); KK.add(x, y1 - 0.22, z, 0.36 * s, 0.1, 0.36 * s, GOLD3); KK.add(x, y1 - 0.12, z, 0.5 * s, 0.12, 0.4 * s, CEDAR[0]); };
    for (const x of [-3.3, -1.95, -0.65, 0.65, 1.95, 3.3]) column(x, WZ - 0.02, H + 0.19, H + 2.05, 0.9);
    for (let x = -R.halfW - 0.4, i = 0; x < R.halfW + 0.4; x += 0.4, i++) { K.add(x, H + 2.05, WZ, 0.395, 0.2, 0.4, CEDAR[i % 4]); K.add(x, H + 2.1, WZ + 0.21, 0.1, 0.1, 0.02, GOLD); K.add(x, H + 2.25, WZ, 0.398, 0.07, 0.34, GOLD2); K.add(x, H + 2.32, WZ - 0.02, 0.398, 0.9, 0.2, LAPD[i % 3]); }
    const swag = (z, y, a0, a1, span) => { for (let x = a0, i = 0; x < a1; x += 0.08, i++) { const u = (((x - a0) / span) % 1 + 1) % 1, d = 0.1 + 0.26 * Math.sin(u * Math.PI); K.add(x, y - d, z + 0.02 * Math.sin(i * 1.7), 0.079, d, 0.05, RED[i % 3]); K.add(x, y - d - 0.035, z + 0.02 * Math.sin(i * 1.7), 0.079, 0.035, 0.056, GOLD); if (i % 4 === 0) K.add(x, y - d - 0.11, z, 0.025, 0.08, 0.025, GOLD3); }
      for (let x = a0; x <= a1 + 0.01; x += span) K.add(x, y - 0.3, z + 0.04, 0.09, 0.34, 0.07, GOLD2); };
    swag(WZ + 0.22, H + 2.07, -3.3, 3.3, 1.3);
    for (let z = WZ + 0.8, i = 0; z < 3.5; z += 0.9, i++) for (let x = -R.halfW - 0.2, j = 0; x < R.halfW + 0.2; x += 0.6, j++) K.add(x, H + 2.6, z, 0.596, 0.18, 0.2, CEDAR[(i + j) % 4]);
    swag(-0.3, 4.35, -2.6, 2.6, 1.3);

    // ---------------- side walls, through columns, long tables down both sides
    for (const s of [-1, 1]) { const x = s * (R.halfW + 0.35);
      for (let r = 0, y = 0; y < 5.4; y += 0.19, r++) for (let z = WZ + (r % 2) * 0.17; z < 4.2; z += 0.34) K.add(x, y, z, 0.2, 0.182, 0.33, y > 2.4 && y < 2.62 ? GOLD2 : y > 3.4 && y < 3.6 ? CEDAR[0] : pick(LAPIS, hh(z * 5 + r + s)));
      for (const z of [-2.55, -0.85, 0.85]) column(s * 2.42, z, 0, 3.6, 1.15);
      for (const z of [-1.7, 0.0, 1.7]) for (let i = 0; i < 6; i++) K.add(s * (R.halfW + 0.22), 0.95 + 0.0 * i, z - 0.25 + i * 0.1, 0.06, 1.3, 0.095, RED[i % 3]);
      // long table along z
      for (let z = -2.8, i = 0; z < 1.5; z += 0.2, i++) { K.add(s * 2.86, 0.28, z, 0.34, 0.06, 0.198, CEDAR[i % 4]); K.add(s * 2.68, 0.16, z, 0.03, 0.14, 0.198, i % 3 ? RED[i % 3] : GOLD);
        if (i % 2 === 0) K.add(s * 2.86, 0.34, z, 0.1, 0.05 + 0.05 * hh(i + s), 0.1, [GOLD3, '#c9762c', '#8e2a3c', GOLD][(i / 2) % 4]); if (i % 4 === 1) K.add(s * 2.86, 0, z, 0.08, 0.28, 0.08, CEDAR[3]); } }

    // ---------------- the voxel guests (one instanced mesh; they bob, some lift a cup)
    const ROBE = ['#9c2b23', '#2b5aa8', '#c98a2e', '#5e3a86', '#2f7a63', '#b4562a', '#7d2440', '#d8c08a', '#3d6f8f'], SKIN = ['#d99a66', '#c58352', '#e6ae7c', '#a96c42'], HAIR = ['#2a1710', '#3b2113', '#1c100c', '#6a4a30', '#8d8078'];
    const guests = [], parts = [], PART = (g, x, y, z, w, h, d, c, arm = 0) => parts.push({ g, x, y, z, w, h, d, c, arm });
    function guest(x, y, z, ry, i, grpId, s = 1) {
      const g = guests.length, q = (n) => hh(i * 7.31 + n * 3.17 + grpId * 19.7), robe = pick(ROBE, q(1)), sk = pick(SKIN, q(2)), hr = pick(HAIR, q(3)), veil = q(4) < 0.32, beard = !veil && q(5) < 0.55, cup = q(6) < 0.38;
      guests.push({ x, y, z, ry, grpId, s, keep: q(7), ph: q(8) * 6.28, sp: 4.2 + 2.6 * q(9), cup });
      PART(g, 0, 0.14, 0, 0.23, 0.28, 0.15, robe); PART(g, 0, 0.0, 0, 0.26, 0.15, 0.17, robe); PART(g, 0, 0.29, 0.078, 0.232, 0.035, 0.008, GOLD);
      PART(g, 0, 0.42, 0, 0.23, 0.215, 0.2, sk); PART(g, -0.05, 0.505, 0.101, 0.03, 0.04, 0.008, INK); PART(g, 0.05, 0.505, 0.101, 0.03, 0.04, 0.008, INK);
      PART(g, 0, 0.615, -0.01, 0.25, 0.055, 0.23, veil ? pick(ROBE, q(10)) : hr); PART(g, 0, 0.42, -0.105, 0.25, 0.2, 0.04, veil ? pick(ROBE, q(10)) : hr);
      for (const d of [-1, 1]) PART(g, d * 0.125, veil ? 0.34 : 0.46, -0.03, 0.035, veil ? 0.29 : 0.17, 0.14, veil ? pick(ROBE, q(10)) : hr);
      if (q(11) < 0.4) PART(g, 0, 0.59, 0.002, 0.262, 0.028, 0.242, GOLD3);
      if (beard) { PART(g, 0, 0.375, 0.09, 0.17, 0.09, 0.05, hr); }
      PART(g, -0.145, 0.19, 0.01, 0.065, 0.2, 0.08, robe); PART(g, -0.145, 0.15, 0.02, 0.05, 0.05, 0.05, sk);
      if (cup) { PART(g, 0.15, 0.32, 0.04, 0.065, 0.1, 0.08, robe, 1); PART(g, 0.17, 0.41, 0.09, 0.05, 0.12, 0.05, sk, 1); PART(g, 0.17, 0.52, 0.1, 0.075, 0.08, 0.075, GOLD3, 1); }
      else { PART(g, 0.145, 0.19, 0.01, 0.065, 0.2, 0.08, robe); PART(g, 0.145, 0.15, 0.02, 0.05, 0.05, 0.05, sk); }
    }
    let n = 0;
    TIER.forEach(({ z, y }, k) => { for (let x = -4 + (k % 2) * 0.2; x < 4; x += 0.4) guest(x + 0.07 * (hh(x * 9 + k) - 0.5), y + 0.02, z - 0.04, 0.35 * (hh(x + k * 3) - 0.5), n++, 1, 1.0); });
    for (const s of [-1, 1]) for (let z = -2.75, i = 0; z < 1.5; z += 0.36, i++) { guest(s * 3.2, 0.05, z, -s * Math.PI / 2 + 0.3 * (hh(z) - 0.5), n++, 2); if (z < -2.0 || z > -0.4) guest(s * (2.66 - 0.0), 0.0, z + 0.17, -s * 0.5, n++, 2, 0.95); }
    for (const s of [-1, 1]) for (const [x, z, k] of [[1.98, -2.75, 1], [2.3, -2.9, 1.04], [2.95, -2.95, 1], [2.05, -1.95, 0.95], [3.2, -2.9, 1], [2.12, -1.3, 1]]) guest(s * x, 0, z, -s * 0.35 + 0.3 * (hh(x * 9 + z) - 0.5), n++, 2, k);
    // near tables (go with table 0): revellers on stools behind long low tables that run toward the lens
    for (const s of [-1, 1]) {
      for (let z = 0.15, i = 0; z < 3.3; z += 0.2, i++) { KT.add(s * 1.86, 0.27, z, 0.4, 0.06, 0.198, CEDAR[i % 4]); KT.add(s * 1.66, 0.12, z, 0.025, 0.18, 0.198, i % 4 === 2 ? GOLD : RED[i % 2]); KT.add(s * 1.66, 0.09, z, 0.03, 0.035, 0.198, GOLD);
        if (i % 2 === 0) { const c = [GOLD3, '#c9762c', GOLD, '#8e2a3c'][(i / 2) % 4]; KT.add(s * 1.8, 0.33, z, 0.13, 0.03, 0.13, GOLD2); KT.add(s * 1.8, 0.36, z, 0.08, 0.05, 0.08, c); } else { KT.add(s * 1.9, 0.33, z, 0.045, 0.06, 0.045, GOLD2); KT.add(s * 1.9, 0.39, z, 0.08, 0.06, 0.08, GOLD); }
        if (i % 5 === 0) KT.add(s * 1.86, 0, z, 0.1, 0.27, 0.1, CEDAR[3]); }
      for (let z = 0.3, i = 0; z < 3.2; z += 0.42, i++) { guest(s * 2.18, 0.02, z, -s * 1.3 + 0.4 * (hh(z * 3 + s) - 0.5), n++, 3); KT.add(s * 2.2, 0, z, 0.24, 0.1, 0.24, RED[i % 3]); } }
    const gMat = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.3 });
    gMat.onBeforeCompile = (q) => { q.fragmentShader = q.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;'); };
    mats.push([gMat, new THREE.Color('#ffffff'), 0]);
    const GM = new THREE.InstancedMesh(geo, gMat, parts.length); GM.frustumCulled = false; GM.castShadow = true; grp.add(GM);
    { const c = new THREE.Color(); parts.forEach((p, i) => GM.setColorAt(i, c.set(p.c))); GM.instanceColor.needsUpdate = true; }

    // ---------------- the king's table, benches, dishes
    { const T = R.table, [a, b] = T.x, z = T.z, d = T.depth, top = 0.42, zf = z + d / 2;
      for (let x = a, i = 0; x < b - 0.01; x += 0.2, i++) { const w = Math.min(0.2, b - x); KT.add(x + w / 2, top - 0.05, z, w - 0.003, 0.05, d, CEDAR[i % 4]); }
      for (const x of [a + 0.08, -0.55, 0.55, b - 0.08]) { KT.add(x, 0, z - 0.1, 0.1, 0.37, 0.1, CEDAR[1]); KT.add(x, 0, z + 0.1, 0.11, 0.05, 0.11, GOLD); KT.add(x, 0.05, z + 0.1, 0.08, 0.32, 0.08, CEDAR[0]); }
      for (let x = a, i = 0; x < b - 0.01; x += 0.068, i++) { const xx = x + 0.034, sc = Math.abs((i % 8) - 4) * 0.016, drop = 0.14 + sc; KT.add(xx, top - drop, zf + 0.012, 0.067, drop + 0.004, 0.018, i % 8 < 1 ? GOLD : RED[(i % 3 === 0) ? 1 : 0]); KT.add(xx, top - drop - 0.028, zf + 0.012, 0.067, 0.028, 0.022, GOLD); KT.add(xx, top - 0.028, zf + 0.018, 0.067, 0.03, 0.018, GOLD3);
        if (i % 8 === 4) { KT.add(xx, top - 0.11, zf + 0.026, 0.06, 0.02, 0.012, GOLD3); KT.add(xx, top - 0.13, zf + 0.026, 0.02, 0.06, 0.012, GOLD3); } }
      // dishes: the right end (x > 1.12) stays clear for the dance
      const cup = (x, zz, s = 1) => { KT.add(x, top, zz, 0.06 * s, 0.012, 0.06 * s, GOLD2); KT.add(x, top + 0.012, zz, 0.022 * s, 0.04 * s, 0.022 * s, GOLD); KT.add(x, top + 0.012 + 0.04 * s, zz, 0.07 * s, 0.06 * s, 0.07 * s, GOLD3); KT.add(x, top + 0.012 + 0.098 * s, zz, 0.05 * s, 0.006, 0.05 * s, '#7a1c2c'); };
      const bowl = (x, zz, fruit) => { KT.add(x, top, zz, 0.11, 0.02, 0.11, GOLD2); KT.add(x, top + 0.02, zz, 0.18, 0.035, 0.18, GOLD); for (let i = 0; i < 9; i++) KT.add(x + ((i % 3) - 1) * 0.045 + 0.012 * hh(i + x), top + 0.05 + (i === 4 ? 0.04 : 0.012 * hh(i * 3 + x)), zz + (Math.floor(i / 3) - 1) * 0.04, 0.045, 0.042, 0.045, fruit[i % fruit.length]); };
      const bread = (x, zz) => { KT.add(x, top, zz, 0.2, 0.012, 0.15, CEDAR[2]); for (const [dx, dy, dz] of [[-0.04, 0, 0.02], [0.05, 0, -0.02], [0.0, 0.04, 0.0]]) { KT.add(x + dx, top + 0.012 + dy, zz + dz, 0.09, 0.045, 0.07, '#cf9348'); KT.add(x + dx, top + 0.054 + dy, zz + dz, 0.06, 0.012, 0.045, '#e8b566'); } };
      bowl(-1.45, z, ['#b8263a', '#d8542c', '#7a2a6a']); cup(-1.2, z + 0.1); bread(-0.95, z - 0.03); cup(-0.72, z + 0.11, 1.1); bowl(-0.48, z + 0.02, ['#e0a024', '#d8682c', '#9ab83a']); cup(-0.24, z - 0.08); bread(-0.05, z + 0.08); cup(0.2, z + 0.11); bowl(0.42, z - 0.02, ['#7a2a6a', '#5a2a7a', '#8e3a7a']); cup(0.68, z + 0.1, 1.1); bread(0.9, z - 0.04); cup(1.08, z + 0.1);
      // benches behind, jars and cushions in front corners
      for (let x = a + 0.1, i = 0; x < b; x += 0.3, i++) KT.add(x, 0.12, z - 0.5, 0.29, 0.05, 0.16, CEDAR[i % 4]); }
    const jar = (x, z, s, c, KK) => { for (const [w, y, h] of [[0.12, 0, 0.04], [0.2, 0.04, 0.08], [0.23, 0.12, 0.1], [0.16, 0.22, 0.05], [0.09, 0.27, 0.07], [0.13, 0.34, 0.03]]) KK.add(x, y * s, z, w * s, h * s, w * s, y === 0.22 || y === 0.34 ? GOLD : c); };
    for (const s of [-1, 1]) { jar(s * 1.55, 0.05, 1.2, '#b0582a', KT); jar(s * 1.36, 0.3, 0.8, LAPIS[2], KT); jar(s * 1.45, 1.55, 1.3, GOLD2, KT); jar(s * 1.2, 2.3, 1.0, '#b0582a', KT); jar(s * 1.42, 2.9, 0.9, LAPIS[2], KT);
      for (const [x, z, c] of [[1.2, 0.95, 0], [1.02, 1.5, 2], [0.95, 2.6, 1]]) { KT.add(s * x, 0, z, 0.3, 0.07, 0.3, RED[c]); KT.add(s * x, 0.07, z, 0.2, 0.02, 0.2, GOLD2); }
      jar(s * 2.05, -0.35, 1.5, '#a9512a', K); jar(s * 2.0, -2.95, 1.6, GOLD2, K); }
    // foreground: golden ewers, fruit platters and a wine krater on the floor, left and right of the aisle (low: they dress the bottom of the frame)
    for (const s of [-1, 1]) { for (const [x, z, k] of [[0.31, 0.78, 0.6], [0.47, 0.22, 0.6], [0.84, 1.9, 1.1], [0.62, -0.42, 0.55]]) { const X = s * x; KT.add(X, 0, z, 0.26 * k, 0.025, 0.26 * k, GOLD2); KT.add(X, 0.025, z, 0.3 * k, 0.02, 0.3 * k, GOLD);
          for (let i = 0; i < 9; i++) KT.add(X + ((i % 3) - 1) * 0.07 * k, 0.045 + (i === 4 ? 0.05 * k : 0), z + (Math.floor(i / 3) - 1) * 0.065 * k, 0.065 * k, 0.06 * k, 0.065 * k, ['#b8263a', '#d8682c', '#7a2a6a', '#e0a024'][(i + (s > 0 ? 1 : 0)) % 4]); }
      jar(s * 0.36, 0.62, 0.42, GOLD2, KT); jar(s * 0.95, 2.35, 1.1, LAPIS[2], KT); jar(s * 0.86, -0.38, 0.65, '#b0582a', KT); }
    // scattered petals on the floor near the table (gone with it)
    for (let i = 0; i < 90; i++) { const x = (hh(i * 2.3) - 0.5) * 3.2, z = -0.6 + hh(i * 5.9) * 3.6; if (Math.abs(x) < 0.3 && z < 0.35) continue; KT.add(x, 0.001, z, 0.035, 0.008, 0.035, pick(['#d8432c', '#ffd46e', '#f08a9a'], hh(i * 7)), i); }

    // ---------------- fire: torches on columns and wall, the lampstand, hanging lamps in the gallery. Sorted far end first: that is the order they die in
    const FM = ['#ffe08a', '#ffb02c', '#ff7d14', '#e24a10'].map((q) => new THREE.MeshBasicMaterial({ color: q, fog: false }));
    const FL = [[0, 0.11, 2, 0, 0, 0.08], [0.05, 0.15, 2, 0, 0, 0.1], [0.13, 0.15, 2, 0.006, 0, 0.1], [0.21, 0.115, 2, -0.004, 0, 0.09], [0.28, 0.08, 3, 0.012, 0, 0.08], [0.34, 0.04, 3, 0.014, 0, 0.07], [0.04, 0.1, 1, 0, 0.045, 0.1], [0.1, 0.085, 0, 0.004, 0.055, 0.1], [0.17, 0.062, 1, -0.004, 0.052, 0.1]];   // [height, width, tone, dx, dz, tall]
    const smokeM = () => new THREE.MeshBasicMaterial({ color: '#aab4cc', transparent: true, opacity: 0, depthWrite: false, fog: false });
    const fires = [];
    const fire = (x, y, z, s) => { const cubes = FL.map(([, , c]) => { const m = new THREE.Mesh(geo, FM[c]); grp.add(m); return m; }), smoke = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(geo, smokeM()); put(m, 4); return m; });
      fires.push({ x, y, z, s, cubes, smoke, sp: sprite('#ffa04a', 1, x, y + 0.14 * s, z + 0.03), halo: plane(soft('#ff8a38', 0.3), 1.5 * s, 1.7 * s, x, y + 0.15, z - 0.09) }); };
    const cupAt = (x, y, z, s) => { K.add(x, y - 0.06 * s, z, 0.14 * s, 0.06 * s, 0.14 * s, GOLD); K.add(x, y, z, 0.11 * s, 0.02, 0.11 * s, '#2a1a10'); };
    for (const [x, y, z, s] of [[-0.86, 2.62, WZ + 0.16, 0.85], [2.36, 2.62, WZ + 0.16, 0.85], [-2.72, 2.62, WZ + 0.16, 0.85]]) { cupAt(x, y, z, s); K.add(x, y - 0.22, z - 0.1, 0.05, 0.18, 0.05, '#3a2416'); K.add(x, y - 0.1, z - 0.05, 0.04, 0.04, 0.12, '#3a2416'); fire(x, y + 0.02, z, s); }
    for (const s of [-1, 1]) for (const z of [-2.55, -0.85, 0.85]) { const x = s * 2.2, zz = z + 0.16; cupAt(x, 1.55, zz, 1); K.add(x, 1.34, zz, 0.06, 0.16, 0.06, '#3a2416'); K.add((x + s * 2.42) / 2, 1.4, (zz + z) / 2, 0.2, 0.05, 0.05, '#3a2416'); fire(x, 1.57, zz, 1); }
    // the tall gold lampstand at the panel's left edge
    { const [x, , z] = R.lamp; for (const [w, y, h] of [[0.3, 0, 0.05], [0.2, 0.05, 0.05], [0.12, 0.1, 0.06]]) K.add(x, y, z + 0.02, w, h, w * 0.8, GOLD2);
      for (let y = 0.16, i = 0; y < 1.86; y += 0.1, i++) K.add(x, y, z, i % 4 === 2 ? 0.1 : 0.055, 0.098, i % 4 === 2 ? 0.1 : 0.055, i % 4 === 2 ? GOLD3 : GOLD);
      for (const s of [-1, 1]) { K.add(x + s * 0.06, 1.72, z, 0.09, 0.04, 0.05, GOLD); K.add(x + s * 0.115, 1.74, z, 0.04, 0.12, 0.05, GOLD); cupAt(x + s * 0.115, 1.9, z, 0.6); fire(x + s * 0.115, 1.92, z, 0.55); }
      cupAt(x, 1.99, z, 1.1); fire(x, 2.01, z, 0.85); }
    for (const x of [-2.6, -1.3, 0, 1.3, 2.6]) { const z = WZ + 0.05, y = H + 1.15; for (let yy = y + 0.08; yy < H + 2.05; yy += 0.09) K.add(x, yy, z, 0.02, 0.06, 0.02, GOLD2); for (const [w, dy] of [[0.1, -0.08], [0.24, -0.03]]) K.add(x, y + dy, z, w, 0.05, w, GOLD); fire(x, y + 0.03, z, 0.7); }
    fires.sort((p, q) => (p.y > 3 ? p.z - 10 : p.z) - (q.y > 3 ? q.z - 10 : q.z) || Math.abs(p.x) - Math.abs(q.x) || p.x - q.x);

    // ---------------- light pools, the cold light of the writing, the stage pool, dust
    const floorGlow = plane(soft('#ffae58', 0.22), 4.6, 4.2, 0, 0.008, -0.4, -Math.PI / 2, 2);
    const wallGlow = plane(soft('#ff9c48', 0.14), 4.4, 2.6, -0.2, 0.55, WZ + 0.12, 0, 2);
    const coldW = plane(soft('#9fd0ff', 0), 3.9, 2.8, pn.x, (py0 + py1) / 2, pn.z + 0.05, 0, 2), coldC = plane(soft('#cfe6ff', 0), 2.5, 1.5, pn.x, (py0 + py1) / 2, pn.z + 0.04, 0, 2), coldF = plane(soft('#8ec4ff', 0), 3.4, 4.4, 0.55, 0.012, -1.9, -Math.PI / 2, 2);
    const poolF = plane(soft('#ffca7c', 0), 3.4, 3.4, 0, 0.015, 0.05, -Math.PI / 2, 3), shadeF = plane(soft('#05030a', 0, false, ringT), 8, 8, 0, 0.012, 0, -Math.PI / 2, 2), shadeW = plane(soft('#05030a', 0, false, ringT), 7.4, 8.6, 0, 1.2, WZ + 0.3, 0, 3), poolA = plane(soft('#ffb868', 0), 3.6, 3.0, 0, 0.9, -0.7, 0, 4);
    const NM = 90, motes = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#ffd294', transparent: true, opacity: 0.5, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }), NM); motes.frustumCulled = false; put(motes, 3);
    K.done(); KT.done(); KG.done();

    const L = { win: light('#8fb0ff', R.window.x, 1.6, WZ + 0.4), l: light('#ffa450', -1.9, 2.0, -1.8), r: light('#ffa450', 2.0, 2.0, -1.8), f: light('#ffc484', 0, 1.9, 1.3), g: light('#ff9440', 0, H + 1.1, WZ - 0.3), cold: light('#a8d4ff', pn.x, 1.3, WZ + 1.2), pool: light('#ffd098', 0, 2.2, 0.7), fill: light('#6a80d0', 0, 2.6, 2.6) };
    const tmp = new THREE.Color(), dimW = new THREE.Color(), dimP = new THREE.Color(), v = new THREE.Vector3(), q1 = new THREE.Quaternion(), M5 = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), M6 = new THREE.Matrix4();
    const NIGHT = new THREE.Color(0.31, 0.41, 0.82), COLD = new THREE.Color(0.24, 0.32, 0.6), WHITE = new THREE.Color(1, 1, 1);

    return { frame(k2, nn, M, t = 0) {
      const torch = cl(M.torch ?? 1), out = cl(M.out ?? 0), cold = cl(M.cold ?? 0), pool = cl(M.pool ?? 0), crowd = cl(M.crowd ?? 1), table = (M.table ?? 1) > 0.5;
      gT.visible = table;
      // fires
      let lit = 0; const N = fires.length;
      fires.forEach((F, i) => { const a = 0.06 + 0.88 * i / (N - 1), alive = out < a, flare = alive ? cl(1 - (a - out) / 0.07) : 0, after = out - a;
        lit += alive ? 1 / N : 0;
        const sc = F.s * (0.45 + 0.55 * torch) * (1 + 0.75 * flare), fl = 0.9 + 0.1 * Math.sin(t * 9.3 + i * 2.1) * Math.sin(t * 5.7 + i);
        F.cubes.forEach((m, j) => { m.visible = alive && torch > 0.02; if (!m.visible) return; const [u, w0, , ux, uz, h0] = FL[j], w = w0 * sc, ox = Math.sin(t * 6.1 + i * 1.7 - u * 14) * u * 0.16, oz = Math.sin(t * 4.9 + i * 2.9 - u * 11) * u * 0.12, g = 1 + 0.14 * Math.sin(t * 8.7 + i * 1.9 + j);
          m.scale.set(w, h0 * 1.12 * sc * g, w); m.position.set(F.x + (ox + ux) * sc, G + F.y + u * sc * g * 0.95, F.z + (oz + uz) * sc); });
        const lv = alive ? torch * (1 + 0.9 * flare) * (1 - 0.35 * cold) : 0;
        F.sp.visible = F.halo.visible = lv > 0.01; F.sp.scale.setScalar(0.75 * F.s * (1 + 0.5 * flare) * fl); F.sp.material.opacity = Math.min(1, 0.4 * lv * fl); F.halo.material.opacity = Math.min(1, 0.3 * lv * fl);
        F.smoke.forEach((m, j) => { const p = (after - j * 0.014) / 0.3, on = !alive && p > 0 && p < 1; m.visible = on; if (!on) return; const s = (0.035 + 0.075 * p) * F.s;
          m.scale.set(s, s, s); m.position.set(F.x + 0.07 * Math.sin(j * 1.7 + p * 5 + t * 1.3) * p, G + F.y + 0.08 + 0.55 * p + 0.035 * j, F.z); m.rotation.set(j, j * 2 + t, 0); m.material.opacity = 0.5 * (1 - p); }); });
      // the hall's surfaces: dim toward night blue
      const dk = cl(1 - lit * (0.35 + 0.65 * torch) - 0.02);
      dimW.copy(WHITE).lerp(NIGHT, dk * 0.88).lerp(COLD, cold * 0.75 * (1 - dk)).multiplyScalar(1 - 0.12 * pool);
      dimP.copy(WHITE).lerp(NIGHT, dk * 0.7).lerp(tmp.setRGB(0.56, 0.68, 0.92), cold).multiplyScalar(1 - 0.25 * pool);
      for (const [m, base, cls] of mats) { tmp.copy(base).multiply(cls === 1 ? dimP : dimW); if (cls === 3) tmp.multiplyScalar(1 - 0.55 * Math.max(dk, cold * 0.8)); m.color.copy(tmp); if (m.emissive) m.emissive.copy(tmp); }
      // glows
      const warm = lit * torch * (1 - 0.7 * cold);
      floorGlow.material.opacity = 0.2 * warm * (1 - pool); wallGlow.material.opacity = 0.13 * warm * (1 - pool);
      const fc = 0.93 + 0.07 * Math.sin(t * 3.1) * Math.sin(t * 1.7);
      coldW.material.opacity = 0.1 * cold * fc; coldC.material.opacity = 0.035 * cold * fc; coldF.material.opacity = 0.3 * cold * fc; coldW.visible = coldC.visible = coldF.visible = cold > 0.01;
      poolF.material.opacity = 0.42 * pool; poolA.material.opacity = 0.07 * pool; shadeF.material.opacity = 0.8 * pool; shadeW.material.opacity = 0.62 * pool; poolF.visible = poolA.visible = shadeF.visible = shadeW.visible = pool > 0.01;
      // window fires
      winFires.forEach(({ b, s, g }, i) => { const f = 0.8 + 0.25 * Math.sin(t * 7 + i * 2.3) * Math.sin(t * 4.3 + i); b.scale.y = s * 1.3 * f; g.material.opacity = 0.55 * f; });
      // lights
      const lv = k2 * warm;
      L.l.intensity = L.r.intensity = 4.2 * lv; L.f.intensity = 3.4 * lv * (1 - 0.4 * pool); L.g.intensity = 3.0 * lv; L.win.intensity = 1.2 * k2;
      L.cold.intensity = 2.2 * k2 * cold * fc; L.pool.intensity = 4.2 * k2 * pool; L.fill.intensity = 5.5 * k2 * Math.max(dk, cold * 0.5);
      // guests
      let gi = -1, keep = true;
      parts.forEach((p, i) => { const g = guests[p.g];
        if (p.g !== gi) { gi = p.g; keep = g.keep < crowd && (g.grpId !== 3 || table);
          const calm = 1 - Math.max(cold, out, pool * 0.6), bob = Math.abs(Math.sin(t * g.sp + g.ph)) * 0.028 * calm, sway = 0.09 * Math.sin(t * g.sp * 0.5 + g.ph) * calm;
          q1.setFromAxisAngle(UP, g.ry + sway); M5.compose(v.set(g.x, G + g.y + bob, g.z), q1, one.setScalar(g.s)); }
        const lift = p.arm ? 0.07 * Math.max(0, Math.sin(t * g.sp * 0.6 + g.ph * 2)) * (1 - Math.max(cold, out)) - 0.09 * Math.max(cold, out) : 0;
        if (!keep) M6.makeScale(0, 0, 0); else M6.multiplyMatrices(M5, M4.compose(P.set(p.x, p.y + lift + p.h / 2, p.z), Q.identity(), S.set(p.w, p.h, p.d)));
        GM.setMatrixAt(i, M6); });
      GM.instanceMatrix.needsUpdate = true;
      // dust and sparks in the warm air
      for (let i = 0; i < NM; i++) { v.set(-2.4 + 4.8 * hh(i * 3.9) + 0.09 * Math.sin(t * 0.5 + i), G + 0.3 + ((2.6 * hh(i * 5.3) + t * (0.02 + 0.03 * hh(i))) % 2.6), -2.9 + 3.4 * hh(i * 7.7)); motes.setMatrixAt(i, M5.compose(v, q1.identity(), one.setScalar(0.005 + 0.007 * hh(i)))); }
      motes.instanceMatrix.needsUpdate = true; motes.material.opacity = 0.5 * lit * torch + 0.15;
    } };
  }
  return { makeBabylonHall };
}

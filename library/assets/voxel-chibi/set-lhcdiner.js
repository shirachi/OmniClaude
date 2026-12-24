// @reel letter-he-carried
// set-lhcdiner.js: a small cosy modern restaurant in the evening, table for two (spot `lhcDiner`, 2026-12-22). Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp), hh.
// This file must import nothing and touch no browser global at top level. Voxel build (SET_QUALITY_BAR.md): instanced blocks with tone jitter; lamps, bulbs and lit windows are MeshBasic
// blocks + additive glow sprites. Kit technique from set-cafefront.js. Nothing here moves with t. No lettering. Proof: reels/_lhc_diner_proof.
export const GROUND = -0.8;
const G0 = GROUND;

/** Stage-local chibi metres; camera az 0 looks at the window wall (-z). table = 0.8 x 0.5, top tableTop. kidSeat (left) / friendSeat (right): seated pose =
 *  { pos: seat, y: sitY, sit: 1, size: 1.2, yaw: +35 / -35 }. tray = clear spot on the runner, table centre-front (nothing else there). till = the small till on the counter (back right).
 *  cams: two (both), kid (the kid, az 18), tray (macro looking down), till (counter and till). */
export const LHC_DINER = {
  table: [0, G0, 0], tableW: 0.8, tableD: 0.5, tableTop: 0.42, kidSeat: [-0.62, G0, -0.02], friendSeat: [0.62, G0, -0.02], seatH: 0.28, sitY: 0.18,
  tray: [0, G0 + 0.42, 0.12], till: [1.5, G0 + 0.6, -1.8], counterTop: 0.6, window: [-1.2, 0.8, 0.66, 1.9], wallZ: -2.0, pendant: [0, G0 + 1.56, -0.08],
  cams: {
    two: { pos: [0, G0 + 0.85, 3.9], look: [0, G0 + 0.68, 0], fov: 46 },
    kid: { pos: [-0.56 + 2.1 * Math.sin(18 * Math.PI / 180), G0 + 0.9, 2.1 * Math.cos(18 * Math.PI / 180)], look: [-0.56, G0 + 0.68, 0], fov: 42 },
    tray: { pos: [0, G0 + 0.95, 0.12 + 1.15], look: [0, G0 + 0.44, 0.1], fov: 40 },
    till: { pos: [1.3, G0 + 1.05, 0.45], look: [1.5, G0 + 0.78, -1.75], fov: 40 },
  },
};
export const LHC_DINER_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-60, 60], room: 'lhcDiner' };
/** Mood keys: lamps 0..1 (pendants, sconces, candle), street 0..1 (the blue street behind the window). */
export const LHC_DINER_MOODS = {
  lhcDinerEve: { gain: '#fff6e6', lift: '#020200', sat: 1.12, exposure: 1.0, vig: 0.18, hour: 10.5, fjGain: '#fffdfa', fjExposure: 1.0, card: [1.0, 0.94, 0.86], fog: '#dfe6dc', key: 1, lamps: 1, street: 1 },
};
export const lhcDinerMood = (name = 'lhcDinerEve', keys = {}) => ({ ...(typeof name === 'string' ? LHC_DINER_MOODS[name] : name), ...keys });

export function lhcDinerSets({ THREE, tools, hh }) {
  const G = G0, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
  const geo = new THREE.BoxGeometry(1, 1, 1);
  /** voxel kit: add(tone, x, y0, z, w, h, d), x z centre, y0 = bottom above ground; one InstancedMesh per tone */
  function kit(grp) {
    const by = new Map(), M4 = new THREE.Matrix4(), mats = [];
    return { add(c, x, y0, z, w, h, d) { let L = by.get(c); if (!L) by.set(c, (L = [])); L.push(x, y0 + h / 2, z, w, h, d); },
      done() { for (const [c, L] of by) { const m = new THREE.MeshLambertMaterial({ color: c, emissive: c, fog: false }), n = L.length / 6, im = new THREE.InstancedMesh(geo, m, n);
        for (let i = 0; i < n; i++) { M4.makeScale(L[i * 6 + 3], L[i * 6 + 4], L[i * 6 + 5]); M4.setPosition(L[i * 6], G + L[i * 6 + 1], L[i * 6 + 2]); im.setMatrixAt(i, M4); }
        im.frustumCulled = false; grp.add(im); m.userData.base = m.color.clone(); mats.push(m); } by.clear(); },
      tint(col, k = 1) { for (const m of mats) { m.color.copy(m.userData.base).multiplyScalar(k); m.emissive.copy(m.userData.base).multiply(col); } } };
  }
  /** unlit blocks (bulbs, lit windows); mat.color scales them all */
  function glowKit(grp) {
    const L = [], M4 = new THREE.Matrix4(), col = new THREE.Color(), mat = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
    return { mat, add(c, x, y0, z, w, h, d) { L.push([c, x, y0 + h / 2, z, w, h, d]); },
      done() { if (!L.length) return; const im = new THREE.InstancedMesh(geo, mat, L.length); L.forEach(([c, x, y, z, w, h, d], i) => { M4.makeScale(w, h, d); M4.setPosition(x, G + y, z); im.setMatrixAt(i, M4); im.setColorAt(i, col.set(c)); });
        im.instanceColor.needsUpdate = true; im.frustumCulled = false; grp.add(im); } };
  }

  function makeLhcDiner(grp) {
    const { canvasTex, shade, light } = tools(grp), P = LHC_DINER, [WX0, WX1, WY0, WY1] = P.window, WZ = P.wallZ;
    const R = kit(grp), F = kit(grp), S = kit(grp);                 // room, table + chairs + clutter, street outside
    const LI = glowKit(grp), LS = glowKit(grp);                     // inside lamps, street lights
    const tones = (hex, s = 1) => [0.86, 0.93, 1, 1.07, 1.14].map((k) => shade(hex, 1 + (k - 1) * s));
    const radialT = canvasTex(64, 64, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.22, 0.5], [0.55, 0.13], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const addM = (hex, a) => ({ map: radialT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: hex, fog: false, opacity: a });
    const GLOW = { in: [], street: [] };
    const glow = (set, x, y, z, s, hex, a = 0.5, sy = s) => { const m = new THREE.Sprite(new THREE.SpriteMaterial(addM(hex, a))); m.scale.set(s, sy, 1); m.position.set(x, G + y, z); m.renderOrder = 5; grp.add(m); GLOW[set].push([m.material, a]); };
    const pool = (set, x, y, z, sx, sz, hex, a, wall = false) => { const g = new THREE.PlaneGeometry(sx, sz); if (!wall) g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial(addM(hex, a))); m.position.set(x, G + y, z); m.renderOrder = 1; grp.add(m); GLOW[set].push([m.material, a]); };
    const shadow = (x, y, z, sx, sz, a) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: radialT, color: '#160806', transparent: true, depthWrite: false, opacity: a, fog: false })); m.position.set(x, G + y, z); m.renderOrder = 2; grp.add(m); };

    // ---- evening sky dome + dark ground far below the room
    const sky = new THREE.Mesh(new THREE.SphereGeometry(40, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, map: canvasTex(4, 512, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); for (const [e, k] of [[90, '#0d1a46'], [30, '#1d3272'], [10, '#3a5698'], [2, '#7a78a8'], [-4, '#22305a'], [-90, '#0c1226']]) g.addColorStop((90 - e) / 180, k); c.fillStyle = g; c.fillRect(0, 0, w, h); }) }));
    sky.position.y = G; sky.renderOrder = -3; grp.add(sky);
    const base = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#141c34', fog: false })); base.position.y = G - 0.06; grp.add(base);

    // ---- floor: honey-dark planks
    const PLANK = ['#7a4e32', '#70462c', '#86583a', '#664028', '#8e6040'];
    R.add('#3c2418', 0, -0.07, 1.5, 7.4, 0.035, 7.2);
    for (let i = 0; i < 46; i++) { const x = -3.33 + i * 0.148; let z = WZ - (hh(i * 3.7) * 0.5); let k = 0; while (z < 5) { const L = 0.45 + 0.4 * hh(i * 5.1 + k * 2.3), a = Math.max(z, WZ), b = Math.min(z + L, 5); if (b - a > 0.02) R.add(pick(PLANK, hh(i * 7.3 + k * 4.9)), x, -0.05, (a + b) / 2, 0.142, 0.048 + 0.004 * hh(i + k), b - a - 0.008); z += L; k++; } }

    // ---- back wall: wood wainscot, deep red plaster above, the big window
    const RED = tones('#86322f', 0.9), WAIN = tones('#5e3724'), TRIM = '#c89868';
    const inWin = (x, y) => x > WX0 && x < WX1 && y > WY0 && y < WY1;
    for (let r = 0; r * 0.12 < 2.64; r++) for (let x = -3.36 + (r % 2) * 0.08; x < 3.4; x += 0.16) { const y = r * 0.12, low = y < 0.66, q = hh(x * 5.3 + r * 7.7);
      const a = x - 0.08, b = x + 0.08, cut = y + 0.06 > WY0 && y + 0.06 < WY1 && b > WX0 && a < WX1;
      const put = (l, rr) => { if (rr - l > 0.012) R.add(pick(low ? WAIN : RED, q), (l + rr) / 2, y, WZ - 0.08 + 0.016 * (hh(q * 31) - 0.5), rr - l - 0.004, 0.117, 0.16); };
      if (!cut) put(a, b); else { put(a, Math.min(b, WX0)); put(Math.max(a, WX1), b); } }
    for (let x = -3.3; x < 3.3; x += 0.3) if (x + 0.15 < WX0 || x - 0.15 > WX1) R.add(TRIM, x, 0.66, WZ + 0.015, 0.296, 0.045, 0.05);
    // window frame, mullions, sill
    const FR = tones('#d8b080', 0.6), wcx = (WX0 + WX1) / 2, ww = WX1 - WX0;
    for (const x of [WX0, WX1]) R.add(FR[2], x, WY0 - 0.04, WZ + 0.01, 0.075, WY1 - WY0 + 0.1, 0.1); R.add(FR[3], wcx, WY1, WZ + 0.02, ww + 0.14, 0.075, 0.12); R.add(FR[4], wcx, WY0 - 0.06, WZ + 0.05, ww + 0.2, 0.06, 0.18);
    for (let k = 1; k < 3; k++) R.add(FR[1], WX0 + k * ww / 3, WY0, WZ - 0.06, 0.032, WY1 - WY0, 0.04); R.add(FR[1], wcx, WY0 + 0.84, WZ - 0.06, ww, 0.032, 0.04);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww, WY1 - WY0), new THREE.MeshBasicMaterial({ color: '#6c94e0', transparent: true, opacity: 0.1, depthWrite: false, fog: false })); glass.position.set(wcx, G + (WY0 + WY1) / 2, WZ - 0.09); glass.renderOrder = 3; grp.add(glass);
    for (const x of [WX0 + 0.11, WX1 - 0.11]) for (let i = 0; i < 3; i++) R.add(shade('#d8a060', 0.9 + 0.08 * i), x + (i - 1) * 0.045, WY0 + 0.04, WZ + 0.06 + 0.012 * (i % 2), 0.046, WY1 - WY0 - 0.02, 0.03);   // curtains
    R.add('#5a3a28', wcx, WY1 + 0.09, WZ + 0.08, ww + 0.1, 0.022, 0.022);

    // ---- the blue street behind the window
    for (let x = -6; x < 6; x += 0.4) for (let z = -6.4; z < WZ - 0.2; z += 0.4) S.add(pick(['#38487a', '#32406e', '#404f84'], hh(x * 3 + z * 7)), x, -0.05, z, 0.39, 0.05, 0.39);
    const HOUSE = ['#56669c', '#6a5a8c', '#4c6a94', '#76688e'];
    for (let i = 0; i < 7; i++) { const x0 = -5.2 + i * 1.5, w = 1.5, h = 1.3 + 1.1 * hh(i * 3.3), z = -5.4 - 0.5 * (i % 2), TN = tones(HOUSE[i % 4]);
      for (let r = 0; r * 0.2 < h; r++) for (let k = 0; k < 6; k++) S.add(pick(TN, hh(i * 11 + r * 5 + k * 3)), x0 + 0.125 + k * 0.25, r * 0.2, z, 0.248, 0.198, 0.3);
      S.add('#2a3360', x0 + w / 2, Math.ceil(h / 0.2) * 0.2, z, w + 0.04, 0.1, 0.4);
      for (let fl = 0; fl < 3 && 0.5 + fl * 0.6 < h - 0.3; fl++) for (let k = 0; k < 3; k++) { const q = hh(i * 7 + fl * 13 + k * 5.7), x = x0 + 0.27 + k * 0.48, y = 0.55 + fl * 0.6; S.add('#aab4d8', x, y - 0.04, z + 0.17, 0.26, 0.04, 0.04);
        if (q < 0.55) { LS.add(shade(pick(['#ffc86c', '#ffb454', '#ffdc98'], hh(q * 91)), 0.85), x, y, z + 0.155, 0.2, 0.28, 0.02); S.add('#40385c', x, y, z + 0.17, 0.02, 0.28, 0.02); } else LS.add('#1c2a58', x, y, z + 0.155, 0.2, 0.28, 0.02); } }
    { const x = -0.62, z = -3.5; S.add('#1c2238', x, 0, z, 0.06, 1.55, 0.06); S.add('#1c2238', x, 1.55, z, 0.17, 0.04, 0.17); LS.add('#ffe0a0', x, 1.38, z, 0.12, 0.17, 0.12); glow('street', x, 1.46, z + 0.1, 0.8, '#ffb860', 0.75); }
    for (const [x, y, z, s, c, a] of [[-1.05, 1.02, -4.2, 0.26, '#ffb860', 0.8], [-0.2, 0.88, -3.9, 0.2, '#ff8868', 0.7], [0.3, 1.08, -4.6, 0.3, '#ffd890', 0.6], [0.62, 0.84, -3.6, 0.17, '#8ad8ff', 0.7], [-0.95, 1.7, -4.8, 0.22, '#ffcf80', 0.5], [0.5, 1.65, -4.4, 0.18, '#ffa8b8', 0.5], [0.05, 0.8, -3.2, 0.14, '#ffe8b0', 0.8]]) glow('street', x, y, z, s, c, a);
    for (const [x, c] of [[0.22, '#b84a58'], [-1.3, '#3c8a8c']]) { S.add(c, x, 0.14, -3.3, 0.62, 0.2, 0.3); S.add(shade(c, 0.8), x - 0.04, 0.34, -3.3, 0.34, 0.16, 0.28); for (const s of [-1, 1]) S.add('#181c2c', x + s * 0.2, 0.04, -3.14, 0.13, 0.13, 0.03); LS.add('#fff0c0', x + 0.3, 0.23, -3.14, 0.04, 0.05, 0.02); }

    // ---- red tufted booth along the back wall under the window, a second little table behind
    const BOOTH = tones('#b0302c', 0.8);
    for (let x = -2.32, i = 0; x < 0.62; x += 0.24, i++) { R.add('#4a2a1c', x, 0, WZ + 0.21, 0.238, 0.19, 0.36); R.add(BOOTH[2 + (i % 2)], x, 0.19, WZ + 0.23, 0.232, 0.09, 0.4); R.add(BOOTH[1 + (i % 2) * 2], x, 0.3, WZ + 0.08, 0.224, 0.33, 0.13); R.add(BOOTH[4], x, 0.625, WZ + 0.08, 0.232, 0.05, 0.15); R.add('#e0b060', x + 0.12, 0.47, WZ + 0.15, 0.022, 0.022, 0.012); R.add('#e0b060', x, 0.47, WZ + 0.152, 0.022, 0.022, 0.012); R.add(BOOTH[0], x, 0.33, WZ + 0.152, 0.012, 0.27, 0.012); R.add('#e8c480', x, 0.262, WZ + 0.436, 0.232, 0.014, 0.012); }
    // scatter cushions standing on the seat against the back: pillow silhouette (short top and bottom rows, plump middle), two woven stripes
    for (const [x, c, c2] of [[-0.47, '#d89a2c', '#f4d890'], [0.46, '#2e7a78', '#9ad0c0'], [-1.75, '#2e7a78', '#9ad0c0']]) { const z = WZ + 0.19;
      for (const [y, h, w, d] of [[0.28, 0.022, 0.15, 0.06], [0.302, 0.026, 0.19, 0.08], [0.328, 0.094, 0.17, 0.1], [0.422, 0.026, 0.19, 0.08], [0.448, 0.022, 0.15, 0.06]]) R.add(shade(c, 0.94 + d), x, y, z, w, h, d);
      for (const q of [-1, 1]) { R.add(c, x + q * 0.096, 0.306, z, 0.022, 0.138, 0.06); R.add(c2, x + q * 0.038, 0.33, z + 0.047, 0.018, 0.09, 0.01); } }
    const top = (K, x, y, z, w, d, TN, n, sd) => { for (let i = 0; i < n; i++) K.add(pick(TN, hh(i * 3.3 + sd)), x, y, z - d / 2 + (i + 0.5) * d / n, w, 0.035, d / n - 0.003); };
    { const x = -1.02, z = -1.25; top(R, x, 0.385, z, 0.46, 0.36, tones('#a86c40'), 4, 9); R.add('#2c2428', x, 0.03, z, 0.05, 0.36, 0.05); R.add('#2c2428', x, 0, z, 0.24, 0.035, 0.24); R.add('#f0e4cc', x - 0.1, 0.42, z, 0.11, 0.012, 0.11); R.add('#f4ecd8', x + 0.08, 0.42, z - 0.04, 0.035, 0.06, 0.035); LI.add('#ffd880', x + 0.08, 0.48, z - 0.04, 0.02, 0.03, 0.02); glow('in', x + 0.08, 0.5, z, 0.3, '#ffa850', 0.55); }

    // ---- counter at the back right: panelled front, pale top, till, coffee machine, shelves with bottles
    const CF = tones('#3f6e66', 0.8);
    for (let x = 0.72, i = 0; x < 2.7; x += 0.165, i++) R.add(pick(CF, hh(i * 4.1)), x + 0.08, 0.03, -1.56 + 0.012 * (i % 2), 0.158, 0.52, 0.06);
    R.add('#24302e', 1.71, 0, -1.72, 1.98, 0.55, 0.28); for (let i = 0; i < 9; i++) R.add(pick(['#d8c4a0', '#ceb894', '#e2d0ac'], hh(i)), 0.82 + i * 0.222, 0.55, -1.72, 0.22, 0.05, 0.46); R.add('#d0a050', 1.71, 0.1, -1.5, 2.0, 0.022, 0.022);
    { const [tx, , tz] = P.till; R.add('#2c2c3a', tx, 0.6, tz + 0.03, 0.24, 0.07, 0.2); R.add('#454558', tx, 0.67, tz - 0.01, 0.22, 0.05, 0.12); R.add('#2c2c3a', tx, 0.72, tz - 0.05, 0.035, 0.07, 0.035); R.add('#2c2c3a', tx, 0.78, tz - 0.05, 0.17, 0.11, 0.035); LI.add('#9ae8d0', tx, 0.795, tz - 0.03, 0.14, 0.08, 0.008); for (let i = 0; i < 9; i++) R.add('#e8e4d8', tx - 0.05 + (i % 3) * 0.05, 0.72, tz + 0.01 - Math.floor(i / 3) * 0.028 + 0.02, 0.028, 0.012, 0.018); }
    { const x = 0.96, z = -1.74; R.add('#c8ccd4', x, 0.6, z, 0.24, 0.24, 0.2); R.add('#b83c34', x, 0.84, z, 0.26, 0.06, 0.22); R.add('#2c2c34', x, 0.68, z + 0.11, 0.1, 0.05, 0.04); R.add('#f4ecd8', x, 0.62, z + 0.13, 0.05, 0.055, 0.05); for (let i = 0; i < 3; i++) R.add('#f4ecd8', x - 0.07 + i * 0.07, 0.9, z, 0.05, 0.05, 0.05); }
    R.add('#8a5a34', 2.05, 0.6, -1.7, 0.3, 0.07, 0.2); for (let i = 0; i < 4; i++) R.add(pick(['#d89a50', '#c8843c', '#e0aa60'], hh(i * 7)), 1.95 + i * 0.065, 0.66, -1.7, 0.058, 0.055, 0.13);
    for (const [y, s] of [[1.04, 0], [1.4, 1], [1.76, 2]]) { R.add('#5a3620', 1.62, y, WZ + 0.08, 1.4, 0.035, 0.16); LI.add('#ffcf80', 1.62, y - 0.012, WZ + 0.14, 1.36, 0.01, 0.015); pool('in', 1.62, y + 0.14, WZ + 0.015, 1.6, 0.36, '#ff9c40', 0.26, true);
      for (let i = 0; i < 14; i++) { const q = hh(i * 3.3 + s * 17), x = 0.98 + i * 0.098, c = pick(['#3f8a5c', '#c8783c', '#8a2c38', '#3c6c9c', '#e8d4a0', '#58a090'], hh(q * 29)); if (q < 0.1) continue; const h = 0.11 + 0.07 * hh(q * 41); R.add(c, x, y + 0.035, WZ + 0.08, 0.06, h, 0.06); R.add(shade(c, 1.15), x, y + 0.035 + h, WZ + 0.08, 0.028, 0.06, 0.028); R.add('#f0e4c8', x, y + 0.035 + h * 0.3, WZ + 0.112, 0.045, h * 0.3, 0.008); } }

    // ---- framed pictures (little pixel landscapes, no text)
    const picture = (x, y, z, w, h, side, sd) => { const bx = (c, u, v, d, ww2, hh2, dd) => side ? R.add(c, x - side * d, v, z + u, dd, hh2, ww2) : R.add(c, x + u, v, z + d, ww2, hh2, dd);
      const skies = ['#f0b878', '#8cc0d8', '#e89a8c'], land = ['#4c8a60', '#7a6aa0', '#c07a44'];
      bx('#d8a850', 0, y, 0.012, w + 0.07, h + 0.07, 0.03); bx(skies[sd % 3], 0, y + 0.035 + h * 0.42, 0.028, w, h * 0.58, 0.012); bx(land[sd % 3], 0, y + 0.035, 0.028, w, h * 0.42, 0.012);
      bx(shade(land[sd % 3], 0.8), -w * 0.18, y + 0.035 + h * 0.42, 0.036, w * 0.4, h * 0.16, 0.008); bx('#fff0c0', w * 0.22, y + 0.035 + h * 0.66, 0.036, w * 0.14, w * 0.14, 0.008); };
    picture(-1.66, 1.1, WZ, 0.3, 0.36, 0, 0); picture(-2.2, 1.35, WZ, 0.34, 0.28, 0, 1); picture(-1.66, 1.62, WZ, 0.3, 0.22, 0, 2); picture(-0.6, 2.08, WZ, 0.28, 0.22, 0, 1); picture(0.22, 2.08, WZ, 0.28, 0.22, 0, 2); picture(2.62, 1.3, WZ, 0.34, 0.42, 0, 0);

    // ---- side walls (red panels), ceiling and beams
    for (const s of [-1, 1]) { const X = s * 3.3;
      for (let r = 0; r * 0.22 < 2.64; r++) for (let z = WZ + 0.11; z < 5; z += 0.22) { const y = r * 0.22; R.add(pick(y < 0.66 ? WAIN : RED, hh(z * 3 + r * 7 + s)), X + s * 0.06, y, z, 0.16, 0.217, 0.217); }
      R.add(TRIM, X - s * 0.03, 0.66, 1.5, 0.05, 0.05, 7); for (const [z, sd] of [[-0.9, 1], [0.6, 2], [2.2, 0]]) picture(X, 1.15, z, 0.44, 0.36, s, sd);
      for (const z of [-0.15, 1.4]) { R.add('#c89850', X - s * 0.05, 1.45, z, 0.06, 0.05, 0.06); LI.add('#ffe0a0', X - s * 0.11, 1.48, z, 0.09, 0.12, 0.09); glow('in', X - s * 0.18, 1.54, z, 0.7, '#ffa850', 0.5); } }
    for (let x = -3.2; x < 3.3; x += 0.4) for (let z = WZ + 0.2; z < 5; z += 0.4) R.add(pick(['#4a2c22', '#52322a', '#44281e'], hh(x * 7 + z * 3)), x, 2.64, z, 0.398, 0.06, 0.398);
    for (const z of [-1.2, 0.3, 1.8]) R.add('#2e1c14', 0, 2.52, z, 6.6, 0.12, 0.14);

    // ---- pendant lamps: one over the table, two smaller over booth and counter
    const pendant = (x, y, z, r, big) => { R.add('#2a2024', x, y + r * 0.95, z, 0.012, 2.64 - y - r * 0.95, 0.012); const G3 = tones('#e0a040', 0.7);
      for (const [dy, k] of [[0.62, 0.34], [0.4, 0.62], [0.18, 0.86], [0, 1]]) R.add(G3[Math.round(k * 4)], x, y + dy * r, z, 2 * r * k, r * 0.23, 2 * r * k); R.add('#7a5020', x, y + r * 0.85, z, r * 0.36, r * 0.16, r * 0.36);
      LI.add('#fff0c0', x, y - r * 0.2, z, r * 0.85, r * 0.2, r * 0.85); glow('in', x, y - 0.02, z + r, big ? 0.75 : 0.45, '#ffc060', big ? 0.55 : 0.6); };
    pendant(P.pendant[0], 1.53, P.pendant[2], 0.15, true); pendant(-1.0, 1.62, -1.25, 0.09, false); pendant(1.35, 2.0, -1.45, 0.09, false); pendant(-2.2, 1.75, -0.6, 0.09, false); pendant(2.3, 1.75, -0.4, 0.09, false);
    pool('in', 0, P.tableTop + 0.006, 0, 0.95, 0.7, '#ffb860', 0.2); pool('in', 0, 0.012, 0.15, 2.6, 2.0, '#ff9c48', 0.2); pool('in', 0, 1.1, WZ + 0.02, 3.6, 2.4, '#ff9440', 0.1, true);

    // ---- table for two: plank top, apron, four legs, checked runner; plates and glasses pushed to the back, centre-front clear
    const TW = P.tableW, TD = P.tableD, TT = P.tableTop, WD = tones('#b4744a', 0.9);
    top(F, 0, TT - 0.035, 0, TW, TD, WD, 5, 3);
    for (const s of [-1, 1]) { F.add('#86512f', 0, TT - 0.085, s * (TD / 2 - 0.045), TW - 0.08, 0.05, 0.025); F.add('#86512f', s * (TW / 2 - 0.045), TT - 0.085, 0, 0.025, 0.05, TD - 0.08); for (const q of [-1, 1]) F.add('#7a4828', s * (TW / 2 - 0.05), 0, q * (TD / 2 - 0.05), 0.045, TT - 0.035, 0.045); }
    const checkT = canvasTex(64, 128, (c, w, h) => { const q = 16; for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i % 2) && (j % 2) ? '#a8302c' : (i % 2) || (j % 2) ? '#d4786a' : '#f4e8d0'; c.fillRect(i * q, j * q, q, q); } }); checkT.magFilter = THREE.NearestFilter;
    const cloth = new THREE.MeshLambertMaterial({ map: checkT, emissiveMap: checkT, emissive: '#666666', fog: false });
    for (const [h, d, y, z] of [[0.006, TD + 0.008, TT - 0.002, 0], [0.09, 0.006, TT - 0.086, TD / 2 + 0.006]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, h, d), cloth); m.position.set(0, G + y + h / 2, z); grp.add(m); }
    const disc = (x, y, z, r, h, c, o = 1) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.86, h, 20), o < 1 ? new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, fog: false }) : new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c).multiplyScalar(0.3), fog: false })); m.position.set(x, G + y + h / 2, z); if (o < 1) m.renderOrder = 4; grp.add(m); };
    for (const s of [-1, 1]) { const x = s * 0.27, z = -0.12; disc(x, TT + 0.002, z, 0.092, 0.012, '#f4efe2'); disc(x, TT + 0.014, z, 0.062, 0.002, '#d8d2c4'); F.add('#c8783c', x + 0.015 * s, TT + 0.016, z + 0.01, 0.02, 0.008, 0.016); F.add('#c8ccd4', x - 0.01, TT + 0.016, z - 0.012, 0.075, 0.007, 0.011);
      const gx = s * 0.2, gz = -0.21; disc(gx, TT + 0.002, gz, 0.028, 0.085, '#cfe8ff', 0.4); disc(gx, TT + 0.004, gz, 0.022, 0.024, s < 0 ? '#e89848' : '#a83848', 0.85); disc(gx, TT + 0.085, gz, 0.03, 0.004, '#ffffff', 0.6); }
    disc(0, TT + 0.006, -0.19, 0.026, 0.05, '#f0e2c4'); LI.add('#ffd070', 0, TT + 0.062, -0.19, 0.014, 0.026, 0.014); glow('in', 0, TT + 0.08, -0.17, 0.2, '#ffa448', 0.6);
    shadow(0, 0.01, 0, 1.15, 0.8, 0.5);

    // ---- two wooden chairs with red cushions; the seat lies just behind the card plane, the back on the outer side
    const CH = tones('#a86a40'), chair = (x, z, s, sd) => { const y = P.seatH, cz = z - 0.135;
      for (let i = 0; i < 5; i++) F.add(pick(CH, hh(i * 3 + sd)), x - s * 0.02, y - 0.055, cz - 0.104 + i * 0.052, 0.27, 0.03, 0.05);
      F.add('#c43c34', x - s * 0.01, y - 0.026, cz + 0.004, 0.23, 0.028, 0.232); F.add('#d85a48', x - s * 0.01, y - 0.004, cz, 0.2, 0.008, 0.2);
      for (const a of [-0.13, 0.085]) for (const b of [-0.105, 0.105]) F.add(CH[0], x + a * s - (a > 0 ? 0 : 0), 0, cz + b, 0.032, y - 0.05, 0.032);
      for (const b of [-0.105, 0.105]) F.add(CH[1], x - s * 0.022, 0.09, cz + b, 0.22, 0.02, 0.02); F.add(CH[2], x + s * 0.085, 0.14, cz, 0.022, 0.022, 0.21);
      const bx = x - s * 0.15; for (const b of [-0.11, 0.11]) { F.add(CH[2], bx, 0, cz + b, 0.034, 0.3, 0.034); F.add(CH[2], bx - s * 0.012, 0.29, cz + b, 0.032, 0.32, 0.032); F.add(CH[4], bx - s * 0.012, 0.61, cz + b, 0.042, 0.025, 0.042); }
      F.add(CH[3], bx - s * 0.012, 0.53, cz, 0.026, 0.07, 0.19); F.add(CH[1], bx - s * 0.012, 0.4, cz, 0.022, 0.035, 0.19);
      shadow(x, 0.009, z - 0.08, 0.6, 0.5, 0.75); };
    chair(P.kidSeat[0], P.kidSeat[2], 1, 1); chair(P.friendSeat[0], P.friendSeat[2], -1, 2);

    // ---- foreground corners + floor clutter: plants, a coat stand by the left wall
    const plant = (x, z, h, n, sd) => { R.add('#b0603c', x, 0, z, 0.22, 0.2, 0.22); R.add('#c87850', x, 0.17, z, 0.25, 0.045, 0.25); for (let i = 0; i < n; i++) { const u = hh(i * 1.3 + sd) * 6.28, v = hh(i * 2.9 + sd), r = 0.15 * Math.sin(Math.PI * (0.15 + 0.8 * v)) * (0.5 + 0.5 * hh(i * 7 + sd)); R.add(pick(['#3f7a50', '#4c8c5c', '#346844', '#5c9c68'], hh(i * 5 + sd)), x + r * Math.cos(u), 0.2 + h * v, z + r * Math.sin(u), 0.08, 0.075, 0.08); } };
    plant(-1.9, -1.0, 0.75, 90, 2); plant(2.0, -0.7, 0.55, 60, 11); plant(-1.7, 0.7, 0.4, 46, 23); plant(1.75, 0.8, 0.34, 40, 31);
    // a woven rug under the table: border, field, diamonds (breaks up the floor in the two-shot)
    for (let i = 0; i < 25; i++) for (let j = 0; j < 19; j++) { const x = -1.2 + i * 0.1, z = -0.66 + j * 0.1, e = Math.min(i, 24 - i, j, 18 - j), d = (Math.abs(((i + 3) % 6) - 3) + Math.abs((j % 6) - 3));
      const c = e === 0 ? '#2c3a58' : e === 1 ? '#d8a858' : e === 2 ? '#2c3a58' : d <= 1 ? '#d8b878' : d === 2 ? '#8a2c30' : '#34466a'; R.add(shade(c, 0.93 + 0.1 * hh(i * 3 + j * 7)), x, -0.004, z, 0.099, 0.012, 0.099); }
    for (const K of [R, F, S, LI, LS]) K.done();

    // ---- lights: warm key under the pendant, soft front fill, warm counter and corner, cool street rim
    const key = light('#ffc078', 0, 1.35, 0.15), front = light('#ffd4a0', 0.2, 1.3, 1.8), bar = light('#ffab58', 1.5, 1.45, -1.2), corner = light('#ffa454', -1.8, 1.5, -0.9), rim = light('#7a9cff', -0.2, 1.3, -1.75), outside = light('#8aa4f4', 0, 2.4, -3.6);
    const tR = new THREE.Color(), tF = new THREE.Color(), tS = new THREE.Color();
    return { frame(k2, n, M) {
      const lv = clamp(M.lamps ?? 1), st = clamp(M.street ?? 1);
      R.tint(tR.setRGB(0.12 + 0.15 * lv, 0.13 + 0.11 * lv, 0.18 + 0.07 * lv), 0.66); F.tint(tF.setRGB(0.16 + 0.18 * lv, 0.16 + 0.14 * lv, 0.19 + 0.09 * lv), 0.74); S.tint(tS.setRGB(0.22, 0.3, 0.55), 0.3 + 0.4 * st);
      key.intensity = k2 * (0.1 + 0.75 * lv); front.intensity = k2 * (0.15 + 0.65 * lv); bar.intensity = k2 * 1.5 * lv; corner.intensity = k2 * 1.4 * lv; rim.intensity = k2 * 1.3 * st; outside.intensity = k2 * 6 * st;
      LI.mat.color.setScalar(0.3 + 0.72 * lv); LS.mat.color.setScalar(0.35 + 0.65 * st);
      for (const [m, a] of GLOW.in) m.opacity = a * (0.1 + 0.9 * lv); for (const [m, a] of GLOW.street) m.opacity = a * st;
    } };
  }
  return { makeLhcDiner };
}

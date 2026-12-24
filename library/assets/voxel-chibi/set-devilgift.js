// @reel devils-favorite-gift
// set-devilgift.js: three built sets for "The Devil's Favorite Gift" (2026-12-22): spots dgBedroom (the tiny poor bedroom), dgOffice (evening office party), dgRoad (sunny country road).
// Built to SET_QUALITY_BAR.md: instanced blocks with tone jitter (Lambert + own colour as emissive); canvas only for sky, city, glows and light sheets.
// Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp) and hh (hash 0..1).
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
// Mood keys (spread onto a mood: ({ ...DG_MOODS.roadDay, scroll: f * 0.12 }); moodMix() drops them): tint (block colour), em (block glow),
// bedroom moon 0..1, lamp 0..1; office party 0..1 (string lights, ceiling lamps), desk 0..1 (the one desk lamp); road scroll (metres the roadside has moved toward the lens).
export const GROUND = -0.8;
const G0 = GROUND;

/** Tiny bedroom, stage-local chibi metres, heights above ground. Back wall z -1.25, ceiling 2.1, side walls x +-1.5 near the bed, stepping outward toward the lens.
 *  bed = [x0, x1, z0, z1], blanket top bedH (headboard left). kneel = the man at HERE in side view (yaw -90, facing the headboard / screen left, or +90), hands on the blanket edge.
 *  boxAt = free floor to the right of him for the cardboard box; sitEdge = sitting point on the bed edge (pose sit: 1, y: sitY). table = crate beside the bed foot, lamp = its small lamp. */
export const DG_BED = { x: 1.5, back: -1.25, front: 8, h: 2.1, bed: [-1.08, 0.66, -1.2, -0.45], bedH: 0.3, kneel: [0, G0, 0], boxAt: [0.66, G0, 0.05], sitEdge: [-0.25, G0, -0.4], sitY: 0.22,
  win: [0.0, 0.62, 0.86, 1.46], table: [0.78, 1.12, -1.2, -0.86], lamp: [0.95, G0 + 0.46, -1.02], bulb: [-0.38, G0 + 1.5, -0.55] };
/** Office. Back wall z -2.6 with four tall windows, ceiling 2.8, side walls x +-3.4. Clear floor x -2..2, z -1.5..1.4. party = five standing marks (the man first, centre).
 *  riser = [x0, x1, z0, z1], top riserH; devil = the point on top of it (actor pos; add y: riserH). deskSeat = chair behind the lamp desk, facing the lens (pose sit: 1, y: sitY);
 *  deskStand = standing just right of that desk. banner = blank board [x0, x1, y0, y1] on the back wall. lamp = the desk lamp. */
export const DG_OFFICE = { x: 3.4, back: -2.6, front: 8, h: 2.8, party: [[0, G0, 0], [-0.7, G0, -0.35], [0.68, G0, -0.3], [-1.3, G0, -0.9], [0.3, G0, -1.0]],
  riser: [0.72, 1.56, -1.72, -1.2], riserH: 0.18, devil: [1.12, G0, -1.44], deskSeat: [-0.95, G0, -2.24], sitY: 0.2, deskStand: [-0.2, G0, -1.65], lamp: [-0.58, G0 + 0.72, -1.92],
  banner: [-1.2, 1.2, 2.06, 2.46] };
/** Country road running away toward -z (az 0). Asphalt x -1.3..1.3, flat at y 0. car = where the car prop stands (rear to the lens), behind = a standing spot by its boot.
 *  Trees keep |x| >= 3.9 (camera dist <= 6). period = the roadside repeats every `period` metres of scroll. */
export const DG_ROAD = { half: 1.3, car: [0, G0, -0.5], behind: [-0.75, G0, 0.35], period: 18 };

const sp = (room) => ({ at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-35, 35], room });
export const DGBED_SPOT = sp('dgBedroom'), DGOFFICE_SPOT = sp('dgOffice'), DGROAD_SPOT = sp('dgRoad');

const md = (o) => ({ gain: '#ffffff', lift: '#030303', sat: 1.05, exposure: 1.0, vig: 0.24, hour: 23.5, fjGain: '#ffffff', fjExposure: 1.0, card: [1, 0.95, 0.88], fog: '#181820', key: 0, tint: '#ffffff', em: 1, ...o });
export const DG_MOODS = {
  bedNight:    md({ gain: '#c4d0ff', lift: '#03050c', sat: 0.96, vig: 0.4, fjGain: '#eef1ff', card: [0.66, 0.75, 1.0], fog: '#0c1020', tint: '#8c9cd0', em: 0.72, moon: 1, lamp: 0 }),     // blue moonlight, faces readable
  bedLate:     md({ gain: '#ffe6c4', lift: '#070408', sat: 1.02, vig: 0.38, fjGain: '#fff0dc', card: [0.98, 0.8, 0.66], fog: '#140d10', tint: '#bcaeac', em: 0.86, moon: 0.7, lamp: 1 }),   // the small warm lamp is on
  officeParty: md({ gain: '#fff0dc', lift: '#050302', sat: 1.14, vig: 0.28, em: 0.82, card: [1.0, 0.95, 0.88], fog: '#2a1c18', key: 1, party: 1, desk: 0.4 }),
  officeLate:  md({ gain: '#d4d8ff', lift: '#02030a', sat: 0.98, vig: 0.42, fjGain: '#f0eefc', card: [0.78, 0.74, 0.82], fog: '#0c1020', tint: '#8c96c8', em: 0.72, party: 0, desk: 1 }),
  roadDay:     md({ gain: '#fff8ea', lift: '#010201', sat: 1.12, exposure: 1.02, vig: 0.14, hour: 11, fjGain: '#fffdf8', card: [1.0, 0.98, 0.93], fog: '#dcebf2', key: 1, scroll: 0 }),
};

export function devilgiftSets({ THREE, tools, hh }) {
  const clamp = (v) => Math.min(1, Math.max(0, v)), pick = (a, r) => a[Math.floor(clamp(r) * 0.9999 * a.length)];

  /** shared kit: block batcher (one InstancedMesh per tone), flat boxes, glow sprites, light sheets, mood tinting */
  function kit(grp) {
    const T = tools(grp), { G, canvasTex, shade } = T, mats = [], cache = new Map(), geo = new THREE.BoxGeometry(1, 1, 1), FX = [];
    const mat = (c, e = 0.3) => { let m = cache.get(c + e); if (!m) { m = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e, fog: false }); mats.push({ m, c: new THREE.Color(c), e }); cache.set(c + e, m); } return m; };
    const flat = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false });
    const tn = (hex, n = 5, s = 0.07) => Array.from({ length: n }, (_, i) => shade(hex, 1 - s + 2 * s * i / (n - 1)));
    const batch = (parent = grp) => {
      const by = new Map(), V = (c, x0, x1, y0, y1, z0, z1) => { let l = by.get(c); if (!l) by.set(c, (l = [])); l.push(x0, x1, y0, y1, z0, z1); };
      V.flush = (basic = false) => { const M = new THREE.Matrix4();
        for (const [c, l] of by) { const im = new THREE.InstancedMesh(geo, basic ? flat(c) : mat(c), l.length / 6);
          for (let i = 0; i < l.length; i += 6) { M.makeScale(Math.abs(l[i + 1] - l[i]), Math.abs(l[i + 3] - l[i + 2]), Math.abs(l[i + 5] - l[i + 4])); M.setPosition((l[i] + l[i + 1]) / 2, G + (l[i + 2] + l[i + 3]) / 2, (l[i + 4] + l[i + 5]) / 2); im.setMatrixAt(i / 6, M); }
          im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; if (!basic) im.castShadow = im.receiveShadow = true; parent.add(im); } by.clear(); };
      return V; };
    const box = (c, x0, x1, y0, y1, z0, z1, parent = grp) => { const o = new THREE.Mesh(geo, typeof c === 'string' ? mat(c) : c); o.scale.set(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)); o.position.set((x0 + x1) / 2, G + (y0 + y1) / 2, (z0 + z1) / 2); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
    const radial = (stops) => canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, col] of stops) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const soft = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]), dark = radial([[0, 'rgba(0,0,0,.9)'], [0.55, 'rgba(0,0,0,.45)'], [1, 'rgba(0,0,0,0)']]);
    const glow = (hex, x, y, z, s, fn) => { const sp2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: hex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 })); sp2.scale.set(s, s, 1); sp2.position.set(x, G + y, z); sp2.renderOrder = 5; grp.add(sp2); FX.push([sp2.material, fn]); return sp2; };
    const sheet = (map, hex, w, h, x, y, z, fn, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, color: hex, transparent: true, depthWrite: false, fog: false, opacity: 0, side: THREE.DoubleSide, ...o })); m.position.set(x, G + y, z); m.renderOrder = 3; grp.add(m); FX.push([m.material, fn]); return m; };
    const shadow = (x, z, w, d, a = 0.5, y = 0.016) => { const m = sheet(dark, '#000000', w, d, x, y, z, () => a); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m; };
    const tint = new THREE.Color(), apply = (M) => { tint.set(M.tint ?? '#ffffff'); const em = M.em ?? 1; for (const { m, c, e } of mats) { m.color.copy(c).multiply(tint); m.emissive.copy(c).multiply(tint); m.emissiveIntensity = e * em; } for (const [m, fn] of FX) m.opacity = clamp(fn(M)); };
    /** plank floor running along x */
    const planks = (V, tones, x0, x1, z0, z1, s = 0.16, seed = 0) => { for (let r = 0, z = z0; z < z1 - 1e-6; r++, z += s) { let x = x0 - hh(r * 3.7 + seed); while (x < x1) { const L = 0.6 + 0.8 * hh(x * 5.3 + r * 11.1 + seed), a = Math.max(x, x0), b = Math.min(x + L, x1);
      if (b - a > 0.02) V(pick(tones, hh(x * 2.9 + r * 7.3 + seed)), a + 0.004, b - 0.004, -0.07, -0.014 * hh(x * 1.3 + r * 4.9), z + 0.005, Math.min(z1, z + s) - 0.005); x += L; } } };
    /** running-bond block wall facing +z, front face at z (jitter recesses only) */
    const wallZ = (V, tones, x0, x1, y0, y1, z, { bw = 0.24, bh = 0.14, t = 0.1, jit = 0.022, seed = 0, pickC = null } = {}) => { let r = Math.round(y0 / bh); for (let y = y0; y < y1 - 1e-6; y += bh, r++) { const top = Math.min(y1, y + bh); for (let a = x0 - (r % 2) * bw / 2; a < x1 - 1e-6; a += bw) { const p = Math.max(a, x0), q = Math.min(a + bw, x1); if (q - p < 0.012) continue; const xc = (p + q) / 2, k = hh(xc * 13.1 + y * 7.7 + seed), alt = pickC?.(xc, (y + top) / 2);
      V(alt ?? pick(tones, hh(xc * 3.7 + y * 19 + seed)), p, q, y, top, z - t, z - (alt ? 0.03 : 0) - jit * k); } } };
    /** leafy clump of cubes */
    const clump = (V, tones, x, y, z, r, n, seed, s = 0.08, ky = 0.8) => { for (let i = 0; i < n; i++) { const a = hh(i * 3.1 + seed) * 6.283, d = Math.sqrt(hh(i * 7.7 + seed)) * r, q = s * (0.75 + 0.5 * hh(i + seed)), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, py = y + (hh(i * 1.3 + seed) - 0.4) * r * ky * (1.3 - d / r); V(pick(tones, hh(i * 5.3 + seed)), px - q / 2, px + q / 2, py, py + q, pz - q / 2, pz + q / 2); } };
    return { ...T, mat, flat, tn, batch, box, radial, soft, glow, sheet, shadow, apply, planks, wallZ, clump };
  }

  // ---------------------------------------------------------------- the tiny bedroom
  function makeDgBedroom(grp) {
    const K = kit(grp), { G, canvasTex, batch, box, tn, glow, sheet, shadow, soft, flat, planks, wallZ, light } = K, R = DG_BED, X = R.x, B = R.back, F = R.front, H = R.h, [wx0, wx1, wy0, wy1] = R.win;
    const V = batch(), PL = tn('#8d949c', 6, 0.09), PLS = tn('#848a94', 5, 0.08), BRICK = tn('#8a5a48', 5, 0.14), WOOD = tn('#66503e', 6, 0.16), IRON = tn('#39383e', 3, 0.1), crack = '#565862', CEIL = tn('#6f737c', 4, 0.06), BEAM = tn('#4a3a2e', 4, 0.1);
    box('#1d1712', -7, 7, -0.3, -0.07, B - 0.3, F); planks(V, WOOD, -6.5, 6.5, B, F, 0.15, 3);
    // back wall with the window hole, two patches where the plaster has fallen off the brick
    const fallen = [[-0.98, 1.34, 0.28, 0.2], [1.2, 0.34, 0.24, 0.26], [-0.45, 1.93, 0.2, 0.1]];
    const brick = (x, y) => { for (const [a, b, rx, ry] of fallen) if (((x - a) / rx) ** 2 + ((y - b) / ry) ** 2 < 0.7 + 0.6 * hh(x * 31 + y * 17)) return '#9a948c'; return null; };   // mortar; the bricks are laid over it
    for (const [a, b, rx, ry] of fallen) for (let j = -6; j <= 6; j++) for (let i = -5; i <= 5; i++) { const x = a + i * 0.09 + (j % 2 ? 0.045 : 0), y = b + j * 0.048; if (((x - a) / rx) ** 2 + ((y - b) / ry) ** 2 < 0.75) V(pick(BRICK, hh(x * 11 + y * 5)), x - 0.039, x + 0.039, y - 0.018, y + 0.018, B - 0.05, B - 0.016 - 0.008 * hh(x + y * 3)); }
    for (const [a, b, c, d, s] of [[-X - 0.1, wx0, 0, H, 1], [wx1, X + 0.1, 0, H, 2], [wx0, wx1, 0, wy0, 3], [wx0, wx1, wy1, H, 4]]) wallZ(V, PL, a, b, c, d, B, { bw: 0.17, bh: 0.11, seed: s, pickC: brick });
    for (const [a, b, c, d] of [[-X, wx0, 0, H], [wx1, X, 0, H], [wx0, wx1, 0, wy0], [wx0, wx1, wy1, H]]) box('#4f535b', a, b, c, d, B - 0.16, B - 0.1);
    // cracks: a walk of small dark blocks just proud of the plaster
    const crawl = (x, y, dx, dy, n, seed) => { for (let i = 0; i < n; i++) { const w = 0.005 + 0.006 * (1 - i / n); V(crack, x - w / 2, x + w / 2 + Math.abs(dx) * 0.02, y - 0.022, y + 0.022, B - 0.004, B + 0.004); x += dx * 0.02 + (hh(i * 3.3 + seed) - 0.5) * 0.036; y += dy * 0.033; if (i % 9 === 8) for (let j = 1; j < 5; j++) V(crack, x + (dx < 0 ? 1 : -1) * j * 0.022, x + (dx < 0 ? 1 : -1) * j * 0.022 + 0.008, y + j * 0.012, y + j * 0.012 + 0.008, B - 0.004, B + 0.004); } };
    crawl(-0.3, 1.82, -0.5, -1, 24, 2); crawl(wx1 + 0.04, wy1 + 0.02, 0.9, 0.8, 14, 9); crawl(0.95, 0.95, 0.4, -1, 15, 17);
    // side walls: stepping outward toward the lens so every camera in range stays inside
    const sideX = (z) => X + Math.max(0, z - 0.5) * 0.62;
    for (const s of [-1, 1]) for (let z = B, i = 0; z < F - 0.5; i++) { const d = z < 1.6 ? 0.17 : 0.4, x = sideX(z);
      for (let y = 0, j = 0; y < H - 1e-6; y += 0.13, j++) { const jt = 0.02 * hh(i * 3.1 + j * 7.7 + s + 3); V(pick(PLS, hh(i * 5.9 + j * 2.3 + s * 3 + 7)), s < 0 ? -x - 0.3 : x + jt, s < 0 ? -x - jt : x + 0.3, y, Math.min(H, y + 0.13), z, z + d); } z += d; }
    // ceiling + beams
    for (let i = 0; i < 24; i++) for (let k = 0; k < 24; k++) { const x0 = -6 + i * 0.5, z0 = B - 0.1 + k * 0.4; V(pick(CEIL, hh(i * 3.3 + k * 8.1)), x0, x0 + 0.5, H + 0.015 * hh(i * 9 + k * 2), H + 0.12, z0, z0 + 0.4); }
    for (const z of [-0.85, 0.55, 1.95]) for (let i = 0; i < 24; i++) { const x0 = -3 + i * 0.25; V(pick(BEAM, hh(i * 4.3 + z * 7)), x0, x0 + 0.25, H - 0.1 - 0.008 * hh(i + z), H + 0.02, z - 0.06, z + 0.06); }
    for (let i = 0; i < 20; i++) { const x0 = -X + i * 0.15; V(pick(BEAM, hh(i * 2.2)), x0, x0 + 0.15, 0, 0.08, B, B + 0.015 + 0.006 * hh(i)); }   // skirting
    // window: night pane set back in the reveal, bars of the frame, sill, a thin torn curtain
    const pane = canvasTex(256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1b2c5c'); g.addColorStop(1, '#4a6aa8'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#dce6ff'; for (let i = 0; i < 26; i++) c.fillRect(hh(i * 3.1) * w, hh(i * 7.7) * h * 0.7, 3, 3);
      c.fillStyle = 'rgba(190,210,255,.35)'; c.beginPath(); c.arc(w * 0.68, h * 0.3, 44, 0, 7); c.fill(); c.fillStyle = '#f4f7ff'; c.beginPath(); c.arc(w * 0.68, h * 0.3, 27, 0, 7); c.fill(); c.fillStyle = '#131b36'; for (let i = 0; i < 6; i++) { const t = 0.12 + 0.2 * hh(i * 5); c.fillRect(i * w / 6, h * (1 - t), w / 6 + 1, h * t); } });
    box(new THREE.MeshBasicMaterial({ map: pane, fog: false }), wx0 - 0.04, wx1 + 0.04, wy0 - 0.04, wy1 + 0.04, B - 0.099, B - 0.09);
    const FR = '#a9adb6'; for (const x of [wx0, (wx0 + wx1) / 2, wx1]) box(FR, x - 0.018, x + 0.018, wy0, wy1, B - 0.06, B + 0.012); for (const y of [wy0, (wy0 + wy1) / 2 + 0.04, wy1]) box(FR, wx0 - 0.018, wx1 + 0.018, y - 0.018, y + 0.018, B - 0.06, B + 0.014); box(FR, wx0 - 0.06, wx1 + 0.06, wy0 - 0.06, wy0 - 0.018, B - 0.06, B + 0.09);
    const CUR = tn('#5e5668', 4, 0.12); for (let i = 0; i < 5; i++) V(pick(CUR, hh(i * 3.7)), wx1 + 0.02 + i * 0.045, wx1 + 0.065 + i * 0.045, wy0 - 0.12 + 0.14 * hh(i * 9.3), wy1 + 0.09, B + 0.02, B + 0.045 + (i % 2) * 0.022);
    box(IRON[0], wx0 - 0.1, wx1 + 0.3, wy1 + 0.09, wy1 + 0.11, B + 0.035, B + 0.055);
    // the bed: iron frame, thin mattress, thin faded blanket with folds and a patch, a flat pillow
    const [bx0, bx1, bz0, bz1] = R.bed, bh = R.bedH, BL = tn('#8496ac', 6, 0.1), MAT = tn('#b7ad98', 4, 0.06), SHT = tn('#cfc9ba', 3, 0.04);
    for (const x of [bx0, bx1]) { const top = x === bx0 ? 0.66 : 0.46; for (const z of [bz0 + 0.02, bz1 - 0.02]) { box(IRON[1], x - 0.028, x + 0.028, 0, top, z - 0.028, z + 0.028); box('#6b6a72', x - 0.038, x + 0.038, top, top + 0.05, z - 0.038, z + 0.038); }
      for (const y of [top - 0.08, bh + 0.04]) box(IRON[0], x - 0.015, x + 0.015, y, y + 0.03, bz0, bz1); for (let i = 1; i < 6; i++) box(IRON[2], x - 0.01, x + 0.01, bh, top - 0.07, bz0 + i * (bz1 - bz0) / 6 - 0.01, bz0 + i * (bz1 - bz0) / 6 + 0.01); }
    box(IRON[0], bx0, bx1, 0.13, 0.17, bz1 - 0.05, bz1 - 0.02); box(IRON[0], bx0, bx1, 0.13, 0.17, bz0 + 0.02, bz0 + 0.05);
    for (let i = 0; i < 17; i++) { const x0 = bx0 + 0.03 + i * (bx1 - bx0 - 0.06) / 17, x1 = x0 + (bx1 - bx0 - 0.06) / 17; V(pick(MAT, hh(i * 7.7)), x0, x1, 0.16, bh - 0.06, bz0 + 0.03, bz1 - 0.03);
      if (x0 < bx0 + 0.4) V(pick(SHT, hh(i * 2.1)), x0, x1, bh - 0.06, bh - 0.02 - 0.008 * hh(i), bz0 + 0.02, bz1 - 0.02);
      else { for (let k = 0; k < 6; k++) { const z0 = bz0 + 0.02 + k * (bz1 - bz0 - 0.04) / 6; V(pick(BL, hh(i * 3.3 + k * 7.1)), x0, x1, bh - 0.06, bh - 0.022 * hh(i * 1.9 + k * 5.3) + (i === 4 ? 0.018 : 0), z0, z0 + (bz1 - bz0 - 0.04) / 6); }
        const hang = 0.13 + 0.05 * hh(i * 5.5); V(pick(BL, hh(i * 9.1 + 2)), x0 + 0.002, x1 - 0.002, bh - 0.02 - hang, bh - 0.02, bz1 - 0.025, bz1 + 0.012 * hh(i * 4.4)); } }
    for (let k = 0; k < 6; k++) V(SHT[k % 3], bx0 + 0.4, bx0 + 0.49, bh - 0.02, bh + 0.012, bz0 + 0.02 + k * 0.118, bz0 + 0.138 + k * 0.118);   // turned-down hem
    box('#d3cdbd', bx0 + 0.08, bx0 + 0.34, bh - 0.03, bh + 0.055, bz0 + 0.12, bz1 - 0.14); box('#c6c0b0', bx0 + 0.11, bx0 + 0.31, bh + 0.055, bh + 0.075, bz0 + 0.17, bz1 - 0.19);
    box('#8a7a62', 0.2, 0.36, bh - 0.003, bh + 0.004, bz1 - 0.3, bz1 - 0.16); box('#8a7a62', 0.2, 0.36, bh - 0.16, bh - 0.04, bz1 + 0.01, bz1 + 0.016);
    shadow((bx0 + bx1) / 2, (bz0 + bz1) / 2 + 0.1, 2.2, 1.1, 0.7);
    for (const [x, c] of [[-0.8, '#4a3428'], [-0.66, '#4a3428']]) { box(c, x, x + 0.1, 0, 0.05, -0.62, -0.42); box('#2e221c', x + 0.01, x + 0.09, 0.05, 0.085, -0.62, -0.53); }   // worn shoes under the edge
    // crate beside the bed: small lamp, tin cup, a few bills
    const [tx0, tx1, tz0, tz1] = R.table, [lx, , lz] = R.lamp;
    for (let i = 0; i < 3; i++) { box(WOOD[i + 1], tx0, tx1, 0.02 + i * 0.105, 0.11 + i * 0.105, tz1 - 0.03, tz1); } for (const x of [tx0, tx1 - 0.035]) box(WOOD[0], x, x + 0.035, 0, 0.33, tz0, tz1 + 0.004); box(WOOD[4], tx0 - 0.01, tx1 + 0.01, 0.31, 0.34, tz0 - 0.01, tz1 + 0.01);
    box('#8c7b52', lx - 0.05, lx + 0.05, 0.34, 0.37, lz - 0.05, lz + 0.05); box('#8c7b52', lx - 0.012, lx + 0.012, 0.37, 0.43, lz - 0.012, lz + 0.012);
    const shadeM = new THREE.MeshBasicMaterial({ color: '#c8a070', fog: false }); box(shadeM, lx - 0.08, lx + 0.08, 0.43, 0.5, lz - 0.08, lz + 0.08); box(shadeM, lx - 0.055, lx + 0.055, 0.5, 0.55, lz - 0.055, lz + 0.055);
    box('#8f959c', tx0 + 0.02, tx0 + 0.09, 0.34, 0.43, tz1 - 0.12, tz1 - 0.05); box('#cfc9b8', tx0 + 0.11, tx0 + 0.25, 0.34, 0.348, tz1 - 0.11, tz1 - 0.02); box('#c05a4a', tx0 + 0.13, tx0 + 0.2, 0.348, 0.35, tz1 - 0.07, tz1 - 0.05);
    // corner clutter: a wooden chair with clothes (left), coat on a hook, boxes, papers, a bucket under the leak, a calendar with days struck out
    const cx = -1.3, cz = -0.2; for (const dx of [-0.13, 0.11]) for (const dz of [-0.13, 0.11]) box(BEAM[1], cx + dx, cx + dx + 0.035, 0, 0.26, cz + dz, cz + dz + 0.035); box(WOOD[3], cx - 0.15, cx + 0.16, 0.26, 0.3, cz - 0.15, cz + 0.16); for (const dz of [-0.13, 0.11]) box(BEAM[2], cx - 0.14, cx - 0.105, 0.3, 0.68, cz + dz, cz + dz + 0.035); box(BEAM[0], cx - 0.14, cx - 0.11, 0.56, 0.66, cz - 0.12, cz + 0.12);
    box('#8c5f52', cx - 0.09, cx + 0.14, 0.3, 0.37, cz - 0.12, cz + 0.13); box('#56606e', cx - 0.06, cx + 0.12, 0.37, 0.42, cz - 0.1, cz + 0.09); box('#8c5f52', cx + 0.12, cx + 0.17, 0.1, 0.34, cz - 0.04, cz + 0.12);
    box(IRON[1], -0.74, -0.45, 1.3, 1.33, B, B + 0.04); box('#54493f', -0.73, -0.5, 0.84, 1.27, B + 0.005, B + 0.07); box('#4a4038', -0.77, -0.73, 0.88, 1.2, B + 0.005, B + 0.055); box('#4a4038', -0.5, -0.46, 0.88, 1.2, B + 0.005, B + 0.055); box('#3c342e', -0.66, -0.57, 1.21, 1.29, B + 0.07, B + 0.08);
    box(WOOD[2], 0.76, 1.16, 0.86, 0.89, B, B + 0.13); for (const x of [0.8, 1.1]) box(BEAM[0], x, x + 0.025, 0.79, 0.86, B, B + 0.08); box('#6a4a58', 0.8, 0.85, 0.89, 1.05, B + 0.02, B + 0.1); box('#47606a', 0.86, 0.9, 0.89, 1.02, B + 0.02, B + 0.1); box('#8c7a52', 0.91, 0.94, 0.89, 1.04, B + 0.02, B + 0.1); box('#8f959c', 1.02, 1.11, 0.89, 0.99, B + 0.03, B + 0.11); box('#b9b4a6', 1.025, 1.105, 0.99, 1.0, B + 0.035, B + 0.105);
    for (const [x, y, z, w, h, d, c] of [[1.2, 0, -0.4, 0.26, 0.2, 0.24, '#8a6c4a'], [1.22, 0.2, -0.38, 0.2, 0.15, 0.2, '#9a7a54'], [-1.34, 0, -0.95, 0.3, 0.24, 0.28, '#7c6042']]) { box(c, x - w / 2, x + w / 2, y, y + h, z, z + d); box('#b39a70', x - 0.03, x + 0.03, y + h - 0.002, y + h + 0.004, z, z + d + 0.004); }
    for (let i = 0; i < 9; i++) { const x = -1.25 + 2.5 * hh(i * 4.7), z = 0.55 + 1.5 * hh(i * 9.3), m = box(i % 3 ? '#b9b4a6' : '#a89a80', x, x + 0.13, 0.002, 0.008 + i * 0.0004, z, z + 0.17); m.rotation.y = hh(i) * 3; }
    box('#6e747c', -0.98, -0.8, 0, 0.15, 0.52, 0.7); box('#2a2e34', -0.96, -0.82, 0.15, 0.156, 0.54, 0.68); box('#6e747c', -0.985, -0.795, 0.13, 0.155, 0.515, 0.535);
    for (let i = 0; i < 26; i++) { const x = -2.4 + 4.8 * hh(i * 2.3 + 5), z = -0.3 + 3.2 * hh(i * 6.1 + 1), q = 0.012 + 0.02 * hh(i); V('#8b8d90', x, x + q, 0, 0.008, z, z + q); }   // fallen plaster crumbs
    // a threadbare rag rug in the front, a slop of clothes and a tin plate at the lens edges
    const RAG = ['#7a5a62', '#8a8070', '#586878', '#a09078', '#6a6258'];
    for (let k = 0; k < 13; k++) { const z0 = 0.62 + k * 0.085; for (let i = 0; i < 12; i++) { const x0 = -0.78 + i * 0.13 + 0.015 * hh(k * 3 + 1); if ((i === 0 || i === 11) && hh(k * 7 + i) > 0.5) continue; V(pick(RAG, hh(Math.floor(k / 2) * 4.7 + 2 + (hh(i * 3 + k) > 0.8 ? 0.4 : 0))), x0, x0 + 0.126, 0, 0.008 + 0.006 * hh(i * 2 + k * 5), z0, z0 + 0.08); } }
    for (let i = 0; i < 24; i++) { const x = -0.76 + i * 0.066; V('#b0a48c', x, x + 0.018, 0, 0.005, 0.56, 0.62); V('#b0a48c', x, x + 0.018, 0, 0.005, 1.72, 1.78); }
    box('#56606e', 0.86, 1.12, 0, 0.07, 1.15, 1.42); box('#66707e', 0.9, 1.06, 0.07, 0.11, 1.2, 1.36); box('#8f959c', -1.18, -0.96, 0, 0.02, 1.3, 1.52); box('#8c6a4a', -1.11, -1.03, 0.02, 0.05, 1.37, 1.45);
    // bare bulb on its cord (off)
    const [ux, uy, uz] = [R.bulb[0], R.bulb[1] - G0, R.bulb[2]]; box('#22222a', ux - 0.005, ux + 0.005, uy + 0.05, H, uz - 0.005, uz + 0.005); box('#4a4a52', ux - 0.025, ux + 0.025, uy + 0.015, uy + 0.065, uz - 0.025, uz + 0.025);
    const glass = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), new THREE.MeshBasicMaterial({ color: '#8d97b4', fog: false, transparent: true, opacity: 0.85 })); glass.position.set(ux, G + uy - 0.025, uz); grp.add(glass); box(flat('#e4ecff'), ux - 0.022, ux - 0.012, uy - 0.028, uy - 0.008, uz + 0.04, uz + 0.043);
    V.flush();
    // moonlight: halo at the pane, a slanting shaft, the window's shape on the floor beside the bed
    const mx = (wx0 + wx1) / 2;
    const shaftT = canvasTex(64, 128, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, e = Math.min(1, u / 0.3, (1 - u) / 0.3), i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * e * e * (1 - 0.75 * y / h); } c.putImageData(im, 0, 0); });
    const patchT = canvasTex(128, 128, (c, w, h) => { c.filter = 'blur(5px)'; c.fillStyle = '#fff'; for (const [a, b] of [[14, 14], [70, 14], [14, 70], [70, 70]]) c.fillRect(a, b, 44, 44); });
    const quad = (tex, hex, pts, fn) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap(([x, y, z]) => [x, G + y, z]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); g.setIndex([0, 2, 1, 1, 2, 3]); const m = sheet(tex, hex, 1, 1, 0, 0, 0, fn, { blending: THREE.AdditiveBlending }); m.geometry = g; m.position.set(0, 0, 0); return m; };
    const moon = (k) => (M) => k * (M.moon ?? 1);
    quad(shaftT, '#8fb0ff', [[wx0, wy1, B + 0.02], [wx1, wy1, B + 0.02], [-0.62, 0.02, 0.1], [0.14, 0.02, 0.1]], moon(0.13));
    quad(shaftT, '#8fb0ff', [[wx0, wy0 + 0.1, B + 0.02], [wx1, wy0 + 0.1, B + 0.02], [-0.55, 0.02, -0.28], [0.08, 0.02, -0.28]], moon(0.08));
    quad(patchT, '#7f9ee8', [[-0.55, 0.012, -0.36], [0.22, 0.012, -0.36], [-0.82, 0.012, 0.42], [-0.02, 0.012, 0.42]], moon(0.55));
    quad(patchT, '#7f9ee8', [[-0.5, bh + 0.012, -0.95], [0.12, bh + 0.012, -0.95], [-0.62, bh + 0.012, -0.5], [0.0, bh + 0.012, -0.5]], moon(0.3));
    glow('#9db8ff', mx, (wy0 + wy1) / 2, B + 0.05, 1.1, moon(0.18));
    glow('#ffb870', lx, 0.5, lz + 0.09, 0.95, (M) => 0.75 * (M.lamp ?? 0)); glow('#ff9850', lx + 0.1, 0.45, B + 0.05, 1.1, (M) => 0.24 * (M.lamp ?? 0));
    const L = { win: light('#86a8ff', mx - 0.1, 1.2, B + 0.45), moon: light('#9cb6f0', -0.45, 1.3, 0.35), lamp: light('#ffb266', lx - 0.1, 0.62, lz + 0.22), fill: light('#8090c0', 0.3, 1.1, 2.4), floor: light('#90a4e0', -0.2, 0.7, 1.0) };
    return { frame(k2, n, M) { K.apply(M); const mo = M.moon ?? 1, lp = M.lamp ?? 0; L.win.intensity = 1.7 * k2 * mo; L.moon.intensity = 1.5 * k2 * mo; L.lamp.intensity = 1.5 * k2 * lp; L.fill.intensity = 1.1 * k2; L.floor.intensity = 0.55 * k2;
      shadeM.color.set('#7a6a58').lerp(new THREE.Color('#ffd59a'), lp); } };
  }

  // ---------------------------------------------------------------- the office
  function makeDgOffice(grp) {
    const K = kit(grp), { G, canvasTex, batch, box, tn, glow, sheet, shadow, soft, flat, wallZ, clump, light, radial } = K, R = DG_OFFICE, X = R.x, B = R.back, F = R.front, H = R.h;
    const V = batch(), WALL = tn('#b9ae9e', 5, 0.06), WOOD = tn('#a4764c', 6, 0.11), DESK = tn('#c89c6c', 4, 0.08), CAR = tn('#566a78', 6, 0.07), CAR2 = tn('#8a6f62', 4, 0.06), CEIL = tn('#8d857c', 4, 0.04), METAL = '#41434b', trim = '#e9e2d4', LEAF = ['#3f7a44', '#4d8a4e', '#356a3c', '#5c9a58', '#6aa45c'];
    box('#232830', -7, 7, -0.3, -0.06, B - 0.3, F);
    for (let i = 0; i < 34; i++) for (let k = 0; k < 30; k++) { const x0 = -X - 0.0 + i * 0.2, z0 = B + k * 0.2; if (x0 >= X - 1e-3) continue; const rug = x0 > -1.9 && x0 < 1.9 && z0 > -1.0 && z0 < 0.9; V(pick(rug ? CAR2 : CAR, hh(i * 5.7 + k * 3.1)), x0 + 0.003, x0 + 0.197, -0.06, -0.01 * hh(i * 2.3 + k * 7.9), z0 + 0.003, z0 + 0.197); }
    for (let i = 0; i < 17; i++) for (let k = 0; k < 6; k++) V(pick(CAR, hh(i * 1.7 + k)), -X + i * 0.4, -X + (i + 1) * 0.4, -0.06, -0.004, B + 6 + k * 0.45, B + 6.45 + k * 0.45);
    // back wall: four tall windows between piers, city outside
    const WX = [-2.34, -0.78, 0.78, 2.34], WW = 1.24, WY0 = 0.5, WY1 = 1.96;
    const edges = [-X - 0.1, ...WX.flatMap((x) => [x - WW / 2, x + WW / 2]), X + 0.1];
    for (let i = 0; i < edges.length; i += 2) wallZ(V, WALL, edges[i], edges[i + 1], 0, H, B, { bw: 0.2, bh: 0.13, seed: i });
    for (const x of WX) { wallZ(V, WALL, x - WW / 2, x + WW / 2, 0, WY0, B, { bw: 0.3, bh: 0.125, seed: x * 3 }); wallZ(V, WALL, x - WW / 2, x + WW / 2, WY1, H, B, { bw: 0.3, bh: 0.14, seed: x * 7 });
      for (const e of [x - WW / 2, x, x + WW / 2]) box(METAL, e - 0.018, e + 0.018, WY0, WY1, B - 0.05, B + 0.015); for (const y of [WY0, 1.5, WY1]) box(METAL, x - WW / 2, x + WW / 2, y - 0.018, y + 0.018, B - 0.05, B + 0.018); box(trim, x - WW / 2 - 0.04, x + WW / 2 + 0.04, WY0 - 0.05, WY0 - 0.01, B - 0.04, B + 0.1); }
    const sky = canvasTex(1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, col] of [[0, '#141c48'], [0.45, '#46438a'], [0.72, '#b86a86'], [1, '#f0a070']]) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff'; for (let i = 0; i < 70; i++) c.fillRect(hh(i * 3.1) * w, hh(i * 7.7) * h * 0.3, 2, 2);
      for (const [n, col, base, amp, lit] of [[26, '#4a3f74', 0.3, 0.3, 0.8], [18, '#1e2248', 0.16, 0.42, 0.55]]) for (let i = 0; i < n; i++) { const x0 = i * w / n + 8 * hh(i * 5 + n), bw = w / n * (0.75 + 0.3 * hh(i + n)), top = h * (1 - base - amp * hh(i * 9.7 + n)); c.fillStyle = col; c.fillRect(x0, top, bw, h - top);
        for (let y = top + 8; y < h - 6; y += 16) for (let x = x0 + 5; x < x0 + bw - 7; x += 12) if (hh(x * 0.37 + y * 1.3 + n) > lit) { c.fillStyle = hh(x + y) > 0.3 ? '#ffd27e' : '#cfe4ff'; c.fillRect(x, y, 5, 7); } } });
    const skyM = new THREE.MeshBasicMaterial({ map: sky, fog: false }); box(skyM, -4.4, 4.4, 0.1, 2.5, B - 0.36, B - 0.35);
    for (const x of WX) for (const [a, b] of [[x - WW / 2 - 0.05, x - WW / 2], [x + WW / 2, x + WW / 2 + 0.05]]) box('#6c655c', a, b, WY0 - 0.05, WY1 + 0.05, B - 0.34, B - 0.1);
    for (const x of WX) { box('#6c655c', x - WW / 2, x + WW / 2, WY0 - 0.08, WY0, B - 0.34, B - 0.1); box('#6c655c', x - WW / 2, x + WW / 2, WY1, WY1 + 0.08, B - 0.34, B - 0.1); }
    // side walls (wood slats), ceiling with light panels
    for (const s of [-1, 1]) for (let i = 0; i < 44; i++) { const z = B + i * 0.24; V(pick(WOOD, hh(i * 3.7 + s + 2)), s < 0 ? -X - 0.14 : X + 0.02 * hh(i * 5 + 1), s < 0 ? -X - 0.02 * hh(i * 5) : X + 0.14, 0, H, z + 0.004, z + 0.236); }
    for (const s of [-1, 1]) box('#4c3424', s < 0 ? -X - 0.2 : X + 0.14, s < 0 ? -X - 0.14 : X + 0.2, 0, H, B, F);
    for (let i = 0; i < 17; i++) for (let k = 0; k < 27; k++) { const x0 = -X + i * 0.4, z0 = B - 0.1 + k * 0.4; V(pick(CEIL, hh(i * 3.3 + k * 8.1)), x0, x0 + 0.4, H + 0.015 * hh(i * 9 + k * 2), H + 0.1, z0, z0 + 0.4); }
    const panelM = flat('#e8d4b0'); for (const x of [-1.6, 0, 1.6]) for (const z of [-1.5, 0.3, 2.1]) box(panelM, x - 0.28, x + 0.28, H - 0.03, H - 0.005, z - 0.09, z + 0.09);
    // the blank banner: cloth board with gold rails and two cords, a little bunting under it
    const [gx0, gx1, gy0, gy1] = R.banner; box('#bcae90', gx0, gx1, gy0, gy1, B + 0.01, B + 0.045); for (const y of [gy0 - 0.015, gy1 - 0.015]) box('#d0a040', gx0 - 0.05, gx1 + 0.05, y, y + 0.03, B + 0.045, B + 0.07); for (const x of [gx0 + 0.1, gx1 - 0.14]) box('#8a7a60', x, x + 0.012, gy1, H, B + 0.03, B + 0.045);
    const FLAG = ['#e0604c', '#f0b83c', '#3f9c96', '#7c6cc0']; for (let i = 0; i < 34; i++) { const x = -3.2 + i * 0.194, y = 2.6 - 0.1 * Math.sin(((i % 8) + 0.5) / 8 * Math.PI), c = FLAG[i % 4]; if (x > gx0 - 0.1 && x < gx1 + 0.05) continue; box(c, x, x + 0.11, y - 0.05, y, B + 0.05, B + 0.06); box(c, x + 0.02, x + 0.09, y - 0.09, y - 0.05, B + 0.05, B + 0.06); box(c, x + 0.04, x + 0.07, y - 0.12, y - 0.09, B + 0.05, B + 0.06); box(METAL, x, x + 0.195, y, y + 0.008, B + 0.052, B + 0.058); }
    // desks, monitors, chairs
    const screenT = (seed) => canvasTex(128, 80, (c, w, h) => { c.fillStyle = '#18283e'; c.fillRect(0, 0, w, h); c.fillStyle = '#3c6ea8'; c.fillRect(0, 0, w, 12); for (let i = 0; i < 7; i++) { c.fillStyle = ['#9fd0ff', '#ffd27e', '#8fe0b0'][i % 3]; c.fillRect(8 + 10 * (i % 2), 18 + i * 8, 20 + 60 * hh(i * 3 + seed), 4); } });
    const screens = [];
    const desk = (cx, z0, z1, w, seed) => { for (let i = 0; i < 4; i++) V(pick(DESK, hh(i * 3.3 + seed)), cx - w / 2 + i * w / 4, cx - w / 2 + (i + 1) * w / 4, 0.38, 0.42, z0, z1); for (const x of [cx - w / 2 + 0.03, cx + w / 2 - 0.07]) box(METAL, x, x + 0.04, 0, 0.38, z0 + 0.03, z1 - 0.03); box(DESK[1], cx - w / 2 + 0.07, cx + w / 2 - 0.07, 0.1, 0.36, z0 + 0.04, z0 + 0.06);
      const mx = cx + (hh(seed) - 0.5) * 0.1; box(METAL, mx - 0.015, mx + 0.015, 0.42, 0.52, z0 + 0.12, z0 + 0.15); box(METAL, mx - 0.07, mx + 0.07, 0.42, 0.432, z0 + 0.1, z0 + 0.2); box('#22242a', mx - 0.18, mx + 0.18, 0.49, 0.73, z0 + 0.13, z0 + 0.155); const sm = new THREE.MeshBasicMaterial({ map: screenT(seed), fog: false }); screens.push(sm); box(sm, mx - 0.165, mx + 0.165, 0.505, 0.715, z0 + 0.155, z0 + 0.158);
      box('#d8d6d0', mx - 0.12, mx + 0.1, 0.42, 0.432, z1 - 0.14, z1 - 0.06); box(['#e0604c', '#3f9c96', '#f0b83c'][seed % 3], cx + w / 2 - 0.14, cx + w / 2 - 0.08, 0.42, 0.49, z1 - 0.16, z1 - 0.1); for (let i = 0; i < 3; i++) box(['#e9e2d4', '#7c6cc0', '#e9e2d4'][i], cx - w / 2 + 0.06, cx - w / 2 + 0.22, 0.42 + i * 0.014, 0.434 + i * 0.014, z0 + 0.22, z0 + 0.34); };
    desk(-0.92, -2.02, -1.66, 0.92, 1); desk(0.22, -2.5, -2.16, 0.8, 2); desk(2.2, -2.3, -1.94, 0.9, 3);
    const chair = (x, z, c) => { box(METAL, x - 0.02, x + 0.02, 0, 0.2, z - 0.02, z + 0.02); box(METAL, x - 0.12, x + 0.12, 0, 0.025, z - 0.02, z + 0.02); box(METAL, x - 0.02, x + 0.02, 0, 0.025, z - 0.12, z + 0.12); box(c, x - 0.14, x + 0.14, 0.2, 0.25, z - 0.13, z + 0.12); box(c, x - 0.13, x + 0.13, 0.3, 0.6, z - 0.16, z - 0.11); box(METAL, x - 0.02, x + 0.02, 0.24, 0.34, z - 0.15, z - 0.12); };
    chair(R.deskSeat[0], R.deskSeat[2] - 0.02, '#4a6a8c'); chair(2.15, -1.72, '#8c5a4a'); chair(-2.55, 0.85, '#4a6a8c');
    for (const s of [-1, 1]) for (const [z, seed] of [[-0.9, 4], [0.25, 5]]) { const x = s * 2.75; for (let i = 0; i < 4; i++) V(pick(DESK, hh(i + seed + s)), x - 0.22, x + 0.22, 0.38, 0.42, z - 0.45 + i * 0.22, z - 0.23 + i * 0.22); for (const dz of [-0.4, 0.36]) box(METAL, x - 0.18, x + 0.18, 0, 0.38, z + dz, z + dz + 0.035);
      box(METAL, x + s * 0.06, x + s * 0.09, 0.42, 0.52, z - 0.015, z + 0.015); box('#22242a', x + s * 0.04, x + s * 0.07, 0.49, 0.73, z - 0.18, z + 0.18); const sm = new THREE.MeshBasicMaterial({ map: screenT(seed + s + 3), fog: false }); screens.push(sm); box(sm, x + s * 0.036, x + s * 0.04, 0.505, 0.715, z - 0.165, z + 0.165); }
    // party table at the back left: cloth, cake, cups, bottles
    const px = -2.15, pz = -2.05; box('#e8e0d0', px - 0.42, px + 0.42, 0.34, 0.42, pz - 0.22, pz + 0.22); box('#c85a48', px - 0.43, px + 0.43, 0.34, 0.37, pz - 0.23, pz + 0.23); for (const x of [px - 0.36, px + 0.32]) box(METAL, x, x + 0.04, 0, 0.34, pz - 0.02, pz + 0.02);
    box('#f4ecdc', px - 0.13, px + 0.13, 0.42, 0.52, pz - 0.09, pz + 0.09); box('#e88aa0', px - 0.135, px + 0.135, 0.5, 0.53, pz - 0.095, pz + 0.095); box('#f4ecdc', px - 0.08, px + 0.08, 0.53, 0.6, pz - 0.06, pz + 0.06); for (let i = 0; i < 3; i++) { box('#f0b83c', px - 0.05 + i * 0.05, px - 0.035 + i * 0.05, 0.6, 0.66, pz - 0.008, pz + 0.008); glow('#ffc860', px - 0.042 + i * 0.05, 0.69, pz, 0.14, (M) => 0.9 * (M.party ?? 1)); }
    for (let i = 0; i < 6; i++) { const x = px - 0.38 + 0.14 * i + (i > 2 ? 0.1 : 0); if (Math.abs(x - px) < 0.16) continue; box(['#e0604c', '#3f9c96', '#f0b83c'][i % 3], x, x + 0.05, 0.42, 0.49, pz + 0.1, pz + 0.15); } box('#3f7a54', px + 0.3, px + 0.37, 0.42, 0.62, pz - 0.14, pz - 0.07); box('#d0a040', px + 0.32, px + 0.35, 0.62, 0.69, pz - 0.12, pz - 0.09);
    // the low riser for one figure
    const [rx0, rx1, rz0, rz1] = R.riser, rh = R.riserH; for (let i = 0; i < 7; i++) for (let k = 0; k < 4; k++) V(pick(WOOD, hh(i * 3.1 + k * 7.3 + 40)), rx0 + i * (rx1 - rx0) / 7, rx0 + (i + 1) * (rx1 - rx0) / 7, rh - 0.04, rh - 0.006 * hh(i + k), rz0 + k * (rz1 - rz0) / 4, rz0 + (k + 1) * (rz1 - rz0) / 4);
    box('#5a3c28', rx0 + 0.02, rx1 - 0.02, 0, rh - 0.04, rz0 + 0.02, rz1 - 0.02); box('#d0a040', rx0, rx1, rh - 0.065, rh - 0.04, rz1 - 0.02, rz1 + 0.006); shadow((rx0 + rx1) / 2, rz1, 1.2, 0.35, 0.5);
    // plants, water cooler, shelf, wall frames
    const plant = (x, z, h, s) => { box('#b8704c', x - 0.11 * s, x + 0.11 * s, 0, 0.22 * s, z - 0.11 * s, z + 0.11 * s); box('#c8805a', x - 0.125 * s, x + 0.125 * s, 0.19 * s, 0.23 * s, z - 0.125 * s, z + 0.125 * s); for (let y = 0.22 * s; y < h - 0.18; y += 0.09) V('#4a3a28', x - 0.015, x + 0.015, y, y + 0.09, z - 0.015, z + 0.015); clump(V, LEAF, x, h - 0.16, z, 0.24 * s, 46, x * 7 + z, 0.085 * s, 1.5); };
    plant(-3.0, -2.25, 1.25, 1.15); plant(1.28, -2.35, 1.0, 1.0); plant(3.05, -1.75, 1.35, 1.2); plant(-2.45, 1.45, 0.75, 1.0); plant(2.45, 1.4, 0.8, 1.0); plant(-1.72, -2.4, 0.8, 0.8);
    for (const [x, y, c] of [[-0.35, 0.42, 0], [2.55, 0.42, 1]]) clump(V, LEAF, x, y + 0.08, c ? -2.2 : -2.35, 0.08, 10, x * 3, 0.045, 1.4);
    box('#e4e8ee', 1.62, 1.88, 0, 0.52, -2.55, -2.3); box('#8cc8e8', 1.66, 1.84, 0.52, 0.82, -2.52, -2.34); box('#c8d8e8', 1.7, 1.8, 0.34, 0.38, -2.3, -2.27);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = s * (X - 0.03), z = -1.9 + i * 0.72; box('#3a3430', x - 0.012, x + 0.012, 1.2, 1.66, z, z + 0.46); box(['#e8b860', '#6aa0b0', '#d87860'][(i + (s > 0 ? 1 : 0)) % 3], x - s * 0.016, x - s * 0.012, 1.25, 1.61, z + 0.05, z + 0.41); }
    for (const [x, z, a] of [[-2.55, 0.2, 0], [2.6, 0.9, 1]]) { for (let i = 0; i < 5; i++) box(i % 2 ? '#9a7a54' : '#8a6c4a', x - 0.16 + 0.02 * i * a, x + 0.12, i * 0.06, i * 0.06 + 0.05, z, z + 0.26); }
    // balloons in two bunches (party)
    const bal = new THREE.Group(); grp.add(bal);
    for (const [cx, cz, seed] of [[-1.66, -1.55, 1], [1.86, -1.6, 2], [-2.9, -0.2, 3]]) { for (let i = 0; i < 5; i++) { const c = FLAG[(i + seed) % 4], x = cx + 0.22 * (hh(i * 3 + seed) - 0.5) * 2, y = 1.18 + 0.42 * hh(i * 7 + seed), z = cz + 0.18 * (hh(i * 11 + seed) - 0.5);
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.32, fog: false })); b.scale.y = 1.2; b.position.set(x, G + y, z); bal.add(b);
        const len = Math.hypot(x - cx, y - 0.14 - 0.42), s = new THREE.Mesh(new THREE.BoxGeometry(0.006, len, 0.006), new THREE.MeshBasicMaterial({ color: '#d8d0c0', fog: false })); s.position.set((x + cx) / 2, G + (y - 0.14 + 0.42) / 2, (z + cz) / 2); s.rotation.z = -Math.atan2(x - cx, y - 0.56); bal.add(s); } box('#5a4a3a', cx - 0.05, cx + 0.05, 0.36, 0.44, cz - 0.05, cz + 0.05, bal); box('#8a7a60', cx - 0.004, cx + 0.004, 0, 0.36, cz - 0.004, cz + 0.004, bal); }
    // string lights: swags across the windows and two across the room
    const bulbM = flat('#ffe2a0'), bulbOff = '#6a6458';
    const swag = (x0, x1, y, sag, z, n, gs) => { for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, yy = y - sag * 4 * u * (1 - u); if (i < n) { const u2 = (i + 1) / n, y2 = y - sag * 4 * u2 * (1 - u2), x2 = x0 + (x1 - x0) * u2, w = box('#2a2826', 0, Math.hypot(x2 - x, y2 - yy), 0, 0.007, 0, 0.007); w.position.set((x + x2) / 2, G + (yy + y2) / 2, z); w.rotation.z = Math.atan2(y2 - yy, x2 - x); }
      if (i > 0 && i < n) { box(bulbM, x - 0.016, x + 0.016, yy - 0.045, yy - 0.008, z - 0.016, z + 0.016); glow('#ffbe60', x, yy - 0.028, z + 0.02, gs, (M) => 0.75 * (M.party ?? 1)); } } };
    for (let i = 0; i < 4; i++) swag(-3.12 + i * 1.56, -1.56 + i * 1.56, 2.0, 0.17, B + 0.1, 9, 0.17);
    swag(-X, 0, 2.45, 0.42, -0.7, 14, 0.2); swag(0, X, 2.45, 0.42, -0.7, 14, 0.2); swag(-X, 0, 2.55, 0.62, 0.55, 14, 0.2); swag(0, X, 2.55, 0.62, 0.55, 14, 0.2);
    // the desk lamp
    const [lx, , lz] = R.lamp; box(METAL, lx - 0.07, lx + 0.07, 0.42, 0.44, lz - 0.05, lz + 0.07); box(METAL, lx + 0.01, lx + 0.03, 0.44, 0.7, lz, lz + 0.02); box(METAL, lx - 0.08, lx + 0.03, 0.69, 0.71, lz, lz + 0.02);
    const hoodM = flat('#2f6a58'); box(hoodM, lx - 0.16, lx - 0.04, 0.66, 0.73, lz - 0.05, lz + 0.07); const lensM = flat('#fff0c0'); box(lensM, lx - 0.145, lx - 0.055, 0.65, 0.662, lz - 0.035, lz + 0.055);
    // the near layer of a wide frame: a low table with cups at front left, two beanbags at front right, a fallen streamer or two
    box(DESK[2], -1.62, -0.92, 0.2, 0.25, 2.25, 2.75); for (const x of [-1.58, -1.0]) for (const z of [2.29, 2.67]) box(METAL, x, x + 0.04, 0, 0.2, z, z + 0.04); for (let i = 0; i < 4; i++) box(FLAG[i], -1.5 + i * 0.13, -1.44 + i * 0.13, 0.25, 0.33, 2.38 + 0.08 * (i % 2), 2.44 + 0.08 * (i % 2)); box('#3f7a54', -1.1, -1.03, 0.25, 0.45, 2.55, 2.62);
    for (const [x, z, c] of [[1.2, 2.3, '#c8664a'], [1.55, 1.75, '#3f7c84']]) { const T2 = tn(c, 4, 0.08); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const d = (a * a + b * b) / 8.5; if (d > 1) continue; V(pick(T2, hh(a * 3 + b * 7 + x)), x + a * 0.095 - 0.048, x + a * 0.095 + 0.048, 0, 0.24 * (1 - 0.6 * d) + 0.02 * hh(a + b), z + b * 0.095 - 0.048, z + b * 0.095 + 0.048); } }
    for (let i = 0; i < 90; i++) { const x = -2.4 + 4.8 * hh(i * 3.9 + 2), z = -1.3 + 4.4 * hh(i * 7.3 + 5), m = box(FLAG[i % 4], x, x + 0.035, 0, 0.004 + i * 0.00002, z, z + 0.018); m.rotation.y = hh(i) * 3; }
    V.flush(); shadow(-0.92, -1.84, 1.2, 0.6, 0.5); shadow(2.2, -2.1, 1.2, 0.6, 0.5); shadow(px, pz, 1.1, 0.7, 0.5);
    const dk = (M) => M.desk ?? 0; glow('#ffa840', lx - 0.1, 0.64, lz + 0.07, 0.42, (M) => 0.7 * dk(M)); const pool = sheet(soft, '#ffc878', 0.9, 0.55, lx - 0.15, 0.428, lz + 0.05, (M) => 0.6 * dk(M), { blending: THREE.AdditiveBlending }); pool.rotation.x = -Math.PI / 2;
    for (const x of [-0.92, 0.22]) glow('#6ab0ff', x, 0.62, x < 0 ? -1.82 : -2.3, 0.55, (M) => 0.22 * (1 - (M.party ?? 1)));
    for (const x of WX) glow('#7a8cff', x, 1.25, B + 0.06, 1.6, (M) => 0.14 * (1 - (M.party ?? 1)));
    for (const x of [-1.56, 0, 1.56]) { const m = sheet(soft, '#6478e8', 1.3, 2.4, x, 0.014, -1.1, (M) => 0.3 * (1 - (M.party ?? 1)), { blending: THREE.AdditiveBlending }); m.rotation.x = -Math.PI / 2; }   // late: city light on the floor
    const L = { key: light('#ffe2bc', -0.8, 2.3, 1.2), fill: light('#ffd8b0', 1.6, 1.9, 2.6), back: light('#ffc890', 0.2, 1.7, -1.3), rim: light('#b08cff', 2.6, 1.4, -1.9), desk: light('#ffb460', lx - 0.1, 0.62, lz + 0.14), win: light('#7894ff', 0.7, 1.4, B + 0.7) };
    const warm = new THREE.Color('#e0caa4'), off = new THREE.Color('#3a3c4c');
    return { frame(k2, n, M) { K.apply(M); const p = M.party ?? 1, d = dk(M); L.key.intensity = 3.4 * k2 * p; L.fill.intensity = 2.6 * k2 * (0.3 + 0.7 * p); L.back.intensity = 1.6 * k2 * p; L.rim.intensity = 2 * k2 * (0.3 + 0.7 * p); L.desk.intensity = 1.6 * k2 * d; L.win.intensity = 3 * k2 * (1 - p);
      panelM.color.copy(off).lerp(warm, p); bulbM.color.set(bulbOff).multiplyScalar(0.5).lerp(new THREE.Color('#ffe2a0'), p); lensM.color.set('#5a5850').lerp(new THREE.Color('#fff0c0'), d); bal.visible = p > 0.3; skyM.color.setScalar(0.95); screens.forEach((s, i) => s.color.setScalar(p > 0.5 ? 0.9 : i === 0 ? 1 : 0.35)); } };
  }

  // ---------------------------------------------------------------- the country road
  function makeDgRoad(grp) {
    const K = kit(grp), { G, canvasTex, batch, box, tn, glow, flat, clump, light, shade } = K, R = DG_ROAD, hw = R.half, P = R.period;
    const ASPH = tn('#6e6f76', 5, 0.05), GRASS = tn('#74b04a', 6, 0.1), WHEAT = tn('#e4c25a', 5, 0.08), FIELD = tn('#96c455', 4, 0.07), SOIL = tn('#b08a5c', 4, 0.08), LEAF = ['#3f8a3a', '#52a044', '#347a34', '#68b04c'], LEAF2 = ['#6a9c34', '#86b840', '#a4c84c'], TRUNK = '#7a5634', WOODF = tn('#c2a074', 4, 0.1);
    const V = batch();
    const base = new THREE.Mesh(new THREE.PlaneGeometry(240, 240).rotateX(-Math.PI / 2), flat('#7cb04c')); base.position.y = G - 0.09; grp.add(base);
    // still ground: asphalt, verges, fields to each side (furrows run with the road, so they need not move)
    for (let z = -72; z < 14 - 1e-6; z += 0.5) for (let i = 0; i < 9; i++) { const x0 = -hw + i * 2 * hw / 9; V(pick(ASPH, hh(i * 3.3 + z * 7.1)), x0, x0 + 2 * hw / 9, -0.06, -0.006 * hh(i + z * 3.3), z, z + 0.5); }
    for (const s of [-1, 1]) { for (let z = -72; z < 14 - 1e-6; z += 0.5) { V(pick(SOIL, hh(z * 9.1 + s)), Math.min(s * hw, s * (hw + 0.22)), Math.max(s * hw, s * (hw + 0.22)), -0.06, -0.012 + 0.008 * hh(z), z, z + 0.5);
        for (let i = 0; i < 9; i++) { const a = hw + 0.22 + i * 0.26, x0 = Math.min(s * a, s * (a + 0.26)); V(pick(GRASS, hh(i * 5.7 + z * 3.1 + s)), x0, x0 + 0.26, -0.06, 0.004 + 0.016 * hh(i * 2.3 + z * 7.9 + s), z, z + 0.5); } }
      for (let i = 0; i < 40; i++) { const a = hw + 2.56 + i * 0.6, x0 = Math.min(s * a, s * (a + 0.6)), band = Math.floor(i / 5) + (s > 0 ? 1 : 0), tones = band % 3 === 0 ? FIELD : band % 3 === 1 ? WHEAT : GRASS; for (let z = -72; z < 14 - 1e-6; z += 1.5) V(pick(tones, hh(i * 1.7 + z * 2.9 + s)), x0, x0 + 0.6, -0.07, (tones === WHEAT ? 0.07 : 0.01) * (0.6 + 0.4 * (i % 2)) + 0.012 * hh(i + z), z, z + 1.5); } }
    // far hills (big soft blocks) and a small farmhouse
    const hill = (cx, cz, rx, rz, h, hex, seed) => { const T = tn(hex, 4, 0.06), s = 1.3; for (let x = -rx; x <= rx; x += s) for (let z = -rz; z <= rz; z += s) { const d = (x / rx) ** 2 + (z / rz) ** 2; if (d > 1) continue; const y = Math.round(h * (1 - d) * (0.85 + 0.3 * hh(x * 3 + z * 5 + seed)) / 0.45) * 0.45; if (y <= 0) continue; V(pick(T, hh(x * 7 + z * 11 + seed)), cx + x - s / 2, cx + x + s / 2, -0.1, y, cz + z - s / 2, cz + z + s / 2); } };
    hill(-22, -58, 18, 8, 6.2, '#6ea858', 1); hill(21, -62, 19, 9, 7.4, '#79b064', 2); hill(-1, -84, 26, 9, 9, '#8fb8a0', 3); hill(-9, -76, 9, 4, 3.6, '#7aa878', 6); hill(10, -77, 8, 4, 2.8, '#84b06c', 7); hill(-38, -38, 15, 10, 8, '#62a04c', 4); hill(36, -36, 14, 10, 6.5, '#66a450', 5);
    box('#f0e4cc', 8.2, 10.4, 0, 1.3, -30, -28.4); for (let i = 0; i < 5; i++) box('#b8503c', 8.0 + i * 0.25, 10.6 - i * 0.25, 1.3 + i * 0.2, 1.5 + i * 0.2, -30.2, -28.2); box('#6a4a34', 9.0, 9.4, 0, 0.6, -28.4, -28.36); for (const x of [8.5, 9.8]) box('#8cc0e0', x, x + 0.3, 0.55, 0.9, -28.4, -28.36);
    V.flush();
    // moving roadside: one period of content, copied down the road
    const seg = new THREE.Group(), W = batch(seg);
    for (let z = 0; z < P - 1e-6; z += 1.8) W('#f4efe0', -0.045, 0.045, -0.005, 0.009, z, z + 0.85);
    for (const s of [-1, 1]) W('#e8e4d4', s * (hw - 0.14) - 0.028, s * (hw - 0.14) + 0.028, -0.005, 0.007, 0, P);
    for (let i = 0; i < 46; i++) { const x = -hw + 0.3 + (2 * hw - 0.6) * hh(i * 5.1 + 3), z = P * hh(i * 2.7 + 9), q = 0.015 + 0.05 * hh(i * 4); if (Math.abs(x) < 0.12) continue; W(i % 3 ? '#62636a' : '#84848a', x - q, x + q, -0.006, -0.001 + i * 0.00003, z - q * 0.6, z + q * 0.6); }   // tar patches and grit
    for (let i = 0; i < 2; i++) { let x = -0.7 + 1.45 * i, z = 3 + 8 * i; for (let k = 0; k < 16; k++) { W('#4e4f56', x, x + 0.016, -0.006, 0.0005, z, z + 0.09); z += 0.085; x += (hh(k * 7 + i) - 0.5) * 0.07; } }
    for (const s of [-1, 1]) { // fence posts and rails, tufts, flowers, stones, bushes, trees
      for (let z = 0.4; z < P; z += 1.5) { W(pick(WOODF, hh(z + s)), s * 3.0 - 0.04, s * 3.0 + 0.04, 0, 0.36, z - 0.04, z + 0.04); } for (const y of [0.16, 0.28]) W(WOODF[1], s * 3.0 - 0.015, s * 3.0 + 0.015, y, y + 0.035, 0, P);
      for (let i = 0; i < 90; i++) { const x = s * (hw + 0.3 + 2.4 * hh(i * 3.7 + s * 5)), z = P * hh(i * 9.3 + s), h = 0.04 + 0.08 * hh(i * 1.9); for (let j = 0; j < 3; j++) W(pick(GRASS, hh(i + j * 4)), x + j * 0.035 - 0.05, x + j * 0.035 - 0.025, 0, h * (1 - 0.3 * Math.abs(j - 1)), z, z + 0.03);
        if (i % 3 === 0) W(['#ffffff', '#ffd84a', '#e86a6a', '#b08ae0'][(i / 3) % 4], x - 0.028, x + 0.022, h, h + 0.04, z - 0.01, z + 0.04); }
      for (let i = 0; i < 16; i++) { const x = s * (hw + 0.28 + 0.5 * hh(i * 7.1 + s)), z = P * hh(i * 2.9 + s * 3), q = 0.03 + 0.05 * hh(i); W('#a8a298', x - q, x + q, 0, q, z - q, z + q); }
      for (const [z, x, r] of s < 0 ? [[2, 3.5, 0.34], [9.5, 2.6, 0.22], [13, 3.6, 0.38]] : [[5, 2.6, 0.22], [11.5, 3.55, 0.36], [16, 3.4, 0.3]]) clump(W, LEAF, s * x, r * 0.5, z, r, 60, z * 3 + s, 0.11, 0.9);
      const trees = s < 0 ? [[1.5, 4.6, 1.7, 0], [7.5, 5.6, 2.3, 1], [11, 4.5, 1.5, 0], [15, 6.8, 2.6, 0], [4, 10.5, 2.4, 1], [12.5, 13, 2.8, 0]] : [[4.5, 4.7, 2.0, 1], [9.5, 6.4, 1.6, 0], [14, 4.5, 2.2, 0], [0.8, 8, 2.5, 0], [8, 11.5, 2.9, 1], [16.5, 14, 2.4, 0]];
      for (const [z, x, h, tone] of trees) { W(TRUNK, s * x - 0.09, s * x + 0.09, 0, h * 0.55, z - 0.09, z + 0.09); W(shade(TRUNK, 0.8), s * x - 0.13, s * x + 0.13, 0, 0.12, z - 0.13, z + 0.13); const T = tone ? LEAF2 : LEAF;
        for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let c = -3; c <= 3; c++) { const d = (a * a + c * c) / 10.5 + (b * b) / 8; if (d > 1 || (d < 0.45)) continue; if (hh(a * 3.1 + b * 7.3 + c * 11.7 + z) < 0.14) continue; const q = h * 0.11, px = s * x + a * q, py = h * 0.78 + b * q * 0.92, pz = z + c * q; W(pick(T, hh(a + b * 5 + c * 9 + z + b * 0.3)), px - q / 2, px + q / 2, py - q / 2, py + q / 2, pz - q / 2, pz + q / 2); } } }
    W.flush();
    const segs = [-4, -3, -2, -1, 0, 1].map((i) => { const g = i === 0 ? seg : seg.clone(); g.userData.i = i; grp.add(g); return g; });
    // sky dome, sun, voxel clouds
    const skyT = canvasTex(8, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, col] of [[0, '#1c5cc0'], [0.3, '#2f7edc'], [0.43, '#6cb2f0'], [0.5, '#cde8f8'], [1, '#cde8f8']]) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(110, 48, 32), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, depthWrite: false })); dome.position.y = G; dome.renderOrder = -2; grp.add(dome);
    glow('#fff4c8', -24, 24, -80, 26, () => 0.9); glow('#ffffff', -24, 24, -80, 9, () => 1);
    const clouds = new THREE.Group(); grp.add(clouds); const C = batch(clouds);
    [[-22, 13, -72, 1.2], [4, 18, -78, 1.5], [24, 14, -70, 1.0], [-8, 9.5, -80, 0.8], [38, 22, -64, 1.3], [-40, 20, -60, 1.1], [13, 27, -66, 0.9], [-3, 30, -58, 0.8]].forEach(([x, y, z, s], n) => { for (let i = 0; i < 16; i++) { const a = (i - 7.5) * 0.75 * s, w = (1.2 + hh(i + n * 9)) * s, t = (1.1 - Math.abs(i - 7.5) / 9) * (0.8 + 1.4 * hh(i * 3 + n)) * s; C(i % 3 ? '#ffffff' : '#f2f7fc', x + a, x + a + w, y - 0.2 * hh(i + n), y + t, z - hh(i * 7 + n), z + 1); } });
    C.flush(true);
    const L = { sun: light('#fff0d0', -2.5, 3.5, 1.5), fill: light('#dce8ff', 2.4, 1.8, 3.2) };
    return { frame(k2, n, M) { K.apply(M); const s = ((((M.scroll ?? 0) % P) + P) % P); for (const g of segs) g.position.z = g.userData.i * P + s; L.sun.intensity = 5 * k2; L.fill.intensity = 2.5 * k2; } };
  }

  return { makeDgBedroom, makeDgOffice, makeDgRoad };
}

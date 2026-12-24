// @reel gate-never-there
// set-letterslot.js: a sunny, friendly modern front porch with a brass letter slot (spot `slotPorch`, "gate-never-there" shot 16, 2026-12-22).
// Voxel build (SET_QUALITY_BAR.md): instanced blocks with tone jitter (Lambert + own colour as emissive); canvas only for sky, glow, mat lettering and contact shadows.
// Built inside set-fjallbacka.js's closure: the factory gets THREE, tools(grp) and hh (hash 0..1).
// This file must import nothing and touch no browser global at top level: perf modules and acting.mjs import its constants in node for the bake.
// Props for it: props-letterslot.mjs (couch, slotFlap). Proof: reels/_gnt_porch_proof. Mood: PORCH_MOODS.porchDay (moodMix() drops tint / em).
export const GROUND = -0.8;
const G0 = GROUND;

/** Stage-local chibi metres. Camera az 0 looks at the door (-z); checked az -30..35, eye height, dist 2.6..4.8.
 *  wallZ = house wall face, doorZ = door face (recessed), door = [x0, x1], step top stepH (front edge stepZ; actors at z >= stepZ stand at ground),
 *  slot = centre of the letter-slot opening (0.24 x 0.05, 0.45 above the step): put slotFlap there. couchAt / couchRy = couch prop touching the door with its +x end
 *  (pull it back by d metres: couchPos(d); rz = couchTilt lifts the ramming end over the step), pushAt = where the carrier stands behind it, pushHeading = facing the door. */
export const PORCH = {
  wallZ: -0.86, doorZ: -0.9, door: [-0.42, 0.42], doorTop: 1.56, stepH: 0.1, stepZ: -0.48, mat: [0, G0 + 0.1, -0.68],
  slot: [0, G0 + 0.55, -0.882], lamp: [-0.66, G0 + 1.16, -0.82], win: [0.68, 1.36, 0.5, 1.18],
  couchRy: 82 * Math.PI / 180, couchTilt: 0.07, couchAt: [-0.12, G0 + 0.02, -0.08], pushAt: [-0.26, G0, 0.87], pushHeading: 150,
};
/** couch position pulled back d metres along its own axis from the door (d = 0 touching) */
export const couchPos = (d = 0) => [PORCH.couchAt[0] - d * Math.cos(PORCH.couchRy), PORCH.couchAt[1], PORCH.couchAt[2] + d * Math.sin(PORCH.couchRy)];

export const PORCH_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-30, 35], room: 'slotPorch' };

const md = (o) => ({ gain: '#ffffff', lift: '#010201', sat: 1.1, exposure: 1.0, vig: 0.15, hour: 11, fjGain: '#fffdf8', fjExposure: 1.0, card: [1.0, 0.98, 0.93], fog: '#dcebf2', key: 1, tint: '#ffffff', em: 1, ...o });
export const PORCH_MOODS = { porchDay: md({}) };

export function letterslotSets({ THREE, tools, hh }) {
  const clamp = (v) => Math.min(1, Math.max(0, v)), pick = (a, r) => a[Math.floor(clamp(r) * 0.9999 * a.length)];

  function makeSlotPorch(grp) {
    const T = tools(grp), { G, canvasTex, shade, light } = T, R = PORCH, WZ = R.wallZ, DZ = R.doorZ, [dx0, dx1] = R.door, DT = R.doorTop, SH = R.stepH;
    const mats = [], cache = new Map(), geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = (c, e = 0.3) => { let m = cache.get(c + e); if (!m) { m = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e, fog: false }); mats.push({ m, c: new THREE.Color(c), e }); cache.set(c + e, m); } return m; };
    const flat = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false });
    const tn = (hex, n = 5, s = 0.07) => Array.from({ length: n }, (_, i) => shade(hex, 1 - s + 2 * s * i / (n - 1)));
    const batch = () => {
      const by = new Map(), V = (c, x0, x1, y0, y1, z0, z1) => { let l = by.get(c); if (!l) by.set(c, (l = [])); l.push(x0, x1, y0, y1, z0, z1); };
      V.flush = (basic = false, e = 0.3) => { const M = new THREE.Matrix4();
        for (const [c, l] of by) { const im = new THREE.InstancedMesh(geo, basic ? flat(c) : mat(c, e), l.length / 6);
          for (let i = 0; i < l.length; i += 6) { M.makeScale(Math.abs(l[i + 1] - l[i]), Math.abs(l[i + 3] - l[i + 2]), Math.abs(l[i + 5] - l[i + 4])); M.setPosition((l[i] + l[i + 1]) / 2, G + (l[i + 2] + l[i + 3]) / 2, (l[i + 4] + l[i + 5]) / 2); im.setMatrixAt(i / 6, M); }
          im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; if (!basic) im.castShadow = im.receiveShadow = true; grp.add(im); } by.clear(); };
      return V; };
    const box = (c, x0, x1, y0, y1, z0, z1, e) => { const o = new THREE.Mesh(geo, typeof c === 'string' ? mat(c, e) : c); o.scale.set(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)); o.position.set((x0 + x1) / 2, G + (y0 + y1) / 2, (z0 + z1) / 2); o.castShadow = o.receiveShadow = true; grp.add(o); return o; };
    const radial = (stops) => canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, col] of stops) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const soft = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]), dk = radial([[0, 'rgba(0,0,0,.8)'], [0.55, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']]);
    const glow = (hex, x, y, z, s, op) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: hex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: op })); sp.scale.set(s, s, 1); sp.position.set(x, G + y, z); sp.renderOrder = 5; grp.add(sp); return sp; };
    const shadow = (x, z, w, d, a = 0.45, y = 0.014) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: dk, transparent: true, depthWrite: false, fog: false, opacity: a })); m.rotation.x = -Math.PI / 2; m.position.set(x, G + y, z); m.renderOrder = 1; grp.add(m); return m; };
    /** leafy clump of cubes */
    const clump = (V, tones, x, y, z, r, n, seed, s = 0.08, ky = 0.8) => { for (let i = 0; i < n; i++) { const a = hh(i * 3.1 + seed) * 6.283, d = Math.sqrt(hh(i * 7.7 + seed)) * r, q = s * (0.75 + 0.5 * hh(i + seed)), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, py = y + (hh(i * 1.3 + seed) - 0.4) * r * ky * (1.3 - d / r); V(pick(tones, hh(i * 5.3 + seed)), px - q / 2, px + q / 2, py, py + q, pz - q / 2, pz + q / 2); } };

    const V = batch();
    const BRICK = tn('#c0603e', 6, 0.13), PAINT = tn('#f4dfae', 5, 0.035), DOOR = tn('#17918c', 5, 0.055), TRIM = '#fbf6ea', STONE = tn('#c9c2b4', 5, 0.08), PAVE = tn('#d8c9ac', 5, 0.09),
      GRASS = tn('#74b84a', 6, 0.1), LEAF = ['#3f8a3a', '#52a044', '#347a34', '#68b04c'], TILE = tn('#566479', 5, 0.11), WOOD = tn('#a8743f', 4, 0.1), MORTAR = '#e8d6bc';

    // ground: lawn base, lawn blocks, a paver path from the step toward the lens
    const base = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), flat('#78b24e')); base.position.y = G - 0.09; grp.add(base);
    box('#9a8f78', -0.78, 0.78, -0.08, -0.03, R.stepZ, 8);
    for (let j = 0, z = R.stepZ; z < 7; j++, z += 0.26) for (let i = 0; i < 5; i++) { const x = -0.78 + i * 0.312 + (j % 2 ? 0.07 : 0), x1 = Math.min(0.78, x + 0.312); V(pick(PAVE, hh(i * 5.3 + j * 8.9)), x + 0.008, x1 - 0.008, -0.05, -0.004 * hh(i * 3 + j * 7), z + 0.008, z + 0.252); }
    for (const s of [-1, 1]) for (let i = 0; i < 26; i++) for (let k = 0; k < 40; k++) { const a = 0.78 + i * 0.2, z = WZ + k * 0.22; V(pick(GRASS, hh(i * 5.7 + k * 3.1 + s)), Math.min(s * a, s * (a + 0.2)), Math.max(s * a, s * (a + 0.2)), -0.08, -0.012 + 0.018 * hh(i * 2.3 + k * 7.9 + s), z, z + 0.22); }
    for (let i = 0; i < 260; i++) { const s = i % 2 ? 1 : -1, x = s * (0.86 + 3 * hh(i * 3.7)), z = WZ + 0.3 + 5 * hh(i * 9.3 + 1), h = 0.03 + 0.05 * hh(i * 1.9); V(pick(GRASS, hh(i * 4.1)), x, x + 0.022, 0, h, z, z + 0.022); if (i % 5 === 0) V(['#ffffff', '#ffd84a', '#f0708a', '#b48ae8'][(i / 5) % 4], x - 0.02, x + 0.042, h, h + 0.035, z - 0.02, z + 0.042); }

    // step: two slabs of stone blocks
    for (let i = 0; i < 9; i++) { const x0 = -0.72 + i * 0.16; V(pick(STONE, hh(i * 7.1)), x0 + 0.003, x0 + 0.157, 0.05, SH - 0.004 * hh(i), DZ - 0.02, R.stepZ + 0.015); V(pick(STONE, hh(i * 3.3 + 4)), x0 + 0.003, x0 + 0.157, 0, 0.048, DZ - 0.02, R.stepZ); }

    // house wall: running-bond brick to sill height and as a pier by the corners, painted blocks above
    const holes = [[dx0 - 0.07, dx1 + 0.07, 0, DT + 0.07], [R.win[0] - 0.02, R.win[1] + 0.02, R.win[2] - 0.02, R.win[3] + 0.02]];
    const wall = (tones, x0, x1, y0, y1, bw, bh, z, jit, seed) => { let r = Math.round(y0 / bh); for (let y = y0; y < y1 - 1e-6; y += bh, r++) { const top = Math.min(y1, y + bh);
      for (let a = x0 - (r % 2) * bw / 2; a < x1 - 1e-6; a += bw) { let spans = [[Math.max(a, x0), Math.min(a + bw, x1)]];
        for (const [hx0, hx1, hy0, hy1] of holes) if (top > hy0 + 1e-3 && y < hy1 - 1e-3) spans = spans.flatMap(([p, q]) => [[p, Math.min(q, hx0)], [Math.max(p, hx1), q]]);
        for (const [p, q] of spans) if (q - p > 0.02) V(pick(tones, hh(p * 3.7 + y * 19 + seed)), p + 0.004, q - 0.004, y + 0.004, top - 0.004, z - 0.1, z - jit * hh(p * 13.1 + y * 7.7 + seed)); } } };
    for (const [p, q] of [[-3.2, dx0 - 0.07], [dx1 + 0.07, 3.2]]) box(MORTAR, p, q, 0, 0.47, WZ - 0.13, WZ - 0.03);
    wall(BRICK, -3.2, 3.2, 0, 0.48, 0.2, 0.08, WZ + 0.012, 0.022, 3);
    for (const [p, q] of [[-3.2, dx0 - 0.07], [dx1 + 0.07, R.win[0] - 0.02], [R.win[1] + 0.02, 3.2]]) box('#d9c08c', p, q, 0.47, 2.12, WZ - 0.14, WZ - 0.05);
    box('#d9c08c', R.win[0] - 0.02, R.win[1] + 0.02, R.win[3], 2.12, WZ - 0.14, WZ - 0.05); box('#d9c08c', dx0 - 0.07, dx1 + 0.07, DT + 0.07, 2.12, WZ - 0.14, WZ - 0.05);
    wall(PAINT, -3.2, 3.2, 0.48, 2.12, 0.24, 0.12, WZ, 0.014, 11);
    wall(BRICK, -3.2, -1.5, 0.48, 2.12, 0.2, 0.08, WZ + 0.035, 0.02, 7); wall(BRICK, 1.62, 3.2, 0.48, 2.12, 0.2, 0.08, WZ + 0.035, 0.02, 9);
    for (let i = 0; i < 32; i++) { const a = -3.2 + i * 0.2, b = a + 0.194; for (const [p, q] of [[a, Math.min(b, dx0 - 0.07)], [Math.max(a, dx1 + 0.07), b]]) if (q - p > 0.01) V(pick(STONE, hh(i * 2.9)), p, q, 0.475, 0.52, WZ - 0.02, WZ + 0.045); }   // sill course
    holes[0] = [0, 0, 0, 0];

    // door: recessed, planks of teal blocks, raised panels, white frame
    box('#0c4f4c', dx0, dx1, SH, DT, DZ - 0.09, DZ - 0.04);
    const NB = 7, bw = (dx1 - dx0) / NB; for (let i = 0; i < NB; i++) for (let y = SH, j = 0; y < DT - 1e-6; y += 0.12, j++) V(pick(DOOR, hh(i * 4.1 + j * 0.9)), dx0 + i * bw + 0.0015, dx0 + (i + 1) * bw - 0.0015, y + 0.001, Math.min(DT, y + 0.12) - 0.001, DZ - 0.05, DZ - 0.003 * hh(i + j * 3));
    const panel = (x0, x1, y0, y1) => { const e = 0.022; for (const [a, b, c, d] of [[x0, x1, y1 - e, y1], [x0, x1, y0, y0 + e], [x0, x0 + e, y0, y1], [x1 - e, x1, y0, y1]]) box('#22a8a2', a, b, c, d, DZ - 0.005, DZ + 0.022); box('#137f7b', x0 + 0.04, x1 - 0.04, y0 + 0.04, y1 - 0.04, DZ - 0.005, DZ + 0.01); };
    for (const s of [-1, 1]) { const x0 = s < 0 ? dx0 + 0.07 : 0.035, x1 = s < 0 ? -0.035 : dx1 - 0.07; panel(x0, x1, SH + 0.08, SH + 0.34); panel(x0, x1, 0.82, 1.14); panel(x0, x1, 1.2, DT - 0.07); }
    for (const x of [dx0 - 0.075, dx1]) box(TRIM, x, x + 0.075, SH - 0.02, DT + 0.01, DZ - 0.05, WZ + 0.045); box(TRIM, dx0 - 0.11, dx1 + 0.11, DT, DT + 0.09, DZ - 0.05, WZ + 0.06);
    // brass: slot plate with dark opening and screws (the flap is a prop), knob, house number "7"
    const [sx, sy] = [R.slot[0], R.slot[1] - G0], BR = '#f4bf36', BR2 = '#c98f1c', BR3 = '#ffe488';
    box(BR2, sx - 0.175, sx + 0.175, sy - 0.074, sy + 0.074, DZ - 0.01, DZ + 0.01, 0.45);
    box(BR, sx - 0.16, sx + 0.16, sy - 0.06, sy + 0.06, DZ - 0.01, DZ + 0.016, 0.55);
    box(flat('#1a0f08'), sx - 0.12, sx + 0.12, sy - 0.025, sy + 0.025, DZ + 0.016, DZ + 0.018);
    box(BR3, sx - 0.128, sx + 0.128, sy - 0.04, sy - 0.026, DZ + 0.016, DZ + 0.026, 0.6);
    for (const x of [-0.143, 0.143]) box(BR3, sx + x - 0.008, sx + x + 0.008, sy - 0.008, sy + 0.008, DZ + 0.016, DZ + 0.022, 0.6);
    box(BR2, 0.27, 0.33, 0.66, 0.78, DZ, DZ + 0.018, 0.45); box(BR, 0.273, 0.327, 0.69, 0.744, DZ + 0.02, DZ + 0.07, 0.5); box(BR3, 0.282, 0.3, 0.72, 0.738, DZ + 0.07, DZ + 0.074, 0.7);
    box(BR, -0.055, 0.055, 1.02, 1.045, DZ + 0.01, DZ + 0.03, 0.55); for (let i = 0; i < 5; i++) box(BR, 0.035 - i * 0.017 - 0.012, 0.035 - i * 0.017 + 0.012, 1.02 - (i + 1) * 0.022, 1.022 - i * 0.022, DZ + 0.01, DZ + 0.03, 0.55);
    // doormat with stripes, on the step
    for (let i = 0; i < 10; i++) for (let k = 0; k < 3; k++) { const x0 = -0.3 + i * 0.06, z0 = -0.79 + k * 0.08, edge = i === 0 || i === 9 || k === 0 || k === 2; V(edge ? pick(tn('#7a5030', 3, 0.1), hh(i + k)) : pick(tn('#c99a5a', 4, 0.1), hh(i * 3 + k * 7)), x0 + 0.002, x0 + 0.058, SH, SH + 0.012 + 0.003 * hh(i * 2 + k), z0 + 0.002, z0 + 0.078); }

    // porch roof over the door: two brackets and stepped tiles
    for (const x of [dx0 - 0.2, dx1 + 0.14]) { box(TRIM, x, x + 0.06, 1.5, 1.74, WZ, WZ + 0.05); for (let i = 0; i < 4; i++) box(TRIM, x + 0.008, x + 0.052, 1.56 + i * 0.05, 1.62 + i * 0.05, WZ + 0.04 + i * 0.06, WZ + 0.1 + i * 0.06); }
    for (let r = 0; r < 4; r++) for (let i = 0; i < 11; i++) { const x0 = -0.77 + i * 0.14, y = 1.91 - r * 0.045; V(pick(TILE, hh(i * 3.3 + r * 5)), x0 + 0.003, x0 + 0.137, y - 0.045, y + 0.012 * hh(i + r), WZ + r * 0.1, WZ + (r + 1) * 0.1 + 0.015); }
    box(TRIM, -0.79, 0.79, 1.72, 1.78, WZ + 0.36, WZ + 0.43);
    // main roof and eaves above the wall
    box(TRIM, -3.3, 3.3, 2.1, 2.18, WZ - 0.1, WZ + 0.09);
    for (let r = 0; r < 7; r++) for (let i = 0; i < 36; i++) { const x0 = -3.42 + i * 0.19 + (r % 2) * 0.09, y = 2.17 + r * 0.11; V(pick(TILE, hh(i * 3.7 + r * 9.1)), x0 + 0.004, x0 + 0.186, y, y + 0.115 + 0.012 * hh(i + r), WZ - 0.1 - r * 0.14, WZ + 0.12 - r * 0.14); }
    box('#c0603e', 1.0, 1.32, 2.4, 3.2, WZ - 0.8, WZ - 0.55); box('#e8e0d0', 0.97, 1.35, 3.18, 3.26, WZ - 0.83, WZ - 0.52);

    // window right of the door: sky-blue panes with curtains, frame, shutters-free, flower box
    const [wx0, wx1, wy0, wy1] = R.win;
    const pane = canvasTex(256, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#bfe4f7'); g.addColorStop(0.55, '#77b6dc'); g.addColorStop(1, '#4a82b0'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(30, h); c.lineTo(110, 0); c.lineTo(150, 0); c.lineTo(70, h); c.fill();
      c.fillStyle = '#f0785a'; for (const s of [0, 1]) { c.beginPath(); c.moveTo(s * w, 0); c.lineTo(s ? w - 90 : 90, 0); c.quadraticCurveTo(s ? w - 70 : 70, h * 0.55, s * w, h * 0.8); c.fill(); } });
    box(new THREE.MeshBasicMaterial({ map: pane, fog: false, color: '#dcdcdc' }), wx0, wx1, wy0, wy1, WZ - 0.06, WZ - 0.045);
    for (const x of [wx0, (wx0 + wx1) / 2, wx1]) box(TRIM, x - 0.022, x + 0.022, wy0, wy1, WZ - 0.05, WZ + 0.02); for (const y of [wy0, (wy0 + wy1) / 2, wy1]) box(TRIM, wx0 - 0.022, wx1 + 0.022, y - 0.022, y + 0.022, WZ - 0.05, WZ + 0.025);
    for (let i = 0; i < 6; i++) V(pick(WOOD, hh(i * 4)), wx0 - 0.03 + i * 0.123, wx0 + 0.09 + i * 0.123, wy0 - 0.14, wy0 - 0.03, WZ, WZ + 0.14);
    clump(V, LEAF, wx0 + 0.1, wy0 - 0.03, WZ + 0.08, 0.1, 22, 4, 0.05); clump(V, LEAF, wx0 + 0.36, wy0 - 0.03, WZ + 0.08, 0.11, 24, 8, 0.05); clump(V, LEAF, wx0 + 0.6, wy0 - 0.03, WZ + 0.08, 0.1, 22, 12, 0.05);
    for (let i = 0; i < 18; i++) { const x = wx0 + 0.02 + 0.66 * hh(i * 3.9), y = wy0 - 0.01 + 0.09 * hh(i * 7.3), z = WZ + 0.1 + 0.07 * hh(i * 2.1); V(['#f0506a', '#ffd23c', '#ffffff', '#ff8a3c'][i % 4], x, x + 0.04, y, y + 0.04, z, z + 0.03); }

    // wall lamp (left of the door), glowing warm even by day
    const [lx, ly] = [R.lamp[0], R.lamp[1] - G0], IRON = '#2c3038';
    box(IRON, lx - 0.035, lx + 0.035, ly - 0.02, ly + 0.16, WZ, WZ + 0.025); box(IRON, lx - 0.01, lx + 0.01, ly + 0.1, ly + 0.12, WZ + 0.02, WZ + 0.11);
    box(flat('#ffe6a0'), lx - 0.045, lx + 0.045, ly - 0.04, ly + 0.08, WZ + 0.065, WZ + 0.155); box(IRON, lx - 0.065, lx + 0.065, ly + 0.08, ly + 0.11, WZ + 0.045, WZ + 0.175); box(IRON, lx - 0.04, lx + 0.04, ly + 0.11, ly + 0.14, WZ + 0.07, WZ + 0.15); box(IRON, lx - 0.05, lx + 0.05, ly - 0.06, ly - 0.04, WZ + 0.06, WZ + 0.16);
    for (const x of [-0.032, 0.032]) box(IRON, lx + x - 0.005, lx + x + 0.005, ly - 0.04, ly + 0.08, WZ + 0.155, WZ + 0.162);
    glow('#ffc860', lx, ly + 0.02, WZ + 0.19, 0.34, 0.55);

    // potted plants by the door, a watering can, a milk-bottle crate
    const pot = (x, z, s, col) => { for (let i = 0; i < 4; i++) box(shade(col, 0.9 + 0.07 * i), x - (0.075 + 0.012 * i) * s, x + (0.075 + 0.012 * i) * s, i * 0.05 * s, (i + 1) * 0.05 * s, z - (0.075 + 0.012 * i) * s, z + (0.075 + 0.012 * i) * s); box(shade(col, 1.2), x - 0.13 * s, x + 0.13 * s, 0.19 * s, 0.23 * s, z - 0.13 * s, z + 0.13 * s); shadow(x, z, 0.45 * s, 0.45 * s); };
    const topiary = (x, z, s, col) => { pot(x, z, s, col); box('#6a4a2e', x - 0.018, x + 0.018, 0.22 * s, 0.66 * s, z - 0.018, z + 0.018); clump(V, LEAF, x, 0.42 * s, z, 0.14 * s, 70, x * 9 + 1, 0.065 * s, 1.2); clump(V, LEAF, x, 0.72 * s, z, 0.12 * s, 56, x * 5 + 2, 0.06 * s, 1.3); };
    topiary(-0.72, -0.66, 1.0, '#c8663e'); topiary(0.72, -0.66, 1.0, '#c8663e');
    for (const [x, z, s, seed] of [[1.04, -0.62, 0.85, 3], [-1.3, -0.55, 1.0, 5], [1.5, 0.1, 1.15, 7]]) { pot(x, z, s, '#3c6ea8'); clump(V, LEAF, x, 0.25 * s, z, 0.15 * s, 44, seed, 0.065 * s); for (let i = 0; i < 9; i++) { const a = i * 2.4; V(['#f0506a', '#ffd23c', '#ffffff'][(i + seed) % 3], x + Math.cos(a) * 0.1 * s - 0.022, x + Math.cos(a) * 0.1 * s + 0.022, 0.3 * s + 0.08 * hh(i + seed), 0.34 * s + 0.08 * hh(i + seed), z + Math.sin(a) * 0.1 * s - 0.022, z + Math.sin(a) * 0.1 * s + 0.022); } }
    // near foreground pots at the lens edges of wide frames
    for (const [x, z, seed] of [[1.02, 1.05, 21], [-1.85, 0.3, 23]]) { pot(x, z, 1.1, '#c8663e'); clump(V, LEAF, x, 0.28, z, 0.19, 60, seed, 0.07); for (let i = 0; i < 10; i++) V(['#b48ae8', '#ffffff'][i % 2], x - 0.14 + 0.28 * hh(i * 3 + seed), x - 0.1 + 0.28 * hh(i * 3 + seed), 0.34 + 0.08 * hh(i + seed), 0.38 + 0.08 * hh(i + seed), z - 0.1 + 0.22 * hh(i * 5), z - 0.06 + 0.22 * hh(i * 5)); }

    // hedges along both sides, a picket fence and trees behind them, neighbour roofs
    for (const s of [-1, 1]) { for (let k = 0; k < 26; k++) { const z = WZ + 0.12 + k * 0.2, x = s * (2.35 + 0.05 * hh(k * 3 + s)); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const q = 0.075 + 0.03 * hh(k + j * 5 + i * 9 + s); V(pick(LEAF, hh(k * 7.3 + j * 3.1 + i + s)), x + s * i * 0.16 - 0.09, x + s * i * 0.16 - 0.09 + 0.1 + q, j * 0.13, j * 0.13 + 0.14 + 0.03 * hh(k + j + i), z - q, z + 0.12); } } }
    for (const s of [-1, 1]) for (const [x, z, h] of [[3.5, -0.4, 1.7], [4.4, -2.8, 2.6], [3.3, 2.4, 1.5]]) { box('#7a5634', s * x - 0.09, s * x + 0.09, 0, h * 0.55, z - 0.09, z + 0.09); clump(V, LEAF, s * x, h * 0.8, z, h * 0.34, 150, x * 7 + s, 0.17, 1.2); }
    for (const s of [-1, 1]) { const x = s * 6.5; box('#f0e4cc', x - 1.2, x + 1.2, 0, 1.8, -6, -5); for (let i = 0; i < 6; i++) box('#b8503c', x - 1.4 + i * 0.23, x + 1.4 - i * 0.23, 1.8 + i * 0.2, 2.02 + i * 0.2, -6.1, -4.9); }
    // dropped post on the path: envelopes, a small parcel, the carrier's satchel; grass tufts in the paver joints
    for (const [x, z, a] of [[0.34, 0.12, 0.4], [0.52, 0.55, -0.5], [0.16, 0.9, 0.9], [0.44, 1.35, -0.2], [-0.02, 1.6, 0.3]]) { const e = box('#fdfaf0', x - 0.09, x + 0.09, 0.004, 0.012, z - 0.06, z + 0.06), f = box('#d84a3c', x + 0.03, x + 0.07, 0.012, 0.015, z - 0.045, z - 0.01), s = box('#c9c0aa', x - 0.09, x + 0.09, 0.012, 0.014, z - 0.004, z + 0.004); e.rotation.y = f.rotation.y = s.rotation.y = a; f.position.set(x + 0.05 * Math.cos(a) - 0.028 * Math.sin(a), f.position.y, z - 0.05 * Math.sin(a) - 0.028 * Math.cos(a)); }
    box('#c2955c', 0.44, 0.7, 0, 0.17, -0.3, -0.06); box('#f2e2b8', 0.55, 0.59, 0.17, 0.174, -0.3, -0.06); box('#f2e2b8', 0.55, 0.59, 0, 0.17, -0.062, -0.056); shadow(0.57, -0.18, 0.45, 0.42);
    box('#8a5630', 0.54, 0.82, 0, 0.19, 0.66, 0.8); box('#a46a3c', 0.53, 0.83, 0.12, 0.2, 0.65, 0.81); box('#f4bf36', 0.66, 0.7, 0.1, 0.14, 0.81, 0.82); box('#fdfaf0', 0.57, 0.72, 0.19, 0.25, 0.71, 0.73); shadow(0.68, 0.73, 0.46, 0.34);
    for (let i = 0; i < 70; i++) { const x = -0.75 + 1.5 * hh(i * 5.9), z = R.stepZ + 0.26 * (1 + Math.floor(12 * hh(i * 2.3))), h = 0.012 + 0.03 * hh(i); for (let j = 0; j < 3; j++) V(pick(GRASS, hh(i + j)), x + j * 0.018, x + j * 0.018 + 0.012, 0, h * (j === 1 ? 1 : 0.6), z - 0.006, z + 0.006); }
    V.flush();
    shadow(0, R.stepZ, 1.7, 0.3, 0.4);

    // sky dome, sun, voxel clouds
    const skyT = canvasTex(8, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, col] of [[0, '#2064c8'], [0.3, '#3c8ae0'], [0.43, '#7abcf2'], [0.5, '#d4ecf8'], [1, '#d4ecf8']]) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(110, 48, 32), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, depthWrite: false })); dome.position.y = G; dome.renderOrder = -2; grp.add(dome);
    const C = batch();
    [[-18, 16, -60, 1.3], [8, 24, -64, 1.5], [22, 14, -58, 1.0], [-6, 32, -56, 0.9], [2, 13, -70, 0.8]].forEach(([x, y, z, s], n) => { for (let i = 0; i < 16; i++) { const a = (i - 7.5) * 0.75 * s, w = (1.2 + hh(i + n * 9)) * s, t = (1.1 - Math.abs(i - 7.5) / 9) * (0.8 + 1.4 * hh(i * 3 + n)) * s; C(i % 3 ? '#ffffff' : '#f2f7fc', x + a, x + a + w, y - 0.2 * hh(i + n), y + t, z - hh(i * 7 + n), z + 1); } });
    C.flush(true);

    const L = { sun: light('#fff0d0', -2.2, 3.2, 1.6), fill: light('#dce8ff', 2.4, 1.6, 2.8), porch: light('#ffc870', lx, ly, WZ + 0.3) };
    const tint = new THREE.Color();
    return { frame(k2, n, M) { tint.set(M.tint ?? '#ffffff'); const em = M.em ?? 1; for (const { m, c, e } of mats) { m.color.copy(c).multiply(tint); m.emissive.copy(c).multiply(tint); m.emissiveIntensity = e * em; }
      L.sun.intensity = 5 * k2; L.fill.intensity = 2.2 * k2; L.porch.intensity = 0.35 * k2; } };
  }

  return { makeSlotPorch };
}

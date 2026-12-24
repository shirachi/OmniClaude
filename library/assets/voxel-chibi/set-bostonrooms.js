// @reel nobody-went-home
// set-bostonrooms.js: two small rooms for the Fjällbacka adapter (spots `bostonChurch` and `waitRoom`, 2026-12-22, nobody-went-home).
//   bostonChurch: a tiny plain wooden church in 1863, white boards, oil lamps, a small pump organ, a little loft, far too many happy people.
//   waitRoom: a small modern hospital waiting room at night, four linked chairs, double swing doors with round windows, a bright corridor behind.
// The factory gets THREE, tools(grp) and hh (hash 0..1). This file imports nothing and touches no browser global at top level. Every moving thing is closed form in t.
// Mood keys, church: night 0..1 (window panes dusk blue .. deep night), sway 0..1 (the crowd sways and sings). waitRoom: doors 0..1 (leaves shut .. open), light 0..1 (warm light on the family).
// Proof: reels/_nwh_rooms_proof.
export const GROUND = -0.8;
const G0 = GROUND;

/** Church (SPOTS_FJ.bostonChurch), stage-local chibi metres, heights above ground. Room x -x..x, back wall z back. stand = five places in the middle:
 *  [centre, back left, back right, front left, front right]; standY = the height to give each (the back two stand on a low dais). Camera: CHURCH.cams.packed. */
export const CHURCH = {
  x: 1.62, back: -2.25, front: 6, h: 2.62,
  stand: [[0, G0, -0.05], [-0.47, G0, -0.5], [0.47, G0, -0.5], [-0.5, G0, 0.42], [0.5, G0, 0.42]], standY: [0.06, 0.2, 0.2, 0, 0],
  cams: {
    packed: { pos: [0, G0 + 1.62, 4.6], look: [0, G0 + 0.5, 0], fov: 50, roll: 0 },
    close: { pos: [0, G0 + 1.25, 3.5], look: [0, G0 + 0.55, -0.1], fov: 44, roll: 0 },
  },
};
/** Waiting room (SPOTS_FJ.waitRoom), stage-local chibi metres. chairs = sitting points for the three family members (pose sit: 1, y: sitY), doctor = standing point in the doorway.
 *  doors = { x centre, w, h, z }. Camera: WAIT.cams.family (family left front, doctor in the doors right). */
export const WAIT = {
  x: 2.1, back: -1.7, front: 6, h: 2.45,
  chairs: [[-0.88, G0, -0.22], [-0.43, G0, 0.34], [0.06, G0, 0.78]], sitY: 0.075, doctor: [0.62, G0, -1.2], doors: { x: 0.64, w: 1.12, h: 1.56, z: -1.7 },
  cams: {
    family: { pos: [0, G0 + 1.4, 4.7], look: [0, G0 + 0.5, 0], fov: 50, roll: 0 },
    doctor: { pos: [0.1, G0 + 1.05, 2.9], look: [0.4, G0 + 0.62, -1.0], fov: 44, roll: 0 },
  },
};
export const CHURCH_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-25, 25], room: 'bostonChurch' };
export const WAIT_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-20, 20], room: 'waitRoom' };
const base = (o) => ({ lift: '#000000', sat: 1.04, exposure: 1.0, vig: 0.28, hour: 23.0, fjExposure: 1.08, key: 0, ...o });
export const BOSTONROOMS_MOODS = {
  churchWarm: base({ gain: '#ffe9cc', lift: '#0c0704', fjGain: '#ffeeda', sat: 0.92, card: [0.92, 1.1, 1.24], fog: '#160e08', night: 0.3, sway: 1 }),
  waitNight:  base({ gain: '#dbe6ee', lift: '#05080c', sat: 0.94, exposure: 0.96, vig: 0.36, fjGain: '#e6f0f4', card: [1.26, 0.9, 0.84], fog: '#0a1012', doors: 0, light: 0 }),
  waitLight:  base({ gain: '#f4eee6', lift: '#060606', sat: 1.02, vig: 0.34, fjGain: '#f6f0e8', exposure: 0.95, fjExposure: 1.0, card: [1.26, 0.9, 0.84], fog: '#14100a', doors: 1, light: 1 }),
};
/** churchMood('churchWarm', { night: 1 }) */
export const churchMood = (name = 'churchWarm', o = {}) => ({ ...BOSTONROOMS_MOODS[name], ...o });
/** waitMood('waitNight', { doors: 0.5, light: 0.3 }); the card tint follows `light` (cool night .. warm) */
export const waitMood = (name = 'waitNight', o = {}) => {
  const m = { ...BOSTONROOMS_MOODS[name], ...o };
  if (o.light != null && !o.card) { const a = BOSTONROOMS_MOODS.waitNight.card, b = BOSTONROOMS_MOODS.waitLight.card; m.card = a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, o.light))); }
  return m;
};

export function bostonroomsSets({ THREE, tools, hh }) {
  const clamp01 = (v) => Math.min(1, Math.max(0, v)), pick = (a, r) => a[Math.floor(r * a.length) % a.length];
  /** boxes batched into one InstancedMesh per tone: add(x, yBottom, z, w, h, d, hex, ry), heights above ground */
  function blockKit(grp, G, E0) {
    const by = new Map(), mats = [];
    const add = (x, y, z, w, h, d, c, ry = 0) => { let L = by.get(c); if (!L) by.set(c, (L = [])); L.push([x, y, z, w, h, d, ry]); };
    /** boards on a wall normal to n ('x' | 'z') at p, spanning a0..a1 and y0..y1 */
    const wall = (n, p, a0, a1, y0, y1, tones, { bw = 0.6, bh = 0.13, t = 0.14, jit = 0.02, seed = 0 } = {}) => { let r = 0;
      for (let y = y0; y < y1 - 1e-6; y += bh, r++) { const off = hh(r * 3.3 + seed) * bw, hg = Math.min(bh, y1 - y) - 0.006;
        for (let a = a0 - off; a < a1 - 1e-6; a += bw) { const s0 = Math.max(a, a0), s1 = Math.min(a + bw, a1); if (s1 - s0 < 0.02) continue;
          const ac = (s0 + s1) / 2, dp = jit * 2 * (hh(ac * 13.1 + r * 7.7 + seed) - 0.5), c = pick(tones, hh(ac * 3.7 + r * 1.9 + seed));
          if (n === 'z') add(ac, y, p + dp / 2, s1 - s0 - 0.004, hg, t + Math.abs(dp), c); else add(p + dp / 2, y, ac, t + Math.abs(dp), hg, s1 - s0 - 0.004, c); } } };
    const floor = (x0, x1, z0, z1, tones, { bw = 0.22, bl = 0.8, seed = 0 } = {}) => { let i = 0;
      for (let x = x0; x < x1 - 1e-6; x += bw, i++) for (let z = z0 - hh(i * 2.7 + seed) * bl; z < z1; z += bl) { const s0 = Math.max(z, z0), s1 = Math.min(z + bl, z1); if (s1 - s0 < 0.03) continue;
        add(x + bw / 2, -0.1, (s0 + s1) / 2, bw - 0.008, 0.1 - 0.006 * hh(i + z * 3), s1 - s0 - 0.01, pick(tones, hh(i * 7.1 + z * 2.3 + seed))); } };
    const done = () => { const geo = new THREE.BoxGeometry(1, 1, 1), M = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
      for (const [c, L] of by) { const m = new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: E0, fog: false }); mats.push(m);
        const im = new THREE.InstancedMesh(geo, m, L.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
        L.forEach(([x, y, z, w, h, d, ry], i) => im.setMatrixAt(i, M.compose(p.set(x, G + y + h / 2, z), q.setFromAxisAngle(UP, ry), s.set(w, h, d)))); im.instanceMatrix.needsUpdate = true; grp.add(im); } };
    return { add, wall, floor, done, glow: (k) => { for (const m of mats) m.emissiveIntensity = E0 * k; } };
  }

  function kit(grp) {
    const T = tools(grp), { G, canvasTex, lam, light } = T, geo = new THREE.BoxGeometry(1, 1, 1);
    const gradT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.3, 0.5], [0.65, 0.13], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const edgeT = canvasTex(8, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, a] of [[0, 0], [0.6, 0.35], [1, 1]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const soft = (map, color, opacity, additive = true) => new THREE.MeshBasicMaterial({ map, color, opacity, transparent: true, depthWrite: false, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide });
    const basic = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false });
    const plane = (m, w, h, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.rotation.set(rx, ry, rz, 'YXZ'); o.position.set(x, G + y, z); o.renderOrder = 2; grp.add(o); return o; };
    const spr = (c, o, s, x, y, z) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: gradT, color: c, opacity: o, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(s); sp.position.set(x, G + y, z); sp.renderOrder = 3; grp.add(sp); return sp; };
    const box = (m, x, y, z, w, h, d, parent = grp) => { const o = new THREE.Mesh(geo, typeof m === 'string' ? lam(m) : m); o.scale.set(w, h, d); o.position.set(x, (parent === grp ? G : 0) + y + h / 2, z); parent.add(o); return o; };
    const blobM = soft(gradT, '#0c0604', 0.6, false), blob = (x, z, w, d, y = 0.008) => plane(blobM, w, d, x, y, z, -Math.PI / 2);
    return { ...T, geo, gradT, edgeT, soft, basic, plane, spr, box, blob, light };
  }

  // ---- voxel people: blocks per person, one InstancedMesh per colour, matrices rewritten each frame (sway, singing, clapping)
  const SKIN = ['#5b3723', '#70452c', '#8a5836', '#a56d46', '#c18a5e', '#e2b184', '#f0c79e', '#64402a', '#95603d', '#edbd93'];
  const COAT = ['#2f3b52', '#4a2f2a', '#3d4a36', '#56422e', '#26262c', '#6a3038', '#44546e', '#705a38', '#4c3a52', '#35504c'];
  const DRESS = ['#8a3b46', '#3f5f86', '#5e7a52', '#8c6a3a', '#6b4a78', '#a85c3c', '#4a6c72', '#b08a46'];
  const HAIR = ['#17110e', '#241812', '#3a2416', '#5a3a20', '#8a6a3c', '#8c8a86', '#1d1512'];
  function crowd(grp, G, list) {
    const by = new Map();
    const reg = (c, rec) => { let L = by.get(c); if (!L) by.set(c, (L = [])); L.push(rec); };
    list.forEach((o, i) => {
      const r = (k) => hh(i * 17.3 + k * 5.9 + 3), skin = o.skin ?? SKIN[(i * 7 + Math.floor(r(1) * 3)) % SKIN.length], woman = o.woman ?? r(2) < 0.5, kid = !!o.kid;
      const cloth = woman ? pick(DRESS, r(3)) : pick(COAT, r(3)), hair = pick(HAIR, r(4)), cover = woman && r(5) < 0.6 ? pick(['#efe6d0', '#c9b48a', '#8a3b46', '#3f5f86', '#d9a441'], r(6)) : null;
      const p = { ...o, i, ph: r(7) * 6.28, s: (o.s ?? 1) * (kid ? 0.74 : 1) * (0.95 + 0.1 * r(8)), arms: o.arms ?? (r(9) < 0.16 ? 'clap' : r(9) < 0.27 ? 'raise' : 'down'), sing: o.sing ?? r(10) < 0.55 };
      const B = (x, y, z, w, h, d, c, part = 'body', rz = 0) => reg(c, { p, x, y, z, w, h, d, part, rz });
      const sit = o.sit ? 0.2 : 0;   // a sitter loses the legs: the hips are the person's base
      if (!sit) { if (woman) { B(0, 0, 0, 0.3, 0.1, 0.22, cloth); B(0, 0.1, 0, 0.26, 0.12, 0.2, cloth); } else for (const s of [-1, 1]) B(s * 0.065, 0, 0, 0.09, 0.22, 0.11, '#221c1a'); }
      else for (const s of [-1, 1]) B(s * 0.07, 0.02, 0.1, 0.1, 0.09, 0.22, woman ? cloth : '#221c1a');
      const y0 = 0.22 - sit;
      B(0, y0, 0, 0.27, 0.3, 0.17, cloth); B(0, y0 + 0.24, 0.088, 0.08, 0.06, 0.012, woman ? '#efe6d0' : '#e8e0d0');
      if (!woman) B(0, y0 + 0.02, 0.088, 0.016, 0.22, 0.012, '#15100e');
      const hy = y0 + 0.31;
      B(0, hy, 0, 0.3, 0.27, 0.25, skin, 'head');
      // hair or head covering: top, back, sides
      const top = cover ?? hair; B(0, hy + 0.25, -0.01, 0.32, 0.06, 0.28, top, 'head'); B(0, hy + 0.1, -0.12, 0.32, 0.17, 0.07, top, 'head'); B(0, hy + 0.31, -0.02, 0.23, 0.04, 0.2, top, 'head'); B(0, hy + 0.04, -0.118, 0.12, 0.07, 0.05, top, 'head');
      for (const s of [-1, 1]) B(s * 0.165, hy + 0.08, -0.03, 0.04, 0.07, 0.05, skin, 'head');
      if (woman && !cover) B(0, hy + 0.08, -0.17, 0.15, 0.13, 0.09, top, 'head'); if (cover) { B(0, hy + 0.12, -0.158, 0.33, 0.04, 0.012, '#f4ece0', 'head'); B(0, hy + 0.05, -0.165, 0.09, 0.07, 0.03, cover, 'head'); }
      B(0, y0 + 0.27, -0.088, 0.17, 0.05, 0.012, woman ? '#efe6d0' : '#e8e0d0');
      for (const s of [-1, 1]) B(s * 0.147, hy + (woman ? 0.02 : 0.15), -0.02, 0.035, woman ? 0.25 : 0.12, 0.22, top, 'head');
      if (cover) B(0, hy + 0.235, 0.115, 0.3, 0.035, 0.03, cover, 'head'); else B(0, hy + 0.23, 0.12, 0.29, 0.04, 0.02, hair, 'head');
      // face: dark eyes with a white glint, brows, a wide smile or an open singing mouth
      for (const s of [-1, 1]) { B(s * 0.064, hy + 0.12, 0.126, 0.042, 0.05, 0.012, '#15100c', 'head'); B(s * 0.064 + 0.01, hy + 0.146, 0.133, 0.014, 0.016, 0.006, '#fffaf0', 'head'); B(s * 0.098, hy + 0.072, 0.126, 0.04, 0.028, 0.01, '#d9735f', 'head'); }
      if (p.sing) { B(0, hy + 0.035, 0.127, 0.085, 0.062, 0.012, '#3a140f', 'mouth'); B(0, hy + 0.077, 0.133, 0.07, 0.016, 0.008, '#f4ece0', 'head'); }
      else { B(0, hy + 0.045, 0.129, 0.08, 0.02, 0.012, '#3a140f', 'head'); for (const s of [-1, 1]) B(s * 0.051, hy + 0.062, 0.129, 0.028, 0.022, 0.012, '#3a140f', 'head'); }
      for (const s of [-1, 1]) { const part = s < 0 ? 'armL' : 'armR'; B(s * 0.172, y0 + 0.27, 0, 0.07, 0.19, 0.08, cloth, part); B(s * 0.172, y0 + 0.27, 0, 0.065, 0.07, 0.07, skin, `hand${s < 0 ? 'L' : 'R'}`); }
    });
    const geo = new THREE.BoxGeometry(1, 1, 1), meshes = [];
    for (const [c, L] of by) { const m = new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: 0.3, fog: false }); const im = new THREE.InstancedMesh(geo, m, L.length); im.frustumCulled = false; im.castShadow = false; grp.add(im); meshes.push([im, L]); }
    const M = new THREE.Matrix4(), P = new THREE.Matrix4(), A = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    const set = (t, sway) => {
      for (const [im, L] of meshes) { L.forEach((b, j) => {
        const p = b.p, w = t * 4.2 + (p.row ?? 0) * 1.4 + p.ph * 0.25, roll = sway * 0.085 * Math.sin(w) + 0.03 * (hh(p.i * 3.1) - 0.5), bob = sway * 0.016 * Math.abs(Math.sin(w));
        P.compose(v.set(p.x, G + p.y + bob, p.z), q.setFromEuler(e.set(0, p.ry ?? 0, roll, 'YXZ')), sc.setScalar(p.s));
        if (b.part === 'body') A.compose(v.set(b.x, b.y + b.h / 2, b.z), q.identity(), sc.set(b.w, b.h, b.d));
        else if (b.part === 'head' || b.part === 'mouth') { const h = b.part === 'mouth' ? b.h * (0.65 + 0.35 * Math.abs(Math.sin(t * 5.1 + p.ph))) : b.h; A.compose(v.set(b.x, b.y + b.h / 2, b.z), q.identity(), sc.set(b.w, h, b.d)); }
        else { // arms swing from the shoulder: down, clapping in front, or raised in a V beside the head
          const s = b.part.endsWith('L') ? -1 : 1, hand = b.part.startsWith('hand'), mode = p.arms; let ax = 0, az = s * 0.12;
          if (mode === 'raise') az = s * (2.45 + 0.22 * Math.sin(t * 5 + p.ph)); else if (mode === 'clap') { ax = -1.25; az = -s * (0.5 + 0.22 * Math.abs(Math.sin(t * 7 + p.ph))); }
          M.compose(v.set(b.x, b.y, b.z), q.setFromEuler(e.set(ax, 0, az, 'ZXY')), one); A.compose(v.set(0, hand ? -0.215 : -0.095, 0), q.identity(), sc.set(b.w, b.h, b.d)); A.premultiply(M); }
        im.setMatrixAt(j, M.multiplyMatrices(P, A));
      }); im.instanceMatrix.needsUpdate = true; }
    };
    set(0, 1);
    return { set };
  }

  function makeBostonChurch(grp) {
    const K0 = kit(grp), { G, canvasTex, light, basic, plane, soft, spr, blob, box, edgeT, gradT } = K0, R = CHURCH, X = R.x, B = R.back, F = R.front, H = R.h, K = blockKit(grp, G, 0.24);
    const WHITE = ['#e9e0cc', '#e0d6c0', '#efe8d8', '#d8cdb6'], WOOD = ['#8a5c36', '#7b502e', '#976840', '#6f4728'], DARK = ['#4e3220', '#43291a', '#593a26'], PEW = ['#94633a', '#875933', '#a06e43'], BRASS = '#c79a48', IRON = '#2a2420';
    K.add(0, -0.45, 2, 2 * X + 0.5, 0.34, F - B + 1, '#3a2818'); K.floor(-X, X, B, F, WOOD, { seed: 3 });
    K.wall('z', B - 0.07, -X - 0.15, X + 0.15, 0, H, WHITE, { seed: 1 }); K.wall('x', -X - 0.07, B, F, 0, H, WHITE, { seed: 11 }); K.wall('x', X + 0.07, B, F, 0, H, WHITE, { seed: 23 });
    // plank wainscot and its rail
    for (const s of [-1, 1]) { K.wall('x', s * (X - 0.02), B, F, 0, 0.55, PEW, { bw: 1.1, bh: 0.11, t: 0.06, seed: 30 + s }); K.add(s * (X - 0.06), 0.55, (B + F) / 2, 0.08, 0.05, F - B, DARK[2]); }
    K.wall('z', B + 0.02, -X, X, 0, 0.55, PEW, { bw: 0.9, bh: 0.11, t: 0.06, seed: 41 }); K.add(0, 0.55, B + 0.06, 2 * X, 0.05, 0.08, DARK[2]);
    // ceiling boards, tie beams and posts: a low, small room (no upright crosses a beam)
    for (let z = B, r = 0; z < 3.6; z += 0.24, r++) K.add(0, H, z + 0.12, 2 * X, 0.07, 0.232, pick(['#b79a74', '#a98c67', '#c2a680'], hh(r * 2.3)));
    for (const z of [B + 0.14, -1.05, 0.25, 1.55]) K.add(0, H - 0.14, z, 2 * X, 0.14, 0.15, DARK[0]);
    for (const s of [-1, 1]) for (const z of [B + 0.14, -1.05, 0.25, 1.55]) { K.add(s * (X - 0.07), 0, z, 0.12, H - 0.14, 0.13, DARK[1]); K.add(s * (X - 0.2), H - 0.3, z, 0.2, 0.16, 0.1, DARK[2]); }

    // arched windows: horizontal glazing bars only (never a cross), deep sills
    const paneT = canvasTex(128, 192, (c, w, h) => { c.clearRect(0, 0, w, h); c.beginPath(); c.moveTo(0, h); c.lineTo(0, w / 2); c.arc(w / 2, w / 2, w / 2, Math.PI, 0); c.lineTo(w, h); c.closePath(); c.clip();
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d8d8e8'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 22; i++) { c.fillStyle = '#fff'; c.fillRect(hh(i * 7.3) * w, hh(i * 5.1) * h, 4, 4); } });
    const paneM = new THREE.MeshBasicMaterial({ map: paneT, transparent: true, fog: false, color: '#3a4c8c' });
    const win = (n, p, a, y, w, h, s) => { const ry = n === 'z' ? 0 : s * Math.PI / 2;
      if (n === 'z') plane(paneM, w, h, a, y + h / 2, p + 0.015); else plane(paneM, w, h, p + s * 0.015, y + h / 2, a, 0, ry);
      const q = (da, dy, ww, hh2, dd, c) => (n === 'z' ? K.add(a + da, dy, p + dd / 2, ww, hh2, dd, c) : K.add(p + s * dd / 2, dy, a + da, dd, hh2, ww, c));
      for (const k of [-1, 1]) q(k * (w / 2 + 0.03), y, 0.06, h - w / 2, 0.07, DARK[2]);
      for (let j = 0; j <= 8; j++) { const th = Math.PI * j / 8; q(Math.cos(th) * (w / 2 + 0.03), y + h - w / 2 + Math.sin(th) * (w / 2 + 0.03) - 0.035, 0.085, 0.07, 0.07, DARK[2]); }
      q(0, y - 0.07, w + 0.26, 0.07, 0.2, DARK[0]); for (const j of [0.34, 0.66]) q(0, y + h * j, w, 0.022, 0.04, DARK[1]); };
    win('z', B, -1.02, 1.55, 0.42, 0.8, 1); win('z', B, 1.02, 1.55, 0.42, 0.8, 1); win('z', B, 0, 1.6, 0.5, 0.92, 1);
    for (const z of [-1.62, -0.42, 0.9]) { win('x', -X, z, 1.0, 0.46, 0.95, 1); win('x', X, z, 1.0, 0.46, 0.95, -1); }

    // the pump organ, left wall: case, keys, bellows pedals, a little fretwork top with candles (a child sits on it)
    const ox = -1.3, oz = -1.45;
    K.add(ox, 0, oz, 0.56, 0.62, 0.34, '#5a3018'); K.add(ox, 0.62, oz + 0.02, 0.62, 0.05, 0.4, '#6d3c20'); K.add(ox, 0.45, oz + 0.2, 0.52, 0.05, 0.1, '#4a2612');
    for (let i = 0; i < 12; i++) { K.add(ox - 0.242 + i * 0.044, 0.5, oz + 0.21, 0.038, 0.022, 0.09, '#f2ead6'); if (i % 3 !== 2) K.add(ox - 0.22 + i * 0.044, 0.52, oz + 0.19, 0.022, 0.018, 0.05, '#140c08'); }
    for (const s of [-1, 1]) K.add(ox + s * 0.12, 0.02, oz + 0.2, 0.13, 0.05, 0.1, '#2a1a10'); K.add(ox, 0.67, oz - 0.12, 0.56, 0.3, 0.07, '#54301a'); for (let i = 0; i < 7; i++) K.add(ox - 0.21 + i * 0.07, 0.71, oz - 0.08, 0.03, 0.22, 0.02, BRASS);

    // the little loft across the back: beam, plank front, slim rail
    const LY = 1.3, LZ = -1.82;
    K.add(0, LY - 0.11, (B + LZ) / 2, 2 * X, 0.11, LZ - B, DARK[0]); K.add(0, LY - 0.14, LZ, 2 * X, 0.14, 0.09, DARK[2]);
    for (let x = -X + 0.1; x < X; x += 0.2) K.add(x, LY, LZ, 0.035, 0.2, 0.035, '#f0e8d6'); K.add(0, LY + 0.2, LZ, 2 * X, 0.05, 0.07, DARK[1]);
    // low dais and risers so every back row shows its faces
    K.add(0, 0, -0.62, 1.5, 0.2, 0.5, PEW[1]); K.add(0, 0.2, -0.385, 1.5, 0.012, 0.03, BRASS); K.add(0, 0, -0.05, 0.8, 0.06, 0.55, PEW[2]);
    const risers = [[-1.13, 0.3], [-1.55, 0.6]]; for (const [z, h] of risers) K.add(0, 0, z, 2 * X, h, 0.36, pick(PEW, hh(z * 9)));

    // ---- the congregation
    const P = [], put = (x, y, z, o = {}) => P.push({ x, y, z, ...o });
    const row = (xs, y, z, o = {}) => xs.forEach((x, i) => put(x + 0.04 * (hh(x * 9 + z) - 0.5), y, z + 0.06 * (hh(x * 5 + z * 3) - 0.5), { row: Math.round(z * 3), kid: hh(x * 7.7 + z) < 0.14, ...(typeof o === 'function' ? o(i, x) : o) }));
    row([-1.38, -1.06, -0.72, 0.74, 1.06, 1.4], 0.04, -0.72, {});                       // beside the dais
    row([-0.2, 0.2], 0.2, -0.74, { sing: true });                                       // between the two on the dais
    row([-0.8, -0.47, -0.16, 0.16, 0.47, 0.8, 1.14, 1.45], 0.3, -1.13, {});
    row([-0.86, -0.55, -0.22, 0.1, 0.42, 0.74, 1.08, 1.42], 0.6, -1.55, {});
    row([-1.38, -1.05, -0.72, -0.38, -0.05, 0.28, 0.62, 0.96, 1.3], LY, -2.0, (i) => ({ arms: i % 4 === 1 ? 'raise' : i % 3 === 0 ? 'clap' : 'down' }));   // the loft
    put(ox + 0.02, 0.67, oz + 0.05, { kid: true, sit: true, sing: true });              // a child on the organ
    put(ox, 0, oz + 0.5, { sit: false, ry: 2.75, woman: true, s: 0.92, arms: 'clap' }); // the organist
    // on the side window sills
    for (const s of [-1, 1]) for (const z of [-0.42, 0.9]) put(s * (X - 0.13), 1.02, z, { sit: true, kid: hh(z + s) < 0.6, ry: -s * 1.05, s: 0.95, arms: hh(z * 3 + s) < 0.5 ? 'clap' : 'raise' });
    // along the side walls, two deep, turned to the middle
    for (const s of [-1, 1]) for (const [z, dx] of [[-0.28, 0.2], [0.1, 0.36], [0.45, 0.14], [0.86, 0.32], [1.3, 0.16], [1.75, 0.34]]) put(s * (X - dx), 0, z, { ry: -s * 0.7, row: 1 });
    for (const [x, z] of [[-1.05, 0.18], [1.05, 0.22], [-1.0, -0.33], [1.0, -0.3]]) put(x, 0, z, { kid: true, ry: -x * 0.3 });
    // packed benches in front, seen from behind (kept under the faces), the aisle just a slit
    const pew = (z, h) => { for (const s of [-1, 1]) { K.add(s * 0.86, h - 0.05, z, 1.44, 0.05, 0.22, PEW[2]); K.add(s * 0.86, h - 0.12, z + 0.13, 1.44, 0.06, 0.04, PEW[0]); for (const x of [0.2, 1.5]) K.add(s * x, 0, z, 0.07, h - 0.05, 0.2, DARK[2]); } };
    for (const [z, xs] of [[1.15, [-1.08, -0.79, 0.82, 1.12]], [1.8, [-0.96, -0.66, -0.36, 0.37, 0.67, 0.97]]]) { pew(z, 0.12); xs.forEach((x, i) => put(x, 0.09, z, { sit: true, ry: Math.PI + 0.55 * (hh(x * 3 + z) - 0.5), s: 0.78, row: 4 + i % 2, kid: hh(x * 2.2 + z) < 0.25, arms: i % 3 === 1 ? 'raise' : 'down' })); }
    pew(2.6, 0.08); [-0.7, -0.42, -0.14, 0.16, 0.44, 0.72].forEach((x, i) => put(x, 0, 2.6 + 0.06 * (i % 2), { sit: true, ry: Math.PI + 0.6 * (hh(x) - 0.5), s: 0.7, row: 6 + i % 2, kid: i % 3 === 2 }));
    // a woven runner up the middle of the floor
    for (let z = 0.3, i = 0; z < 3.6; z += 0.12, i++) K.add(0, 0.001, z, 0.34, 0.012, 0.114, ['#8c2f34', '#a0393a', '#8c2f34', '#d0a04a'][i % 4]);
    const folk = crowd(grp, G, P);
    for (const x of [-1.2, 0, 1.2]) blob(x, -0.6, 1.4, 0.7, 0.012);

    // ---- oil lamps: two on brackets by the windows, two hanging from the beams; flame, glass chimney, halo
    const flames = [], flameM = basic('#ffd27a'), glassM = new THREE.MeshBasicMaterial({ color: '#ffe9b0', transparent: true, opacity: 0.45, fog: false, depthWrite: false });
    const lamp = (x, y, z, hang) => { if (hang) for (let q = y + 0.2; q < H - 0.14; q += 0.07) K.add(x, q, z, 0.014, 0.045, 0.014, IRON); else K.add(x - Math.sign(x) * -0.06, y - 0.06, z, 0.18, 0.025, 0.03, IRON);
      K.add(x, y - 0.05, z, 0.1, 0.07, 0.1, BRASS); K.add(x, y + 0.17, z, 0.09, 0.03, 0.09, BRASS); box(glassM, x, y + 0.02, z, 0.08, 0.15, 0.08);
      flames.push({ f: box(flameM, x, y + 0.04, z, 0.035, 0.085, 0.035), s: spr('#ffb45e', 0.55, 0.85, x, y + 0.09, z + 0.05), y }); };
    lamp(-0.62, 2.02, -1.0, true); lamp(0.62, 2.02, -1.0, true); lamp(-1.4, 1.58, -1.02, false); lamp(1.4, 1.58, -1.02, false); lamp(0, 2.2, 0.2, true);
    // coats and bonnets on pegs, hymn books on the sills and organ
    for (const s of [-1, 1]) for (const z of [-1.05, 0.22]) { K.add(s * (X - 0.11), 1.72, z + 0.16, 0.05, 0.05, 0.05, DARK[0]); K.add(s * (X - 0.13), 1.5, z + 0.16, 0.08, 0.22, 0.16, pick(COAT, hh(z + s * 3))); }
    for (let i = 0; i < 4; i++) K.add(ox - 0.18 + i * 0.04, 0.97, oz - 0.12, 0.035, 0.09 + 0.02 * (i % 2), 0.07, pick(DRESS, hh(i * 3)));

    // soft shade in the corners and the warm wash on the white boards
    const shadeM = soft(edgeT, '#2a1408', 0.45, false);
    plane(shadeM, 2 * X, 0.7, 0, H - 0.35, B + 0.03).scale.y = -1; plane(shadeM, 2 * X, 0.4, 0, LY - 0.3, B + 0.05).scale.y = -1;
    for (const [x, y, z, ry, w] of [[0, 1.9, B + 0.04, 0, 2.6], [-X + 0.05, 1.7, -1.0, Math.PI / 2, 2.0], [X - 0.05, 1.7, -1.0, -Math.PI / 2, 2.0]]) plane(soft(gradT, '#ff9a3c', 0.24), w, 1.6, x, y, z, 0, ry);
    plane(soft(gradT, '#ffae60', 0.22), 3.2, 3.0, 0, 0.066, 0.2, -Math.PI / 2);
    K.done();
    const L = { mid: light('#ffc98e', 0, 2.2, 0.5), back: light('#ffb066', 0, 2.3, -1.45), left: light('#ff9c50', -1.15, 1.8, -0.9), right: light('#ff9c50', 1.15, 1.8, -0.9), front: light('#ffd8ac', 0, 1.7, 3.2) };
    const NIGHT0 = new THREE.Color('#7d8fd0'), NIGHT1 = new THREE.Color('#1c2858');
    return { frame(k2, n, M, t = 0) {
      const night = clamp01(M.night ?? 0.3), sway = clamp01(M.sway ?? 1);
      paneM.color.copy(NIGHT0).lerp(NIGHT1, night); folk.set(t, sway); K.glow(1);
      flames.forEach((l, i) => { const fl = 0.93 + 0.07 * Math.sin(t * 9.1 + i * 2.3) * Math.sin(t * 5.3 + i); l.f.scale.y = 0.085 * fl; l.s.material.opacity = 0.5 * fl; });
      const f1 = 0.97 + 0.03 * Math.sin(t * 7.1) * Math.sin(t * 3.3);
      L.mid.intensity = 2.0 * k2 * f1; L.back.intensity = 1.0 * k2; L.left.intensity = 1.1 * k2 * f1; L.right.intensity = 1.1 * k2; L.front.intensity = 1.2 * k2;
    } };
  }

  function makeWaitRoom(grp) {
    const K0 = kit(grp), { G, canvasTex, light, basic, plane, soft, spr, blob, box, edgeT, gradT } = K0, R = WAIT, X = R.x, B = R.back, F = R.front, H = R.h, D = R.doors, K = blockKit(grp, G, 0.24), C = blockKit(grp, G, 0.55);
    const GREEN = ['#a9c9b4', '#a0c1ac', '#b2d0bb', '#99bba6'], LOW = ['#6f9a86', '#67917e', '#769f8c'], LINO = ['#9fa9a4', '#97a19c', '#a8b1ac'], LINO2 = ['#7f908a', '#778882'], STEEL = '#8a949a', SEAT = ['#2f6f86', '#2a657b'], x0 = D.x - D.w / 2, x1 = D.x + D.w / 2;
    K.add(0, -0.45, 2, 2 * X + 0.5, 0.34, F - B + 1, '#39423f');
    for (let x = -X, i = 0; x < X - 1e-6; x += 0.3, i++) for (let z = B, j = 0; z < F; z += 0.3, j++) K.add(x + 0.15, -0.1, z + 0.15, 0.292, 0.1 - 0.004 * hh(i * 3 + j), 0.292, pick((i + j) % 2 ? LINO2 : LINO, hh(i * 2.3 + j * 7.1)));
    // walls: darker dado below a steel rail, pale green above; the back wall leaves the doorway open
    const wallX = (n, p, a0, a1, seed) => { K.wall(n, p, a0, a1, 0, 0.72, LOW, { bw: 0.36, bh: 0.24, seed }); K.wall(n, p, a0, a1, 0.72, H, GREEN, { bw: 0.36, bh: 0.24, jit: 0.012, seed: seed + 3 }); };
    wallX('z', B - 0.07, -X - 0.15, x0 - 0.06, 1); wallX('z', B - 0.07, x1 + 0.06, X + 0.15, 2); K.wall('z', B - 0.07, x0 - 0.06, x1 + 0.06, D.h + 0.06, H, GREEN, { bw: 0.36, bh: 0.24, jit: 0.012, seed: 9 });
    wallX('x', -X - 0.07, B, F, 14); wallX('x', X + 0.07, B, F, 25);
    for (const [a, b] of [[-X, x0 - 0.09], [x1 + 0.09, X]]) { K.add((a + b) / 2, 0.72, B + 0.03, b - a, 0.055, 0.05, STEEL); K.add((a + b) / 2, 0.09, B + 0.01, b - a, 0.03, 0.03, '#4e6e62'); }
    for (const s of [-1, 1]) K.add(s * (X - 0.03), 0.72, (B + F) / 2, 0.05, 0.055, F - B, STEEL);
    // ceiling grid with one dim panel
    for (let z = B; z < 3.4; z += 0.5) for (let x = -X; x < X - 0.01; x += 0.6) K.add(x + 0.3, H, z + 0.25, 0.585, 0.06, 0.485, pick(['#c9d0cc', '#c1c9c5'], hh(x * 3 + z)));
    C.add(-0.7, H - 0.015, -0.6, 0.55, 0.02, 0.4, '#c4e0e6'); spr('#b4dcea', 0.2, 1.5, -0.7, H - 0.1, -0.5);
    // door frame
    for (const s of [-1, 1]) K.add(D.x + s * (D.w / 2 + 0.05), 0, B + 0.01, 0.1, D.h + 0.1, 0.2, '#dfe5e2'); K.add(D.x, D.h, B + 0.01, D.w + 0.2, 0.1, 0.2, '#dfe5e2');
    C.add(D.x, D.h + 0.17, B + 0.04, 0.34, 0.11, 0.05, '#3fa86a'); C.add(D.x - 0.07, D.h + 0.205, B + 0.07, 0.09, 0.035, 0.012, '#eafff0');   // a small lit lamp box over the doors (no lettering, no symbol)

    // ---- the corridor behind: bright warm walls, floor strip, ceiling lamps, a gurney and another door far off
    const CB = B - 3.2, glowW = basic('#d9bd84'), glowS = basic('#b89c6c'), glowF = basic('#9c8660'), glowL = basic('#fff4da'), corr = [glowW, glowS, glowF];
    box(glowF, D.x, -0.06, (B - 0.14 + CB) / 2, D.w + 0.5, 0.06, B - 0.14 - CB);
    box(glowW, D.x, 0, CB, D.w + 0.6, D.h + 0.5, 0.06); for (const s of [-1, 1]) box(glowS, D.x + s * (D.w / 2 + 0.2), 0, (B - 0.14 + CB) / 2, 0.06, D.h + 0.3, B - 0.14 - CB);
    for (const z of [B - 0.7, B - 1.7, B - 2.7]) { box(glowL, D.x, D.h + 0.12, z, 0.5, 0.03, 0.22); box(basic('#b6a888'), D.x, 0.002, z, D.w, 0.005, 0.05); }
    box(basic('#8fa6a0'), D.x + 0.02, 0, CB + 0.05, 0.5, 1.05, 0.03); box(glowL, D.x + 0.02, 0.62, CB + 0.07, 0.2, 0.22, 0.01);
    for (const s of [-1, 1]) box(basic('#c2ad80'), D.x + s * (D.w / 2 + 0.16), 0.62, (B - 0.14 + CB) / 2, 0.03, 0.06, B - 0.3 - CB);
    // swing doors: two leaves with round windows and steel push plates, hinged at the jambs, swinging away from the room
    const leafM = new THREE.MeshLambertMaterial({ color: '#4f8fa0', emissive: '#4f8fa0', emissiveIntensity: 0.26 }), plateM = new THREE.MeshLambertMaterial({ color: '#c6ced2', emissive: '#c6ced2', emissiveIntensity: 0.24 }), portM = basic('#8fb0b8');
    const leaves = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(D.x + s * (D.w / 2), G, B - 0.04); grp.add(g); const W = D.w / 2 - 0.008, cx = -s * W / 2, b = (m, x, y, z, w, h, d) => box(m, x, y, z, w, h, d, g);
      b(leafM, cx, 0.02, 0, W, D.h - 0.03, 0.06); b(plateM, cx, 0.06, 0.036, W - 0.06, 0.2, 0.012); b(plateM, -s * (W - 0.09), 0.66, 0.04, 0.09, 0.3, 0.014);
      const port = new THREE.Mesh(new THREE.CircleGeometry(0.13, 28), portM); port.position.set(cx, 1.17, 0.035); g.add(port);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.026, 10, 32), plateM); ring.position.set(cx, 1.17, 0.04); g.add(ring);
      return { g, s }; });

    // ---- four linked chairs on a beam, along the diagonal of the three marks and one more behind
    const seatLine = [[-1.34, -0.78], ...R.chairs.map((c) => [c[0], c[2]])];
    seatLine.forEach(([x, z0], i) => { const sc = SEAT[i % 2], z = z0 - 0.13;
      C.add(x, 0.17, z - 0.02, 0.42, 0.055, 0.36, sc); K.add(x, 0.34, z - 0.22, 0.4, 0.36, 0.06, sc); K.add(x, 0.25, z - 0.21, 0.05, 0.12, 0.05, STEEL);
      for (const s of [-1, 1]) { K.add(x + s * 0.23, 0.34, z, 0.035, 0.025, 0.3, STEEL); K.add(x + s * 0.23, 0.2, z - 0.1, 0.028, 0.15, 0.028, STEEL); K.add(x + s * 0.17, 0, z + 0.1, 0.035, 0.17, 0.035, '#5a6266'); K.add(x + s * 0.17, 0, z - 0.14, 0.035, 0.17, 0.035, '#5a6266'); }
      blob(x, z, 0.62, 0.55); });
    for (let i = 0; i < 3; i++) { const [ax, az] = seatLine[i], [bx, bz] = seatLine[i + 1]; K.add((ax + bx) / 2, 0.12, (az + bz) / 2 - 0.21, Math.hypot(bx - ax, bz - az), 0.035, 0.05, '#5a6266', -Math.atan2(bz - az, bx - ax)); }

    // ---- foreground: the backs of a second chair row, a potted palm and a bag; a guide line on the floor leads to the doors
    for (const [i, x] of [-1.0, -0.52, -0.04].entries()) { const sc = SEAT[(i + 1) % 2], z = 2.25; K.add(x, 0.19, z + 0.03, 0.42, 0.3, 0.06, sc); K.add(x, 0.49, z + 0.03, 0.34, 0.035, 0.06, sc); C.add(x, 0.15, z - 0.16, 0.42, 0.05, 0.34, sc); K.add(x, 0.08, z + 0.03, 0.05, 0.12, 0.05, STEEL);
      for (const s of [-1, 1]) { K.add(x + s * 0.23, 0.3, z - 0.12, 0.035, 0.025, 0.3, STEEL); K.add(x + s * 0.17, 0, z - 0.02, 0.035, 0.15, 0.035, '#5a6266'); } blob(x, z, 0.62, 0.5); }
    K.add(-0.52, 0.08, 2.25, 1.4, 0.035, 0.05, '#5a6266');
    const qx = 0.72, qz = 1.85; K.add(qx, 0, qz, 0.24, 0.22, 0.24, '#b0603a'); K.add(qx, 0.22, qz, 0.28, 0.04, 0.28, '#c27048');
    K.add(qx, 0.26, qz, 0.05, 0.14, 0.05, '#6a4a2a');
    for (let i = 0; i < 90; i++) { const th = hh(i * 7.3) * 6.28, v = 2 * hh(i * 3.7) - 1, rr = Math.cbrt(hh(i * 1.9 + 5)) * Math.sqrt(1 - v * v); K.add(qx + 0.19 * rr * Math.cos(th), 0.46 + 0.15 * v, qz + 0.14 * rr * Math.sin(th), 0.085, 0.07, 0.085, pick(['#2f6b3a', '#3d7f46', '#26552f', '#4c9152'], hh(i * 5.7))); }
    K.add(0.36, 0, 0.5, 0.2, 0.15, 0.11, '#8a3f4a'); K.add(0.36, 0.15, 0.5, 0.1, 0.025, 0.03, '#5a2730');
    for (let i = 0; i < 26; i++) { const u = i / 25, gz = 3.4 + (B + 0.1 - 3.4) * u, gx = 0.34 + (D.x - 0.34) * Math.min(1, u * 1.3); K.add(gx, 0.001, gz, 0.07, 0.008, 0.19, '#d9a93f'); }

    // ---- wall clock: round, white face, ticks, hands (late at night)
    const clockT = canvasTex(256, 256, (c, w) => { const r = w / 2; c.translate(r, r); c.fillStyle = '#3a4448'; c.beginPath(); c.arc(0, 0, r - 2, 0, 7); c.fill(); c.fillStyle = '#f6f8f4'; c.beginPath(); c.arc(0, 0, r - 18, 0, 7); c.fill();
      c.fillStyle = '#20262a'; for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); c.fillRect(-5, -r + 24, 10, i % 3 ? 16 : 28); c.restore(); }
      const hand = (a, l, wd) => { c.save(); c.rotate(a); c.fillRect(-wd / 2, -l, wd, l + 8); c.restore(); }; hand(2.62 / 1 * 0 + (2 + 40 / 60) * Math.PI / 6, 54, 13); hand(40 * Math.PI / 30, 84, 8); c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill(); });
    const clock = new THREE.Mesh(new THREE.CircleGeometry(0.24, 40), new THREE.MeshBasicMaterial({ map: clockT, color: '#d8e0de', fog: false })); clock.position.set(-0.52, G + 1.77, B + 0.04); grp.add(clock);
    // vending machine, back left: lit glass front with rows of bottles and packets
    const vx = -1.25, vz = B + 0.24;
    K.add(vx, 0, vz, 0.66, 1.52, 0.4, '#2c3a52'); K.add(vx, 1.52, vz, 0.7, 0.05, 0.44, '#465a78'); C.add(vx - 0.07, 0.42, vz + 0.205, 0.46, 0.98, 0.012, '#bfe4f4');
    for (let j = 0; j < 4; j++) { K.add(vx - 0.07, 0.49 + j * 0.22, vz + 0.22, 0.46, 0.018, 0.03, STEEL); for (let i = 0; i < 5; i++) C.add(vx - 0.25 + i * 0.09, 0.508 + j * 0.22, vz + 0.225, 0.055, 0.1 + 0.05 * hh(i + j * 5), 0.03, pick(['#e0564a', '#e8a83a', '#3f9a6a', '#4a78c8', '#c86aa0'], hh(i * 3.3 + j * 7.7))); }
    C.add(vx + 0.24, 0.86, vz + 0.21, 0.09, 0.24, 0.012, '#8fd8ff'); K.add(vx - 0.07, 0.14, vz + 0.21, 0.4, 0.16, 0.012, '#10141c');
    spr('#8fd0f0', 0.22, 1.3, vx - 0.07, 0.95, vz + 0.4);
    // plant in a pot, between the machine and the doors
    const px = -0.24, pz = B + 0.3;
    K.add(px, 0, pz, 0.24, 0.24, 0.24, '#b0603a'); K.add(px, 0.24, pz, 0.28, 0.04, 0.28, '#c27048');
    for (let i = 0; i < 44; i++) { const u = hh(i * 3.1), a = hh(i * 7.3) * 6.28, rr = 0.2 * Math.sin(Math.PI * (0.15 + 0.8 * u)) * hh(i * 1.9 + 4); K.add(px + rr * Math.cos(a), 0.28 + u * 0.58, pz + rr * Math.sin(a) * 0.7, 0.09, 0.07, 0.09, pick(['#2f6b3a', '#3d7f46', '#26552f', '#4c9152'], hh(i * 5.7))); }
    // right of the doors: hand gel, a framed picture of hills; a low table with magazines and a paper cup in front
    K.add(x1 + 0.24, 0.98, B + 0.05, 0.11, 0.18, 0.07, '#e8eeee'); C.add(x1 + 0.24, 1.02, B + 0.09, 0.05, 0.06, 0.012, '#58b8d8');
    K.add(1.68, 1.2, B + 0.03, 0.5, 0.4, 0.04, '#6a4a30'); K.add(1.68, 1.24, B + 0.055, 0.42, 0.32, 0.012, '#bfe0ea'); K.add(1.6, 1.24, B + 0.065, 0.24, 0.12, 0.01, '#6fa06a'); K.add(1.78, 1.24, B + 0.066, 0.2, 0.08, 0.01, '#4f8656'); K.add(1.79, 1.45, B + 0.067, 0.07, 0.07, 0.01, '#f2d478');
    for (const s of [-1, 1]) K.add(-1.62, 0.72 + s * 0.3 + 0.55, B + 0.03, 0.34, 0.24, 0.02, s > 0 ? '#e8e2cc' : '#cfe0d6');
    const tx = 0.98, tz = 0.55;
    K.add(tx, 0.17, tz, 0.46, 0.035, 0.34, '#b08a5c'); for (const a of [-1, 1]) for (const b of [-1, 1]) K.add(tx + a * 0.19, 0, tz + b * 0.13, 0.035, 0.17, 0.035, '#7a5c3a');
    K.add(tx - 0.07, 0.205, tz, 0.18, 0.012, 0.22, '#d8584a', 0.3); K.add(tx - 0.05, 0.217, tz + 0.01, 0.17, 0.01, 0.2, '#4a78c8', -0.15); K.add(tx + 0.12, 0.205, tz - 0.03, 0.07, 0.11, 0.07, '#f4f0e6'); blob(tx, tz, 0.7, 0.55);

    // ---- light: warm spill from the doorway across the floor to the chairs
    const fanT = canvasTex(128, 256, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h, u = x / w, e = 0.1 + 0.2 * v, a = Math.min(1, u / e, (1 - u) / e), b = Math.min(1, (1 - v) / 0.25), i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * a * a * b * (1 - 0.35 * v); } c.putImageData(im, 0, 0); });
    const fanG = new THREE.BufferGeometry(), fp = new Float32Array(12); fanG.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fanG.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 1, 1, 1, 0, 0, 1, 0]), 2)); fanG.setIndex([0, 2, 1, 1, 2, 3]);
    const fan = new THREE.Mesh(fanG, soft(fanT, '#ffc46a', 0.5)); fan.frustumCulled = false; fan.renderOrder = 2; grp.add(fan);
    const doorSpr = spr('#ffdca0', 0.4, 2.3, D.x, 0.95, B + 0.1), chairSpr = spr('#ffc878', 0.0, 1.9, -0.45, 0.9, -0.5);
    const shadeM = soft(edgeT, '#0a1210', 0.5, false);
    plane(shadeM, 2 * X, 0.9, 0, H - 0.45, B + 0.02).scale.y = -1;
    for (const s of [-1, 1]) plane(shadeM, F - B, 1.0, s * (X - 0.02), H - 0.5, (B + F) / 2, 0, -s * Math.PI / 2).scale.y = -1;
    K.done(); C.done();
    const L = { mid: light('#cfe4ee', -0.3, 2.1, 0.4), vend: light('#8fd0ff', vx, 1.0, B + 0.8), door: light('#ffc87c', D.x, 1.3, B + 0.45), fam: light('#ffcf8a', -0.4, 1.3, 0.9), front: light('#d8e4ea', 0, 1.6, 3.2) };
    const dim = new THREE.Color(), CW = new THREE.Color('#d9bd84'), CS = new THREE.Color('#b89c6c'), CF = new THREE.Color('#9c8660');
    return { frame(k2, n, M) {
      const open = clamp01(M.doors ?? 0), lt = clamp01(M.light ?? 0);
      for (const { g, s } of leaves) g.rotation.y = -s * open * 1.75;
      portM.color.set('#7fa4ae').lerp(dim.set('#ffe6b4'), Math.max(open, lt));
      [CW, CS, CF].forEach((c, i) => corr[i].color.copy(c).multiplyScalar(0.75 + 0.25 * lt));
      const spill = open * lt, z1 = B + 0.02, z2 = 0.95;
      fp.set([D.x - D.w / 2 * open, G + 0.012, z1, D.x + D.w / 2 * open, G + 0.012, z1, -1.55, G + 0.012, z2, 0.55, G + 0.012, z2]); fanG.attributes.position.needsUpdate = true;
      fan.material.opacity = 0.62 * spill; fan.visible = spill > 0.001; doorSpr.material.opacity = 0.08 + 0.08 * spill; chairSpr.material.opacity = 0.16 * spill;
      K.glow(0.75 + 0.35 * lt); C.glow(0.8 + 0.2 * lt);
      L.mid.intensity = (1.3 - 0.2 * lt) * k2; L.vend.intensity = 0.9 * k2 * (1 - 0.5 * lt); L.door.intensity = (0.25 + 1.1 * spill) * k2; L.fam.intensity = 1.9 * spill * k2; L.front.intensity = (0.7 + 0.2 * lt) * k2;
    } };
  }
  return { makeBostonChurch, makeWaitRoom };
}

// set-jerusalem.js: two Gospel-era built sets for the Fjällbacka adapter (set-fjallbacka.js ROOMS), 2026-12-12.
//   jerusalemMarket (acting.mjs MARKET): sunlit limestone lane climbing away from the lens (az 0) to a stone arch, flat-roofed houses both sides,
//     cloth-awning stalls (produce baskets, clay jars, rugs), washing line, olive tree, the Temple's white-and-gold mass far beyond in warm haze.
//   upperRoom (acting.mjs UPPER): plaster-and-cedar upper room cutaway, open toward the lens; long low table across the frame with a bench behind it
//     (13 seats, Last-Supper composition: seated cards face the lens), bread, cup, pitchers, oil lamps, hanging lamp ring, arched night windows,
//     stair door in the right wall, basin + pitcher + towel front-left (foot washing).
// Built inside set-fjallbacka.js's closure: it passes THREE, tools(grp), hh and jungleAir. All sizes in chibi metres, heights above GROUND.
import { MARKET, UPPER } from './acting.mjs';

export function jerusalemSets({ THREE, tools, hh }) {
  /** clay vessel by profile [[r, y], ...] (bottom to top), placed with its foot at (x, y, z) above ground */
  const vessel = (grp, G, lam, prof, color, x, y, z, s = 1) => { const g = new THREE.LatheGeometry(prof.map(([r, h]) => new THREE.Vector2(r * s, h * s)), 14); const m = new THREE.Mesh(g, lam(color)); m.position.set(x, G + y, z); m.castShadow = m.receiveShadow = true; grp.add(m); return m; };
  const JAR = [[0, 0], [0.05, 0], [0.09, 0.05], [0.11, 0.14], [0.1, 0.22], [0.06, 0.28], [0.045, 0.31], [0.055, 0.34], [0.05, 0.345]];
  const PITCHER = [[0, 0], [0.045, 0], [0.065, 0.04], [0.07, 0.1], [0.045, 0.16], [0.035, 0.2], [0.05, 0.23], [0.045, 0.232]];
  const CUP = [[0, 0], [0.03, 0], [0.03, 0.01], [0.008, 0.02], [0.008, 0.05], [0.04, 0.07], [0.048, 0.1], [0.044, 0.1]];
  const BOWL = [[0, 0], [0.05, 0], [0.08, 0.03], [0.09, 0.05], [0.085, 0.05]];
  const LAMPC = [[0, 0], [0.04, 0], [0.055, 0.02], [0.05, 0.035], [0.02, 0.04], [0.012, 0.04]];
  /** small soft flame: emissive core + additive glow sprite */
  function flameMaker(grp, G, canvasTex) {
    const glowT = canvasTex(64, 64, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,220,150,1)'); g.addColorStop(0.35, 'rgba(255,170,80,.45)'); g.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const core = new THREE.MeshBasicMaterial({ color: '#ffe2a0' }), list = [];
    return { add(x, y, z, s = 1) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.016 * s, 0.06 * s, 6), core); f.position.set(x, G + y + 0.03 * s, z); grp.add(f);
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 })); sp.scale.set(0.32 * s, 0.32 * s, 1); sp.position.set(x, G + y + 0.035 * s, z); sp.renderOrder = 3; grp.add(sp); list.push([f, sp, s]); },
      frame(t, lv) { list.forEach(([f, sp, s], i) => { const fl = 0.86 + 0.14 * Math.sin(t * 9.3 + i * 2.1) * Math.sin(t * 5.7 + i); f.scale.y = fl; sp.material.opacity = 0.75 * lv * fl; sp.scale.set(0.32 * s * (0.9 + 0.1 * fl), 0.32 * s * (0.9 + 0.1 * fl), 1); }); } };
  }
  const pick = (a, r) => a[Math.floor(r * a.length) % a.length];
  /** voxel block kit: axis-aligned boxes batched into one InstancedMesh per colour, self-lit (emissive = own colour) like the shipped reels' sets.
   *  add(x, yBottom, z, w, h, d, hex) (x, z = centre; heights above ground); wall / floor lay jittered courses; glow(k) scales the self-light (night). */
  function blockKit(grp, G, E0 = 0.3, fog = true) {
    const by = new Map(), mats = [];
    const add = (x, y, z, w, h, d, c) => { let L = by.get(c); if (!L) by.set(c, (L = [])); L.push(x, y, z, w, h, d); };
    /** wall normal to n ('x' | 'z') at coordinate p (centre of its thickness t), spanning a0..a1 along it and y0..y1; running-bond bw x bh blocks, tone + depth jitter.
     *  holes [[a0, a1, y0, y1, archRadius?]]: blocks whose centre falls inside are skipped (round top when archRadius is given). */
    const wall = (n, p, a0, a1, y0, y1, tones, { bw = 0.3, bh = 0.2, t = 0.2, jit = 0.03, holes = [], seed = 0 } = {}) => {
      let r = 0; for (let y = y0; y < y1 - 1e-6; y += bh, r++) { const off = (r % 2) * bw / 2, hgt = Math.min(bh, y1 - y);
        for (let a = a0 - off; a < a1 - 1e-6; a += bw) { const s0 = Math.max(a, a0), s1 = Math.min(a + bw, a1); if (s1 - s0 < 0.02) continue; const ac = (s0 + s1) / 2, yc = y + hgt / 2;
          if (holes.some(([h0, h1, v0, v1, ar]) => ac > h0 && ac < h1 && yc > v0 && yc < (ar ? v1 - ar + Math.sqrt(Math.max(0, ar * ar - (ac - (h0 + h1) / 2) ** 2)) : v1))) continue;
          const dp = jit * (hh(ac * 13.1 + r * 7.7 + seed) - 0.5) * 2, c = pick(tones, hh(ac * 3.7 + r * 1.9 + seed));
          if (n === 'z') add(ac, y, p + dp / 2, s1 - s0, hgt, t + Math.abs(dp), c); else add(p + dp / 2, y, ac, t + Math.abs(dp), hgt, s1 - s0, c); } } };
    /** paving: bs slabs in running bond, top at y (+ a little height jitter), thin dark joints */
    const floor = (x0, x1, z0, z1, tones, { bs = 0.45, y = 0, hj = 0.012, seed = 0, gap = 0.012 } = {}) => {
      let r = 0; for (let z = z0; z < z1 - 1e-6; z += bs, r++) { const off = (r % 2) * bs / 2, d = Math.min(bs, z1 - z);
        for (let x = x0 - off; x < x1 - 1e-6; x += bs) { const s0 = Math.max(x, x0), s1 = Math.min(x + bs, x1); if (s1 - s0 < 0.03) continue;
          add((s0 + s1) / 2, y - 0.1, z + d / 2, s1 - s0 - gap, 0.1 + hj * hh(x * 5.1 + r * 3.3 + seed), d - gap, pick(tones, hh(x * 2.3 + r * 7.1 + seed))); } } };
    /** pile of small cubes (produce, leaves) */
    const heap = (x, y, z, r, s, colors, n, seed = 0, flat = 0.55) => { for (let i = 0; i < n; i++) { const a = hh(i * 3.1 + seed) * 6.283, d = Math.sqrt(hh(i * 7.7 + seed)) * r, k = 1 - d / (r + 1e-6), q = s * (0.85 + 0.3 * hh(i + seed));
      add(x + Math.cos(a) * d, y + k * r * flat * hh(i * 1.3 + seed), z + Math.sin(a) * d, q, q, q, pick(colors, hh(i * 5.3 + seed))); } };
    const done = () => { const geo = new THREE.BoxGeometry(1, 1, 1), M = new THREE.Matrix4();
      for (const [c, L] of by) { const m = new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c), emissiveIntensity: E0, fog }); mats.push(m);
        const n = L.length / 6, im = new THREE.InstancedMesh(geo, m, n); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
        for (let i = 0; i < n; i++) { M.makeScale(L[i * 6 + 3], L[i * 6 + 4], L[i * 6 + 5]); M.setPosition(L[i * 6], G + L[i * 6 + 1] + L[i * 6 + 4] / 2, L[i * 6 + 2]); im.setMatrixAt(i, M); }
        im.instanceMatrix.needsUpdate = true; grp.add(im); } };
    const glow = (k) => { for (const m of mats) m.emissiveIntensity = E0 * k; };
    return { add, wall, floor, heap, done, glow };
  }
  /** opaque gradient sky dome round the set (hides the host town at every az); set(name) repaints it. stops: 0 = zenith, 0.5 = horizon, 1 = below. */
  const SKIES = {
    day:    { stops: [[0, '#2f6fbe'], [0.3, '#4f90d2'], [0.43, '#86b8e2'], [0.5, '#e6dcc0'], [0.54, '#cdb98f'], [1, '#b9a680']] },
    golden: { stops: [[0, '#56709e'], [0.28, '#a79aa8'], [0.42, '#eeb476'], [0.5, '#f8d08e'], [0.54, '#c9a46c'], [1, '#a88a5a']] },
    night:  { stops: [[0, '#070b22'], [0.3, '#101a44'], [0.45, '#22305e'], [0.5, '#34406a'], [0.54, '#1a2038'], [1, '#12162a']], stars: 420 },
  };
  function skyDome(grp, G, R = 62) {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const cx = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.SphereGeometry(R, 40, 24), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })); m.position.set(0, G, 0); m.renderOrder = -3; grp.add(m);
    let cur = '';
    return { mesh: m, set(name) { if (name === cur) return; cur = name; const S = SKIES[name], g = cx.createLinearGradient(0, 0, 0, 512); for (const [p, c] of S.stops) g.addColorStop(p, c); cx.fillStyle = g; cx.fillRect(0, 0, 1024, 512);
      for (let i = 0; i < (S.stars ?? 0); i++) { const s = hh(i * 3.7) < 0.12 ? 3 : 2; cx.fillStyle = `rgba(235,240,255,${0.5 + 0.5 * hh(i * 1.9)})`; cx.fillRect(Math.floor(hh(i * 7.3) * 1024), Math.floor(hh(i * 5.1) ** 1.4 * 236), s, s); }
      tex.needsUpdate = true; } };
  }

  // =============================================================================================================================
  function makeJerusalemMarket(grp) {
    const { G, canvasTex, lam, basic, bx, light } = tools(grp), P = MARKET, [SX0, SX1] = P.street, K = blockKit(grp, G, 0.26), KF = blockKit(grp, G, 0.32, false), sky = skyDome(grp, G), fl = flameMaker(grp, G, canvasTex);
    const LIME = ['#dccba6', '#d2c099', '#e4d4b0', '#c9b68d', '#d8c69e'], LIME2 = ['#d3bf98', '#c8b38a', '#dbc8a2', '#bfa97f', '#cdb990'], PAVE = ['#cfbe98', '#c4b28a', '#d8c8a4', '#bba880', '#c9b890'];
    const WHITE = ['#efe6d2', '#e6dcc6', '#f4ecda', '#ddd2ba'], WOODT = ['#7a5636', '#6b4a2e', '#86603c', '#5e4028'], DARK = '#2a1e14', LEAF = ['#4f7a34', '#6b9a3e', '#3d6a2c', '#5a8a36'], OLIVE = ['#7d8f5a', '#8fa06a', '#6c7d4c', '#9aa878'];
    const SHUT = ['#3f7f86', '#4a6f9a', '#8a4a3a', '#5c7a4a'], CLOTH = [['#b8432f', '#ead9b4'], ['#2f4f7a', '#e6d6b0'], ['#c98a2a', '#f0e2c0'], ['#5c6b3a', '#e4d3a8'], ['#7a3550', '#e9d8b6']];
    const winM = basic('#2a1e14'), goldM = basic('#f2c14e'), glowPts = [];
    const B1 = (m, x, y, z, w, h, d) => bx(m, x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2);
    K.add(0, -0.3, 0, 82, 0.27, 82, '#b5a27c');                                              // ground under everything (joint colour)
    K.floor(SX0, SX1, -12.4, 5.6, PAVE, { bs: 0.5 });
    // ---- houses along the lane: jittered limestone courses, arched doors and windows, shutters, beam ends, crenellated parapets, roof clutter
    function house(side, z0, z1, h, inset, seed) {
      const fx = side < 0 ? SX0 - inset : SX1 + inset, tones = hh(seed) < 0.5 ? LIME : LIME2, L = z1 - z0, holes = [], dz = z0 + L * (0.3 + 0.4 * hh(seed + 1)), door = L > 1.5, tall = h > 2.9;
      if (door) holes.push([dz - 0.3, dz + 0.3, 0, 1.25, 0.3]);
      const wins = []; for (let z = z0 + 0.5; z < z1 - 0.4; z += 1.0) { const near = door && Math.abs(z - dz) < 0.75; if ((near && !tall) || hh(z * 3.3 + seed) < 0.18) continue; const wy = tall ? 1.95 : 1.3; wins.push([z, wy]); holes.push([z - 0.2, z + 0.2, wy, wy + 0.55, 0.2]); }
      K.wall('x', fx + side * 0.1, z0, z1, 0, h, tones, { holes, seed });
      K.add(fx + side * 0.26, 0, (z0 + z1) / 2, 0.06, h, L, DARK);                           // darkness behind the openings
      for (let z = z0 + 0.15, i = 0; z < z1 - 0.1; z += 0.3, i++) if (i % 2 === 0) K.add(fx + side * 0.1, h, z, 0.2, 0.2, 0.3, pick(tones, hh(z + seed)));   // crenels
      for (let z = z0 + 0.3; z < z1 - 0.2; z += 0.62) K.add(fx - side * 0.08, h - 0.42, z, 0.22, 0.09, 0.09, pick(WOODT, hh(z * 1.7)));                       // beam ends
      K.add(fx + side * 1.9, h - 0.12, (z0 + z1) / 2, 3.6, 0.12, L, tones[3]);              // roof slab
      for (const ze of [z0 + 0.1, z1 - 0.1]) K.wall('z', ze, Math.min(fx, fx + side * 3.6), Math.max(fx, fx + side * 3.6), 0, h, tones, { bw: 0.42, bh: 0.4, seed: seed + ze });
      if (door) { K.add(fx + side * 0.13, 0, dz, 0.06, 1.12, 0.56, hh(seed + 12) < 0.45 ? pick(SHUT, hh(seed + 2)) : pick(WOODT, hh(seed + 2))); K.add(fx + side * 0.09, 0.45, dz + 0.16, 0.05, 0.08, 0.05, '#2a2420');
        K.add(fx - side * 0.16, 0, dz, 0.34, 0.07, 0.86, PAVE[2]); for (const s of [-1, 1]) K.add(fx - side * 0.03, 0, dz + s * 0.36, 0.08, 1.0, 0.1, WHITE[1]); }
      wins.forEach(([z, wy], i) => { const sc = pick(SHUT, hh(seed * 1.3 + 5)); K.add(fx - side * 0.05, wy - 0.08, z, 0.14, 0.08, 0.56, WHITE[1]);
        if (hh(seed + i * 3.1) < 0.6) B1(winM, fx + side * 0.05, wy, z, 0.04, 0.55, 0.4); for (const s of [-1, 1]) K.add(fx - side * 0.03, wy + 0.02, z + s * 0.3, 0.04, 0.5, 0.16, sc);
        if (hh(seed + i * 7.7) < 0.35) { K.add(fx - side * 0.12, wy - 0.2, z, 0.16, 0.12, 0.4, '#a05a34'); K.heap(fx - side * 0.12, wy - 0.06, z, 0.14, 0.06, hh(seed + i) < 0.5 ? LEAF : ['#c8423a', '#e06a8a', '#4f7a34'], 10, seed + i); } });
      if (tall && hh(seed + 7) < 0.55) { const bz = z0 + L * 0.5; K.add(fx - side * 0.3, 1.6, bz, 0.6, 0.06, 1.1, WOODT[0]); for (const s of [-1, 0, 1]) K.add(fx - side * 0.57, 1.66, bz + s * 0.52, 0.05, 0.36, 0.05, WOODT[1]); K.add(fx - side * 0.57, 2.0, bz, 0.05, 0.05, 1.1, WOODT[1]);
        const c = pick(CLOTH, hh(seed + 8)); K.add(fx - side * 0.6, 1.7, bz + 0.2, 0.03, 0.34, 0.4, c[0]); for (const s of [-1, 1]) K.add(fx - side * 0.25, 1.4, bz + s * 0.5, 0.06, 0.2, 0.06, WOODT[3]); }
      if (hh(seed + 4) < 0.6) { const px = fx + side * 0.5, pz = z0 + L * hh(seed + 5); vessel(grp, G, lam, JAR, '#a85a34', px, h, pz, 1.0); K.heap(px, h + 0.3, pz, 0.14, 0.07, LEAF, 12, seed); }
      if (hh(seed + 6) < 0.4) { const cx = fx + side * 1.4, cz = (z0 + z1) / 2, c = pick(CLOTH, hh(seed + 9)); for (const sx of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) K.add(cx + sx, h, cz + sz, 0.06, 0.7, 0.06, WOODT[1]);
        for (let i = 0; i < 6; i++) K.add(cx, h + 0.7, cz - 0.5 + (i + 0.5) / 6 * 1.0, 1.15, 0.04, 1.0 / 6, c[i % 2]); }
      if (hh(seed + 10) < 0.4) for (let i = 0; i < 16; i++) { const vz = z0 + 0.15 + 0.1 * hh(i * 3.3 + seed); K.add(fx - side * 0.04, 0.1 + i * 0.13, vz + 0.12 * Math.sin(i * 0.9), 0.1, 0.12, 0.12 + 0.1 * hh(i), pick(LEAF, hh(i * 1.1))); }
    }
    let seed = 1;
    for (const side of [-1, 1]) { let z = P.houseZ[0]; while (z < P.houseZ[1]) { const L = 1.8 + 1.8 * hh(seed * 1.7), h = 2.2 + 2.0 * hh(seed * 2.9); house(side, z, z + L, h, 0.35 * hh(seed * 4.1), seed++); z += L; } }
    // ---- skyline behind the lane houses: coarse blocks, a few white domes, palms and cypresses
    const dome = (x, y, z, r, tones, Q = K) => { for (let j = 0; j < 5; j++) { const rr = r * Math.cos(j / 5 * 1.45), hh2 = r * 0.2; Q.add(x, y + j * hh2, z, rr * 2, hh2, rr * 2, pick(tones, hh(x + j))); } Q.add(x, y + r, z, 0.08, 0.3, 0.08, '#c9a84a'); };
    for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, x = s * (7.2 + 6 * hh(i * 2.3)), z = -19 + 24 * hh(i * 3.9), w = 2.2 + 2 * hh(i), h = 3.2 + 3 * hh(i * 5.1), t = i % 3 ? LIME2 : LIME;
      K.add(x, 0, z, w, h, w, pick(t, hh(i * 1.3))); K.add(x, h, z, w + 0.16, 0.18, w + 0.16, t[2]); for (let j = 0; j < 3; j++) K.add(x - s * (w / 2 + 0.01), h * (0.45 + 0.14 * j), z - w * 0.3 + j * w * 0.3, 0.04, 0.4, 0.28, DARK);
      if (i % 5 === 0) dome(x, h + 0.18, z, w * 0.36, WHITE); }
    const palm = (x, y, z, h, sd, Q) => { for (let i = 0; i < h / 0.3; i++) Q.add(x + 0.25 * Math.sin(i * 0.25 + sd), y + i * 0.3, z, 0.2, 0.3, 0.2, i % 2 ? '#8a7356' : '#7a6449'); const tx = x + 0.25 * Math.sin(h / 0.3 * 0.25 + sd);
      for (let a = 0; a < 8; a++) { const an = a * 0.785 + sd; for (let j = 1; j <= 5; j++) Q.add(tx + Math.cos(an) * j * 0.3, y + h + 0.1 - j * j * 0.035, z + Math.sin(an) * j * 0.3, 0.3, 0.07, 0.3, pick(LEAF, hh(a + j))); } };
    const cypress = (x, y, z, h, Q) => { for (let i = 0; i < h / 0.35; i++) { const k = 1 - i / (h / 0.35), w = 0.25 + 0.75 * Math.sin(Math.min(1, k * 1.5) * 1.5); Q.add(x, y + 0.4 + i * 0.35, z, w, 0.35, w, i % 2 ? '#35532e' : '#2c4827'); } Q.add(x, y, z, 0.16, 0.4, 0.16, '#5a4632'); };
    // ---- arch across the lane, stairs climbing behind it, the upper city in two terraces and the Temple above the roofs (az 0)
    const AZ = P.archZ;
    K.wall('z', AZ, SX0 - 0.7, SX1 + 0.7, 0, 3.3, LIME2, { holes: [[-1.3, 1.3, 0, 2.7, 1.3]], t: 0.5, bw: 0.36, bh: 0.22, seed: 77 });
    for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; K.add(Math.cos(a) * 1.42, 1.3 + Math.sin(a) * 1.42, AZ + 0.27, 0.27, 0.23, 0.12, i % 2 ? WHITE[0] : '#b08a5a'); }
    for (const s of [-1, 1]) for (let j = 0; j < 6; j++) K.add(s * 1.42, j * 0.22, AZ + 0.27, 0.27, 0.22, 0.12, j % 2 ? WHITE[0] : '#b08a5a');
    for (let x = SX0 - 0.55, i = 0; x < SX1 + 0.7; x += 0.36, i++) if (i % 2 === 0) K.add(x, 3.3, AZ, 0.36, 0.22, 0.5, pick(LIME, hh(x)));
    const ST = 14, sh = 0.14, sd = 0.42, top = ST * sh, T1 = AZ - 0.3 - ST * sd;          // T1 = z where the first terrace starts (about -18.8)
    K.wall('z', AZ - 0.6, SX0 - 0.7, SX1 + 0.7, 0, 3.3, ['#8f7d5a', '#84724f', '#9a8862'], { holes: [[-1.3, 1.3, 0, 2.7, 1.3]], t: 0.7, bw: 0.36, bh: 0.22, seed: 78 });
    for (let i = 0; i < ST; i++) { const z = AZ - 0.5 - i * sd; K.add(0, 0, z, 4.2, (i + 1) * sh, sd, i % 2 ? PAVE[2] : PAVE[0]); K.add(0, i * sh, z + sd / 2, 4.2, sh, 0.02, '#9c8a66'); }
    for (const [i, s] of [[2, -1], [5, 1], [8, -1], [11, 1]]) { const z = AZ - 0.5 - i * sd, x = s * 1.75; vessel(grp, G, lam, JAR, '#a85a34', x, (i + 1) * sh, z, 1.1); K.heap(x, (i + 1) * sh + 0.34, z, 0.16, 0.08, i % 2 ? LEAF : ['#c8423a', '#e06a8a', '#4f7a34', '#5a8a36'], 14, i); }
    for (const [z, y, c0] of [[AZ - 2.2, 3.3, 0], [AZ - 4.4, 3.9, 2]]) { K.add(0, y, z, 4.4, 0.02, 0.02, '#6a5a44'); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) K.add(-1.9 + i * 0.47, y - (j + 1) * 0.08, z, 0.24 - j * 0.08, 0.08, 0.02, CLOTH[(i + c0) % CLOTH.length][0]); }
    for (const s of [-1, 1]) { K.add(s * 2.05, 0.9, AZ - 2.6, 0.06, 1.0, 0.5, SHUT[s > 0 ? 0 : 1]); K.add(s * 2.0, 1.95, AZ - 2.6, 0.5, 0.05, 0.9, CLOTH[s > 0 ? 2 : 0][0]); K.add(s * 1.85, 1.88, AZ - 2.6, 0.2, 0.05, 0.9, CLOTH[s > 0 ? 2 : 0][1]); glowPts.push([s * 2.05, 2.2, AZ - 3.3, 0.9], [s * 2.05, 1.6, AZ - 1.7, 0.9]); }
    for (const s of [-1, 1]) { K.wall('x', s * 2.2, T1, AZ - 0.25, 0, 4.4, LIME2, { bw: 0.42, bh: 0.4, seed: 90 + s, holes: [[AZ - 3.6, AZ - 3.0, 1.9, 2.5, 0.3], [AZ - 2.0, AZ - 1.4, 1.3, 1.9, 0.3]] }); K.add(s * 2.36, 0, AZ - 3, 0.06, 4.4, 6, DARK); K.add(s * 3.6, 4.3, AZ - 3.2, 3, 0.14, 6.2, LIME2[3]); }
    const T2 = T1 - 9, top2 = 5.2, T3 = T2 - 9.5, py = 8.6, TZ = P.templeZ;                  // terraces: T1..T2 at `top`, T2..T3 at top2, the Temple platform (py) beyond T3
    KF.add(0, 0, (T1 + T2) / 2, 80, top, T1 - T2, '#c2b08a'); KF.add(0, 0, (T2 + T3) / 2, 80, top2, T2 - T3, '#c9b892'); KF.add(0, 0, T3 - 9, 80, py, 18, WHITE[3]);
    KF.wall('z', T2 + 0.3, -32, 32, top, top2, LIME2, { bw: 0.9, bh: 0.46, t: 0.6, seed: 31, holes: [[-1.7, 1.7, top - 1, top2 + 1]] });
    for (let i = 0; i < 8; i++) KF.add(0, top, T2 + 3.4 - i * 0.45, 3.4, (i + 1) * (top2 - top) / 8, 0.45, pick(PAVE, hh(i * 2.9)));
    const farHouse = (x, y, z, w, h, d, i) => { const t = i % 3 ? LIME2 : LIME; KF.add(x, y, z, w, h, d, pick(t, hh(i * 1.3))); KF.add(x, y + h, z, w + 0.2, 0.2, d + 0.2, t[2]); for (let j = 0; j < Math.floor(w / 0.9); j++) KF.add(x - w / 2 + 0.5 + j * 0.9, y + h * 0.5, z + d / 2 + 0.01, 0.3, 0.5, 0.04, DARK);
      if (i % 3 === 0) dome(x, y + h + 0.2, z, Math.min(w, d) * 0.36, WHITE, KF); if (i % 4 === 1) for (let j = 0; j < 5; j++) KF.add(x - w / 2 + 0.3 + j * 0.2, y + h + 0.2, z, 0.2, 0.3 + 0.2 * (j % 2), 0.2, i % 2 ? '#8a4a3a' : '#3f7f86'); };
    for (let i = 0, x = -22; x < 22; i++) { const w = 2.4 + 2.2 * hh(i * 3.1); if (Math.abs(x + w / 2) > 2.6 + w / 2) farHouse(x + w / 2, top, T1 - 4.5 - 2.5 * hh(i * 5.7), w, 2.4 + 2 * hh(i * 2.3), 3, i); x += w + 0.3 * hh(i); }
    for (let i = 0, x = -26; x < 26; i++) { const w = 2.6 + 2.6 * hh(i * 4.3 + 9); if (Math.abs(x + w / 2) > 3.4 + w / 2) farHouse(x + w / 2, top2, T2 - 4 - 3 * hh(i * 6.1 + 4), w, 2.0 + 1.6 * hh(i * 1.9 + 2), 3.2, i + 7); x += w + 0.4 * hh(i + 3); }
    palm(-3.4, top, T1 - 2.2, 4.6, 1, KF); palm(4.4, top, T1 - 2.8, 5.4, 2.2, KF); palm(7.5, 0, -6, 6.4, 4, K); cypress(-6.6, 0, -9.5, 5.2, K); cypress(-5.6, top2, T2 - 1.5, 4.2, KF); cypress(6.2, top2, T2 - 1.8, 4.8, KF); cypress(9.2, 0, -2, 5.6, K); cypress(-9.4, 0, -3.5, 6, K); cypress(-12, top2, T2 - 2, 5, KF); cypress(13, top2, T2 - 2.4, 4.4, KF);
    // the Temple: platform wall and great stair, tall white sanctuary with a gold-framed door, gold cornice and spikes, lower wings, colonnades
    KF.wall('z', T3 + 0.3, -18, 18, top2, py, WHITE, { bw: 1.1, bh: 0.5, t: 0.6, seed: 5 });
    for (let i = 0; i < 7; i++) KF.add(0, top2, T3 + 3.6 - i * 0.5, 4.6, (i + 1) * (py - top2) / 7, 0.5, WHITE[i % 2 ? 0 : 3]);
    KF.wall('z', TZ, -3.2, 3.2, py, py + 6.0, WHITE, { bw: 0.8, bh: 0.4, t: 1.0, seed: 6, holes: [[-0.8, 0.8, py, py + 3.6]] });
    for (const s of [-1, 1]) { KF.wall('z', TZ - 0.4, s < 0 ? -6 : 3.2, s < 0 ? -3.2 : 6, py, py + 3.2, WHITE, { bw: 0.8, bh: 0.4, t: 1.0, seed: 7 + s }); KF.add(s * 2.85, py, TZ + 0.7, 0.5, 5.4, 0.5, WHITE[0]); KF.add(s * 1.2, py, TZ + 0.7, 0.4, 3.9, 0.4, WHITE[2]); }
    B1(basic('#241a12'), 0, py, TZ + 0.2, 1.6, 3.6, 0.1);
    for (const [x, y, w, h] of [[0, py + 3.6, 2.1, 0.3], [0, py + 5.0, 6.6, 0.3], [0, py + 6.0, 6.8, 0.36], [-4.6, py + 3.2, 2.8, 0.24], [4.6, py + 3.2, 2.8, 0.24], [-0.95, py, 0.16, 3.6], [0.95, py, 0.16, 3.6]]) B1(goldM, x, y, TZ + 0.62, w, h, 0.14);
    for (let i = 0; i < 9; i++) B1(goldM, -2.8 + i * 0.7, py + 6.36, TZ, 0.12, 0.42, 0.12);
    for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) KF.add(s * (6.8 + i * 1.2), py, TZ + 3.4, 0.4, 2.4, 0.4, WHITE[i % 2 ? 0 : 2]); KF.add(s * 10.4, py + 2.4, TZ + 3.1, 8.8, 0.4, 1.5, WHITE[1]); KF.add(s * 10.4, py + 2.8, TZ + 3.1, 9.0, 0.14, 1.6, '#b0603a'); }
    // voxel clouds
    for (let i = 0; i < 8; i++) { const cx = -40 + 11 * i + 5 * hh(i), cy = 19 + 9 * hh(i * 3.1), cz = -50 + 6 * hh(i * 5.3); for (let j = 0; j < 4; j++) KF.add(cx + (hh(i + j * 1.7) - 0.5) * 6, cy + 0.7 * hh(j + i), cz, 4 + 3 * hh(j * 2.3 + i), 1.0, 2.4, '#f4f1ea'); }
    // ---- stalls: plank table, stepped striped awning, goods
    const stall = (x, z, side, kind, s) => { const W = 0.8, D = 0.55, tH = 0.42, x0 = side < 0 ? x - D : x, x1 = x0 + D, cx = (x0 + x1) / 2, back = side < 0 ? x0 - 0.3 : x1 + 0.3, c = CLOTH[s % CLOTH.length];
      for (let i = 0; i < 4; i++) K.add(x0 + (i + 0.5) * D / 4, tH - 0.05, z, D / 4 - 0.006, 0.05, 2 * W, WOODT[(i + s) % 3]);
      for (const lx of [x0 + 0.05, x1 - 0.05]) for (const lz of [z - W + 0.06, z + W - 0.06]) K.add(lx, 0, lz, 0.06, tH - 0.05, 0.06, WOODT[3]);
      K.add(cx, 0.1, z, D - 0.06, 0.03, 2 * W - 0.1, WOODT[1]); K.add(side < 0 ? x1 - 0.015 : x0 + 0.015, tH - 0.22, z, 0.03, 0.17, 2 * W, c[0]);   // shelf, front cloth
      for (const pz of [z - W - 0.04, z + W + 0.04]) K.add(x, 0, pz, 0.05, 1.5, 0.05, WOODT[3]);
      const n = 8, sw = (2 * W + 0.36) / n; for (let i = 0; i < n; i++) { const sz = z - W - 0.18 + (i + 0.5) * sw; for (let j = 0; j < 3; j++) K.add(back + (x - back) * (j + 0.5) / 3 + (side < 0 ? 0.06 : -0.06), 1.72 - j * 0.1, sz, Math.abs(x - back) / 3 + 0.02, 0.05, sw, c[i % 2]);
        K.add(x + (side < 0 ? 0.1 : -0.1), 1.4, sz, 0.03, 0.12, sw, c[(i + 1) % 2]); }
      const basket = (bxx, bz, r, cols, cnt) => { const bk = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.8, 0.1, 12), lam('#b08a52')); bk.position.set(bxx, G + tH + 0.05, bz); bk.castShadow = true; grp.add(bk); K.heap(bxx, tH + 0.07, bz, r * 0.8, 0.05, cols, cnt, bxx * 7 + bz * 3); };
      if (kind === 'fruit') { basket(cx, z - 0.52, 0.17, ['#e0802a', '#ec9a34', '#d06a22'], 24); basket(cx, z, 0.17, ['#9e1f2a', '#b8323a', '#7e1a24'], 24); basket(cx, z + 0.52, 0.17, ['#6a7d2c', '#4e6324', '#839a38'], 24);
        for (let i = 0; i < 3; i++) { K.add(cx, 0.13, z - 0.5 + i * 0.5, 0.3, 0.2, 0.3, WOODT[i % 3]); K.heap(cx, 0.33, z - 0.5 + i * 0.5, 0.12, 0.06, [['#e8c040', '#d8a830'], ['#7a4a8a', '#5e3260'], ['#c8423a', '#a82a2a']][i], 10, i * 3); } }
      else if (kind === 'bread') { for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 6), lam(i % 3 ? '#c48a4a' : '#b0743a')); l.scale.set(1, 0.42, 1); l.position.set(cx + (hh(i) - 0.5) * 0.3, G + tH + 0.035 + (i > 5 ? 0.06 : 0), z - 0.62 + (i % 6) * 0.25); l.castShadow = true; grp.add(l); } basket(cx, z + 0.6, 0.15, ['#d8b070', '#c89a58'], 14); }
      else if (kind === 'pots') { for (let i = 0; i < 5; i++) vessel(grp, G, lam, i % 2 ? PITCHER : JAR, ['#b8683c', '#9c5230', '#c47a48'][i % 3], cx, tH, z - 0.6 + i * 0.3, i % 2 ? 1.1 : 0.75);
        for (let i = 0; i < 3; i++) vessel(grp, G, lam, JAR, '#a85a34', side < 0 ? x1 + 0.2 : x0 - 0.2, 0, z - 0.5 + i * 0.45, 1.3); }
      else if (kind === 'cloth') { for (let i = 0; i < 5; i++) { const cc = CLOTH[(i + s) % CLOTH.length]; K.add(cx, tH + (i > 3 ? 0.07 : 0), z - 0.62 + (i % 4) * 0.4, D - 0.1, 0.07, 0.32, cc[0]); K.add(cx, tH + 0.07 + (i > 3 ? 0.07 : 0), z - 0.62 + (i % 4) * 0.4, D - 0.1, 0.012, 0.1, cc[1]); }
        for (let i = 0; i < 3; i++) { const cc = CLOTH[(i + s + 2) % CLOTH.length]; for (let j = 0; j < 6; j++) K.add(back + (side < 0 ? 0.36 : -0.36), 0.55 + j * 0.15, z - 0.5 + i * 0.5, 0.03, 0.15, 0.4, cc[j % 2]); } }
      else if (kind === 'spice') { for (let i = 0; i < 6; i++) { const r = 0.085, bxx = cx + (i % 2 ? 0.13 : -0.13), bz = z - 0.55 + Math.floor(i / 2) * 0.55; const sk = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, 0.16, 10), lam('#c2ab7c')); sk.position.set(bxx, G + tH + 0.08, bz); sk.castShadow = true; grp.add(sk);
          const cone = new THREE.Mesh(new THREE.ConeGeometry(r * 0.95, 0.09, 10), lam(['#c2421e', '#e0a52a', '#7c8a2a', '#8a4a22', '#d8c070', '#a8301a'][i])); cone.position.set(bxx, G + tH + 0.2, bz); grp.add(cone); } } };
    for (const [x, z, side, kind] of P.stalls) stall(x, z, side, kind, seed++);
    // hero stall extras: garlic braids and a lantern under the awning
    for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) K.add(-1.34, 1.3 - j * 0.07, -1.5 + i * 0.3, 0.06, 0.06, 0.06, j % 2 ? '#efe6cc' : '#d8caa4');
    // sacks, crates, big jars, cart, doves
    for (let i = 0; i < 3; i++) { const sx = P.sacks[0] + i * 0.3, sz = P.sacks[2] + 0.06 * hh(i); K.add(sx, 0, sz, 0.26, 0.3, 0.24, i % 2 ? '#b8a072' : '#a89062'); K.heap(sx, 0.3, sz, 0.09, 0.04, [['#e8dcb4', '#f0e6c6'], ['#8a5a2a', '#7a4c22'], ['#c8a040', '#d8b050']][i], 12, i * 5, 0.3); }
    for (const [x, z, n] of [[2.2, 1.4, 3], [-2.25, 1.1, 2], [2.25, -0.9, 2]]) for (let i = 0; i < n; i++) { K.add(x, i * 0.3, z + 0.03 * i, 0.34, 0.3, 0.34, WOODT[i % 3]); K.add(x, i * 0.3 + 0.13, z + 0.03 * i, 0.36, 0.04, 0.36, WOODT[3]); }
    for (const [x, z, s] of [[-2.3, 2.0, 1.5], [-2.0, 2.3, 1.1], [2.3, 0.2, 1.4], [-2.35, -2.6, 1.3], [2.3, -4.2, 1.2]]) vessel(grp, G, lam, JAR, hh(x + z) < 0.5 ? '#a85a34' : '#b8683c', x, 0, z, s);
    const [cx0, , cz0] = P.cart; for (let i = 0; i < 4; i++) K.add(cx0 - 0.3 + i * 0.2, 0.28, cz0, 0.19, 0.05, 1.4, WOODT[i % 3]); for (const s of [-1, 1]) { K.add(cx0 + s * 0.4, 0.33, cz0, 0.04, 0.2, 1.4, WOODT[1]);
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.05, 14), lam('#4e3824')); wh.rotation.z = Math.PI / 2; wh.position.set(cx0 + s * 0.46, G + 0.27, cz0); wh.castShadow = true; grp.add(wh); }
    K.add(cx0, 0.28, cz0 + 1.1, 0.05, 0.05, 0.8, WOODT[3]); K.heap(cx0, 0.33, cz0 - 0.2, 0.3, 0.07, ['#c9a06a', '#b88a52', '#d8b07a'], 22, 41);
    for (const [x, y, z] of [[-2.7, 2.9, -2.2], [-2.75, 2.9, -1.9], [2.75, 3.5, -6.2]]) { K.add(x, y, z, 0.1, 0.08, 0.16, '#f2efe6'); K.add(x, y + 0.07, z + 0.07, 0.07, 0.07, 0.07, '#f2efe6'); }
    // washing line + bunting near the lens (top-of-frame layer)
    K.add(0, 2.55, P.washZ, SX1 - SX0 + 0.6, 0.02, 0.02, '#6a5a44'); for (let i = 0; i < 5; i++) { const x = SX0 + 0.6 + i * 1.0 + 0.2 * hh(i * 3), w = 0.3 + 0.2 * hh(i * 5), hg = 0.32 + 0.24 * hh(i * 7), c = CLOTH[(i + 1) % CLOTH.length]; for (let j = 0; j < 4; j++) K.add(x, 2.55 - hg + j * hg / 4, P.washZ, w, hg / 4, 0.02, c[j === 1 ? 1 : 0]); }
    K.add(0, 2.9, 1.0, SX1 - SX0 + 0.6, 0.02, 0.02, '#6a5a44'); for (let i = 0; i < 11; i++) { const x = SX0 + 0.3 + i * 0.47, c = CLOTH[i % CLOTH.length][0]; for (let j = 0; j < 3; j++) K.add(x, 2.9 - (j + 1) * 0.08, 1.0, 0.24 - j * 0.08, 0.08, 0.02, c); }
    // shade sails across the lane (striped cloth in stepped strips, sagging toward the middle) and rugs hung out of upper windows: the colour layer of the souk
    for (const [sz, sy, ci, n, x0, x1] of [[-2.0, 2.7, 0, 5, 0.8, SX1 + 0.25], [-5.6, 2.5, 1, 5, SX0 - 0.25, -0.9], [-8.8, 2.5, 2, 4, 0.9, SX1 + 0.25], [1.6, 2.95, 4, 4, SX0 - 0.25, SX1 + 0.25]]) { const c = CLOTH[ci], cnt = Math.round((x1 - x0) / 0.6), w = (x1 - x0) / cnt, mid = (cnt - 1) / 2;
      for (let i = 0; i < cnt; i++) { const x = x0 + (i + 0.5) * w, sag = 0.3 * (1 - ((i - mid) / (mid || 1)) ** 2); for (let j = 0; j < n; j++) K.add(x, sy - sag + 0.03 * Math.sin(j * 2.1 + i), sz + (j - (n - 1) / 2) * 0.3, w + 0.01, 0.035, 0.24, c[(i + j) % 2]); } }
    for (const [x, y, z, ci] of [[SX0 - 0.02, 1.5, -3.6, 0], [SX1 + 0.02, 1.7, -1.6, 1], [SX0 - 0.02, 1.6, -6.9, 3], [SX1 + 0.02, 1.5, -7.9, 4], [SX1 + 0.02, 1.6, 1.4, 2], [SX0 - 0.02, 1.7, 2.6, 4]]) { const c = CLOTH[ci]; for (let j = 0; j < 7; j++) K.add(x + (x < 0 ? 0.05 : -0.05), y - j * 0.1, z, 0.03, 0.1, 0.5, j % 3 === 1 ? c[1] : c[0]); }
    // olive tree in a raised stone planter (sit on its rim at MARKET.ledge)
    const OL = P.olive; K.wall('z', OL[2] + 0.6, OL[0] - 0.7, OL[0] + 0.7, 0, 0.3, LIME, { bw: 0.24, bh: 0.15, t: 0.16 }); K.wall('z', OL[2] - 0.6, OL[0] - 0.7, OL[0] + 0.7, 0, 0.3, LIME, { bw: 0.24, bh: 0.15, t: 0.16 }); K.wall('x', OL[0] - 0.62, OL[2] - 0.6, OL[2] + 0.6, 0, 0.3, LIME, { bw: 0.24, bh: 0.15, t: 0.16 }); K.add(OL[0], 0, OL[2], 1.2, 0.24, 1.1, '#7a6244');
    for (let i = 0; i < 8; i++) K.add(OL[0] + 0.12 * Math.sin(i * 0.9), 0.24 + i * 0.17, OL[2] + 0.08 * Math.cos(i * 1.3), 0.2 - i * 0.01, 0.17, 0.2 - i * 0.01, i % 2 ? '#5a4a3a' : '#4e4032');
    K.heap(OL[0], 1.5, OL[2], 0.95, 0.2, OLIVE, 80, 3, 0.7);
    K.done(); KF.done();
    // ---- light: the world sun does the shadows; a warm key from behind-left, cool fill, lanterns for dusk and night
    const sun = light('#fff0d2', -8, 11, -9), fill = light('#d8e4f2', 5, 5, 8), bounce = light('#ffdcae', 0, 0.6, 1.5), lanterns = [], lanGlass = [];
    for (const [x, y, z] of [P.lantern, [0, 2.35, AZ + 0.4], [1.45, 1.25, -2.6], [-1.45, 1.25, -4.6]]) { K0lantern(x, y, z); lanterns.push(light('#ff8a2e', x - Math.sign(x) * 0.5, y - 0.25, z + 0.3)); }   // light sits half a metre off the wall: a point light 10 cm from a block blows it out into the bloom
    function K0lantern(x, y, z) { B1(lam('#3a2c1e'), x, y + 0.14, z, 0.03, 0.3, 0.03); B1(lam('#3a2c1e'), x, y + 0.12, z, 0.16, 0.03, 0.16); lanGlass.push(B1(basic('#ffd890'), x, y - 0.06, z, 0.12, 0.18, 0.12)); fl.add(x, y - 0.02, z + 0.07, 1.6); }
    for (const [sx, sz, sd2] of P.stalls.slice(2)) { const x = sx + (sd2 < 0 ? 0.04 : -0.04); B1(lam('#3a2c1e'), x, 1.2, sz + 0.5, 0.12, 0.03, 0.12); lanGlass.push(B1(basic('#ffd890'), x, 1.04, sz + 0.5, 0.1, 0.15, 0.1)); glowPts.push([x, 1.12, sz + 0.56, 1.3]); lanterns.push(light('#ff8a2e', x - sd2 * 0.45, 0.9, sz + 0.7)); }
    const glowT = canvasTex(64, 64, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,190,96,1)'); g.addColorStop(0.35, 'rgba(255,140,50,.35)'); g.addColorStop(1, 'rgba(255,110,30,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }), glowM = new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
    for (const [x, y, z, s] of glowPts) { const sp = new THREE.Sprite(glowM); sp.scale.set(s * 0.5, s * 0.5, 1); sp.position.set(x, G + y, z); sp.renderOrder = 3; grp.add(sp); }
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,236,190,1)'); g.addColorStop(0.3, 'rgba(255,214,150,.5)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    halo.scale.set(46, 46, 1); halo.position.set(-7, G + py + 7, TZ - 9); halo.renderOrder = -2; grp.add(halo);
    return { frame(k2, n, M, t) { const key = (M.key ?? 1) * (1 - n * 0.75), dark = 1 - key;
      sky.set(key < 0.3 ? 'night' : key < 0.9 ? 'golden' : 'day'); K.glow(0.3 + 0.7 * key); KF.glow(0.25 + 0.75 * key);
      sun.intensity = 150 * k2 * key; fill.intensity = 22 * k2 * (0.1 + 0.9 * key); bounce.intensity = 4 * k2 * key; for (const l of lanterns) l.intensity = 7 * k2 * dark * (0.94 + 0.06 * Math.sin(t * 8 + l.position.z)); glowM.opacity = Math.min(0.4, dark * 0.5);
      winM.color.set('#2a1e14').lerp(new THREE.Color('#c86a1e'), Math.min(1, dark * 1.3)); goldM.color.set('#f2c14e').multiplyScalar(0.3 + 0.75 * key);
      for (const g of lanGlass) g.material.color.set(dark > 0.5 ? '#ffa040' : '#ffd890').multiplyScalar(0.4 + 0.45 * dark); halo.material.opacity = key < 0.3 ? 0.05 : key < 0.9 ? 0.7 : 0.16; fl.frame(t, 0.15 + 0.85 * dark); } };
  }

  // =============================================================================================================================
  function makeUpperRoom(grp) {
    const { G, canvasTex, lam, basic, bx, light } = tools(grp), R = UPPER, X = R.x, B = R.back, H = R.h, K = blockKit(grp, G, 0.24), fl = flameMaker(grp, G, canvasTex);
    const PLAS = ['#d9c49c', '#d0ba90', '#e0cca6', '#c8b186', '#d5bf96'], STONE = ['#b39c74', '#a89068', '#bda67e', '#9c855e'], FLOOR = ['#b49d76', '#a8916a', '#bea882', '#9d8660', '#af9870'], CEDAR = ['#6a4428', '#5c3a22', '#75502f', '#523219'], DARK = '#2a1c12';
    const RUG = ['#8e2f22', '#d9c08a', '#2f3f66', '#d9c08a', '#8e2f22', '#b5732a', '#8e2f22', '#d9c08a', '#2f3f66', '#d9c08a', '#8e2f22'], RUGF = ['#c9ae7a', '#7a2a22', '#7a2a22', '#2f3f66', '#7a2a22', '#7a2a22', '#7a2a22', '#c9ae7a', '#7a2a22', '#7a2a22', '#7a2a22', '#2f3f66', '#7a2a22', '#7a2a22', '#c9ae7a'];
    const B1 = (m, x, y, z, w, h, d) => bx(m, x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2);
    // ---- shell: flagstone floor, stone footing + plaster courses, cedar ceiling and posts
    K.add(0, -0.45, 2.6, 2 * X + 1, 0.42, 11.4, '#6e5c42'); K.floor(-X, X, B, 5.3, FLOOR, { bs: 0.45, seed: 3 }); K.add(0, -0.1, 6.65, 2 * X, 0.1, 2.7, FLOOR[1]);
    const [wy0, wy1] = R.winY, holes = R.wins.map(([cx, ww]) => [cx - ww, cx + ww, wy0, wy1, ww]).concat(R.niches.map((nx) => [nx - 0.17, nx + 0.17, 1.0, 1.44, 0.17]));
    K.wall('z', B - 0.1, -X - 0.2, X + 0.2, 0, 0.44, STONE, { bw: 0.42, bh: 0.22, seed: 1 }); K.wall('z', B - 0.1, -X - 0.2, X + 0.2, 0.44, H, PLAS, { bw: 0.2, bh: 0.14, jit: 0.02, holes, seed: 2 });
    K.add(0, 0.44, B + 0.03, 2 * X, 0.05, 0.08, STONE[2]);
    const [dz0, dz1, dh] = R.door;
    for (const s of [-1, 1]) { const hs = s > 0 ? [[dz0, dz1, -1, dh]] : []; K.wall('x', s * (X + 0.1), B - 0.2, 5.3, 0, 0.44, STONE, { bw: 0.42, bh: 0.22, holes: hs, seed: 4 + s }); K.wall('x', s * (X + 0.1), B - 0.2, 5.3, 0.44, H, PLAS, { holes: hs, seed: 6 + s });
      K.add(s * (X + 0.1), 0, 6.65, 0.2, H, 2.7, PLAS[1]); K.add(s * (X - 0.03), 0.44, 1.25, 0.08, 0.05, 8.1, STONE[2]);
      for (const z of [B + 0.14, 1.6]) { K.add(s * (X - 0.14), 0, z, 0.22, H - 0.16, 0.22, CEDAR[1]); K.add(s * (X - 0.38), H - 0.4, z, 0.26, 0.1, 0.2, CEDAR[0]); K.add(s * (X - 0.14), 0, z, 0.3, 0.12, 0.3, STONE[1]); } }
    K.add(0, H, 2.6, 2 * X + 0.6, 0.16, 11.4, '#4a3220'); for (let z = B + 0.45; z < 5.3; z += 0.9) K.add(0, H - 0.16, z, 2 * X, 0.16, 0.16, pick(CEDAR, hh(z)));
    // stair door (right wall): dark stairwell, cedar frame, leaf swung open against the wall
    B1(basic('#141624'), X + 0.45, 0, (dz0 + dz1) / 2, 0.06, dh + 0.1, dz1 - dz0 + 0.5);
    for (const z of [dz0 - 0.05, dz1 + 0.05]) K.add(X - 0.02, 0, z, 0.12, dh + 0.1, 0.1, CEDAR[1]); K.add(X - 0.02, dh, (dz0 + dz1) / 2, 0.12, 0.12, dz1 - dz0 + 0.3, CEDAR[1]);
    K.add(X - 0.05, 0, dz1 + 0.5, 0.05, dh - 0.05, 0.76, CEDAR[2]); for (const y of [0.3, 1.2]) K.add(X - 0.08, y, dz1 + 0.5, 0.02, 0.06, 0.76, '#2a2420');
    // ---- three arched windows: painted night / day city panes, lattice, cedar sills, wine drapes on the centre one
    const paneTex = (wi, day) => canvasTex(128, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); if (day) { g.addColorStop(0, '#5f9ad4'); g.addColorStop(0.7, '#b9d6ea'); g.addColorStop(1, '#e6dcc0'); } else { g.addColorStop(0, '#0a1030'); g.addColorStop(0.75, '#22306a'); g.addColorStop(1, '#3a4478'); } c.fillStyle = g; c.fillRect(0, 0, w, h);
      if (!day) { for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(235,240,255,${0.5 + 0.5 * hh(i * 1.9 + wi)})`; const s = hh(i * 3.3 + wi) < 0.15 ? 4 : 2; c.fillRect(hh(i * 7.3 + wi) * w, hh(i * 5.1 + wi) * h * 0.7, s, s); }
        if (wi === 1) { const mg = c.createRadialGradient(86, 64, 0, 86, 64, 46); mg.addColorStop(0, 'rgba(255,246,214,1)'); mg.addColorStop(0.3, 'rgba(255,246,214,1)'); mg.addColorStop(0.36, 'rgba(200,210,255,.35)'); mg.addColorStop(1, 'rgba(160,180,255,0)'); c.fillStyle = mg; c.fillRect(0, 0, w, h); } }
      let x = -hh(wi * 3.1 + 1) * 20, i = 0; while (x < w) { const bw2 = 18 + 26 * hh(x * 0.21 + wi), bh2 = 24 + 38 * hh(x * 0.37 + wi * 5); c.fillStyle = day ? (i % 2 ? '#d8c8a2' : '#c9b78e') : (i % 2 ? '#141a34' : '#101630'); c.fillRect(x, h - bh2, bw2, bh2);
        if (i % 3 === 0) { c.beginPath(); c.arc(x + bw2 / 2, h - bh2, bw2 * 0.32, Math.PI, 0); c.fill(); }
        if (hh(x + wi) < 0.7) { c.fillStyle = day ? '#6a5a40' : '#ffc56e'; c.fillRect(x + bw2 * 0.3, h - bh2 * 0.6, 5, 7); } x += bw2; i++; } });
    const panes = [], shafts = [];
    const shaftT = canvasTex(128, 256, (c, w, h) => { c.filter = 'blur(7px)'; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(22, h - 18); c.lineTo(22, 86); c.arc(w / 2, 86, w / 2 - 22, Math.PI, 0); c.lineTo(w - 22, h - 18); c.closePath(); c.fill(); c.globalCompositeOperation = 'destination-out'; c.fillRect(w / 2 - 4, 30, 8, h); c.fillRect(0, 130, w, 8); });
    R.wins.forEach(([cx, ww], wi) => { const nT = paneTex(wi, false), dT = paneTex(wi, true), m = new THREE.MeshBasicMaterial({ map: nT }), p = new THREE.Mesh(new THREE.PlaneGeometry(2 * ww + 0.14, wy1 - wy0 + 0.12), m); p.position.set(cx, G + (wy0 + wy1) / 2, B - 0.26); grp.add(p); panes.push([m, nT, dT]);
      K.add(cx, wy0 - 0.2, B - 0.31, 2 * ww + 0.5, wy1 - wy0 + 0.4, 0.04, DARK);
      K.add(cx, wy0 - 0.07, B + 0.03, 2 * ww + 0.2, 0.07, 0.22, CEDAR[0]); K.add(cx, wy0, B - 0.14, 0.035, wy1 - wy0, 0.035, CEDAR[3]); K.add(cx, wy0 + (wy1 - wy0) * 0.45, B - 0.14, 2 * ww, 0.035, 0.035, CEDAR[3]);
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(2 * ww * 1.5, 1.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shaftT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sh.position.set(cx * 1.12, G + 0.03, 0.15); sh.renderOrder = 2; grp.add(sh); shafts.push(sh); });
    K.add(0, wy1 + 0.12, B + 0.06, 1.5, 0.04, 0.04, CEDAR[3]); for (const s of [-1, 1]) { for (let j = 0; j < 7; j++) K.add(s * (0.52 + (j < 3 ? 0.03 : 0.07)), wy0 - 0.12 + j * 0.17, B + 0.06, j < 3 ? 0.12 : 0.2, 0.17, 0.05, j % 2 ? '#7a2a34' : '#8e3040'); K.add(s * 0.55, wy0 + 0.36, B + 0.07, 0.15, 0.05, 0.06, '#c9a84a'); }
    // lamp niches either side of the centre window, woven hangings and big jars toward the corners, shelf on the left wall
    for (const nx of R.niches) { K.add(nx, 0.94, B - 0.25, 0.52, 0.62, 0.06, '#8a7048'); K.add(nx, 0.95, B + 0.02, 0.42, 0.05, 0.14, STONE[2]); vessel(grp, G, lam, LAMPC, '#a8683c', nx - 0.03, 1.0, B - 0.1, 1.1); fl.add(nx, 1.035, B - 0.1, 1.2); }
    for (const s of [-1, 1]) { const x = s * 2.55; K.add(x, 2.12, B + 0.06, 1.06, 0.04, 0.04, CEDAR[3]); RUG.forEach((c, i) => K.add(x, 0.86 + i * 0.115, B + 0.035, 0.9, 0.115, 0.03, c)); for (let j = 0; j < 9; j++) K.add(x - 0.4 + j * 0.1, 0.8, B + 0.035, 0.05, 0.06, 0.03, '#d9c08a');
      vessel(grp, G, lam, JAR, '#9a5430', s * 2.25, 0, B + 0.34, 1.5); vessel(grp, G, lam, JAR, '#b0683a', s * 2.8, 0, B + 0.4, 1.15); vessel(grp, G, lam, PITCHER, '#a65e36', s * 3.1, 0, B + 0.7, 1.3); }
    K.add(-X + 0.14, 1.3, 0.2, 0.26, 0.04, 1.6, CEDAR[0]); for (const z of [-0.5, 0.9]) K.add(-X + 0.1, 1.16, z, 0.16, 0.14, 0.05, CEDAR[1]); for (let i = 0; i < 4; i++) vessel(grp, G, lam, i % 2 ? PITCHER : JAR, i % 2 ? '#b0683a' : '#94502e', -X + 0.15, 1.34, -0.4 + i * 0.4, i % 2 ? 0.9 : 0.6);
    // ---- the long table: plank top, apron and legs, runner cloth with coloured bands, bench behind
    const [tx0, tx1] = R.tableX, [tz0, tz1] = R.tableZ, tH = R.tableH, zm = (tz0 + tz1) / 2, tl = tx1 - tx0, pw = (tz1 - tz0) / 5;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) K.add(tx0 + (j + 0.5) * tl / 3, tH - 0.05, tz0 + (i + 0.5) * pw, tl / 3 - 0.008, 0.05, pw - 0.006, CEDAR[(i + j * 2) % 3]);
    K.add(0, tH - 0.14, tz1 - 0.05, tl - 0.3, 0.09, 0.04, CEDAR[3]); K.add(0, tH - 0.14, tz0 + 0.05, tl - 0.3, 0.09, 0.04, CEDAR[3]);
    for (const lx of [tx0 + 0.2, -1.05, 1.05, tx1 - 0.2]) { for (const lz of [tz0 + 0.08, tz1 - 0.08]) K.add(lx, 0, lz, 0.1, tH - 0.05, 0.1, CEDAR[1]); K.add(lx, 0.1, zm, 0.06, 0.06, tz1 - tz0 - 0.2, CEDAR[3]); }
    K.add(0, tH, zm, tl - 0.5, 0.012, 0.3, '#e6dcc2'); for (let x = tx0 + 0.55; x < tx1 - 0.5; x += 0.9) { K.add(x, tH + 0.001, zm, 0.07, 0.013, 0.3, '#a8402c'); K.add(x + 0.1, tH + 0.001, zm, 0.03, 0.013, 0.3, '#2f3f66'); }
    for (const x of [tx0 + 0.27, tx1 - 0.27]) for (let j = 0; j < 6; j++) K.add(x + (x < 0 ? -0.03 : 0.03), tH - 0.02, zm - 0.125 + j * 0.05, 0.05, 0.02, 0.025, '#e6dcc2');
    const [bz0, bz1] = R.bench; K.add(0, R.benchH - 0.05, (bz0 + bz1) / 2, tl - 0.1, 0.05, bz1 - bz0, CEDAR[0]); for (const lx of [tx0 + 0.3, -1.1, 1.1, tx1 - 0.3]) K.add(lx, 0, (bz0 + bz1) / 2, 0.08, R.benchH - 0.05, bz1 - bz0 - 0.06, CEDAR[3]);
    // the meal: the cup before the centre seat, a cup per seat, bread, platters, bowls, grapes, olives, pitchers, oil lamps
    const ty = tH + 0.012;
    vessel(grp, G, lam, CUP, '#8e5a34', R.cup[0], ty, R.cup[2], 1.3);
    R.seats.forEach(([sx], i) => { if (i !== 6) vessel(grp, G, lam, CUP, i % 2 ? '#9a6238' : '#86522e', sx + 0.1, tH, tz0 + 0.1, 0.62); const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.012, 12), lam(i % 2 ? '#b98a5a' : '#a87a4c')); pl.position.set(sx - 0.07, G + tH + 0.006, tz0 + 0.12); pl.receiveShadow = true; grp.add(pl); });
    for (const [x, z] of R.bread) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 6), lam('#c08448')); l.scale.set(1.1, 0.4, 1); l.position.set(x, G + ty + 0.025, z); l.castShadow = true; grp.add(l); K.add(x, ty + 0.05, z, 0.1, 0.006, 0.012, '#8a5a2a'); }
    for (const x of [-2.1, 1.7]) vessel(grp, G, lam, PITCHER, '#a65e36', x, ty, zm, 1.05);
    for (const x of [-1.2, 0.9, 2.5, -2.75]) { vessel(grp, G, lam, BOWL, '#9c6a40', x, ty, zm + 0.02, 0.95); K.heap(x, ty + 0.03, zm + 0.02, 0.05, 0.024, x > 0 ? ['#6a7a2a', '#4e5e22', '#2a2a22'] : ['#e0d0a0', '#c8b080', '#b89a60'], 10, x * 9, 0.3); }
    for (const x of [-0.75, 1.3, -1.75]) K.heap(x, ty, zm + 0.04, 0.07, 0.028, ['#4a2a4e', '#5e3260', '#3a2040'], 18, x * 13, 0.5);
    for (const x of R.lamps) { vessel(grp, G, lam, LAMPC, '#a8683c', x, ty, zm + 0.1, 1.1); fl.add(x + 0.04, ty + 0.04, zm + 0.1, 1.5); }
    // hanging lamp ring on a chain from a ceiling beam
    const [hx, hy, hz] = R.hang; for (let y = hy + 0.04; y < H - 0.16; y += 0.09) K.add(hx, y, hz, 0.025, 0.06, 0.025, '#2a2018');
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.014, 6, 24), lam('#6a5030')); ring.rotation.x = Math.PI / 2; ring.position.set(hx, G + hy, hz); grp.add(ring);
    for (let i = 0; i < 6; i++) { const a = i * 6.283 / 6, x = hx + Math.cos(a) * 0.24, z = hz + Math.sin(a) * 0.24; vessel(grp, G, lam, LAMPC, '#a8683c', x, hy, z, 0.85); fl.add(x, hy + 0.03, z, 1.1); }
    // ---- floor dressing: woven rug, cushions, the foot-washing basin with pitcher, towel and stool, sandals, bread basket, lamp stands
    const rz0 = tz1 + 0.22; RUGF.forEach((c, i) => K.add(0, 0, rz0 + (i + 0.5) * 0.105, 3.3, 0.014, 0.105, c)); for (let j = 0; j < 30; j++) for (const s of [-1, 1]) K.add(s * 1.69, 0, rz0 + 0.03 + j * 0.052, 0.07, 0.01, 0.026, '#d9c08a');
    [[-1.25, tz1 + 0.42, '#8a3a2a'], [1.3, tz1 + 0.5, '#3e5a7a'], [-2.3, tz1 + 0.6, '#a8782a'], [2.35, tz1 + 0.45, '#6a4a6e'], [1.05, 1.15, '#a8782a'], [-1.35, 1.25, '#3e5a7a']].forEach(([x, z, c], i) => { K.add(x, 0.014, z, 0.36, 0.08, 0.3, c); K.add(x, 0.094, z, 0.28, 0.025, 0.22, '#d9c08a'); K.add(x, 0.119, z, 0.1, 0.012, 0.1, c); void i; });
    const [bsx, , bsz] = R.basin; vessel(grp, G, lam, [[0, 0], [0.12, 0], [0.2, 0.05], [0.23, 0.11], [0.215, 0.11]], '#8a6040', bsx, 0.014, bsz, 1);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.19, 20), new THREE.MeshLambertMaterial({ color: '#7fa0b0', emissive: '#3a5a6a', emissiveIntensity: 0.4 })); water.rotation.x = -Math.PI / 2; water.position.set(bsx, G + 0.11, bsz); grp.add(water);
    vessel(grp, G, lam, PITCHER, '#a65e36', bsx - 0.36, 0.014, bsz - 0.1, 1.45); for (let j = 0; j < 3; j++) K.add(bsx - 0.1, 0.014 + j * 0.022, bsz + 0.36, 0.3, 0.022, 0.16, j === 1 ? '#3e5a7a' : '#efe6d2');
    const [stx, , stz] = R.stool; K.add(stx, 0.2, stz, 0.34, 0.05, 0.3, CEDAR[0]); K.add(stx, 0.25, stz, 0.3, 0.04, 0.26, '#8e3040'); for (const sx of [-0.13, 0.13]) for (const sz of [-0.11, 0.11]) K.add(stx + sx, 0, stz + sz, 0.05, 0.2, 0.05, CEDAR[3]);
    for (const [x, z] of [[0.75, 0.62], [-1.0, 0.7], [1.6, 0.75], [-1.75, 0.66]]) for (const s of [-0.045, 0.045]) { K.add(x + s, 0.014, z, 0.05, 0.016, 0.12, '#7a5232'); K.add(x + s, 0.03, z - 0.02, 0.05, 0.01, 0.02, '#523219'); }
    const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.16, 12), lam('#b08a52')); bk.position.set(2.75, G + 0.08, 0.3); bk.castShadow = true; grp.add(bk); for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 6), lam(i % 2 ? '#c48a4a' : '#b0743a')); l.scale.set(1, 0.45, 1); l.position.set(2.75 + (hh(i) - 0.5) * 0.2, G + 0.18 + 0.03 * (i % 2), 0.3 + (hh(i * 3) - 0.5) * 0.2); grp.add(l); }
    for (const [x, z] of [[-3.05, 0.9], [3.1, 1.0]]) { K.add(x, 0, z, 0.2, 0.05, 0.2, '#2a2420'); K.add(x, 0.05, z, 0.04, 1.05, 0.04, '#2a2420'); K.add(x, 1.1, z, 0.16, 0.03, 0.16, '#2a2420'); vessel(grp, G, lam, LAMPC, '#a8683c', x, 1.13, z, 1.2); fl.add(x + 0.03, 1.17, z, 1.5); }
    K.done();
    const tlights = [-1.9, 0, 1.9].map((x) => light('#ffc27a', x, 0.95, zm + 0.55)), hang = light('#ffcc88', hx, hy - 0.18, hz + 0.3), win = light('#9fb0e0', 0, 1.7, B + 0.9), front = light('#ffdcb0', 0, 1.8, 3.2), sides = [-1, 1].map((s) => light('#ffb870', s * 2.9, 1.3, 1.0));
    return { frame(k2, n, M, t) { const key = M.key ?? 0, f = 0.92 + 0.08 * Math.sin(t * 7.1) * Math.sin(t * 3.3 + 1), lampLv = 1 - 0.55 * key;
      K.glow(0.85 + 0.3 * key);
      tlights.forEach((l, i) => (l.intensity = 2.6 * k2 * f * lampLv * (0.95 + 0.05 * Math.sin(t * 6 + i)))); hang.intensity = 3.6 * k2 * f * lampLv; for (const l of sides) l.intensity = 1.6 * k2 * f * lampLv;
      win.intensity = k2 * (2.2 + 3.5 * key); front.intensity = k2 * (1.6 + 2.2 * key);
      for (const [m, nT, dT] of panes) { const tx = key > 0.5 ? dT : nT; if (m.map !== tx) { m.map = tx; m.needsUpdate = true; } m.color.setScalar(key > 0.5 ? 0.8 : 1); }
      for (const s of shafts) { s.material.color.set(key > 0.5 ? '#ffe6b0' : '#8ea6ff'); s.material.opacity = key > 0.5 ? 0.34 : 0.26; }
      fl.frame(t, 1 - 0.45 * key); } };
  }
  return { makeJerusalemMarket, makeUpperRoom };
}

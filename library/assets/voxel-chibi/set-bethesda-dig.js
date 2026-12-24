// @reel pool-five-porches
// set-bethesda-dig.js: the Pool of Bethesda as an 1800s dig beside a plain Romanesque church, plus goldPorches(K). Ground plan: set-bethesda-plan.js. Proof: reels/pool-five-porches/_proof/dig.
//
// HOW TO USE (perf):  export const SET = 'fjallbacka', SPOT = 'bethesdaDig';
//   import { DIGCAM, BETHDIG, digMood, goldPorches } from '../../../library/assets/voxel-chibi/set-bethesda-dig.js';
//   export const mood = (f) => digMood('digDay', { cover1: 1, cover2: 1, wall: 0 });
//     cover1 / cover2  1 = that pool lies under level earth .. 0 = dug out (the earth sinks from the middle out). cover1 is the pool behind the man mark (left from `top`).
//     wall 0..1        the wall between the two pools catches gold light.
//     moodMix() drops these keys: use digMood(name, keys), or spread them on last. 'digDay' | 'digGold' (moodMix of the two is safe, it lerps `key`).
//   export const cam = (f) => DIGCAM.trench | DIGCAM.rise(k 0..1) | DIGCAM.top
//   goldPorches: in extras(S, W): const g = goldPorches(kit(S, W)); return (f, poses, cam) => g.set({ k: [..5], n: [..5], cam, f });  works in both Bethesda spots.
// Imports only the plan, touches no browser global at top level (perf modules and acting.mjs load it in node).
import { G, PLAN, TOP } from './set-bethesda-plan.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
const h2 = (i, j, s) => hash(i * 1.731 + j * 57.13 + s * 13.7), vn = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j); return lerp(lerp(h2(i, j, s), h2(i + 1, j, s), u), lerp(h2(i, j + 1, s), h2(i + 1, j + 1, s), u), v); };
const outBack = (k, o = 1.9) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; };
const POOLS = [PLAN.pool1, PLAN.pool2], FLOOR = PLAN.floorY - G;   // FLOOR = -1.1, heights below are over the ground
const TRENCH = { x0: -0.6, x1: 1.2, z0: 0.14, z1: 1.45, depth: 0.36 };

export const BETHDIG = {
  trench: TRENCH, struck: [0.3, G - 0.19, 0.72],                                   // the pale stone they just struck (with cover1 = 1)
  diggers: [[-0.2, G, 0.0], [0.72, G, -0.06]],                                    // two diggers at the north edge of pool 1
  church: { x0: -1.5, x1: 4.0, z: -3.6 },
};
const camG = (pos, look, fov, roll = 0) => ({ pos: [pos[0], G + pos[1], pos[2]], look: [look[0], G + look[1], look[2]], fov, roll });
const TRENCHCAM = camG([0.3, 1.5, 4.6], [0.3, 0.09, 0], 52);
export const DIGCAM = {
  trench: TRENCHCAM,
  top: TOP,
  /** crane from `trench` up to `top`; k 0..1 (eased inside) */
  rise(k) {
    const e = ss(0, 1, k), up = Math.pow(e, 0.85), back = ss(0, 1, e), m = (a, b, q) => a.map((v, i) => lerp(v, b[i], q));
    return { pos: [lerp(TRENCHCAM.pos[0], TOP.pos[0], e), lerp(TRENCHCAM.pos[1], TOP.pos[1], up), lerp(TRENCHCAM.pos[2], TOP.pos[2], back)], look: m(TRENCHCAM.look, TOP.look, ss(0, 0.9, k)), fov: lerp(TRENCHCAM.fov, TOP.fov, e), roll: 0 };
  },
};
export const BETHDIG_SPOT = { at: [-110, 150, -100], yaw: 50, k: 1.7, ok: [-35, 35], room: 'bethesdaDig' };
/** key 1 = day, 0 = gold (moodMix lerps it) */
export const BETHDIG_MOODS = {
  digDay: { gain: '#fff8ea', lift: '#020200', sat: 1.14, exposure: 1.0, vig: 0.18, hour: 11.4, fjGain: '#fffdf6', fjExposure: 1.0, card: [1.0, 0.97, 0.91], fog: '#e8dcc0', key: 1 },
  digGold: { gain: '#ffeed4', lift: '#040200', sat: 1.16, exposure: 1.0, vig: 0.24, hour: 17.6, fjGain: '#fff2dc', fjExposure: 1.0, card: [1.0, 0.9, 0.74], fog: '#e8b878', key: 0 },
};
export const digMood = (name = 'digDay', o = {}) => ({ ...BETHDIG_MOODS[name], ...o });

// ============================================================ goldPorches ==========================================================
const B = PLAN.box, LT = 0.36, LX = { n: B.z0 + LT / 2, w: B.x0 + LT / 2, s: B.z1 - LT / 2, e: B.x1 - LT / 2, m: (PLAN.porches[4].x0 + PLAN.porches[4].x1) / 2 };
/** the five gold lines on the ground, [x0, z0, x1, z1], in counting order: the outer edges of PLAN.box (top, left, bottom, right as `top` sees them), then the middle */
export const GOLD_LINES = [[B.x0, LX.n, B.x1, LX.n], [LX.w, B.z0, LX.w, B.z1], [B.x0, LX.s, B.x1, LX.s], [LX.e, B.z0, LX.e, B.z1], [LX.m, B.z0, LX.m, B.z1]];
const ROOFS = [[B.x0, -1.9, B.x1, -0.45], [-3.3, B.z0, -1.85, B.z1], [B.x0, 7.05, B.x1, 8.5], [6.45, B.z0, 7.9, B.z1], [1.7, B.z0, 2.9, B.z1]];                              // [x0, z0, x1, z1]
const span = (a, b, step = 1.1) => { const n = Math.round((b - a) / step); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); };
const COLS = [span(-2.0, 6.6).map((x) => [x, -0.6]), span(-0.6, 7.2).map((z) => [-2.0, z]), span(-2.0, 6.6).map((x) => [x, 7.2]), span(-0.6, 7.2).map((z) => [6.6, z]), [1.95, 2.65].flatMap((x) => span(-0.6, 7.2).map((z) => [x, z]))];
const ANCHOR = [[LX.m, -1.2], [-2.55, 3.3], [LX.m, 7.75], [7.15, 3.3], [LX.m, 3.3]].map(([x, z]) => [x, G + 1.9, z]);
const PW = 156, PH = 172;   // number plate, screen px

export function goldPorches(K) {
  const T = K.T, root = new T.Group(); K.stage.add(root);
  const basic = (hex, mul = 1, o = {}) => new T.MeshBasicMaterial({ color: new T.Color(hex).multiplyScalar(mul), fog: false, toneMapped: false, ...o });
  const gold = basic('#ffd02e', 1.08), hot = basic('#fff0a8', 1.1), edge = basic('#241204'), glow = basic('#ffb020', 1, { transparent: true, opacity: 0.3, depthWrite: false, blending: T.AdditiveBlending });
  const sheets = ['#ffb514', '#ffe373'].map((c) => basic(c, 1, { transparent: true, opacity: 0.46, depthWrite: false, side: T.DoubleSide })), post = basic('#ffd95c', 1, { transparent: true, opacity: 0.8, depthWrite: false }), rim = basic('#ffdf66', 1.05);
  const cube = new T.BoxGeometry(1, 1, 1), cyl = new T.CylinderGeometry(0.5, 0.5, 1, 10);
  const mesh = (g, m, par, ro = 0) => { const o = new T.Mesh(g, m); o.renderOrder = ro; o.frustumCulled = false; par.add(o); return o; };
  const porch = GOLD_LINES.map(([x0, z0, x1, z1], i) => {
    const alongX = z0 === z1, L = alongX ? x1 - x0 : z1 - z0, g = new T.Group(); root.add(g);
    const lay = (m, w, y, h, ro) => { const o = mesh(cube, m, g, ro); o.userData = { w, y, h }; return o; };
    const parts = [lay(edge, LT + 0.16, 0.05, 0.06, 1), lay(gold, LT, 0.1 + i * 0.002, 0.09, 2), lay(hot, LT * 0.3, 0.155 + i * 0.002, 0.04, 3), lay(glow, LT + 0.55, 0.12, 0.05, 4)];
    const head = mesh(cube, hot, g, 5);
    const cols = COLS[i].map(([x, z]) => { const c = new T.Group(); c.position.set(x, G, z); g.add(c); const shaft = mesh(cyl, post, c, 6), cap = mesh(cube, rim, c, 6), base = mesh(cube, rim, c, 6); return { c, shaft, cap, base }; });
    const [a, b, cx, cz] = ROOFS[i], roof = new T.Group(); roof.position.set((a + cx) / 2, 0, (b + cz) / 2); g.add(roof);
    const W = alongX ? cz - b : cx - a, D = alongX ? cx - a : cz - b, inner = new T.Group(); if (alongX) inner.rotation.y = Math.PI / 2; roof.add(inner);   // inner: ridge runs along its z, width W along x
    const rise = 0.34, sl = Math.hypot(W / 2, rise), ang = Math.atan2(rise, W / 2);
    for (const s of [-1, 1]) { const p = mesh(cube, sheets[(s + 1) / 2], inner, 7); p.scale.set(sl, 0.03, D - 0.004 * i); p.position.set(s * W / 4, rise / 2, 0); p.rotation.z = -s * ang; const e = mesh(cube, rim, inner, 8); e.scale.set(0.09, 0.09, D); e.position.set(s * (W / 2 - 0.045), 0.0 + i * 0.001, 0); const o = mesh(cube, edge, inner, 8); o.scale.set(0.05, 0.07, D); o.position.set(s * (W / 2 + 0.02), i * 0.001, 0); }
    const ridge = mesh(cube, hot, inner, 8); ridge.scale.set(0.11, 0.08, D + 0.02); ridge.position.set(0, rise + 0.02 + i * 0.001, 0);
    for (const s of [-1, 1]) { const e = mesh(cube, rim, inner, 8); e.scale.set(W, 0.08, 0.08); e.position.set(0, i * 0.001, s * (D / 2 - 0.04)); const o = mesh(cube, edge, inner, 8); o.scale.set(W, 0.07, 0.05); o.position.set(0, i * 0.001, s * (D / 2 + 0.02)); }
    return { g, parts, head, cols, roof, x0, z0, L, alongX };
  });
  // number plates: dark, cream numeral, gold frame; placed in screen space in front of the lens so they stay the same size and never overlap
  const plates = [1, 2, 3, 4, 5].map((num) => {
    const c = document.createElement('canvas'); c.width = PW * 2; c.height = PH * 2; const x = c.getContext('2d'), W = c.width, H = c.height;
    const rr = (m, r) => { x.beginPath(); x.roundRect(m, m, W - 2 * m, H - 2 * m, r); };
    rr(2, 58); x.fillStyle = '#0d0704'; x.fill(); rr(12, 50); x.fillStyle = '#ffc93c'; x.fill(); rr(30, 34); x.fillStyle = '#241710'; x.fill();
    x.fillStyle = '#fff3d4'; x.font = '900 262px "Arial Black", Arial'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const m = x.measureText(String(num)); x.fillText(String(num), W / 2, H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    const o = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false, color: new T.Color(0.93, 0.93, 0.93) })); o.renderOrder = 999; o.frustumCulled = false; o.visible = false; root.add(o); return o;
  });
  const V = (a) => new T.Vector3(...a);
  /** screen px of the five plates for a camera (all five are laid out, shown or not, so none jumps when the next one pops) */
  function layout(cam) {
    const P = V(cam.pos), fw = V(cam.look).sub(P).normalize(); let rt = fw.clone().cross(V([0, 1, 0])).normalize(), up = rt.clone().cross(fw);
    if (cam.roll) { const c = Math.cos(cam.roll), s = Math.sin(cam.roll), r2 = rt.clone().multiplyScalar(c).addScaledVector(up, s); up = up.multiplyScalar(c).addScaledVector(rt, -s); rt = r2; }
    const th = Math.tan((cam.fov ?? 40) * Math.PI / 360), pts = ANCHOR.map((a) => { const d = V(a).sub(P), z = d.dot(fw), q = Math.max(0.5, z); return { x: 540 + d.dot(rt) / q / th * 960, y: 960 - d.dot(up) / q / th * 960, on: z > 0.5 }; });
    const fit = (p) => { p.x = clamp(p.x, 40 + PW / 2, 1040 - PW / 2); p.y = clamp(p.y, 190 + PH / 2, 1112 - PH / 2); };
    pts.forEach(fit);
    for (let it = 0; it < 24; it++) for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
      const a = pts[i], b = pts[j], ox = PW + 14 - Math.abs(a.x - b.x), oy = PH + 14 - Math.abs(a.y - b.y); if (ox <= 0 || oy <= 0) continue;
      if (ox < oy) { const s = (a.x < b.x || (a.x === b.x && i < j) ? -1 : 1) * ox / 2; a.x += s; b.x -= s; } else { const s = (a.y < b.y || (a.y === b.y && i < j) ? -1 : 1) * oy / 2; a.y += s; b.y -= s; } fit(a); fit(b); }
    return { P, fw, rt, up, th, pts };
  }
  return {
    obj: root,
    set({ k = [0, 0, 0, 0, 0], n = [0, 0, 0, 0, 0], cam, f = 0 } = {}) {
      porch.forEach((p, i) => {
        const q = clamp(k[i] ?? 0), run = ss(0, 0.4, q), grow = clamp((q - 0.4) / 0.6); p.g.visible = q > 0.001; if (!p.g.visible) return;
        const l = Math.max(0.001, p.L * run), mx = p.alongX ? p.x0 + l / 2 : p.x0, mz = p.alongX ? p.z0 : p.z0 + l / 2;
        p.parts.forEach((o, j) => { const { w, y, h } = o.userData, br = j === 3 ? 1 + 0.08 * Math.sin(f * 0.17 + i) : 1; o.position.set(mx, G + y, mz); o.scale.set(p.alongX ? l : w * br, h, p.alongX ? w * br : l); });
        p.head.visible = run < 0.999; const hs = LT * (1.25 + 0.2 * Math.sin(f * 0.9)); p.head.position.set(p.alongX ? p.x0 + l : p.x0, G + 0.2, p.alongX ? p.z0 : p.z0 + l); p.head.scale.setScalar(hs);
        p.cols.forEach((c, j) => { const d = j / Math.max(1, p.cols.length - 1), h = PLAN.eave * outBack(clamp((grow - 0.3 * d) / 0.5), 1.4); c.c.visible = h > 0.01; c.shaft.scale.set(0.17, h, 0.17); c.shaft.position.y = h / 2; c.base.scale.set(0.28, 0.07, 0.28); c.base.position.y = 0.035; c.cap.scale.set(0.3, 0.09, 0.3); c.cap.position.y = h; });
        const rk = clamp((grow - 0.45) / 0.55); p.roof.visible = rk > 0.001; p.roof.position.y = G + PLAN.eave + 0.05 + 0.6 * (1 - ss(0, 0.7, rk)); const s = outBack(rk, 1.3), wk = lerp(0.35, 1, s); p.roof.scale.set(p.alongX ? 1 : wk, Math.max(0.01, s), p.alongX ? wk : 1);
      });
      const any = cam && n.some((v) => v > 0.001); plates.forEach((o) => { o.visible = false; }); if (!any) return this;
      const L = layout(cam), D = 1.6, px = 2 * D * L.th / 1920;
      plates.forEach((o, i) => { const q = clamp(n[i] ?? 0), pt = L.pts[i]; if (q <= 0.001 || !pt.on) return; o.visible = true; const bob = 3 * Math.sin(f * 0.11 + i * 1.7);
        o.position.copy(L.P).addScaledVector(L.fw, D).addScaledVector(L.rt, (pt.x - 540) * px).addScaledVector(L.up, (960 - pt.y - bob) * px);
        o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(L.rt, L.up, L.fw.clone().negate())); const s = outBack(q, 2.2); o.scale.set(PW * px * s * lerp(1.12, 1, q), PH * px * s * lerp(0.9, 1, q), 1); });
      return this;
    },
  };
}

// ============================================================ the set ===============================================================
const EARTH = ['#c6975e', '#bd8c55', '#cfa169', '#b6854f', '#c99c66'], EARTHD = ['#a3734a', '#976a43', '#ad7d50'], STONE = ['#e7d4a8', '#ddc798', '#eedfba', '#d3bc8c', '#e2cfa2'], PALE = ['#f3e6c4', '#ecdcb4', '#f7edd2'], WOOD = ['#8a5a32', '#9a683a', '#7b4f2c', '#a87442'], TILE = ['#c0603a', '#b15533', '#cc6e44', '#a84e30'], ROCK = ['#b9a47e', '#a8936e', '#c8b48c', '#98845f'];
const SUN = (() => { const v = [-0.45, 0.72, 0.52], l = Math.hypot(...v); return v.map((q) => q / l); })();

export function bethdigSets({ THREE, tools }) {
  const T = THREE, _c = new T.Color();
  // box with baked face light: warm tops and sun side (-x, +z), cool shade on +x and -z, darker toward the foot
  const geo = new T.BoxGeometry(1, 1, 1);
  { const F = [[0.66, 0.64, 0.68], [0.9, 0.84, 0.76], [1.08, 1.04, 0.95], [0.5, 0.47, 0.47], [0.92, 0.87, 0.8], [0.6, 0.6, 0.68]], p = geo.attributes.position, C = [];
    for (let i = 0; i < p.count; i++) { const face = Math.floor(i / 4), ao = face !== 2 && face !== 3 && p.getY(i) < 0 ? 0.82 : 1; C.push(...F[face].map((v) => v * ao)); }
    geo.setAttribute('color', new T.Float32BufferAttribute(C, 3)); }

  function makeBethesdaDig(grp) {
    const { canvasTex } = tools(grp), mats = [];
    const mat = () => { const m = new T.MeshBasicMaterial({ vertexColors: true, fog: false }); mats.push(m); return m; };
    // sun-shadow occluders [x0, x1, y1, z0, z1] (boxes standing on the ground)
    const OCC = [];
    const shadowed = (x, y, z) => { for (const [x0, x1, y1, z0, z1] of OCC) { let t0 = 0.03, t1 = 30; for (const [o, d, a, b] of [[x, SUN[0], x0, x1], [y, SUN[1], -1, y1], [z, SUN[2], z0, z1]]) { const p = (a - o) / d, q = (b - o) / d; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); if (t0 > t1) break; } if (t0 < t1) return true; } return false; };
    const kit = (par = grp) => {
      const A = [];
      return { A, add(t, x, y0, z, w, h, d, ry = 0, m = 1, rz = 0, rx = 0) { A.push([t, x, y0, z, w, h, d, ry, m, rz, rx]); },
        done() { if (!A.length) return null; const im = new T.InstancedMesh(geo, mat(), A.length), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3();
          A.forEach(([t, x, y0, z, w, h, d, ry, m, rz, rx], i) => { im.setMatrixAt(i, M.compose(p.set(x, G + y0 + h / 2, z), q.setFromEuler(e.set(rx, ry, rz)), s.set(w, h, d))); _c.set(t).multiplyScalar(m); if (shadowed(x, y0 + h + 0.01, z)) { _c.r *= 0.6; _c.g *= 0.6; _c.b *= 0.7; } im.setColorAt(i, _c); });
          im.frustumCulled = false; par.add(im); return im; } };
    };
    const V = kit();

    // ---- sky domes (day, gold) and a ground sheet under everything
    const dome = (r, ro, stops, clouds) => { const m = new T.Mesh(new T.SphereGeometry(r, 48, 32), new T.MeshBasicMaterial({ map: canvasTex(1024, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of stops) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 46; i++) { const x = hash(i * 3.1 + ro) * w, y = h * (0.3 + 0.15 * hash(i * 7.7 + ro)); c.fillStyle = clouds; for (let j = 0; j < 7; j++) { const bw = 10 + 24 * hash(i + j * 5), bh = 5 + 7 * hash(i * 2 + j); c.fillRect(Math.round((x + j * 11 - 40) / 6) * 6, Math.round((y - (j % 3) * 5) / 5) * 5, bw, bh); } } }), side: T.BackSide, transparent: true, depthWrite: false, fog: false })); m.position.y = G; m.renderOrder = ro; grp.add(m); return m; };
    dome(86, -12, [[0, '#1c5fb4'], [0.3, '#3a86cf'], [0.42, '#7fb8e6'], [0.485, '#cfe4e6'], [0.505, '#f1e6c8'], [0.54, '#d3ac74'], [1, '#a57c4e']], 'rgba(255,252,242,.8)');
    const goldDome = dome(85, -11, [[0, '#3d4f94'], [0.28, '#6a6aa4'], [0.4, '#d08a78'], [0.47, '#f7b462'], [0.502, '#ffd98c'], [0.54, '#c8935a'], [1, '#8a5f3c']], 'rgba(255,214,150,.75)');
    V.add('#b08252', 0, -1.6, -36, 170, 0.2, 68); V.add('#b08252', 0, -1.6, 46, 170, 0.2, 80); V.add('#b08252', -46, -1.6, 2, 78, 0.2, 22); V.add('#b08252', 50, -1.6, 2, 78, 0.2, 22);

    // ---- church (St Anne's type): nave front with a pointed door, lower aisles, a small dome behind
    const C = BETHDIG.church, cz = C.z, cx = (C.x0 + C.x1) / 2, NW = 1.45, NH = 2.05, AH = 1.4;
    OCC.push([cx - NW, cx + NW, NH + 0.35, cz - 3.4, cz], [C.x0, C.x1, AH, cz - 3.4, cz - 0.05]);
    const arch = (u, y, hw, spring) => (y < spring ? Math.abs(u) < hw : Math.abs(u) < hw && Math.hypot(Math.abs(u) + hw * 0.55, y - spring) < hw * 1.55);   // pointed arch
    const ch = kit();
    const wallZ = (u0, u1, z, top, holes, sd, pal = STONE) => { const bh = 0.11, bw = 0.155; for (let r = 0; r * bh < 4.2; r++) { const y = r * bh, yc = y + bh / 2; for (let u = u0 - (r % 2) * bw / 2, i = 0; u < u1; u += bw, i++) { const a = Math.max(u0, u), b = Math.min(u1, u + bw), uc = (a + b) / 2; if (b - a < 0.03 || yc > top(uc) || holes.some((H) => H(uc, yc))) continue; const j = hash(sd + r * 3.9 + i * 11.3); ch.add(pick(pal, j), uc, y, z - 0.09 + 0.022 * (hash(j * 57) - 0.5), b - a - 0.006, bh - 0.006, 0.18, 0, 0.93 + 0.12 * hash(j * 91)); } } };
    const door = (u, y) => arch(u - cx, y, 0.48, 0.78), WX = 0.98, wins = [-WX, WX].map((q) => (u, y) => arch(u - cx - q, y - 0.5, 0.15, 0.44)), rose = (u, y) => Math.hypot(u - cx, y - 2.16) < 0.21;
    wallZ(cx - NW, cx + NW, cz, (u) => NH + 0.6 * (1 - Math.abs(u - cx) / NW), [door, ...wins, rose], 1);
    for (const s of [-1, 1]) wallZ(s < 0 ? C.x0 : cx + NW, s < 0 ? cx - NW : C.x1, cz - 0.14, () => AH, [(u, y) => arch(u - (s < 0 ? (C.x0 + cx - NW) / 2 : (C.x1 + cx + NW) / 2), y - 0.5, 0.16, 0.34)], 7 + s, STONE);
    // dark depths behind door and windows, the door arch in two orders of pale stone
    ch.add('#3b2616', cx, 0, cz - 0.42, 1.2, 1.55, 0.1); ch.add('#6e4526', cx - 0.2, 0, cz - 0.3, 0.38, 0.9, 0.08); ch.add('#63401f', cx + 0.2, 0, cz - 0.3, 0.38, 0.9, 0.08); ch.add('#d8b25c', cx - 0.06, 0.45, cz - 0.25, 0.05, 0.05, 0.03);
    // small arched windows with a pale surround
    const bow = (u0, y0, hw, spring, z, pal) => { for (let y = y0; y < y0 + spring; y += 0.11) for (const s of [-1, 1]) ch.add(pick(pal, hash(y * 9 + s + u0)), u0 + s * (hw + 0.03), y, z, 0.07, 0.105, 0.08, 0, 1.05);
      const R = hw * 1.55 + 0.03; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const ang = Math.acos(clamp(hw * 0.55 / R)) * i / 5.4, u = R * Math.cos(ang) - hw * 0.55; ch.add(pick(pal, hash(i * 3.3 + u0 + s)), u0 + s * u, y0 + spring + R * Math.sin(ang) - 0.04, z, 0.08, 0.08, 0.08, 0, 1.06, s * ang); } };
    for (const q of [-WX, WX]) { ch.add('#4a3a40', cx + q, 0.45, cz - 0.2, 0.36, 0.8, 0.05); ch.add('#c9a46a', cx + q, 0.5, cz - 0.16, 0.025, 0.66, 0.02); ch.add('#c9a46a', cx + q, 0.86, cz - 0.16, 0.28, 0.025, 0.02); bow(cx + q, 0.5, 0.15, 0.44, cz + 0.02, PALE); ch.add(PALE[1], cx + q, 0.43, cz + 0.03, 0.46, 0.07, 0.12); }
    for (const [q, w] of [[C.x0, (C.x0 + cx - NW) / 2], [C.x1, (C.x1 + cx + NW) / 2]]) { ch.add('#4a3a40', w, 0.45, cz - 0.34, 0.36, 0.66, 0.05); bow(w, 0.5, 0.16, 0.34, cz - 0.12, PALE); }
    ch.add('#4a3a40', cx, 1.92, cz - 0.2, 0.48, 0.48, 0.05);
    for (const [hw, dz, pal] of [[0.54, 0.05, PALE], [0.68, 0.02, STONE]]) { for (let y = 0; y < 0.78; y += 0.13) for (const s of [-1, 1]) ch.add(pick(pal, hash(y * 9 + s + hw)), cx + s * (hw + 0.02), y, cz + dz, 0.14, 0.125, 0.12, 0, 1.04);
      for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const a = i / 10 * 0.995, R = hw * 1.55 + 0.02, ang = lerp(0, Math.acos(clamp((hw * 0.55) / R)), a), u = R * Math.cos(ang) - hw * 0.55, y = 0.78 + R * Math.sin(ang); ch.add(pick(pal, hash(i * 3.3 + hw + s)), cx + s * u, y - 0.07, cz + dz, 0.14, 0.14, 0.12, 0, 1.06, s * ang); } }
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; ch.add(pick(PALE, hash(i)), cx + 0.25 * Math.cos(a), 2.16 + 0.25 * Math.sin(a) - 0.05, cz + 0.02, 0.12, 0.1, 0.1, 0, 1.02, a); }
    ch.add('#c9a46a', cx, 1.92, cz - 0.16, 0.03, 0.48, 0.02); ch.add('#c9a46a', cx, 2.145, cz - 0.16, 0.44, 0.03, 0.02);
    // steps, buttresses, string course, gable coping, cross
    for (let i = 0; i < 2; i++) ch.add(PALE[i], cx, -0.02, cz + 0.2 - i * 0.07, 1.8 - i * 0.2, 0.08 + i * 0.05, 0.36 - i * 0.14);
    for (const x of [C.x0 + 0.1, cx - NW, cx + NW, C.x1 - 0.1]) for (let y = 0; y < (Math.abs(x - cx) > NW + 0.1 ? AH : NH); y += 0.19) ch.add(pick(STONE, hash(x * 7 + y)), x, y, cz + 0.04 - (y > 1.0 ? 0.04 : 0), 0.24, 0.185, y > 1.0 ? 0.18 : 0.26, 0, 0.98);
    for (let x = C.x0; x < C.x1; x += 0.24) { const inNave = Math.abs(x + 0.12 - cx) < NW; if (!inNave) { ch.add(pick(PALE, hash(x)), x + 0.12, AH, cz - 0.08, 0.235, 0.09, 0.3); ch.add(pick(STONE, hash(x + 3)), x + 0.12, AH + 0.09, cz - 0.14, 0.12, 0.09, 0.16); } }
    for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12 * NW; ch.add(pick(PALE, hash(i * 5 + s)), cx + s * u, NH + 0.6 * (1 - u / NW) - 0.05, cz - 0.06, 0.15, 0.1, 0.3, 0, 1.04, -s * Math.atan(0.6 / NW)); }
    ch.add('#e9d8ac', cx, NH + 0.6, cz - 0.08, 0.07, 0.34, 0.07); ch.add('#e9d8ac', cx, NH + 0.79, cz - 0.08, 0.24, 0.07, 0.07);
    // body behind the front: side walls, roofs
    for (let z = cz - 0.4; z > cz - 3.6; z -= 0.3) { for (let y = 0; y < NH; y += 0.19) for (const x of [cx - NW + 0.08, cx + NW - 0.08]) if (y > AH - 0.2) ch.add(pick(STONE, hash(z * 3 + y + x)), x, y, z, 0.16, 0.185, 0.295);
      for (let y = 0; y < AH; y += 0.19) for (const x of [C.x0 + 0.08, C.x1 - 0.08]) ch.add(pick(STONE, hash(z * 5 + y + x)), x, y, z, 0.16, 0.185, 0.295);
      for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const u = (i + 0.5) / 7 * NW; ch.add(pick(['#cdb896', '#c2ab88', '#d8c5a4'], hash(z * 7 + i + s)), cx + s * u, NH + 0.6 * (1 - u / NW) - 0.12, z, NW / 7 + 0.03, 0.09, 0.29, 0, 1, -s * Math.atan(0.6 / NW)); }
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const q = (i + 0.5) / 6, x = cx + s * (NW + q * 1.3); ch.add(pick(['#cdb896', '#c2ab88', '#d8c5a4'], hash(z * 9 + i + s)), x, AH - 0.1 + 0.3 * (1 - q), z, 0.235, 0.09, 0.29, 0, 1, -s * 0.22); } }
    // dome on a drum, to the right behind (seen over the aisle roof)
    const DX = 3.0, DZ = cz - 2.6; for (let y = 1.7; y < 2.65; y += 0.16) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, r = 0.72, hole = y > 2.0 && y < 2.45 && i % 3 === 0; ch.add(hole ? '#3a3038' : pick(STONE, hash(i * 3 + y * 11)), DX + r * Math.sin(a), y, DZ + r * Math.cos(a), 0.255, 0.155, 0.14, a, hole ? 0.9 : 1); }
    for (let i = 0; i < 8; i++) { const a0 = i / 8 * 1.5708, r = 0.76 * Math.cos(a0), y = 2.65 + 0.8 * Math.sin(a0), n = Math.max(6, Math.round(r * 26)); for (let j = 0; j < n; j++) { const a = j / n * 6.283; ch.add(pick(['#c9c3b4', '#d6d0c0', '#bdb6a6'], hash(i * 7 + j)), DX + r * Math.sin(a), y, DZ + r * Math.cos(a), 6.5 * r / n, 0.19, 0.16, a); } }
    ch.add('#c9c3b4', DX, 3.4, DZ, 0.2, 0.14, 0.2); ch.add('#e9d8ac', DX, 3.52, DZ, 0.05, 0.28, 0.05); ch.add('#e9d8ac', DX, 3.66, DZ, 0.18, 0.05, 0.05);
    ch.done();

    // ---- houses round the site: flat limestone roofs with parapets, some domes and tiled strips, dark doors and windows
    const house = (x, z, w, h, d, sd, rich = false) => {
      OCC.push([x - w / 2, x + w / 2, h, z - d / 2, z + d / 2]); const tone = pick(STONE, hash(sd)), bh = rich ? 0.2 : h / 4;
      for (let y = 0; y < h - 0.01; y += bh) { const n = Math.max(1, Math.round(w / (rich ? 0.36 : 1.4))); for (let i = 0; i < n; i++) V.add(pick(STONE, hash(sd + i * 3 + y * 17)), x - w / 2 + (i + 0.5) * w / n, y, z, w / n - 0.008, Math.min(bh, h - y) - 0.006, d + 0.02 * (hash(sd + i + y) - 0.5), 0, 0.9 + 0.14 * hash(i + y * 5 + sd)); }
      V.add('#cdb48a', x, h, z, w - 0.14, 0.02, d - 0.14, 0, 0.9 + 0.15 * hash(sd + 1));
      for (const s of [-1, 1]) { V.add(tone, x, h, z + s * (d / 2 - 0.05), w, 0.16, 0.11, 0, 1.05); V.add(tone, x + s * (w / 2 - 0.05), h, z, 0.11, 0.16, d - 0.2, 0, 1.0); }
      if (hash(sd + 5) > 0.6) for (let i = 0; i < 4; i++) { const r = Math.min(w, d) * 0.3 * Math.cos(i * 0.36); V.add('#d9ceb6', x, h + i * 0.13, z, r * 2, 0.135, r * 1.5); V.add('#d9ceb6', x, h + i * 0.13 - 0.001, z, r * 1.5, 0.134, r * 2); }
      else if (hash(sd + 9) > 0.6) for (let i = 0; i < 6; i++) V.add(pick(TILE, hash(sd + i)), x, h + 0.04 + 0.07 * Math.min(i, 5 - i), z - d * 0.36 + i * d * 0.145, w * 0.86, 0.08, d * 0.145);
      else { V.add(pick(WOOD, hash(sd + 2)), x + w * 0.22, h + 0.02, z - d * 0.15, 0.22, 0.2, 0.22); V.add('#e7dcc0', x - w * 0.2, h + 0.02, z + d * 0.18, 0.4, 0.05, 0.3, 0.3); }
      const nW = Math.max(1, Math.floor(w / 0.8)); for (let i = 0; i < nW; i++) for (const [px, pz, ry] of [[x - w / 2 + (i + 0.5) * w / nW, z + d / 2 + 0.012, 0], [x + (x < 2 ? 1 : -1) * (w / 2 + 0.012), z - d / 2 + (i + 0.5) * d / nW, Math.PI / 2]]) { const isDoor = i === 0 && hash(sd + 11) > 0.4; V.add(isDoor ? '#4a2f1c' : '#2e2630', px, isDoor ? 0 : h * 0.45, pz, isDoor ? 0.34 : 0.22, isDoor ? 0.6 : 0.3, 0.03, ry); V.add(PALE[0], px, isDoor ? 0.6 : h * 0.45 + 0.3, pz, isDoor ? 0.44 : 0.3, 0.06, 0.06, ry); }
    };
    // behind the church and to its sides (near, detailed)
    for (const [x, z, w, h, d] of [[-3.4, -4.1, 2.2, 1.5, 1.7], [-3.9, -6.6, 2.4, 2.3, 2.0], [-6.2, -3.0, 2.0, 1.1, 2.0], [6.0, -4.3, 2.3, 1.45, 1.8], [8.8, -3.4, 2.2, 1.9, 2.2], [6.4, -7.0, 2.6, 2.2, 2.0], [-0.9, -8.6, 2.6, 2.0, 2.0], [2.6, -9.6, 3.0, 1.8, 2.2], [-6.6, -7.4, 2.4, 1.7, 2.2], [9.6, -7.2, 2.6, 1.6, 2.2],
      [-5.9, 1.2, 2.0, 0.9, 2.4], [-6.3, 4.4, 2.2, 1.3, 2.6], [-6.0, 7.6, 2.0, 0.8, 2.2], [10.4, 0.6, 2.2, 1.2, 2.4], [10.2, 3.8, 2.0, 0.85, 2.6], [10.6, 7.2, 2.4, 1.4, 2.4], [-4.2, 12.6, 2.6, 0.8, 1.8], [-0.6, 13.6, 2.4, 0.7, 2.0], [2.8, 12.8, 2.2, 0.85, 1.7], [6.4, 13.4, 2.8, 0.75, 2.0], [9.8, 11.8, 2.2, 1.0, 2.2]]) house(x, z, w, h, d, x * 7.3 + z * 3.1, true);
    // the city further out, packed
    for (let i = -10; i <= 11; i++) for (let j = -11; j <= 9; j++) { const sd = i * 31.7 + j * 9.3, x = i * 2.7 + 1.2 * (hash(sd) - 0.5), z = j * 2.7 + 1.2 * (hash(sd + 1) - 0.5); if (x > -8 && x < 12.6 && z > -10.8 && z < 14.6) continue; if (hash(sd + 3) < 0.08) continue; house(x, z, 1.7 + 0.8 * hash(sd + 4), 0.6 + 1.3 * hash(sd + 6) * (z < -10 || Math.abs(x - 2) > 9 ? 1 : 0.5), 1.7 + 0.8 * hash(sd + 7), sd); }
    // hills
    for (let a = 0; a < 6.283; a += 0.035) for (const [R, base, amp, pal] of [[40, 0.8, 3.2, ['#c2a06c', '#b59462', '#ccaa76']], [54, 2.4, 4.6, ['#b3a08c', '#a89684', '#bcaa96']]]) { const h = base + amp * vn(a * 7 + R, 0.5, 3) + 0.6 * vn(a * 23, R, 5); V.add(pick(pal, hash(a * 91 + R)), 2 + R * Math.sin(a), -1.4, 3 + R * Math.cos(a), R * 0.037, h + 1.4, 2.5, a, 0.9 + 0.15 * hash(a * 13)); }
    for (let i = 0; i < 70; i++) { const a = hash(i * 3.3) * 6.283, R = 34 + 6 * hash(i * 5.1), x = 2 + R * Math.sin(a), z = 3 + R * Math.cos(a), h = 0.9 + 0.9 * hash(i); V.add('#4f6b3a', x, 0, z, 0.5, h, 0.5); V.add('#5b7a42', x, h, z, 0.34, 0.5, 0.34); }

    // ---- ground: fine earth where the work is, coarser further out. The two pools (plus a margin) are left open: `fill` closes them.
    const M = 0.2, inPool = (x, z) => POOLS.some((p) => x > p.x0 - M && x < p.x1 + M && z > p.z0 - M && z < p.z1 + M);
    const ea = new T.Color('#bf8f58'), eb = new T.Color('#d0a46b');   // trodden dirt: tone drifts in soft patches, not tile by tile
    const tone = (x, z) => { const j = hash(x * 4.7 + z * 9.1), q = vn(x * 0.9, z * 0.9, 33); return [`#${ea.clone().lerp(eb, clamp(q * 1.3 - 0.15 + 0.16 * (j - 0.5))).getHexString()}`, 0.98 + 0.045 * hash(j * 31) - 0.07 * vn(x * 2.6, z * 2.6, 8)]; };
    const porchAt = (x, z) => PLAN.porches.find((p) => x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1);
    for (let i = 0; i < 80; i++) for (let k = 0; k < 68; k++) { const x = -5.7 + (i + 0.5) * 0.2, z = -3.5 + (k + 0.5) * 0.2; if (inPool(x, z)) continue; const [t, m] = tone(x, z); V.add(t, x, -0.4, z, 0.201, 0.4 + 0.008 * (hash(i * 3.1 + k * 7.7) - 0.5), 0.201, 0, m); }
    for (let x = -12.4; x < 17; x += 0.5) for (let z = -11; z < 17; z += 0.5) if (!(x > -5.9 && x < 10.5 && z > -3.7 && z < 10.3)) { const [t, m] = tone(x, z); V.add(t, x, -0.5, z, 0.502, 0.49 + 0.03 * hash(x * 9 + z), 0.502, 0, m * 0.96); }
    for (let x = -32; x < 36; x += 1.4) for (let z = -32; z < 36; z += 1.4) if (!(x > -12.4 && x < 16.6 && z > -11 && z < 16.6)) { const [t, m] = tone(x, z); V.add(t, x, -0.8, z, 1.41, 0.74 + 0.04 * hash(x * 9 + z), 1.41, 0, m * 0.9); }
    // old porch paving showing through the dust, column stumps and fallen drums on the column lines
    for (let x = B.x0 + 0.2; x < B.x1; x += 0.44) for (let z = B.z0 + 0.2; z < B.z1; z += 0.44) { const p = porchAt(x, z); if (!p || POOLS.some((q) => x > q.x0 - 0.42 && x < q.x1 + 0.42 && z > q.z0 - 0.42 && z < q.z1 + 0.42)) continue; const j = hash(x * 13.7 + z * 3.9); if (j < 0.3 + 0.35 * vn(x * 1.1, z * 1.1, 44) - 0.1) continue; V.add(pick(STONE, hash(j * 71)), x, -0.03, z, 0.415, 0.036 + 0.006 * hash(j * 11), 0.415, 0.06 * (hash(j * 5) - 0.5), 0.8 + 0.1 * hash(j * 17)); }
    const drum = (x, y, z, r, h, sd, lie = 0) => { const t = pick(PALE, hash(sd)); if (lie) { for (let i = 0; i < 4; i++) V.add(t, x, y + r * 0.18, z, h - 0.002 * i, r * 1.65 - 0.001 * i, r * 0.7, lie, 0.95, 0, i * Math.PI / 4); return; } for (let i = 0; i < 4; i++) V.add(t, x, y, z, 2 * r * (1 - 0.004 * i), h - 0.002 * i, 0.83 * r, i * Math.PI / 4 + 0.3 * hash(sd + 1), 0.96); };
    COLS.flat().forEach(([x, z], i) => { if (x > -0.9 && x < 1.6 && z < 0.2) return; const sd = i * 7.3 + 1, r = hash(sd); if (r < 0.14) return; drum(x, 0, z, 0.17, 0.05, sd + 4); drum(x, 0.05, z, 0.11, 0.07 + 0.42 * r * r, sd); if (r > 0.82) drum(x + 0.34 * (x < 2 ? -1 : 1), 0, z + 0.3, 0.12, 0.42, sd + 8, hash(sd + 2) * 3); });
    // loose stones everywhere outside the pools, rubble thickest round the box
    for (let i = 0; i < 2300; i++) { const x = -8 + 20 * hash(i * 1.31), z = -4 + 17 * hash(i * 2.71), s = 0.025 + 0.11 * hash(i * 5.3) ** 3; if (inPool(x, z) || (x > -1 && x < 1.7 && z > -0.6 && z < 0.2) || (x > C.x0 && x < C.x1 && z < cz + 0.4)) continue; V.add(pick(ROCK.concat(EARTHD), hash(i * 7.1)), x, -0.008, z, s * 1.3, s * (porchAt(x, z) ? 0.45 : 0.75), s, hash(i) * 3, 0.95); }
    // spoil heaps, baskets of earth, rope, planks, ladders, barrows, a hoist, low broken walls
    const heap = (K, x, z, r, h, sd, y = 0) => { for (let i = 0, n = Math.round(r * r * 260); i < n; i++) { const a = hash(sd + i * 1.7) * 6.283, q = Math.sqrt(hash(sd + i * 3.1)), top = h * (1 - q) * (0.85 + 0.3 * hash(sd + i)), s = 0.06 + 0.07 * hash(sd + i * 9); K.add(pick(hash(sd + i * 5) > 0.85 ? ROCK : EARTHD.concat(EARTH[1]), hash(i + sd)), x + Math.sin(a) * q * r, y - 0.02, z + Math.cos(a) * q * r * 0.85, s, top + s * 0.5, s, hash(i * 3 + sd) * 3, 0.98); } };
    for (const [x, z, r, h] of [[-4.4, -0.6, 0.8, 0.55], [-4.3, 2.9, 0.65, 0.42], [-4.5, 6.4, 0.9, 0.6], [8.9, -0.2, 0.75, 0.55], [8.8, 5.6, 0.85, 0.5], [0.0, 10.0, 1.0, 0.55], [4.6, 9.8, 0.8, 0.45], [7.9, 10.4, 0.9, 0.6], [-3.6, 10.2, 0.7, 0.4], [-2.55, -1.55, 0.6, 0.4], [4.95, -1.9, 0.6, 0.45]]) heap(V, x, z, r, h, x * 9 + z);
    const basket = (K, x, z, sd, y = 0, full = true) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 10; i++) { const a = (i + j * 0.5) / 10 * 6.283, r = 0.1 + j * 0.018; K.add(pick(['#b98a48', '#a8793c', '#c99a55'], hash(sd + i + j * 7)), x + r * Math.sin(a), y + j * 0.055, z + r * Math.cos(a), r * 0.68, 0.054, 0.035, a); } if (full) { K.add(EARTHD[0], x, y + 0.1, z, 0.21, 0.08, 0.21, 0.5); K.add(EARTHD[2], x + 0.02, y + 0.16, z - 0.01, 0.13, 0.05, 0.12, 0.2); } K.add('#8a6432', x, y + 0.24, z, 0.3, 0.018, 0.022, sd); };
    for (const [x, z] of [[-2.55, -0.15], [-2.3, 1.55], [-2.75, 3.9], [2.35, -1.35], [6.9, 1.1], [7.3, 4.6], [-0.9, 7.6], [3.9, 7.9], [-3.8, 0.9], [1.9, 2.55]]) basket(V, x, z, x * 3 + z);
    const coil = (x, z) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 14; i++) { const a = (i + j * 0.3) / 14 * 6.283, r = 0.15 - j * 0.028; V.add(pick(['#d9bd84', '#c9a96e'], hash(i + j)), x + r * Math.sin(a), j * 0.028, z + r * Math.cos(a), r * 0.5, 0.03, 0.032, a); } };
    coil(-2.45, 0.75); coil(7.2, 2.6); coil(2.1, 5.4);
    const planks = (x, z, ry, n, sd) => { for (let i = 0; i < n; i++) V.add(pick(WOOD, hash(sd + i)), x + Math.cos(ry) * (i % 3) * 0.17, Math.floor(i / 3) * 0.05, z - Math.sin(ry) * (i % 3) * 0.17, 0.15, 0.045, 1.5 + 0.3 * hash(sd + i * 3), ry + 0.06 * (hash(i + sd) - 0.5)); };
    planks(-2.9, 5.4, 0.1, 6, 1); planks(7.2, 6.4, -0.2, 5, 2); planks(1.4, 9.3, 1.5, 4, 3); planks(-2.9, -0.9, 0.7, 4, 4);
    const post = (x, z, h, sd, K = V, y = 0, rz = 0) => K.add(pick(WOOD, hash(sd)), x, y, z, 0.07, h, 0.07, 0, 1, rz);
    // hoist: two A frames, a beam, a rope and a basket
    for (const z of [3.0, 4.2]) for (const s of [-1, 1]) post(8.0 + s * 0.22, z, 1.55, z + s, V, 0, s * 0.29);
    V.add(WOOD[0], 8.0, 1.44, 3.6, 0.09, 0.09, 1.5); V.add('#d9bd84', 8.0, 0.5, 3.6, 0.02, 0.95, 0.02); basket(V, 8.0, 3.6, 3, 0.25);
    const barrow = (x, z, ry) => { const c = Math.cos(ry), s = Math.sin(ry), at = (u, w) => [x + u * c + w * s, z - u * s + w * c]; V.add(WOOD[1], x, 0.16, z, 0.42, 0.16, 0.52, ry); V.add(EARTHD[1], x, 0.3, z, 0.34, 0.08, 0.42, ry); V.add('#3a2a1c', ...[at(0, 0.34)[0], 0, at(0, 0.34)[1]], 0.07, 0.22, 0.22, ry); for (const u of [-0.17, 0.17]) { const [a, b] = at(u, -0.46); V.add(WOOD[2], a, 0.26, b, 0.04, 0.04, 0.42, ry); V.add(WOOD[2], ...[at(u, -0.2)[0], 0, at(u, -0.2)[1]], 0.05, 0.18, 0.05, ry); } };
    barrow(-2.8, 2.7, 0.5); barrow(7.4, 0.0, -2.2); barrow(2.4, 8.0, 1.9);
    const wall = (x0, z0, x1, z1, h, sd) => { const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0), n = Math.round(L / 0.24); for (let i = 0; i < n; i++) { const q = (i + 0.5) / n, top = h * (0.35 + 0.65 * vn(q * L * 1.3, sd, 61)); for (let y = 0, r = 0; y < top; y += 0.14, r++) V.add(pick(STONE, hash(sd + i * 3 + r * 7)), lerp(x0, x1, q), y, lerp(z0, z1, q), 0.2 + 0.02 * hash(i + r), 0.135, L / n - 0.006, ry, 0.88 + 0.14 * hash(sd + i + r)); } };
    wall(-4.9, -2.3, -4.9, 2.2, 0.7, 1); wall(-4.9, 5.0, -4.9, 9.2, 0.55, 2); wall(9.5, -1.8, 9.5, 2.0, 0.6, 3); wall(9.5, 5.4, 9.5, 9.6, 0.75, 4); wall(-4.6, 10.9, 0.8, 10.9, 0.45, 5); wall(2.6, 11.0, 8.6, 11.0, 0.5, 6); wall(-4.6, -2.6, -2.1, -2.6, 0.75, 7); wall(4.6, -2.7, 7.9, -2.7, 0.65, 8);
    // green scrub
    for (const [x, z, s] of [[-4.6, -1.7, 1], [-3.2, -2.2, 0.8], [4.5, -2.35, 0.9], [8.6, 1.9, 0.8], [-4.4, 8.6, 1], [8.9, 8.8, 0.9], [-2.0, 9.6, 0.7], [6.0, 9.2, 0.8]]) for (let i = 0; i < 26; i++) { const a = hash(i * 2.3 + x) * 6.283, r = 0.24 * s * hash(i * 4.9 + z), q = 0.06 + 0.07 * hash(i + x); V.add(pick(['#6f8a3e', '#86a04a', '#5c7634', '#9aaa58'], hash(i * 7 + z)), x + Math.sin(a) * r, 0.05 * hash(i) + 0.14 * s * (1 - r / (0.24 * s)) * hash(i * 3), z + Math.cos(a) * r, q, q, q, a); }

    // ---- the basins: lining walls, stone floor, rubble, broken rims (the same basin as the living pool, ruined)
    POOLS.forEach((p, n) => {
      const W = p.x1 - p.x0, D = p.z1 - p.z0, bh = 0.157;
      for (let r = 0; r < 7; r++) { const y = FLOOR + r * bh, m = 0.6 + 0.4 * (r / 6), st = () => pick(STONE, 0);
        for (const [len, put] of [[W + 0.24, (u, w, t, mm) => V.add(t, p.x0 - 0.12 + u, y, p.z0 - 0.08, w, bh - 0.008, 0.16, 0, mm)], [W + 0.24, (u, w, t, mm) => V.add(t, p.x0 - 0.12 + u, y, p.z1 + 0.08, w, bh - 0.008, 0.16, 0, mm * 0.9)], [D, (u, w, t, mm) => V.add(t, p.x0 - 0.08, y, p.z0 + u, 0.16, bh - 0.008, w, 0, mm * 1.02)], [D, (u, w, t, mm) => V.add(t, p.x1 + 0.08, y, p.z0 + u, 0.16, bh - 0.008, w, 0, mm * 0.96)]])
          for (let u = (r % 2) * -0.17, i = 0; u < len; u += 0.34, i++) { const a = Math.max(0, u), b = Math.min(len, u + 0.34); if (b - a < 0.05) continue; const j = hash(n * 77 + r * 13 + i * 3.7 + len + u); if (r === 6 && j < 0.16) continue; put((a + b) / 2, b - a - 0.008, pick(STONE, hash(j * 41)), m * (0.9 + 0.14 * hash(j * 7)) * (r < 2 && j > 0.6 ? 0.8 : 1)); } void st; }
      for (let x = p.x0 + 0.25; x < p.x1; x += 0.5) for (let z = p.z0 + 0.2; z < p.z1; z += 0.4) { const j = hash(x * 3.1 + z * 7.7); V.add(pick(['#a6926a', '#998661', '#b09c74', '#8f7d5a'], j), x, FLOOR - 0.16, z, 0.49, 0.16 + 0.012 * j, 0.39, 0, 0.9); }
      for (let i = 0; i < 46; i++) { const side = hash(i * 3.3 + n), x = i % 2 ? p.x0 + 0.12 + 0.35 * hash(i * 5 + n) : p.x1 - 0.12 - 0.35 * hash(i * 5 + n), z = p.z0 + 0.2 + (D - 0.4) * side, s = 0.06 + 0.17 * hash(i * 9 + n) ** 2; V.add(pick(ROCK, hash(i)), x, FLOOR, z, s * 1.3, s * 0.8, s, hash(i * 2) * 3, 0.9); }
      drum(p.x0 + 0.75, FLOOR, p.z0 + 1.5, 0.19, 0.5, n * 9 + 1, 0.6); drum(p.x1 - 0.6, FLOOR, p.z0 + 4.4, 0.17, 0.34, n * 9 + 2); drum(p.x1 - 0.8, FLOOR, p.z0 + 2.7, 0.16, 0.6, n * 9 + 3, 2.2);
      // rim: a ring of pale blocks, some missing or knocked askew: this draws the rectangle from above
      const rimB = (x, z, w, d, sd) => { const j = hash(sd); if (j < 0.09) return; V.add(pick(PALE, hash(sd + 1)), x, -0.1, z, w, 0.12 - (j < 0.2 ? 0.04 : 0), d, (j < 0.24 ? 0.16 : 0.025) * (hash(sd + 2) - 0.5), 1.02); };
      const nx = Math.round((W + 0.34) / 0.36), nz = Math.round(D / 0.36);
      for (let i = 0; i < nx; i++) for (const z of [p.z0 - 0.09, p.z1 + 0.09]) rimB(p.x0 - 0.17 + (i + 0.5) * (W + 0.34) / nx, z, (W + 0.34) / nx - 0.02, 0.2, n * 100 + i + z);
      for (let i = 0; i < nz; i++) for (const x of [p.x0 - 0.09, p.x1 + 0.09]) rimB(x, p.z0 + (i + 0.5) * D / nz, 0.2, D / nz - 0.02, n * 100 + i * 3 + x);
    });
    // silt and fallen stone along the edges, standing out of the little water left in each basin
    POOLS.forEach((p, n) => { for (const [ax, L, f] of [['x', p.x1 - p.x0, p.z0], ['x', p.x1 - p.x0, p.z1], ['z', p.z1 - p.z0, p.x0], ['z', p.z1 - p.z0, p.x1]]) for (let u = 0.12, i = 0; u < L - 0.1; u += 0.2, i++) { const j = hash(n * 50 + f * 7 + i * 3.3), d = 0.08 + 0.5 * vn(u * 1.3, f * 3 + n, 71) ** 2, inward = ax === 'x' ? (f === p.z0 ? 1 : -1) : (f === p.x0 ? 1 : -1); if (j < 0.12) continue;
      V.add(pick(['#b39a6c', '#a58d60', '#bca478'], j), ax === 'x' ? p.x0 + u : f + inward * d / 2, FLOOR, ax === 'x' ? f + inward * d / 2 : p.z0 + u, ax === 'x' ? 0.21 : d, 0.15 + 0.05 * j, ax === 'x' ? d : 0.21, 0, 0.95); } });
    V.done();

    // ---- what only shows while pool 1 is still buried: the trench spoil, a shovel stuck in it, a basket
    const trenchG = new T.Group(); grp.add(trenchG); const TK = kit(trenchG);
    // the pale dressed stones they have just struck, with a carved edge on the middle one
    const D0 = -TRENCH.depth; TK.add(PALE[2], 0.3, D0, 0.72, 0.66, 0.17, 0.46, 0.08, 1.08); TK.add(PALE[0], -0.27, D0, 0.68, 0.4, 0.12, 0.4, -0.05, 0.98); TK.add(PALE[1], 0.87, D0, 0.7, 0.4, 0.1, 0.42, 0.12, 0.96);
    TK.add('#c3a878', 0.3, D0 + 0.17, 0.87, 0.58, 0.006, 0.04, 0.08); TK.add('#8e7754', 0.42, D0 + 0.17, 0.72, 0.22, 0.007, 0.022, 0.7); TK.add('#8e7754', 0.55, D0 + 0.17, 0.62, 0.15, 0.007, 0.018, -0.5);
    for (let i = 0; i < 40; i++) { const x = TRENCH.x0 + 0.05 + (TRENCH.x1 - TRENCH.x0 - 0.1) * hash(i * 3.7), z = 0.4 + 1.0 * hash(i * 5.9), s = 0.03 + 0.05 * hash(i); if (x > -0.5 && x < 1.1 && z < 0.98) continue; TK.add(pick(ROCK.concat(PALE), hash(i * 7)), x, D0, z, s, s * 0.8, s, i); }
    // spoil on the trench lips, baskets, planks, pegged string and loose rubble toward the lens
    heap(TK, -0.86, 0.75, 0.3, 0.26, 5); heap(TK, 1.45, 0.9, 0.28, 0.2, 9); heap(TK, -0.34, 1.85, 0.3, 0.17, 13); heap(TK, 1.15, 2.55, 0.34, 0.2, 17);
    basket(TK, 0.93, 1.78, 2); basket(TK, -0.62, 2.55, 6, 0, false);
    for (let i = 0; i < 3; i++) TK.add(pick(WOOD, hash(i + 40)), -0.12 + i * 0.02, 0.004 * i, 1.68 + i * 0.13, 0.66, 0.04, 0.11, 0.14 + 0.04 * i);
    TK.add(WOOD[2], 0.42, 0.01, 2.6, 0.62, 0.035, 0.04, -0.5); TK.add('#7f8288', 0.69, 0.012, 2.75, 0.07, 0.045, 0.24, -0.5);
    for (const [x, z] of [[-0.68, 1.53], [1.28, 1.53], [-0.68, 0.2], [1.28, 0.2]]) TK.add(WOOD[1], x, 0, z, 0.045, 0.19, 0.045, 0.3);
    for (let i = 0; i < 260; i++) { const x = -1.6 + 3.8 * hash(i * 2.3), z = 1.5 + 2.6 * hash(i * 4.1), q = 0.02 + 0.075 * hash(i * 6.7) ** 3; TK.add(pick(ROCK.concat(EARTHD), hash(i * 8.9)), x, -0.006, z, q * 1.3, q * 0.7, q, i, 0.95); }
    post(-0.95, 0.66, 0.62, 3, TK, 0.1, 0.18); TK.add('#7f8288', -0.901, 0.05, 0.66, 0.13, 0.17, 0.03, 0, 1, 0.18); TK.add(WOOD[0], -1.005, 0.7, 0.66, 0.13, 0.035, 0.04, 0, 1, 0.18);
    // contact shadows under the two diggers
    for (const [x, , z] of BETHDIG.diggers) { TK.add('#a8763f', x, 0.001, z, 0.34, 0.008, 0.16); TK.add('#a8763f', x, 0.002, z, 0.24, 0.008, 0.24); }
    TK.done();
    // ladders: one down into each basin, once it is dug
    const ladders = POOLS.map((p, n) => { const g = new T.Group(); grp.add(g); const K = kit(g), x = n ? p.x0 + 0.3 : p.x1 - 0.3, z = n ? 1.7 : 4.9, s = n ? -1 : 1, lean = s * 0.3, H = 1.45;
      for (const dz of [-0.17, 0.17]) K.add(WOOD[3], x, FLOOR - 0.02, z + dz, 0.06, H, 0.055, 0, 1.08, -lean); for (let i = 1; i < 8; i++) { const q = i / 8 - 0.5; K.add(WOOD[1], x + q * H * Math.sin(lean), FLOOR - 0.02 + H / 2 + q * H * Math.cos(lean), z, 0.045, 0.04, 0.34); } K.done(); return g; });

    // ---- the earth over the two pools: columns that sink and crumble from the middle outward (closed form in cover)
    const fills = POOLS.map((p, n) => {
      const x0 = p.x0 - M, z0 = p.z0 - M, nx = Math.round((p.x1 - p.x0 + 2 * M) / 0.2), nz = Math.round((p.z1 - p.z0 + 2 * M) / 0.2), sx = (p.x1 - p.x0 + 2 * M) / nx, sz = (p.z1 - p.z0 + 2 * M) / nz, C0 = [];
      for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const x = x0 + (i + 0.5) * sx, z = z0 + (k + 0.5) * sz, [t, m] = tone(x, z), edge = x < p.x0 || x > p.x1 || z < p.z0 || z > p.z1;
        const q = clamp(Math.hypot((x - (p.x0 + p.x1) / 2) / 1.7, (z - (p.z0 + p.z1) / 2) / 3.6) / 1.35 + 0.3 * (vn(x * 1.7, z * 1.7, n + 20) - 0.5) + 0.06 * (hash(i * 9 + k) - 0.5));
        const trench = !n && x > TRENCH.x0 && x < TRENCH.x1 && z < TRENCH.z1;
        C0.push({ x, z, t, m, edge, delay: 0.66 * q, trench, top: trench ? -TRENCH.depth - 0.02 * hash(i + k * 3) : 0.025 + 0.008 * (hash(i * 3.1 + k * 7.7) - 0.5) }); }
      const im = new T.InstancedMesh(geo, mat(), C0.length); im.frustumCulled = false; grp.add(im);
      C0.forEach((c, i) => { _c.set(c.t).multiplyScalar(c.trench ? c.m * 0.6 : c.m); if (shadowed(c.x, 0.03, c.z)) { _c.r *= 0.6; _c.g *= 0.6; _c.b *= 0.7; } im.setColorAt(i, _c); });
      const o = new T.Object3D(); let cur = null;
      return { set(cover) {
        const prog = 1 - clamp(cover); if (prog === cur) return; cur = prog; im.visible = prog < 0.9999; if (!im.visible) return;
        C0.forEach((c, i) => { const k = clamp((prog - c.delay) / 0.3), e = k * k * (1.6 - 0.6 * k), foot = c.edge ? -0.5 : FLOOR - 0.02, end = c.edge ? -0.17 : FLOOR + 0.02, top = lerp(c.top, end, e), h = Math.max(0.01, top - foot), crumble = Math.sin(Math.PI * k), gone = k >= 1;
          o.position.set(c.x + 0.05 * crumble * (hash(i * 1.3) - 0.5), G + foot + h / 2, c.z + 0.05 * crumble * (hash(i * 2.9) - 0.5)); o.rotation.set(0.35 * crumble * (hash(i * 5.1) - 0.5), 0, 0.35 * crumble * (hash(i * 7.3) - 0.5)); o.scale.set(sx * (1 - 0.3 * k) + 0.001, h, sz * (1 - 0.3 * k) + 0.001); if (gone) o.scale.setScalar(0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
        im.instanceMatrix.needsUpdate = true;
      } };
    });
    const soft = canvasTex(64, 64, (c, w, h) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const sprite = (color, add) => { const s = new T.Sprite(new T.SpriteMaterial({ map: soft, color, transparent: true, depthWrite: false, fog: false, opacity: 0, blending: add ? T.AdditiveBlending : T.NormalBlending })); s.renderOrder = 6; grp.add(s); return s; };
    const dust = POOLS.map(() => Array.from({ length: 22 }, () => sprite('#e4c592')));
    const star = canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 12); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); c.fillStyle = '#fff'; for (const [a, b] of [[30, 2], [2, 30]]) { c.beginPath(); c.moveTo(32 - a, 32); c.lineTo(32, 32 - b); c.lineTo(32 + a, 32); c.lineTo(32, 32 + b); c.fill(); } });
    const glint = sprite('#fff6c8', true); glint.material.map = star; glint.position.set(0.48, G - 0.12, 0.74);
    // ---- a little green water in the bottom
    const waterT = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#1c6258'; c.fillRect(0, 0, w, h); for (let i = 0; i < 170; i++) { const x = hash(i * 3.1) * w, y = hash(i * 7.7) * h, l = 8 + 30 * hash(i); c.fillStyle = hash(i * 5) > 0.8 ? 'rgba(190,240,205,.75)' : hash(i * 9) > 0.5 ? 'rgba(70,150,116,.7)' : 'rgba(18,70,60,.6)'; for (const ox of [-w, 0]) c.fillRect(Math.round((x + ox) / 4) * 4 + w * (x + ox < -l ? 1 : 0), Math.round(y / 4) * 4, l, 4); } });
    waterT.wrapS = waterT.wrapT = T.RepeatWrapping;
    const waterM = new T.MeshBasicMaterial({ map: waterT, fog: false, transparent: true, opacity: 0.93, depthWrite: false }); mats.push(waterM);
    for (const p of POOLS) { const w = new T.Mesh(new T.PlaneGeometry(p.x1 - p.x0, p.z1 - p.z0).rotateX(-Math.PI / 2), waterM); w.position.set((p.x0 + p.x1) / 2, G + FLOOR + 0.13, (p.z0 + p.z1) / 2); w.renderOrder = 1; grp.add(w); }

    // ---- the wall between the pools catching the light
    const wx0 = PLAN.pool1.x1, wx1 = PLAN.pool2.x0, wz = (PLAN.pool1.z0 + PLAN.pool1.z1) / 2, wl = PLAN.pool1.z1 - PLAN.pool1.z0 + 0.3;
    const lit = (color, add = true) => new T.MeshBasicMaterial({ color, map: null, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: add ? T.AdditiveBlending : T.NormalBlending, side: T.DoubleSide });
    const topM = lit('#ffb60f', false), faceM = lit('#ffb12c'), lipM = lit('#ffe27a', false), wallG = new T.Group(); grp.add(wallG);
    const quad = (m, w, h, x, y, z, rx = 0, ry = 0) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), m); q.position.set(x, G + y, z); q.rotation.set(rx, ry, 0, 'YXZ'); q.renderOrder = 3; wallG.add(q); return q; };
    quad(topM, wx1 - wx0, wl, (wx0 + wx1) / 2, 0.07, wz, -Math.PI / 2);
    for (const [x, s] of [[wx0 + 0.012, 1], [wx1 - 0.012, -1]]) { quad(faceM, wl - 0.3, -FLOOR - 0.12, x, FLOOR / 2 - 0.05, wz, 0, s * Math.PI / 2); const lip = new T.Mesh(new T.BoxGeometry(0.11, 0.05, wl), lipM); lip.position.set(x - s * 0.1, G + 0.055, wz); wallG.add(lip); }
    const shine = Array.from({ length: 6 }, () => sprite('#fff0b0', true));

    return { frame(k2, n, MM, t) {
      const gold = 1 - clamp(MM.key ?? 1), cover = [clamp(MM.cover1 ?? 1), clamp(MM.cover2 ?? 1)], wall = clamp(MM.wall ?? 0);
      goldDome.material.opacity = gold; goldDome.visible = gold > 0.001;
      for (const m of mats) m.color.setRGB(lerp(1, 1.04, gold), lerp(1, 0.88, gold), lerp(1, 0.68, gold));
      fills.forEach((f, i) => f.set(cover[i]));
      // ladders rise into place as the basin opens; the trench things sink with pool 1's earth
      ladders.forEach((g, i) => { const k = ss(0.4, 0.1, cover[i]); g.visible = k > 0.01; g.position.y = (1 - outBack(k, 1.4)) * -1.2; });
      const tk = ss(0.55, 0.95, cover[0]); trenchG.visible = tk > 0.01; trenchG.position.y = (1 - tk) * -0.6;
      dust.forEach((D, i) => { const p = POOLS[i], prog = 1 - cover[i], a = Math.sin(Math.PI * clamp(prog / 0.98)), r = clamp(prog / 0.85);
        D.forEach((s, j) => { s.visible = a > 0.02; if (!s.visible) return; const ang = j / D.length * 6.283 + hash(j + i) * 0.4, u = (hash(j * 3 + i) + t * 0.35) % 1; s.position.set((p.x0 + p.x1) / 2 + Math.sin(ang) * (p.x1 - p.x0) / 2 * r, G + 0.05 + 0.4 * u, (p.z0 + p.z1) / 2 + Math.cos(ang) * (p.z1 - p.z0) / 2 * r); s.scale.setScalar(0.35 + 0.6 * u); s.material.opacity = 0.5 * a * Math.sin(Math.PI * u); }); });
      const gl = ss(0.9, 1, cover[0]); glint.visible = gl > 0.01; glint.material.opacity = gl * (0.85 + 0.15 * Math.sin(t * 5.2)); glint.scale.setScalar(0.36 + 0.07 * Math.sin(t * 7.1));
      waterT.offset.set((t * 0.008) % 1, (t * 0.017) % 1);
      wallG.visible = wall > 0.001; const br = 1 + 0.08 * Math.sin(t * 3.1); topM.opacity = 0.55 * wall * br; faceM.opacity = 0.5 * wall * br; lipM.opacity = wall;
      shine.forEach((s, j) => { const u = (t * 0.45 + j / 6) % 1; s.visible = wall > 0.01; s.position.set((wx0 + wx1) / 2 + (j % 2 ? 0.55 : -0.55), G + 0.12, p0z(j)); s.scale.setScalar(0.3 + 0.35 * Math.sin(Math.PI * u)); s.material.opacity = 0.8 * wall * Math.sin(Math.PI * u); });
    } };
  }
  return { makeBethesdaDig };
}
const p0z = (j) => PLAN.pool1.z0 + (j + 0.5) / 6 * (PLAN.pool1.z1 - PLAN.pool1.z0);

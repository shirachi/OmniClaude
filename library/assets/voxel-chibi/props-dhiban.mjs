// @reel stone-broke-pieces
// props-dhiban.mjs: the black stone, its wet paper copy, flag tags, steam, smoke, water, dust cloud and paper roll (browser, engine3d).
// Shared shape (letters, cracks, scraps): dhiban-shape.mjs. Proof: reels/_sbp_stone.
// Contract: name(K, { light: W.cardLight }) -> { obj, set({ pos, ry, rx, rz, s, show, ... }) }. set() is pure: call it every frame with everything.
// Sizes chibi metres, ground y -0.8. All points (pos, grip, from, to, items[].pos) are in the same stage space. f = frame (drives flaps, drips, puffs).
//
//   stele     0.72 x 1.08 x 0.2, pos = base centre, marks on the +z face.
//             set({ pos, ry, s, f, glint, glow, rows: [a, b], crack, burst, slide, join: [9], scatter: [dx, dy, dz], seams })
//             glint 0..1 light band runs down the rows (0 and 1 = off) | glow 0..1 gold marks | rows: only rows a..b (0 = top, 11 = bottom) light gold (glow sets how much, default 1)
//             crack 0..1 bright crack grows top to bottom | burst 0..1 nine pieces fall and settle | slide 0..1 two resting pieces (1, 2) slip lower
//             join[i] 0..1 piece i flies from its resting place home (overrides burst); seams stay after | scatter moves the resting pile.  STELE_REST = resting places.
//   sheet     0.68 x 0.94 wet paper. pos = the STELE's pos (it lines up with the stone face by itself).
//             { mode: 'press', on: 0..1 (hangs in front -> flat, top first), soak: 0..1 }
//             { mode: 'peel', k: 0..1 (right edge first), grip: [x,y,z] fist, f, soak }          taut, curled at the peel line, drips
//             { mode: 'fly', grip, wind: [x,y,z], f, soak }                                      held at grip, streams and flaps
//             { mode: 'scraps', items: [7 x { pos, rot: [rx,ry,rz], crumple, glow }], join: [7], glow, soak }  items.pos = scrap centre; join 1 = home in the sheet
//             scrapHome(i) = that home, local to the sheet's pos.
//   flagTag   { country: 'france' | 'prussia' | 'britain' }  set({ pos (foot of the pin), pop: 0..1, f, ry })          0.2 x 0.13 flag, 0.27 tall
//   steamWall set({ pos (ground middle), f, k: 0..1, w: 1.5, h: 1.2 })
//   smokeDrift set({ pos (middle of the band), f, k: 0..1, w: 1.8 })
//   waterPour set({ from (jar mouth), to (hit point), f, k: 0..1 flow, jar: true, tilt: 0..1 })
//   shoutPuff set({ pos (middle), k: 0..1 size, f, cam })   comic dust cloud 0.9 m across
//   paperRoll set({ pos (middle), ry, rz })                  0.36 long, lies along x
import { STONE, inStone, MARKS, PIECES, pieceOf, PAPER, SCRAPS, scrapOf } from './dhiban-shape.mjs';

const G = -0.8, INK = '#140d0a', PI = Math.PI;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const outBack = (k, o = 1.6) => { const t = clamp(k) - 1; return 1 + (o + 1) * t * t * t + o * t * t; };
const fract = (x) => x - Math.floor(x);
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); return show; }

// ---- voxel boxes ---------------------------------------------------------------------------------------------------------
const FACES = [[[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], 0.8], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], 0.8], [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], 1.35],
  [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 0.65], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 1], [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], 0.85]];
/** merged boxes [cx, cy, cz, w, h, d, '#colour', rz?] (all centres); grow = metres added on every side; skip(box, face) */
function boxGeo(T, list, { grow = 0, skip = null } = {}) {
  const P = [], C = [], I = [], c = new T.Color(); let v = 0;
  list.forEach(([x, y, z, w, h, d, col, rz = 0], bi) => { c.set(col ?? '#ffffff'); const cs = Math.cos(rz), sn = Math.sin(rz); FACES.forEach(([, q, sh], fi) => { if (skip?.(bi, fi)) return;
    for (const [a, b, e] of q) { const px = (a - 0.5) * (w + 2 * grow), py = (b - 0.5) * (h + 2 * grow); P.push(x + px * cs - py * sn, y + px * sn + py * cs, z + (e - 0.5) * (d + 2 * grow)); C.push(c.r * sh, c.g * sh, c.b * sh); } I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; }); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
/** materials that follow the characters' light */
function maker(K, light, outline = 0.008) {
  const T = K.T, mat = new T.MeshBasicMaterial({ vertexColors: true, fog: false }), ink = new T.MeshBasicMaterial({ color: INK, side: T.BackSide, fog: false }); if (light) mat.color = light; else mat.color.setScalar(0.82);
  const part = (par, list, { skip = null, line = true } = {}) => { const m = new T.Mesh(boxGeo(T, list, { skip }), mat); m.castShadow = true; par.add(m); if (line && outline) par.add(new T.Mesh(boxGeo(T, list, { grow: outline, skip }), ink)); return m; };
  const grp = (par, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); par.add(o); return o; };
  return { T, mat, ink, part, grp };
}
/** material whose colour = base x light (lift 0..1 pulls the light toward white), re-read just before drawing so call order never matters */
function litMat(T, mesh, light, { base = '#ffffff', lift = 0, lv = 1 } = {}) {
  const c = new T.Color(base), white = new T.Color(1, 1, 1), tmp = new T.Color(); mesh.userData.base = c.clone(); mesh.userData.emit = new T.Color(0, 0, 0);
  mesh.onBeforeRender = () => { tmp.copy(light ?? tmp.setScalar(0.82)).lerp(white, lift).multiplyScalar(lv); mesh.material.color.copy(mesh.userData.base).multiply(tmp).add(mesh.userData.emit); };
  return mesh;
}
const canvasOf = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
const texOf = (T, cv) => { const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
function softTex(T, stops = [[0, 1], [0.35, 0.8], [0.7, 0.3], [1, 0]]) {
  const cv = canvasOf(128, 128), c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 63); for (const [o, a] of stops) g.addColorStop(o, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return texOf(T, cv);
}
const contact = (T, par, w, d, a) => { const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: softTex(T), color: '#05030a', transparent: true, opacity: a, depthWrite: false, fog: false })); m.position.y = 0.006; par.add(m); return m; };
const sprite = (T, par, map, color, additive = false) => { const s = new T.Sprite(new T.SpriteMaterial({ map, color, transparent: true, depthWrite: false, fog: false, blending: additive ? T.AdditiveBlending : T.NormalBlending })); par.add(s); return s; };

// ---- the black stone -----------------------------------------------------------------------------------------------------
const U = STONE.U, NX = STONE.NX, NY = STONE.NY, ND = Math.round(STONE.D / U), FZ = STONE.D / 2;
const cellX = (i) => -STONE.W / 2 + (i + 0.5) * U, cellY = (j) => (j + 0.5) * U;
const CELL = (i, j) => (i < 0 || j < 0 || i >= NX || j >= NY || !inStone(cellX(i), cellY(j)) ? -1 : pieceOf(cellX(i), cellY(j)));
const CENTRE = PIECES.map((_, p) => { let x = 0, y = 0, n = 0; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) if (CELL(i, j) === p) { x += cellX(i); y += cellY(j); n++; } return [x / n, y / n]; });
/** resting place of each piece after the burst, relative to the stone's pos: [x, z, rx, ry, rz, propped height] */
export const STELE_REST = [[0.0, 0.1, -1.0, 0.1, 0.16, 0.03], [-0.34, -0.06, -0.55, 0.35, 0.7, 0.24], [0.32, -0.1, -0.6, -0.3, -0.85, 0.27], [0.47, 0.16, -1.2, 0.2, 1.3, 0.02], [-0.47, 0.2, -1.15, -0.2, -0.5, 0.01],
  [-0.3, 0.42, -1.3, 0.3, 0.9, 0], [0.04, 0.5, -1.35, -0.1, -0.3, 0], [0.33, 0.4, -1.25, 0.15, 0.55, 0], [0.46, 0.62, -1.45, -0.4, -1.1, 0]];

export function stele(K, { light = null } = {}) {
  const { T, part, grp } = maker(K, light, 0.008), g = new T.Group(); K.stage.add(g);
  const TONE = ['#1f2029', '#1b1c24', '#24252f', '#181920', '#22242d'];
  const pieces = PIECES.map((_, p) => {
    const [cx, cy] = CENTRE[p], o = grp(g, cx, cy, 0), L = [], H = [], pts = [];
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { if (CELL(i, j) !== p) continue; for (let k = 0; k < ND; k++) {
      const hid = [CELL(i + 1, j) === p, CELL(i - 1, j) === p, CELL(i, j + 1) === p, CELL(i, j - 1) === p, k < ND - 1, k > 0]; if (hid.every(Boolean)) continue;
      const r = hash(i * 7.31 + j * 13.17 + k * 3.7), blot = hash(Math.floor(i / 3) * 5.3 + Math.floor((j + i) / 4) * 11.9 + k); const x = cellX(i) - cx, y = cellY(j) - cy, z = -FZ + (k + 0.5) * U;
      L.push([x, y, z, U + 0.0004, U + 0.0004, U + 0.0004, r > 0.94 ? '#30333f' : TONE[Math.floor((blot * 0.7 + r * 0.3) * 4.999)]]); H.push(hid); pts.push([x, y, z]); } }
    part(o, L, { skip: (b, fc) => H[b][fc] });
    // incised strokes: dark cut above, pale stroke in it; one mesh per row so rows can light
    const rows = [];
    for (let r = 0; r < 12; r++) { const ms = MARKS.filter((m) => m.row === r && pieceOf(m.x, m.y) === p); if (!ms.length) continue;
      o.add(new T.Mesh(boxGeo(T, ms.map((m) => [m.x - cx - 0.004, m.y - cy + 0.004, FZ + 0.0012, m.w + 0.003, m.h, 0.002, '#08080c', m.a])), new T.MeshBasicMaterial({ vertexColors: true, fog: false })));
      const mesh = new T.Mesh(boxGeo(T, ms.map((m) => [m.x - cx, m.y - cy, FZ + 0.003, m.w + 0.001, m.h, 0.003, '#ffffff', m.a])), new T.MeshBasicMaterial({ fog: false })); litMat(T, mesh, light, { base: '#8d91a6' }); o.add(mesh);
      rows.push({ r, y: ms.reduce((a, m) => a + m.y, 0) / ms.length, mesh }); }
    // border segments of this piece (towards a higher piece index, so each crack is drawn once)
    const segs = [];
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { if (CELL(i, j) !== p) continue;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = CELL(i + di, j + dj); if (q <= p) continue; segs.push({ x: cellX(i) + di * U / 2 - cx, y: cellY(j) + dj * U / 2 - cy, Y: cellY(j) + dj * U / 2, v: !!di, q }); } }
    segs.sort((a, b) => b.Y - a.Y);
    const bar = (wid, len, z, id) => segs.map((s) => [s.x + (hash(s.x * 91 + s.y * 57 + id) - 0.5) * 0.008, s.y + (hash(s.x * 37 + s.y * 83 + id) - 0.5) * 0.008, z, s.v ? wid : U + len, s.v ? U + len : wid, 0.002, '#ffffff']);
    const mk = (wid, len, z, mo) => { const m = new T.Mesh(boxGeo(T, bar(wid, len, z, 1)), new T.MeshBasicMaterial({ fog: false, ...mo })); m.visible = false; o.add(m); return m; };
    const hot = mk(0.011, 0.008, FZ + 0.0062, {}), halo = mk(0.028, 0.014, FZ + 0.0056, { transparent: true, opacity: 0.18, blending: T.AdditiveBlending, depthWrite: false }), seam = mk(0.007, 0.004, FZ + 0.0048, {});
    hot.material.color.set('#fff0c0').multiplyScalar(1.12); halo.material.color.set('#ffb040'); litMat(T, seam, light, { base: '#5a5d6e' });
    // resting transform, set down exactly on the ground
    const [rx, rz, ax, ay, az, prop] = STELE_REST[p], q = new T.Quaternion().setFromEuler(new T.Euler(ax, ay, az, 'YXZ')), v = new T.Vector3(); let low = 1e9; for (const t of pts) low = Math.min(low, v.set(...t).applyQuaternion(q).y);
    return { o, home: new T.Vector3(cx, cy, 0), q, rest: new T.Vector3(rx, -low + U * 0.5, rz), prop, rows, segs, hot, halo, seam };
  });
  const sweep = sprite(T, g, softTex(T), '#b8c8ff', true);
  contact(T, g, 1.15, 0.6, 0.75);
  const one = new T.Quaternion(), gold = new T.Color('#ffbd3a'), white = new T.Color('#e8eeff'), rest = new T.Vector3(), hover = new T.Vector3();
  return { obj: g, set(o = {}) {
    if (!place(g, o)) return this;
    const { glint = 0, glow = 0, rows = null, crack = 0, burst = 0, slide = 0, join = null, scatter = [0, 0, 0], seams = false } = o;
    const gy = lerp(STONE.H + 0.14, -0.1, clamp(glint)), gOn = glint > 0 && glint < 1;
    sweep.visible = gOn && !join && burst <= 0; if (sweep.visible) { sweep.position.set(0, gy, FZ + 0.05); sweep.scale.set(0.95, 0.19, 1); sweep.material.opacity = 0.34 * ss(0, 0.1, glint) * (1 - ss(0.9, 1, glint)); }
    const ks = pieces.map((_, i) => (join ? clamp(join[i] ?? 0) : 1));
    pieces.forEach((P, i) => {
      const sl = ss(i === 2 ? 0.2 : 0, i === 2 ? 1 : 0.8, clamp(slide));
      rest.copy(P.rest); rest.x += scatter[0] + (i === 1 ? -0.06 : i === 2 ? 0.06 : 0) * sl; rest.y += scatter[1] + P.prop * (1 - sl); rest.z += scatter[2] + (P.prop ? 0.07 * sl : 0);
      if (join) {
        const k = ks[i], a = ss(0, 0.78, k), b = clamp((k - 0.74) / 0.26);
        hover.copy(P.home); hover.z += 0.2;
        P.o.position.lerpVectors(rest, hover, a); P.o.position.y += Math.sin(PI * a) * (0.28 + 0.1 * hash(i));
        if (b > 0) P.o.position.lerpVectors(hover, P.home, outBack(b, 2.2));
        P.o.quaternion.copy(P.q).slerp(one, a);
      } else if (burst > 0) {
        const d = hash(i * 5.1) * 0.16, t = clamp((burst - d) / (0.84 - 0.0)), u = clamp(t / 0.82), h = ss(0, 1, u) * 0.65 + u * 0.35;
        P.o.position.lerpVectors(P.home, rest, h); P.o.position.y = lerp(P.home.y, rest.y, u * u) + Math.sin(PI * clamp(u * 1.4)) * 0.09 * (0.4 + hash(i + 2)) * (1 - u * u);
        if (t > 0.82) { const b = (t - 0.82) / 0.18; P.o.position.y += Math.sin(PI * b) * 0.035 * (1 - b * 0.5); }
        P.o.quaternion.copy(one).slerp(P.q, ss(0, 1, u));
        const gap = ss(0, 0.12, burst) * (1 - u); P.o.position.x += (P.home.x) * 0.16 * gap; P.o.position.z += 0.03 * hash(i + 9) * gap;
      } else { P.o.position.copy(P.home); P.o.quaternion.copy(one); }
      for (const R of P.rows) {
        const w = gOn ? Math.exp(-(((R.y - gy) / 0.065) ** 2)) : 0, on = rows ? (R.r >= rows[0] && R.r <= rows[1] ? (o.glow ?? 1) : 0) : glow, m = R.mesh;
        m.userData.base.set('#8d91a6').multiplyScalar(1 - clamp(on)); m.userData.emit.copy(gold).multiplyScalar(1.35 * clamp(on));
        m.userData.emit.r += white.r * w * 1.25; m.userData.emit.g += white.g * w * 1.25; m.userData.emit.b += white.b * w * 1.25;
      }
    });
    // cracks and seams
    const front = STONE.H + 0.02 - clamp(crack) * (STONE.H + 0.06);
    pieces.forEach((P, i) => {
      const n = P.segs.filter((s) => s.Y >= front).length, hotOn = crack > 0 && burst < 0.3 && !join && n > 0;
      for (const m of [P.hot, P.halo]) { m.visible = hotOn; if (hotOn) m.geometry.setDrawRange(0, n * 36); }
      P.halo.material.opacity = 0.18 * (1 - clamp(burst / 0.3));
      // seam only where both neighbours are home
      const done = seams || (join && ks[i] > 0.995); P.seam.visible = !!done && P.segs.length > 0;
      if (P.seam.visible) { let m = 0; if (!join) m = P.segs.length; else while (m < P.segs.length && ks[P.segs[m].q] > 0.995) m++; P.seam.geometry.setDrawRange(0, m * 36); }
    });
    return this;
  } };
}

// ---- the wet paper copy --------------------------------------------------------------------------------------------------
const PW = PAPER.w, PH = PAPER.h, PY = PAPER.y0, PU = PAPER.U, CW = 680, CH = 940, PZ = FZ + 0.012;
const px = (x) => (x + PW / 2) / PW * CW, py = (y) => (1 - (y - PY) / PH) * CH;
function paperBase(c) {
  c.fillStyle = '#fff7e4'; c.fillRect(0, 0, CW, CH);
  for (let i = 0; i < 90; i++) { const x = hash(i * 3.1) * CW, y = hash(i * 7.7 + 1) * CH, r = 25 + 80 * hash(i + 4), g = c.createRadialGradient(x, y, 0, x, y, r); const col = i % 3 ? '196,190,176' : '255,255,255'; g.addColorStop(0, `rgba(${col},${i % 3 ? 0.16 : 0.5})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const x = hash(i * 11.3) * CW, y = hash(i * 5.9 + 2) * CH; c.strokeStyle = 'rgba(170,164,150,0.22)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 30 * (hash(i) - 0.5), y + 60, x + 50 * (hash(i + 1) - 0.5), y + 90 + 80 * hash(i + 2)); c.stroke(); }
}
function strokes(c, fn) { for (const m of MARKS) { c.save(); c.translate(px(m.x), py(m.y)); c.rotate(-m.a); fn(c, m, m.w / PW * CW, m.h / PH * CH); c.restore(); } }
/** paper face with the marks soaked through by `soak` (row by row from the top) */
function drawPaper(c, soak) {
  paperBase(c);
  strokes(c, (c2, m, w, h) => { const a = clamp(soak * 1.6 - m.row / 12 * 0.6); if (a <= 0) return; c2.globalAlpha = a;
    c2.fillStyle = '#ffffff'; c2.fillRect(-w * 0.75 + 5, -h / 2 + 5, w * 1.5, h); c2.shadowColor = 'rgba(110,104,100,0.9)'; c2.shadowBlur = 7; c2.fillStyle = '#a9a196'; c2.fillRect(-w * 0.75, -h / 2, w * 1.5, h); });
  c.strokeStyle = '#8c7f6c'; c.lineWidth = 9; c.strokeRect(2, 2, CW - 4, CH - 4);
}
const goldMarks = (c) => { c.clearRect(0, 0, CW, CH); strokes(c, (c2, m, w, h) => { c2.shadowColor = '#e07800'; c2.shadowBlur = 18; c2.fillStyle = '#c87400'; c2.fillRect(-w, -h / 2 - 2, w * 2, h + 4); c2.shadowBlur = 0; c2.fillStyle = '#ffb414'; c2.fillRect(-w * 0.45, -h / 2 + 2, w * 0.9, h - 4); }); };

const SNX = Math.round(PW / PU), SNY = Math.round(PH / PU);
const SCELL = (i, j) => (i < 0 || j < 0 || i >= SNX || j >= SNY ? -1 : scrapOf(-PW / 2 + (i + 0.5) * PU, PY + (j + 0.5) * PU));
/** torn-edge jitter shared by neighbours, so the seven scraps fit exactly */
const corner = (i, j) => { const e = i === 0 || i === SNX, t = j === 0 || j === SNY; return [-PW / 2 + i * PU + (e ? 0 : (hash(i * 9.7 + j * 31.3) - 0.5) * 0.016), PY + j * PU + (t ? 0 : (hash(i * 47.9 + j * 5.3) - 0.5) * 0.016)]; };
const SC = SCRAPS.map((_, n) => { let x = 0, y = 0, c = 0; for (let i = 0; i < SNX; i++) for (let j = 0; j < SNY; j++) if (SCELL(i, j) === n) { x += -PW / 2 + (i + 0.5) * PU; y += PY + (j + 0.5) * PU; c++; } return [x / c, y / c]; });
export const scrapHome = (i) => [SC[i][0], SC[i][1], PZ];
const SCATTER = [[-0.5, 0.75], [0.48, 0.82], [-0.62, 0.36], [0.6, 0.42], [-0.05, 1.22], [-0.45, 0.02], [0.45, 0.05]];

export function sheet(K, { light = null } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g);
  const cv = canvasOf(CW, CH), cx = cv.getContext('2d'), tex = texOf(T, cv), gcv = canvasOf(CW, CH); goldMarks(gcv.getContext('2d')); const gtex = texOf(T, gcv);
  let cur = -1; const soakTo = (s) => { const k = Math.round(clamp(s) * 60); if (k !== cur) { cur = k; drawPaper(cx, k / 60); tex.needsUpdate = true; } };
  const front = () => new T.MeshBasicMaterial({ map: tex, vertexColors: true, side: T.DoubleSide, fog: false, transparent: true, alphaTest: 0.5 });
  const setArr = (geo, name, arr) => { geo.attributes[name].array.set(arr); geo.attributes[name].needsUpdate = true; };
  // --- whole sheet: a bendable grid ---
  const MX = 34, MY = 36, base = new T.PlaneGeometry(1, 1, MX, MY), N = base.attributes.position.count, uv = base.attributes.uv.array, pos = new Float32Array(N * 3), col = new Float32Array(N * 3).fill(1);
  base.setAttribute('color', new T.Float32BufferAttribute(col.slice(), 3));
  const whole = litMat(T, new T.Mesh(base, front()), light, { lift: 0.75, lv: 0.97 }); whole.frustumCulled = false; whole.castShadow = false; g.add(whole);
  const rimGeo = new T.BufferGeometry(), ring = []; for (let i = 0; i < MX; i++) ring.push(i); for (let j = 0; j < MY; j++) ring.push(j * (MX + 1) + MX); for (let i = MX; i > 0; i--) ring.push(MY * (MX + 1) + i); for (let j = MY; j > 0; j--) ring.push(j * (MX + 1));
  const rimIdx = []; for (let k = 0; k < ring.length; k++) { const a = 2 * k, b = 2 * ((k + 1) % ring.length); rimIdx.push(a, b, b + 1, a, b + 1, a + 1); }
  rimGeo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(ring.length * 6), 3)); rimGeo.setIndex(rimIdx);
  const rim = new T.Mesh(rimGeo, new T.MeshBasicMaterial({ color: '#4a3c30', side: T.DoubleSide, fog: false })); rim.frustumCulled = false; g.add(rim);
  // --- drops ---
  const dgeo = new T.SphereGeometry(1, 8, 6), dmat = new T.MeshBasicMaterial({ color: '#cfe6ff', fog: false }), drops = Array.from({ length: 34 }, () => { const m = new T.Mesh(dgeo, dmat); m.visible = false; g.add(m); return m; });
  // --- seven scraps ---
  const scraps = SC.map(([cxm, cym], n) => {
    const o = new T.Group(); g.add(o); const P = [], UV = [], E = [], A = (i, j) => { const [x, y] = corner(i, j); P.push([x - cxm, y - cym, 0]); UV.push((x + PW / 2) / PW, (y - PY) / PH); };
    for (let i = 0; i < SNX; i++) for (let j = 0; j < SNY; j++) { if (SCELL(i, j) !== n) continue; A(i, j); A(i + 1, j); A(i + 1, j + 1); A(i, j); A(i + 1, j + 1); A(i, j + 1);
      for (const [di, dj, a, b] of [[1, 0, [1, 0], [1, 1]], [-1, 0, [0, 1], [0, 0]], [0, 1, [1, 1], [0, 1]], [0, -1, [0, 0], [1, 0]]]) { if (SCELL(i + di, j + dj) === n) continue;
        const p0 = corner(i + a[0], j + a[1]), p1 = corner(i + b[0], j + b[1]), w = 0.0055, q = [p0, p1, [p1[0] - di * w, p1[1] - dj * w], [p0[0] - di * w, p0[1] - dj * w]].map(([x, y]) => [x - cxm, y - cym, 0.0015]); E.push(q[0], q[1], q[2], q[0], q[2], q[3]); } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(P.length * 3), 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); geo.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(P.length * 3), 3));
    const mesh = litMat(T, new T.Mesh(geo, front()), light, { lift: 0.75, lv: 0.97 }); o.add(mesh);
    const eg = new T.BufferGeometry(); eg.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(E.length * 3), 3)); const edge = new T.Mesh(eg, new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false })); litMat(T, edge, light, { base: '#8f806a', lift: 0.5 }); o.add(edge);
    const gm = new T.Mesh(geo, new T.MeshBasicMaterial({ map: gtex, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide })); gm.position.z = 0.003; o.add(gm);
    const halo = sprite(T, o, softTex(T), '#ffab2a', true);
    for (const m of [mesh, edge, gm]) m.frustumCulled = false;
    return { o, P, E, geo, mesh, eg, gm, halo, key: -1 };
  });
  /** paper crumple: shrink in the plane, sharp folds out of it */
  const tri = (x) => Math.abs(fract(x) - 0.5) * 4 - 1;
  const crump = (p, c, n, cxm, cym) => { const X = p[0] + cxm, Y = p[1] + cym, a = tri(X * 6.1 + Y * 3.3 + n * 0.37), b = tri(Y * 7.7 - X * 4.1 + n * 0.71), d = tri(X * 11 + Y * 9 + n); return [p[0] * (1 - 0.42 * c) + 0.016 * b * c, p[1] * (1 - 0.42 * c) + 0.016 * a * c, p[2] + c * (0.034 * a + 0.026 * b + 0.012 * d), 0.8 + 0.2 * (a * 0.6 + d * 0.4)]; };
  const shapeScrap = (S, n, c) => { const k = Math.round(clamp(c) * 200); if (k === S.key) return; S.key = k; const q = k / 200, pa = S.geo.attributes.position.array, ca = S.geo.attributes.color.array, ea = S.eg.attributes.position.array;
    S.P.forEach((p, i) => { const [x, y, z, sh] = crump(p, q, n, ...SC[n]); pa.set([x, y, z], i * 3); const s = lerp(1, sh, q) ** 2.2; ca.set([s, s, s], i * 3); }); S.E.forEach((p, i) => { const [x, y, z] = crump(p, q, n, ...SC[n]); ea.set([x, y, z], i * 3); });
    S.geo.attributes.position.needsUpdate = S.geo.attributes.color.needsUpdate = S.eg.attributes.position.needsUpdate = true; };

  const inv = new T.Matrix4(), v = new T.Vector3(), toLocal = (p) => { v.set(...p).applyMatrix4(inv); return [v.x, v.y, v.z]; };
  const qa = new T.Quaternion(), qb = new T.Quaternion(), eu = new T.Euler(), from = new T.Vector3(), to = new T.Vector3();
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  /** flat on the stone; corners that stick past the rounded top fold back */
  const flat = (x, y) => { const r = STONE.W / 2, cyy = STONE.H - r * 0.8, out = y > cyy ? Math.max(0, Math.sqrt((x / r) ** 2 + ((y - cyy) / (STONE.H - cyy)) ** 2) - 1.0) : 0; return [x, y - out * 0.03, PZ - out * 0.13 + 0.0022 * Math.sin(x * 41 + y * 13) * Math.sin(y * 29)]; };

  return { obj: g, set(o = {}) {
    if (!place(g, o)) return this;
    const mode = o.mode ?? 'press', f = o.f ?? 0, soak = o.soak ?? (mode === 'press' ? 0 : 1); soakTo(soak); g.updateMatrix(); inv.copy(g.matrix).invert();
    const isS = mode === 'scraps'; whole.visible = rim.visible = !isS; for (const S of scraps) S.o.visible = isS; for (const d of drops) d.visible = false;
    if (isS) {
      scraps.forEach((S, n) => {
        const it = o.items?.[n] ?? {}, k = clamp(o.join?.[n] ?? (o.items ? 0 : 1)), a = ss(0, 0.8, k), b = clamp((k - 0.72) / 0.28);
        const home = scrapHome(n), start = it.pos ? toLocal(it.pos) : [SCATTER[n][0], SCATTER[n][1], PZ + 0.1];
        from.set(...start); to.set(...home); S.o.position.lerpVectors(from, to, a); S.o.position.y += Math.sin(PI * a) * 0.1; S.o.position.z += Math.sin(PI * a) * (0.08 + 0.02 * n);
        if (b > 0) { S.o.scale.setScalar(1 + 0.1 * Math.sin(PI * b) * (1 - b * 0.4)); } else S.o.scale.setScalar(1);
        // item rot is in stage space: undo the sheet's own rotation
        if (it.rot) { eu.set(...it.rot, 'YXZ'); qa.setFromEuler(eu).premultiply(qb.copy(g.quaternion).invert()); } else qa.setFromEuler(eu.set(0, 0, (hash(n * 3.3) - 0.5) * 1.6));
        S.o.quaternion.copy(qa).slerp(qb.identity(), a);
        shapeScrap(S, n, (it.crumple ?? (o.items ? 0 : 0.25)) * (1 - ss(0, 0.65, k)));
        const gl = clamp(it.glow ?? o.glow ?? 0); S.gm.visible = S.halo.visible = gl > 0.001; S.gm.material.opacity = gl; S.halo.material.opacity = 0.75 * gl; S.halo.scale.setScalar(0.4 + 0.14 * gl); S.halo.position.set(0, 0, -0.06);
        S.mesh.userData.base.setRGB(1, 1 - 0.1 * gl, 1 - 0.38 * gl);
      });
      return this;
    }
    // ---- whole sheet ----
    const grip = o.grip ? toLocal(o.grip) : [0.75, 0.62, PZ + 0.35];
    const k = clamp(o.k ?? 0.5), uf = 1 - k;   // peel line, 0 = left edge
    const reach = ss(0.0, 0.42, k);
    let wx = 1, wy = 0, wz = 0, fy = null;
    if (mode === 'fly') { const w = o.wind ?? [-1, 0.08, 0], a = toLocal(w), z = toLocal([0, 0, 0]); wx = a[0] - z[0]; wy = a[1] - z[1]; wz = a[2] - z[2]; const l = Math.hypot(wx, wy, wz) || 1; wx /= l; wy /= l; wz /= l; fy = true; }
    let sl = Math.hypot(wz, wx) || 1; const sx = -wz / sl, sz = wx / sl, sd = sz < 0 ? -1 : 1;   // flap direction: toward the lens side
    const point = (u, t) => {   // u 0 left .. 1 right, t 0 bottom .. 1 top
      const x = -PW / 2 + u * PW, y = PY + t * PH;
      if (mode === 'press') {
        const on = clamp(o.on ?? 1), q = ss(0, 1, clamp(on * 1.7 - (1 - t) * 0.7)), F = flat(x, y), away = 1 - q;
        return [[F[0] * (1 - 0.04 * away), F[1] + 0.05 * away, F[2] + away * (0.19 + 0.05 * Math.sin(t * 5 + u * 3 + f * 0.25) - 0.09 * t) + away * 0.04 * Math.abs(u - 0.5)], 1 - 0.18 * away * (0.5 + 0.5 * Math.sin(t * 9 + u * 4))];
      }
      if (fy) {
        const d = 1 - u, len = 0.82, hh = lerp(0.13, 0.56, ss(0, 0.55, d)), ph = d * 8.5 - f * 0.75 + t * 1.4, amp = 0.085 * d ** 0.8, s = Math.sin(ph) * amp * sd, up = (t - 0.5) * hh * (1 - 0.06 * d * Math.sin(f * 0.4)) + 0.05 * d * Math.sin(d * 5 - f * 0.55) - 0.07 * d * d;
        return [[grip[0] + wx * len * d + sx * s, grip[1] + wy * len * d + up, grip[2] + wz * len * d + sz * s], 0.86 + 0.14 * Math.cos(ph) * Math.min(1, d * 3)];
      }
      if (u <= uf || k <= 0) { return [flat(x, y), u > uf - 0.05 && k > 0 ? 0.82 : 1]; }
      const s = (u - uf) / (1 - uf), A = flat(-PW / 2 + uf * PW, y);
      const edge = [PW / 2 + 0.02, y, PZ + 0.12 * reach], gp = [grip[0], grip[1] + (t - 0.5) * 0.13, grip[2]], B = mix(edge, gp, reach);
      const pinch = s ** 0.72, P = mix(A, B, s); P[1] = lerp(A[1], B[1], pinch);
      const belly = Math.sin(PI * s), curl = Math.sin(PI * clamp(s * 3.2)) * 0.075 * Math.min(1, k * 6);
      P[2] += curl * (0.75 + 0.25 * Math.sin(t * 7)) + belly * (0.024 * Math.sin(t * 17 + s * 2) + 0.006 * Math.sin(f * 0.9 + t * 9));
      P[0] += curl * 0.35; P[1] += belly * (t - 0.5) * -0.07;   // waist: the top and bottom edges bow in under tension
      const shade = 1 - 0.46 * Math.exp(-(((s - 0.26) / 0.11) ** 2)) - 0.16 * belly * Math.max(0, Math.sin(t * 17 + s * 2 + 1.6)) + 0.05 * Math.exp(-(((s - 0.08) / 0.07) ** 2));
      return [P, shade];
    };
    for (let i = 0; i < N; i++) { const [p, sh] = point(uv[i * 2], uv[i * 2 + 1]); pos.set(p, i * 3); const c = clamp(sh, 0.55, 1.05) ** 2.2; col.set([c, c, c * (c < 1 ? 1.03 : 1)], i * 3); }   // vertex colours are linear
    setArr(base, 'position', pos); setArr(base, 'color', col);
    { const ra = rimGeo.attributes.position.array, mid = (MY >> 1) * (MX + 1) + (MX >> 1); ring.forEach((vi, k2) => { const a = vi * 3, nb = ring[(k2 + 1) % ring.length] * 3, pv = ring[(k2 + ring.length - 1) % ring.length] * 3;
        let tx = pos[nb] - pos[pv], ty = pos[nb + 1] - pos[pv + 1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; let ox = ty, oy = -tx; if (ox * (pos[a] - pos[mid * 3]) + oy * (pos[a + 1] - pos[mid * 3 + 1]) < 0) { ox = -ox; oy = -oy; }
        ra.set([pos[a], pos[a + 1], pos[a + 2] - 0.001, pos[a] + ox * 0.009, pos[a + 1] + oy * 0.009, pos[a + 2] - 0.001], k2 * 6); }); rimGeo.attributes.position.needsUpdate = true; }
    // water drops: shaken off the free edges, closed form
    if (mode === 'fly' || (mode === 'peel' && k > 0.02)) drops.forEach((m, i) => {
      const life = 16 + Math.floor(hash(i) * 8), t = fract(f / life + hash(i + 40)), tm = t * life / 30, h = (j) => hash(i * 5.3 + j);
      const u = mode === 'fly' ? h(1) * 0.7 : Math.min(1, uf + (1 - uf) * (i % 3 === 0 ? 0.02 : h(1))), [p] = point(u, i % 2 ? 0.02 : 0.98), up = i % 2 ? -0.1 : 0.5 + h(2) * 0.4;
      m.visible = true; m.position.set(p[0] + (h(3) - 0.35) * 0.7 * tm, p[1] + up * tm - 2.6 * tm * tm, p[2] + (0.15 + h(4) * 0.5) * tm);
      const r = 0.0095 * (0.6 + h(5) * 0.8) * (1 - t * 0.5); m.scale.set(r, r * 1.6, r);
    });
    return this;
  } };
}

// ---- flag price tags -----------------------------------------------------------------------------------------------------
function flagDraw(c, W, H, country) {
  const poly = (col, pts) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
  if (country === 'france') ['#1d3f8f', '#f6f4ee', '#d5303a'].forEach((col, i) => { c.fillStyle = col; c.fillRect(i * W / 3, 0, W / 3 + 1, H); });
  else if (country === 'prussia') {
    c.fillStyle = '#f4f1e8'; c.fillRect(0, 0, W, H); c.fillStyle = '#16141a'; c.fillRect(0, 0, W, H * 0.17); c.fillRect(0, H * 0.83, W, H * 0.17);
    const X = (x) => W / 2 + x * H, Y = (y) => H / 2 + y * H, half = [[0.045, -0.12], [0.1, -0.18], [0.3, -0.25], [0.26, -0.15], [0.34, -0.14], [0.25, -0.07], [0.31, -0.02], [0.2, 0], [0.24, 0.07], [0.09, 0.08], [0.06, 0.13], [0.13, 0.25], [0.04, 0.2], [0, 0.27]];
    poly('#16141a', [...half, ...half.slice(0, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [X(x), Y(y)]));
    c.fillStyle = '#16141a'; c.beginPath(); c.arc(X(0), Y(-0.16), H * 0.06, 0, 7); c.fill(); poly('#16141a', [[X(0.04), Y(-0.19)], [X(0.14), Y(-0.16)], [X(0.04), Y(-0.14)]]);
  } else {
    c.fillStyle = '#1d2f6e'; c.fillRect(0, 0, W, H);
    const line = (col, w, x0, y0, x1, y1) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
    line('#f6f4ee', H * 0.2, 0, 0, W, H); line('#f6f4ee', H * 0.2, W, 0, 0, H); line('#c8202e', H * 0.075, 0, H * 0.04, W / 2, H / 2 + H * 0.04); line('#c8202e', H * 0.075, W / 2, H / 2 - H * 0.04, W, H - H * 0.04); line('#c8202e', H * 0.075, W, H * 0.04 - H * 0.08, W / 2, H / 2 - H * 0.04); line('#c8202e', H * 0.075, W / 2, H / 2 + H * 0.04, 0, H + H * 0.04);
    line('#f6f4ee', H * 0.333, W / 2, 0, W / 2, H); line('#f6f4ee', H * 0.333, 0, H / 2, W, H / 2); line('#c8202e', H * 0.2, W / 2, 0, W / 2, H); line('#c8202e', H * 0.2, 0, H / 2, W, H / 2);
  }
  c.strokeStyle = INK; c.lineWidth = 16; c.strokeRect(0, 0, W, H);
}
export function flagTag(K, { light = null, country = 'france', w = 0.2, h = 0.133 } = {}) {
  const { T, part, grp } = maker(K, light, 0.006), g = new T.Group(); K.stage.add(g); const body = grp(g);
  const cv = canvasOf(480, 320); flagDraw(cv.getContext('2d'), 480, 320, country); const tex = texOf(T, cv);
  part(body, [[0, 0.135, 0, 0.018, 0.27, 0.018, '#a8763f'], [0, 0.278, 0, 0.034, 0.034, 0.034, '#e0b354']]);
  const geo = new T.PlaneGeometry(w, h, 12, 1).translate(w / 2 + 0.008, 0, 0), flag = litMat(T, new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide, fog: false })), light, { lift: 0.5 }); flag.position.y = 0.19; flag.frustumCulled = false; body.add(flag);
  // the price tag on its string
  const tag = grp(body, 0, 0.12, 0.012); part(tag, [[-0.03, -0.022, 0, 0.004, 0.06, 0.004, '#c9a070', -0.9], [-0.062, -0.07, 0, 0.042, 0.064, 0.008, '#e9d3a0', 0.25], [-0.055, -0.048, 0.006, 0.01, 0.01, 0.004, '#4a3420']]);
  const P0 = geo.attributes.position.array.slice();
  return { obj: g, set(o = {}) {
    const pop = clamp(o.pop ?? 1); if (!place(g, { ...o, show: (o.show ?? true) && pop > 0.001 })) return this; const f = o.f ?? 0, k = outBack(pop, 2.6);
    body.scale.set(k, outBack(clamp(pop * 1.15), 3), k); body.rotation.z = 0.3 * Math.sin(pop * 11) * (1 - pop) + 0.018 * Math.sin(f * 0.11 + country.length);
    tag.rotation.z = 0.5 * Math.sin(pop * 9) * (1 - pop) + 0.1 * Math.sin(f * 0.14 + country.length * 2);
    const a = geo.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const d = (P0[i] - 0.008) / w; a[i + 2] = 0.014 * d * Math.sin(d * 6 - f * 0.3 + country.length); a[i + 1] = P0[i + 1] - 0.008 * d * d; } geo.attributes.position.needsUpdate = true; return this; } };
}

// ---- steam, smoke, water, dust -------------------------------------------------------------------------------------------
const puffTex = (T) => softTex(T, [[0, 1], [0.55, 0.92], [0.8, 0.45], [1, 0]]);
const billowTex = (T) => softTex(T, [[0, 1], [0.74, 0.97], [0.88, 0.55], [1, 0]]);
export function steamWall(K, { light = null, n = 90 } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g); const map = billowTex(T);
  const L = Array.from({ length: n }, (_, i) => litMat(T, sprite(T, g, map, '#ffffff'), light, { base: i % 3 === 0 ? '#aab5cc' : i % 3 === 1 ? '#dde3ef' : '#ffffff', lift: 0.55 }));
  return { obj: g, set(o = {}) {
    const k = clamp(o.k ?? 1); if (!place(g, { ...o, show: (o.show ?? true) && k > 0.001 })) return this; const f = o.f ?? 0, w = o.w ?? 1.5, H = o.h ?? 1.2;
    L.forEach((s, i) => { const h = (j) => hash(i * 7.9 + j), t = fract(f / (34 + 22 * h(1)) + h(2)), col = (i % 10) / 9 - 0.5;
      const r = (0.14 + 0.14 * h(3)) * (0.6 + 0.8 * t) * lerp(0.6, 1, k);
      s.position.set(col * w + (h(4) - 0.5) * 0.18 + 0.07 * Math.sin(f * 0.09 + i), 0.05 + t * H * lerp(0.35, 1, k) + h(5) * 0.06, (h(6) - 0.5) * 0.3); s.scale.setScalar(r * 1.5); s.material.rotation = h(7) * 6 + f * 0.012 * (i % 2 ? 1 : -1);
      s.material.opacity = 0.86 * k * ss(0, 0.14, t) * (1 - ss(0.62, 1, t)); });
    return this; } };
}
export function smokeDrift(K, { light = null, n = 30 } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g); const map = puffTex(T);
  const L = Array.from({ length: n }, (_, i) => litMat(T, sprite(T, g, map, '#888888'), light, { base: i % 2 ? '#8d929e' : '#a7abb6', lift: 0.3 }));
  return { obj: g, set(o = {}) {
    const k = clamp(o.k ?? 1); if (!place(g, { ...o, show: (o.show ?? true) && k > 0.001 })) return this; const f = o.f ?? 0, w = o.w ?? 1.8;
    L.forEach((s, i) => { const h = (j) => hash(i * 11.3 + j), t = fract(f / (150 + 80 * h(1)) + h(2)), r = 0.16 + 0.2 * h(3) + 0.12 * t;
      s.position.set((t - 0.5) * w, (h(4) - 0.5) * 0.3 + 0.12 * t + 0.035 * Math.sin(f * 0.05 + i), (h(5) - 0.5) * 0.5); s.scale.set(r * 2, r * 1.05, 1); s.material.rotation = 0.4 * Math.sin(f * 0.02 + i);
      s.material.opacity = 0.34 * k * Math.sin(PI * t); });
    return this; } };
}
export function waterPour(K, { light = null } = {}) {
  const { T, part, grp } = maker(K, light, 0.008), g = new T.Group(); K.stage.add(g);
  // jar: stacked slabs, mouth at local origin, body hanging back along -y when upright
  const jar = grp(g), jb = grp(jar), CL = ['#b5683a', '#a95f34', '#c27442'], L = [], disc = (y, r, hh, col) => { L.push([0, y, 0, r * 2, hh, r * 1.3, col], [0, y, 0, r * 1.3, hh - 0.001, r * 2, col]); };
  [[-0.02, 0.066, 0.035, 0], [-0.055, 0.045, 0.04, 1], [-0.105, 0.09, 0.062, 2], [-0.165, 0.118, 0.062, 0], [-0.225, 0.12, 0.062, 1], [-0.285, 0.098, 0.062, 0], [-0.33, 0.062, 0.034, 1]].forEach(([y, r, hh, c]) => disc(y, r, hh, CL[c]));
  disc(-0.16, 0.123, 0.018, '#e0b06a'); for (const s of [-1, 1]) L.push([s * 0.115, -0.07, 0, 0.022, 0.09, 0.03, CL[1]], [s * 0.085, -0.035, 0, 0.07, 0.022, 0.03, CL[1]]); part(jb, L);
  const wm = (c, a) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false, fog: false }), geo = new T.SphereGeometry(1, 10, 8);
  const mats = [wm('#9fd0f4', 0.92), wm('#d9f0ff', 0.95), wm('#6aa6dc', 0.85)], blob = (i) => { const m = new T.Mesh(geo, mats[i % 3]); g.add(m); return m; };
  const stream = Array.from({ length: 64 }, (_, i) => blob(i % 4 === 0 ? 1 : i % 2 ? 0 : 2)), splash = Array.from({ length: 36 }, (_, i) => blob(i % 2));
  const a = new T.Vector3(), b = new T.Vector3(), v = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  return { obj: g, set(o = {}) {
    const k = clamp(o.k ?? 1); if (!place(g, { show: o.show ?? true })) return this; const f = o.f ?? 0, A = o.from ?? [-0.6, 0.2, 0.2], B = o.to ?? [0, G + 0.5, 0.15]; a.set(...A); b.set(...B);
    const yaw = Math.atan2(b.x - a.x, b.z - a.z), tilt = clamp(o.tilt ?? ss(0, 0.3, k)); jar.visible = o.jar ?? true; jar.position.copy(a); jar.rotation.set(0.25 + 1.75 * tilt, yaw, 0, 'YXZ');
    const at = (t, out) => { out.lerpVectors(a, b, t); out.y = lerp(a.y, b.y, t * t) + 0.12 * t * (1 - t); return out; };
    stream.forEach((m, i) => { const t = fract(i / stream.length + f / 14), h = (j) => hash(i * 3.3 + j); m.visible = k > 0.02 && t <= k * 1.25; if (!m.visible) return; at(t, m.position); at(Math.min(1, t + 0.03), v).sub(m.position).normalize(); m.quaternion.setFromUnitVectors(up, v);
      const r = (0.024 + 0.016 * t) * (0.7 + 0.6 * h(1)) * lerp(0.6, 1, k); m.position.x += (h(2) - 0.5) * 0.04 * t; m.position.z += (h(3) - 0.5) * 0.04 * t; m.scale.set(r, r * 2.6, r); });
    splash.forEach((m, i) => { const h = (j) => hash(i * 9.1 + j), t = fract(f / (11 + 6 * h(1)) + h(2)), s = t * 0.4; m.visible = k > 0.75; if (!m.visible) return; const an = h(3) * 6.283, sp = 0.3 + 0.6 * h(4);
      m.position.set(b.x + Math.cos(an) * sp * s, b.y + (0.7 + h(5)) * s - 2.8 * s * s, b.z + Math.sin(an) * sp * s * 0.6 + 0.02); const r = 0.02 * (1 - t) + 0.005; m.scale.setScalar(r); });
    return this; } };
}
export function shoutPuff(K, { light = null, r = 0.42 } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g); const geo = new T.IcosahedronGeometry(1, 2), ink = new T.MeshBasicMaterial({ color: '#3a2416', side: T.BackSide, fog: false });
  const col = []; for (let i = 0; i < geo.attributes.position.count; i++) { const y = geo.attributes.position.getY(i), x = geo.attributes.position.getX(i), c = new T.Color('#c59c6c').lerp(new T.Color('#f4ddb2'), ss(-0.55, 0.45, y - x * 0.2)); col.push(c.r, c.g, c.b); } geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  const blobs = Array.from({ length: 13 }, (_, i) => { const b = new T.Group(), m = litMat(T, new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, fog: false })), light, { lift: 0.3 }), e = new T.Mesh(geo, ink); e.scale.setScalar(1.085); b.add(m, e); g.add(b); return b; });
  const marks = Array.from({ length: 10 }, (_, i) => { const m = new T.Mesh(new T.BoxGeometry(0.028, 0.12, 0.012), new T.MeshBasicMaterial({ color: i % 2 ? '#e0a83c' : '#e8dcc0', fog: false })); g.add(m); return m; });
  const bits = Array.from({ length: 14 }, (_, i) => { const m = litMat(T, new T.Mesh(new T.BoxGeometry(0.035, 0.035, 0.035), new T.MeshBasicMaterial({ fog: false })), light, { base: i % 2 ? '#8a6a48' : '#d8bb8c' }); g.add(m); return m; });
  return { obj: g, set(o = {}) {
    const k = clamp(o.k ?? 1); if (!place(g, { ...o, show: (o.show ?? true) && k > 0.001 })) return this; const f = o.f ?? 0, gr = outBack(k, 2);
    if (o.cam) { const d = [0, 1, 2].map((i) => o.cam.pos[i] - o.cam.look[i]); g.rotation.set(-Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.atan2(d[0], d[2]), 0, 'YXZ'); }
    blobs.forEach((b, i) => { const h = (j) => hash(i * 13.7 + j), an = i / 12 * 6.283 + f * 0.035, d = i === 12 ? 0 : r * (0.62 + 0.18 * Math.sin(f * 0.37 + i * 2.1));
      b.position.set(Math.cos(an) * d * 1.15 * gr, Math.sin(an) * d * 0.72 * gr, i === 12 ? 0.05 : (h(1) - 0.5) * 0.22); b.scale.setScalar(Math.max(0.001, r * (i === 12 ? 0.62 : 0.3 + 0.14 * h(2) + 0.07 * Math.sin(f * 0.55 + i * 1.7)) * gr)); b.rotation.set(h(3), h(4), an * 0.5); });
    marks.forEach((m, i) => { const an = i / marks.length * 6.283 + 0.3 + 0.2 * Math.floor(f / 4) , t = fract(f / 9 + hash(i)), d = r * (1.3 + 0.4 * t) * gr; m.position.set(Math.cos(an) * d * 1.12, Math.sin(an) * d * 0.82, 0.06); m.rotation.z = an - PI / 2; m.scale.set(1, Math.max(0.001, Math.sin(PI * t)) * k, 1); });
    bits.forEach((m, i) => { const h = (j) => hash(i * 4.7 + j), t = fract(f / (16 + 10 * h(1)) + h(2)), an = h(3) * 6.283, d = r * (0.8 + 1.1 * t) * gr; m.position.set(Math.cos(an) * d * 1.1, Math.sin(an) * d * 0.7 - 0.35 * t * t, 0.12); m.rotation.set(t * 7, t * 5, 0); m.scale.setScalar((1 - t * 0.6) * k); });
    return this; } };
}

// ---- roll of blank paper -------------------------------------------------------------------------------------------------
export function paperRoll(K, { light = null, len = 0.36, r = 0.056 } = {}) {
  const { T } = maker(K, light), g = new T.Group(); K.stage.add(g); const ink = new T.MeshBasicMaterial({ color: INK, side: T.BackSide, fog: false });
  const cyl = (rad, l, x, base, lift = 0.5, line = true) => { const geo = new T.CylinderGeometry(rad, rad, l, 10, 1).rotateZ(PI / 2), col = []; const n = geo.attributes.normal; for (let i = 0; i < n.count; i++) { const s = 0.86 + 0.16 * n.getY(i) + 0.04 * n.getZ(i); col.push(s, s, s); } geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    const m = litMat(T, new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, fog: false })), light, { base, lift }); m.position.x = x; m.castShadow = true; g.add(m); if (line) { const e = new T.Mesh(new T.CylinderGeometry(rad + 0.007, rad + 0.007, l + 0.014, 10).rotateZ(PI / 2), ink); e.position.x = x; g.add(e); } return m; };
  cyl(r, len, 0, '#f4efe2'); for (const s of [-1, 1]) { cyl(r * 0.74, 0.004, s * (len / 2 + 0.001), '#d5cbb4', 0.4, false); cyl(r * 0.5, 0.006, s * (len / 2 + 0.001), '#f4efe2', 0.5, false); cyl(r * 0.24, 0.008, s * (len / 2 + 0.001), '#8a7c64', 0.3, false); }
  cyl(r + 0.004, 0.022, 0, '#a4643a', 0.3, false);
  return { obj: g, set(o = {}) { place(g, o); return this; } };
}

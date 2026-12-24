// @reel fell-in-the-dark
// set-siloam-core.js: shared core of the Siloam sets (tunnel, cutaway, mouth, beach): light rig, voxel kit, rock courses, letter marks, common sizes.
// Light + rock code copied from set-qumran.js (rock-tested-bible). Imports nothing, touches no browser global at top level (node loads it for the bake).
// USE in a set file:
//   export const LAMPS = { siloamTunnel: [[x, height, z, radius, [r, g, b], 'id'], ...] };   registerLamps(LAMPS) at top level
//   const { kit, rockRows, putZ, putX, boulder, radialT } = coreKit(THREE);  const V = kit(grp, room);  V.add(tone, x, y0, z, w, h, d, ry, brightness, sun);  V.done()
//   in frame(): R = rigOf(room); set R.u.uAmb / uSun / uC (colour per lamp) / uL (position per lamp), then R.u.uInv.value = inverse(grp.matrixWorld).toArray()   (see makeQumranCave's frame() in set-qumran.js)
//   litMaterial(THREE, room, { shadow, hush }) = the same light for props. shadow: true only on kit() meshes (needs the aS attribute).
// SIZES: chibi metres, floor y = G (-0.8), heights are over the floor. A standing chibi is 1.0.
export const G = -0.8;
/** water surface over the tunnel floor; the wading card is cut by an opaque plane at this height */
export const WATER = 0.2;
export const ROCK = ['#cbb48c', '#bfa67d', '#d6c199', '#b3996f', '#c6ae84'], ROCKD = ['#a18a64', '#947d59', '#ad966f'], WET = ['#7f7560', '#746a56', '#8a806a'];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
export const h2 = (i, j, s) => hash(i * 1.731 + j * 57.13 + s * 13.7), vn = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j); return lerp(lerp(h2(i, j, s), h2(i + 1, j, s), u), lerp(h2(i, j + 1, s), h2(i + 1, j + 1, s), u), v); };

export const LAMPS_ = {};
export const registerLamps = (o) => Object.assign(LAMPS_, o);
const RIGS = {}, ID16 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], unit = (v) => { const l = Math.hypot(...v); return v.map((q) => q / l); };
export function rigOf(room) {
  return (RIGS[room] ??= { lamps: LAMPS_[room], u: {
    uAmb: { value: [0.3, 0.3, 0.3] }, uBnc: { value: [0, 0, 0] }, uSun: { value: [0, 0, 0] }, uMd: { value: unit([-0.5, 0.74, 0.46]) }, uInv: { value: ID16.slice() },
    uL: { value: LAMPS_[room].flatMap(([x, y, z, r]) => [x, G + y, z, r]) }, uC: { value: LAMPS_[room].flatMap(() => [0, 0, 0]) }, uBo: { value: [0, 0, 0] }, uBd: { value: [0, -1, 0] }, uBc: { value: [0, 0, 0] }, uBr: { value: [0.4, 0.5, 3] }, uMatch: { value: 1 } } });
}
/** hush = how much light the thing takes while the match is out (0.04 = a black shape). Unlit material + the room's light in stage space. Works on instanced and plain meshes; instance or vertex colours multiply. */
export function litMaterial(THREE, room, { shadow = false, hush = 1, ...o } = {}) {
  const R = rigOf(room), n = R.lamps.length, m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, ...o }); if (shadow) m.defines = { HAS_S: 1 };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, R.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP; varying vec3 vSN; varying float vSh; uniform mat4 uInv;\n#ifdef HAS_S\nattribute float aS;\n#endif')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n mat4 sM = uInv * modelMatrix * instanceMatrix;\n#else\n mat4 sM = uInv * modelMatrix;\n#endif\n vSP = (sM * vec4(position, 1.)).xyz; vSN = mat3(sM) * normal;\n#ifdef HAS_S\n vSh = aS;\n#else\n vSh = 1.;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vSP; varying vec3 vSN; varying float vSh; uniform vec3 uAmb, uBnc, uSun, uMd, uBo, uBd, uBc, uBr; uniform vec4 uL[${n}]; uniform vec3 uC[${n}]; uniform float uMatch;`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n vec3 N = normalize(vSN); vec3 li = uAmb * (0.8 + 0.3 * N.y + 0.1 * N.z) + uBnc * (0.5 - 0.5 * N.y) + uSun * max(0., dot(N, uMd)) * vSh;
 for (int i = 0; i < ${n}; i++) { vec3 d = uL[i].xyz - vSP; float r = length(d), a = clamp(1. - r / uL[i].w, 0., 1.); li += uC[i] * a * a * (0.28 + 0.72 * max(0., dot(N, d / max(r, 1e-3)))); }
 { vec3 w = vSP - uBo; float a = dot(w, uBd), q = length(w - uBd * a), R = mix(uBr.x, uBr.y, clamp(a / uBr.z, 0., 1.)); li += uBc * smoothstep(R, R * 0.5, q) * step(0., a) * (0.22 + 0.78 * max(0., dot(N, -uBd))); }
 diffuseColor.rgb *= li * mix(${hush.toFixed(3)}, 1., uMatch);`);
  };
  m.customProgramCacheKey = () => `silo${n}${shadow ? 's' : ''}${hush}`; return m;
}

/* The inscription. */
// The real text of the Siloam inscription (8th century BC, six lines, read right to left), only the letters the published readings agree on:
// he.wikisource "כתובת השילוח", he.wikipedia "נקבת השילוח" and the Kautsch/Wright transcript (katapi.org.uk). '.' = word dot, '_' = a worn gap (missing or doubtful letters, never filled in).
export const SILOAM_TEXT = ['_הנקבה.וזה.היה.דבר.הנקבה.בעוד_', 'הגרזנ.אש.אל.רעו.ובעוד.שלש.אמת.להנ_ע.קל.אש.ק', '_א.אל.רעו.כי.הית.זדה.בצר.מימנ.ו_ובימ.ה', 'נקבה.הכו.החצבמ.אש.לקרת.רעו.גרזנ.על._רזנ.וילכו', 'המימ.מנ.המוצא.אל.הברכה.במאתי_אלפ.אמה.ומ_', 'ת.אמה.היה.גבה.הצר.על.ראש.החצב_'];
// Paleo-Hebrew letterforms as strokes, traced from the Phoenician block (U+10900..) of Segoe UI Historic: [width / height, polylines in a unit box, x left to right, y down]
const ring = (cx, cy, rx, ry) => Array.from({ length: 11 }, (_, n) => [cx + rx * Math.cos(n * Math.PI / 5), cy + ry * Math.sin(n * Math.PI / 5)]);
const GLYPH = {
  'א': [0.95, [[1, 0.1], [0, 0.47], [1, 0.88]], [[0.47, 0], [0.47, 1]]], 'ב': [0.6, [[0.15, 1], [1, 1], [1, 0], [0, 0.3], [1, 0.57]]], 'ג': [0.55, [[0, 0.25], [1, 0], [1, 1]]], 'ד': [0.8, [[0.5, 0], [0, 1], [0.86, 0.8]], [[0.5, 0], [1, 1]]],
  'ה': [0.6, [[0, 0], [1, 0], [1, 1]], [[0, 0.35], [1, 0.35]], [[0, 0.68], [1, 0.68]]], 'ו': [0.7, [[0, 0], [0.5, 0.58], [1, 0]], [[0.5, 0.58], [0.5, 1]]], 'ז': [0.65, [[0, 0], [1, 0]], [[0, 1], [1, 1]], [[0.5, 0], [0.5, 1]]],
  'ח': [0.7, [[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.15], [1, 0.15]], [[0, 0.5], [1, 0.5]], [[0, 0.85], [1, 0.85]]], 'י': [0.7, [[0, 0], [0.7, 0], [0.7, 1], [1, 1]], [[0, 0.47], [0.7, 0.47]]], 'כ': [0.55, [[1, 0], [1, 1]], [[0, 0.03], [1, 0.35], [0, 0.66]]],
  'ל': [0.6, [[0, 0], [0, 1], [1, 0.76]]], 'מ': [0.85, [[0, 0], [0, 0.4], [0.48, 0], [0.48, 0.4], [1, 0], [1, 1]]], 'נ': [0.55, [[0, 0], [0, 0.4], [1, 0], [1, 1]]], 'ע': [0.85, ring(0.5, 0.5, 0.5, 0.45)], 'פ': [0.62, [[0, 0.22], [0.25, 0.03], [0.6, 0], [0.95, 0.2], [1, 0.45], [0.7, 0.76], [0.3, 1]]],
  'צ': [0.8, [[0, 0], [0, 1]], [[0, 0.28], [0.5, 0.05], [0.6, 0.42], [1, 0.18]]], 'ק': [0.8, ring(0.5, 0.38, 0.5, 0.37), [[0.5, 0], [0.5, 1]]], 'ר': [0.6, [[1, 1], [1, 0], [0, 0.3], [1, 0.57]]], 'ש': [1.05, [[0, 0], [0.26, 1], [0.5, 0], [0.74, 1], [1, 0]]], 'ת': [0.75, [[0, 0], [1, 1]], [[1, 0], [0, 1]]],
};
/** row centres on the plate (share of its height), letter height (share of the height), first / last x (share of the width) */
export const rowY = (r) => 0.2 + r * 0.12;
const ASPECT = 0.95 / 0.6, LH = 0.064, XR = 0.965, XL = 0.035, SQ = 0.8, GAP = 0.2;
let layout = null;
function siloamLayout() {
  if (layout) return layout;
  const marks = [], worn = [], ends = [], wOf = (ch) => (ch === '.' ? 0.12 : GLYPH[ch][0] * SQ) + GAP, unit = LH / ASPECT;
  SILOAM_TEXT.forEach((line, row) => {
    const chars = [...line], solid = chars.filter((c) => c !== '_').reduce((s, c) => s + wOf(c), 0) * unit, gaps = chars.filter((c) => c === '_').length, room = XR - XL - solid, g = gaps ? Math.min(Math.max(room / gaps, 0.022), 0.12) : 0, k = Math.min(1, (XR - XL - g * gaps) / solid);
    let x = XR; const y0 = rowY(row) - LH / 2;
    chars.forEach((ch, n) => {
      if (ch === '_') { worn.push({ row, x0: x - g, x1: x }); x -= g; return; }
      const w = wOf(ch) * unit * k, left = x - w + GAP * unit * k / 2, gw = w - GAP * unit * k, j = hash(row * 13.1 + n * 3.7) - 0.5, dy = 0.006 * j, tilt = 0.05 * (hash(row * 5.3 + n * 7.9) - 0.5);
      const P = ([u, v]) => [left + gw * (u + tilt * (0.5 - v)), y0 + dy + LH * v];
      if (ch === '.') { const p = P([0.5, 0.5]); marks.push({ row, dot: true, x0: p[0], y0: p[1], x1: p[0] + 0.0004, y1: p[1] }); } else for (const line of GLYPH[ch].slice(1)) for (let i = 1; i < line.length; i++) { const a = P(line[i - 1]), b = P(line[i]); marks.push({ row, x0: a[0], y0: a[1], x1: b[0], y1: b[1] }); }
      x -= w;
    });
    ends.push(x);
  });
  return (layout = { marks, worn, ends });
}
/** every stroke of the inscription, u 0..1 left to right, v 0..1 down */
export const letterMarks = () => siloamLayout().marks;
/** worn gaps: { row, x0, x1 } */
export const wornGaps = () => siloamLayout().worn;
/** left end of the carved text of a row (reading ends here) */
export const rowEnd = (r) => siloamLayout().ends[r];
/** chipped, washed-out stone over the worn gaps */
export function drawWorn(c, w, h) {
  for (const { row, x0, x1 } of wornGaps()) for (let i = 0; i < 26; i++) { const a = hash(row * 31 + x0 * 97 + i * 1.7), b = hash(row * 17 + x1 * 53 + i * 2.9), r = (0.006 + 0.012 * hash(i * 5.1 + row)) * w; c.fillStyle = i % 3 ? 'rgba(236,216,176,0.34)' : 'rgba(110,88,58,0.3)'; c.beginPath(); c.ellipse((x0 + (x1 - x0) * a) * w, (rowY(row) + 0.08 * (b - 0.5)) * h, r, r * 0.6, a * 3, 0, 7); c.fill(); }
}
export function drawMarks(c, w, h, { mode = 'cut', color = '#ffd98a', lw = 0.0052 } = {}) {
  c.lineCap = c.lineJoin = 'round'; const go = (col, l, dx, dy) => { c.strokeStyle = col; c.lineWidth = l * w; c.beginPath(); for (const m of letterMarks()) { c.moveTo(m.x0 * w + dx, m.y0 * h + dy); c.lineTo(m.x1 * w + dx, m.y1 * h + dy); } c.stroke(); };
  if (mode === 'glow') { go(color, lw, 0, 0); return; }
  drawWorn(c, w, h); go('#f3e2bd', lw, 0.0016 * w, 0.002 * w); go('#2c2013', lw, 0, 0);
}

export function coreKit(THREE) {
  const geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color();
  /** voxel kit: add(tone, x, y0, z, w, h, d, ry, m, s): x z centre, y0 bottom over the ground, m brightness, s sun 0..1. One instanced mesh. room null = self-lit. */
  function kit(grp, room, { gain = 1, hush = 1 } = {}) {
    const A = [];
    return { A, add(t, x, y0, z, w, h, d, ry = 0, m = 1, s = 1) { A.push([t, x, G + y0 + h / 2, z, w, h, d, ry, m, s]); },
      done() {
        const g2 = geo.clone(), S = new Float32Array(A.length), mat = room ? litMaterial(THREE, room, { shadow: true, hush }) : new THREE.MeshBasicMaterial({ color: new THREE.Color(gain, gain, gain), fog: false });
        const im = new THREE.InstancedMesh(g2, mat, A.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s3 = new THREE.Vector3();
        A.forEach(([t, x, y, z, w, h, d, ry, m, s], i) => { im.setMatrixAt(i, M.compose(p.set(x, y, z), q.setFromAxisAngle(up, ry), s3.set(w, h, d))); im.setColorAt(i, _c.set(t).multiplyScalar(m)); S[i] = s; });
        g2.setAttribute('aS', new THREE.InstancedBufferAttribute(S, 1)); im.frustumCulled = false; grp.add(im); this.mesh = im; return this;
      } };
  }
  const radialT = (canvasTex) => canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.15, 0.62], [0.4, 0.2], [0.7, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const inHole = (H, u, y, k = 1) => ((u - H.x) / (H.rx * k)) ** 2 + ((y - H.y) / (H.ry * k)) ** 2 < 1;
  /** rock in courses with clean round holes. surf(u, y) = how far the face stands out; put maps (u, y0, out, wu, h, depth) to the world. */
  function rockRows(K, { u0, u1, y0 = 0, y1, bw, bh, surf, holes = [], put, tone, shade = () => 1, sun = () => 1, top = null, sd = 0, dmin = 0.3, dmax = 3 }) {
    const n = Math.round((y1 - y0) / bh), b = (y1 - y0) / n;
    for (let r = 0; r < n; r++) {
      const y = y0 + r * b, yc = y + b / 2; let segs = [[u0, u1]];
      for (const H of holes) { const q = (yc - H.y) / H.ry; if (Math.abs(q) >= 1) continue; const c = Math.sqrt(1 - q * q), a = H.x - H.rx * c * (1 + 0.14 * (hash(r * 3.7 + H.x + sd) - 0.5)), e = H.x + H.rx * c * (1 + 0.14 * (hash(r * 5.3 + H.y + sd) - 0.5)); segs = segs.flatMap(([s, t]) => [[s, Math.min(t, a)], [Math.max(s, e), t]].filter(([p, z]) => z - p > 0.012)); }
      for (const [s, e] of segs) for (let a = s, i = 0; a < e - 0.001; i++) {
        const c0 = Math.floor((a - u0) / bw + 1e-4); let w = u0 + (c0 + 1) * bw - a; if (hash(sd + (r >> 1) * 7.31 + c0 * 3.17) > 0.86) w += bw; if (e - a - w < bw * 0.3) w = e - a; const u = a + w / 2, ua = a; a += w; if (top && yc > top(u)) continue;
        const o = Math.round(surf(u, yc) / (bw * 0.36)) * bw * 0.36, mn = Math.min(surf(ua - 0.06, yc), surf(ua + w + 0.06, yc), surf(u, yc + b), surf(u, yc - b)), j = hash(sd * 1.7 + r * 3.9 + i * 11.3 + s), o2 = o + 0.012 * (j - 0.5), d = clamp(o - mn + 0.14, dmin, dmax);
        put(K, tone(u, yc, j), u, y, o2, w - 0.004, b - 0.003, d, shade(u, yc, o) * (0.93 + 0.14 * hash(j * 91 + r)), sun(u, yc, o2)); }
    }
  }
  const putZ = (z) => (K, t, u, y, o, w, h, d, m, s) => K.add(t, u, y, z + o - d / 2, w, h, d, 0, m, s);                // wall facing +z
  const putX = (x, f) => (K, t, u, y, o, w, h, d, m, s) => K.add(t, x + f * (o - d / 2), y, u, d, h, w, 0, m, s);         // wall facing +x (f 1) or -x (f -1)
  /** boulder: stacked voxel discs with a flat top when flat = 1 */
  function boulder(K, cx, y0, cz, rx, ry, rz, g, sd, pal, flat = 0, sun = 1) {
    const ny = Math.max(1, Math.round(ry / g)); for (let iy = 0; iy < ny; iy++) { const q = (iy + 0.4) / ny, s = Math.sqrt(1 - (q * lerp(0.8, 0.3, flat)) ** 2), nx = Math.ceil(rx / g), nz = Math.ceil(rz / g);
      for (let ix = -nx; ix <= nx; ix++) for (let iz = -nz; iz <= nz; iz++) { const x = ix * g, z = iz * g, e = Math.hypot(x / (rx * s), z / (rz * s)); if (e > 1 + 0.14 * (hash(sd + ix * 7 + iz * 3 + iy) - 0.5) || (iy < ny - 1 && e < 0.4)) continue; const j = hash(sd + ix * 5.1 + iy * 9.7 + iz * 13.3);
        K.add(pick(pal, j), cx + x, y0 + iy * ry / ny - (iy ? 0 : 0.06), cz + z, g - 0.002, ry / ny + (iy ? 0 : 0.06) + (iy === ny - 1 ? 0.014 * (j - 0.5) : 0), g - 0.002, 0, lerp(0.74, 1.04, q) * (0.94 + 0.12 * j), sun); } }
  }
  return { kit, radialT, inHole, rockRows, putZ, putX, boulder };
}

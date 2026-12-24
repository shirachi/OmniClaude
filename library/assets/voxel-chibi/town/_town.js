// heavens-declare _town.js (Agent 3, pass A): apartment, streets, coffee shop, park, suburb grid, ground cap, golden-hour sky and light.
// Units: metres, origin C (the scroller's chest), +y up, floor/street y = -1. Everything animated is a pure, periodic function of c.t (period TR.T).
// Plan: street A z -15..-7, street C z 12..20, street B x 26..34. Home strip block x -74..24, z -5..10. Park x -74..24, z -71..-17.
export const G = { Y: -1, walkY: -0.8, roadY: -0.94, lawnY: -0.86,
  apt: { x0: -19, x1: 2.63, z0: -2.676, z1: 8.7 }, shop: { x0: 13, x1: 22.5, z0: -1, z1: 2.4, h: 3.2 },
  tables: [[14.6, -3.3], [17.4, -3.3], [20.2, -3.3], [23, -3.3]],            // patio tables; chairs at x -+ 0.72 facing the table
  benches: [[-30, -43.2, 0], [-12, -43.2, 0], [-7.2, -5.9, Math.PI]],         // [x, z, ry]: seat faces +z when ry = 0
  phone: [0.33, 0.03, 0.02], tv: [2.35, 0.2, -0.45] };
export const hash = (i, s = 0) => { let h = Math.imul((i | 0) + 1 + s * 7919, 374761393); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
let TRACK = [];
/** true when an object (top = height above ground, R = radius) stays clear of the exit track (6.35-13.4 s) and the return corridor (54.9-55.4 s) */
export const clearOf = (x, z, top, R = 0) => { for (const p of TRACK) if (top > p.h - 2 && Math.hypot(p.x - x, p.z - z) < R + 3) return false; return true; };
/** true when the object does not shade the exit window (sun azimuth 215 deg, elevation 9 deg) */
export const sunOK = (x, z, top, R = 0) => { const dx = x + 3.8, dz = z + 2.6, s = dx * -0.819 + dz * -0.5736, lat = Math.abs(dx * -0.5736 - dz * -0.819); return !(s > -R && lat < R + 1.7 && top > 0.7 + 0.158 * Math.max(0, s - R)); };

const FACES = [[[1, 0, 0], [[.5, -.5, .5], [.5, -.5, -.5], [.5, .5, -.5], [.5, .5, .5]]], [[-1, 0, 0], [[-.5, -.5, -.5], [-.5, -.5, .5], [-.5, .5, .5], [-.5, .5, -.5]]], [[0, 1, 0], [[-.5, .5, .5], [.5, .5, .5], [.5, .5, -.5], [-.5, .5, -.5]]],
  [[0, -1, 0], [[-.5, -.5, -.5], [.5, -.5, -.5], [.5, -.5, .5], [-.5, -.5, .5]]], [[0, 0, 1], [[-.5, -.5, .5], [.5, -.5, .5], [.5, .5, .5], [-.5, .5, .5]]], [[0, 0, -1], [[.5, -.5, -.5], [-.5, -.5, -.5], [-.5, .5, -.5], [.5, .5, -.5]]]];
/** box assembler: thousands of coloured boxes -> one mesh (vertex colours) */
export function makeAsm(THREE) {
  return function Asm() {
    const P = [], NR = [], CL = [], IX = [], c = new THREE.Color(), A = { count: 0 }; let n = 0;
    A.box = (cx, cy, cz, sx, sy, sz, color, ry = 0, k = 1) => {
      c.set(color); const cs = Math.cos(ry), sn = Math.sin(ry), r = c.r * k, g = c.g * k, b = c.b * k;
      for (const [nm, vs] of FACES) { for (const v of vs) { const x = v[0] * sx, z = v[2] * sz; P.push(cx + x * cs + z * sn, cy + v[1] * sy, cz - x * sn + z * cs); NR.push(nm[0] * cs + nm[2] * sn, nm[1], -nm[0] * sn + nm[2] * cs); CL.push(r, g, b); } IX.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; }
      A.count++; return A; };
    A.b = (x0, x1, y0, y1, z0, z1, color, k) => A.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), color, 0, k);
    A.at = (ox, oy, oz, ry = 0) => { const cs = Math.cos(ry), sn = Math.sin(ry); return (lx, ly, lz, sx, sy, sz, color, k) => A.box(ox + lx * cs + lz * sn, oy + ly, oz - lx * sn + lz * cs, sx, sy, sz, color, ry, k); };
    A.mesh = (mat, shadow = true) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NR, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(CL, 3)); g.setIndex(IX);
      const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = shadow; m.frustumCulled = false; return m; };
    return A; };
}
/** voxel car, length along local +x, wheels on y */
export function carInto(A, GL, x, y, z, ry, color) {
  const p = A.at(x, y, z, ry);
  p(0, 0.62, 0, 4.3, 0.6, 1.78, color); p(-0.25, 1.15, 0, 2.3, 0.5, 1.6, '#202834'); p(-0.25, 1.43, 0, 2.15, 0.08, 1.64, color, 0.9); p(2.17, 0.5, 0, 0.08, 0.22, 1.72, '#c9ccd2'); p(-2.17, 0.5, 0, 0.08, 0.22, 1.72, '#c9ccd2');
  for (const sx of [-1.35, 1.35]) for (const sz of [-0.82, 0.82]) p(sx, 0.33, sz, 0.66, 0.66, 0.24, '#1b1b20');
  if (GL) { const g = GL.at(x, y, z, ry); for (const sz of [-0.6, 0.6]) { g(2.2, 0.72, sz, 0.05, 0.16, 0.36, '#fff3c4', 1.5); g(-2.2, 0.74, sz, 0.05, 0.14, 0.36, '#ff3b30', 1.3); } }
}
const sstep = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export async function build(S, SC, TR) {
  const THREE = S.THREE, Asm = makeAsm(THREE), Y = G.Y, TAU = Math.PI * 2;
  TRACK = []; for (let t = 6.35; t < 13.4; t += 0.04) { const c = TR.cam(t); TRACK.push({ x: c.pos[0], z: c.pos[2], h: c.pos[1] - Y }); }
  for (let t = 54.9; t < 55.42; t += 0.001) { const c = TR.cam(t); TRACK.push({ x: c.pos[0], z: c.pos[2], h: c.pos[1] - Y }); }
  const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();

  // ---------------- materials: one lit vertex-colour material with aerial haze, one unlit for glowing things ----------------
  const convU = { uConv: { value: 0 }, uR: { value: 1 }, uGroundLit: { value: new THREE.Color() } };
  const hazeU = { ...convU, uHzFar: { value: 0 }, uDh: { value: 1e5 }, uHz: { value: 0 }, uSunXZ: { value: new THREE.Vector2(-0.819, -0.5736) }, uHzWarm: { value: new THREE.Color('#ffc07a') }, uHzCool: { value: new THREE.Color('#c7b3cf') } };
  const HZ_DECL = 'uniform float uHz, uHzFar, uDh, uConv; uniform vec2 uSunXZ; uniform vec3 uHzWarm, uHzCool, uGroundLit;\n';
  const HZ_CODE = '{ vec3 wv = transpose(mat3(viewMatrix)) * (-vViewPosition); float dd = length(wv), hz = 1.0 - exp(-uHz * dd) * (1.0 - uHzFar * smoothstep(0.03, 0.6, dd / uDh)); float sd = max(dot(normalize(wv.xz + vec2(1e-5)), uSunXZ), 0.0); gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(uHzCool, uHzWarm, sd * sd), hz); }';
  const CV_CODE = 'gl_FragColor.rgb = mix(gl_FragColor.rgb, uGroundLit, uConv);';
  const hazed = (mat, more) => { mat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, hazeU); sh.fragmentShader = HZ_DECL + sh.fragmentShader.replace('#include <fog_fragment>', (more ? '' : CV_CODE) + HZ_CODE); if (more) more(sh); }; return mat; };
  const LIT = hazed(new THREE.MeshLambertMaterial({ vertexColors: true })), GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
  GLOW.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, convU); sh.fragmentShader = 'uniform float uConv; uniform vec3 uGroundLit;\n' + sh.fragmentShader.replace('#include <fog_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, uGroundLit, min(1.0, uConv * 3.0));'); };
  const T = Asm(), TG = Asm(), R = Asm(), RG = Asm(), SB = Asm(), SBG = Asm(); // town, town glow, room, room glow, suburb, suburb glow

  // ---------------- ground cap (1,000 km, same sphere as the globe) with the suburb painted on it ----------------
  const RD = '#4d4c56', SW = '#bdb5a8', LN = '#6c9649', LN2 = '#79a352', PAVE = '#a9a297', LAND = '#a39f5c';
  const WALLS = ['#efe6d2', '#d9c7a8', '#c8d3d8', '#e8d9b0', '#b9c7a6', '#f2efe8', '#d4b59a', '#a9b8c8'], ROOFS = ['#5b6170', '#7a5a48', '#a5603f', '#4a4854', '#6f6a62', '#8a4a3a'];
  const GREENS = ['#4f8a3c', '#5f9a44', '#6faa4c', '#3f7a3a'], AUT = ['#d98a2b', '#c9612b', '#e0b23a'], CARS = ['#e9e6dc', '#3a3d46', '#c8553d', '#3f6fb5', '#8d8f97', '#d9a441'];
  const LOTS = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const k = r * 6 + i, w = 9 + 2.6 * hash(k, 20), d = 8 + 2.2 * hash(k, 40), set = 6.5 + 2 * hash(k, 60), f = r ? 1 : -1, cx = 6 + (i + 0.5) * 16.333 + (hash(k, 10) - 0.5) * 1.6, cz = r ? 60 - set - d / 2 : 6 + set + d / 2, gs = hash(k, 90) > 0.5 ? 1 : -1;
    LOTS.push({ k, i, cx, cz, w, d, set, f, gs, two: hash(k, 80) > 0.5, wall: WALLS[(k * 5 + 3) % 8], roof: ROOFS[(k * 7 + 1) % 6], pool: k === 4 || k === 9,
      trees: [[cx + (hash(k, 31) - 0.5) * 9, cz - f * (d / 2 + 3 + hash(k, 32) * 4.5), 5 + hash(k, 33) * 3.5], [cx - gs * 4.5, cz + f * (d / 2 + set - 2.2), 4.5 + hash(k, 34) * 2.5]] }); }
  const STRIP = []; for (let i = 0; i < 5; i++) STRIP.push({ i, cx: 6 + (i + 0.5) * 19.6, w: 15 + 3 * hash(i, 50), h: 5 + 4 * hash(i, 51), wall: ['#b06a4c', '#e6dcc6', '#8f98a6', '#c9a36a', '#9b4f3c'][i], roof: ['#9a9ca6', '#b3ab9c', '#8a8794'][i % 3] });
  const mkCan = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const SHX = 0.819 * 6.31, SHZ = 0.5736 * 6.31;
  function paint(wm, hm, s, far, it) { // it.ground / it.roofs: [cx, cz, w, d, colour]; it.cast: [cx, cz, w, d, height] (tile metres)
    const cv = mkCan(wm * s, hm * s), x = cv.getContext('2d'), RR = (cx, cz, w, d, col, c2 = x) => { c2.fillStyle = col; for (const ox of [-wm, 0, wm]) for (const oz of [-hm, 0, hm]) c2.fillRect(Math.round((cx - w / 2 + ox) * s), Math.round((cz - d / 2 + oz) * s), Math.round(w * s), Math.round(d * s)); };
    for (const g of it.ground) RR(...g);
    if (far) { const sc = mkCan(wm * s, hm * s), y = sc.getContext('2d'); for (const [cx, cz, w, d, h] of it.cast) for (let n = 0; n <= 14; n++) RR(cx + SHX * h * n / 14, cz + SHZ * h * n / 14, w, d, '#141a30', y); x.globalAlpha = 0.28; x.drawImage(sc, 0, 0); x.globalAlpha = 1; for (const r of it.roofs) RR(...r); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.flipY = false;
    { const d = x.getImageData(0, 0, cv.width, cv.height).data, lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); let r = 0, g = 0, b = 0, n = 0; for (let k = 0; k < d.length; k += 28) { r += lin(d[k]); g += lin(d[k + 1]); b += lin(d[k + 2]); n++; } t.userData.mean = new THREE.Color(r / n, g / n, b / n); } // mean linear colour of the tile
    return t; }
  const blk = { ground: [[55, 33, 110, 66, RD], [55, 33, 102, 58, SW], [55, 33, 98, 54, LN]], cast: [], roofs: [] };
  for (const l of LOTS) { const h = l.two ? 5.6 : 3.2, qx = l.cx + l.gs * (l.w / 2 + 1.7), qz = l.cz + l.f * (l.d / 2 - 2.75);
    blk.ground.push([6 + (l.i + 0.5) * 16.333, l.f > 0 ? 46.5 : 19.5, 16.333, 27, l.k % 2 ? LN2 : LN], [qx, l.cz + l.f * (l.d / 2 + l.set / 2), 3.2, l.set, '#b9b3a8']);
    blk.cast.push([l.cx, l.cz, l.w + 0.7, l.d + 0.8, h + 1.2], [qx, qz, 3.7, 5.8, 2.8]); blk.roofs.push([l.cx, l.cz, l.w + 0.7, l.d + 0.8, shade(l.roof, 0.86)], [l.cx, l.cz, l.w + 0.1, (l.d + 0.8) * 0.38, l.roof], [qx, qz, 3.7, 5.8, shade(l.roof, 0.9)]);
    if (l.pool) blk.roofs.push([l.cx, l.cz - l.f * (l.d / 2 + 5), 5, 3, '#4fc3d9']);
    for (const [tx, tz, th] of l.trees) { blk.cast.push([tx, tz, th * 0.5, th * 0.5, th]); blk.roofs.push([tx, tz, th * 0.55, th * 0.55, GREENS[l.k % 4]], [tx - 0.3, tz - 0.3, th * 0.3, th * 0.3, GREENS[(l.k + 2) % 4]]); } }
  const stp = { ground: [[55, 13.5, 110, 27, RD], [55, 13.5, 102, 19, SW], [55, 13.5, 98, 15, PAVE]], cast: [], roofs: [] };
  for (const b of STRIP) { stp.cast.push([b.cx, 13.2, b.w, 13, b.h + 0.4]); stp.roofs.push([b.cx, 13.2, b.w, 13, shade(b.roof, 0.8)], [b.cx, 13.2, b.w - 0.8, 12.2, b.roof], [b.cx - 3, 12, 2, 1.6, '#c9ccd2']); }
  const capU = { tBlkN: { value: paint(110, 66, 8, false, blk) }, tBlkF: { value: paint(110, 66, 4, true, blk) }, tStN: { value: paint(110, 27, 8, false, stp) }, tStF: { value: paint(110, 27, 4, true, stp) }, uLand: { value: new THREE.Color(LAND) }, uShF: { value: 0 } }; capU.uTM = { value: capU.tBlkF.value.userData.mean };
  const capMat = hazed(new THREE.MeshLambertMaterial({ color: '#ffffff' }), (sh) => { Object.assign(sh.uniforms, capU);
    sh.vertexShader = 'varying vec2 vXZ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvXZ = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = `uniform sampler2D tBlkN, tBlkF, tStN, tStF; uniform vec3 uLand; uniform float uR, uShF; uniform vec3 uTM; varying vec2 vXZ;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      ` + sh.fragmentShader.replace('#include <map_fragment>', `{ vec2 p = vXZ; float rho = length(p), fm = max(smoothstep(440.0, 640.0, rho), uShF);
        float zb = p.y < -11.0 ? p.y + 11.0 : p.y - 16.0, inS = step(-11.0, p.y) * step(p.y, 16.0); vec2 uv = vec2((p.x - 30.0) / 110.0, zb / 66.0), us = vec2(uv.x, (p.y + 11.0) / 27.0);
        vec3 town = mix(mix(texture2D(tBlkN, uv).rgb, texture2D(tBlkF, uv).rgb, fm), mix(texture2D(tStN, us).rgb, texture2D(tStF, us).rgb, fm), inS);
        float tm = 1.0 - smoothstep(3000.0, 5600.0, rho + (vn(p / 900.0) - 0.5) * 2200.0);
        vec2 q = mat2(0.891, -0.454, 0.454, 0.891) * p; float fh = h21(floor(vec2(q.x / 520.0 + 0.37 * floor(q.y / 340.0), q.y / 340.0)) + 7.0), big = vn(p / 2600.0);
        float dl = min(abs(fract(q.x / 1560.0) - 0.5) * 1560.0, abs(fract(q.y / 1020.0) - 0.5) * 1020.0), wr = 5.0 + 0.0022 * uR, road = (1.0 - smoothstep(wr, wr * 1.6, dl)) * (1.0 - tm);
        vec3 field = uLand * (0.84 + 0.26 * fh + 0.1 * big) + vec3(0.03, 0.02, -0.005) * step(0.74, fh);
        vec3 full = mix(mix(field, vec3(0.36, 0.33, 0.26), road * 0.5), town, tm);
        vec3 cv = uLand * (0.87 + 0.2 * fh + 0.1 * big); cv = mix(cv, uLand * 1.6 + 0.03, road * 0.45); cv = mix(cv, uLand * (0.95 + 0.1 * big) * mix(vec3(1.0), town / uTM, 0.5), tm * 0.6);   // far town: same mean as the fields, half-contrast street grid
        diffuseColor.rgb = mix(full, cv, uConv); }`); });
  { const RE = TR.RE, yCap = (rho) => Y - (RE - Math.sqrt(RE * RE - rho * rho)), rings = [0], seg = 64, pos = [], idx = [];
    for (let i = 0; i <= 48; i++) rings.push(10 ** ((i * 6) / 48));
    rings.forEach((rho) => { for (let s = 0; s < seg; s++) { const a = (s / seg) * TAU; pos.push(rho * Math.cos(a), yCap(rho), rho * Math.sin(a)); } });
    for (let r = 0; r < rings.length - 1; r++) for (let s = 0; s < seg; s++) { const a = r * seg + s, b = r * seg + ((s + 1) % seg), c = a + seg, d = b + seg; idx.push(a, b, c, b, d, c); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    capMat.side = THREE.DoubleSide; const cap = new THREE.Mesh(geo, capMat); cap.receiveShadow = true; cap.frustumCulled = false; SC.layer('town.ground').add(cap); }

  // ---------------- helpers ----------------
  const tree = (A, x, z, h, sd) => { const w = h * 0.55, seed = Math.abs(sd | 0); if (!clearOf(x, z, h, w / 2) || !sunOK(x, z, h, w / 2)) return false; const c = hash(seed, 3) < 0.2 ? AUT[seed % 3] : GREENS[seed % 4];
    A.box(x, Y + h * 0.2, z, 0.36, h * 0.4, 0.36, '#6b4a32'); A.box(x, Y + h * 0.52, z, w, h * 0.34, w, c, hash(seed, 5) * 1.5, 0.88); A.box(x + 0.1 * w, Y + h * 0.75, z - 0.08 * w, w * 0.74, h * 0.28, w * 0.74, c, hash(seed, 6) * 1.5, 1.04); A.box(x, Y + h * 0.93, z, w * 0.42, h * 0.14, w * 0.42, c, 0, 1.2); return true; };
  const TRIM = '#f6f1e6', GLASS = '#2f4656';
  // window on a wall whose outward normal is (nx, nz): kind 0 dark glass, 1 lit from inside, 2 sun reflection
  const win = (A, GL, x, y, z, w, h, nx, nz, kind) => { const col = kind === 1 ? '#ffd27a' : kind === 2 ? '#ff9a3c' : GLASS, k = kind === 1 ? 1.25 : kind === 2 ? 1.7 : 1, B = kind ? GL : A;
    if (nz) { B.box(x, y, z + nz * 0.03, w, h, 0.08, col, 0, k); A.box(x, y - h / 2 - 0.05, z + nz * 0.07, w + 0.2, 0.1, 0.16, TRIM); A.box(x, y + h / 2 + 0.04, z + nz * 0.05, w + 0.16, 0.08, 0.12, TRIM); A.box(x, y, z + nz * 0.075, 0.06, h, 0.03, TRIM); }
    else { B.box(x + nx * 0.03, y, z, 0.08, h, w, col, 0, k); A.box(x + nx * 0.07, y - h / 2 - 0.05, z, 0.16, 0.1, w + 0.2, TRIM); A.box(x + nx * 0.05, y + h / 2 + 0.04, z, 0.12, 0.08, w + 0.16, TRIM); A.box(x + nx * 0.075, y, z, 0.03, h, 0.06, TRIM); } };
  const kindS = (s) => { const v = hash(Math.abs(s | 0), 11); return v < 0.34 ? 2 : v < 0.6 ? 1 : 0; }, kindN = (s) => (hash(s, 12) < 0.4 ? 1 : 0);

  // ---------------- hero ground: roads, sidewalks, lots ----------------
  const yR = G.roadY, yW = G.walkY, yL = G.lawnY, yM = yR + 0.05, YE = '#e8c24a', WH = '#ece9df';
  T.b(-150, 160, Y - 0.2, yR, -15, -7, RD); T.b(-150, 160, Y - 0.2, yR, 12, 20, RD); T.b(26, 34, Y - 0.2, yR + 0.004, -95, 95, RD);
  const walkX = (z0, z1) => { T.b(-150, 26, Y - 0.2, yW, z0, z1, SW); T.b(34, 160, Y - 0.2, yW, z0, z1, SW); }, walkZ = (x0, x1) => { for (const [a, b] of [[-95, -15], [-7, 12], [20, 95]]) T.b(x0, x1, Y - 0.2, yW, a, b, SW); };
  walkX(-7, -5); walkX(-17, -15); walkX(10, 12); walkX(20, 22); walkZ(24, 26); walkZ(34, 36);
  T.b(-74, 24, Y - 0.2, yL, -5, -2.676, LN); T.b(-74, -19, Y - 0.2, yL, -2.676, 8.7, LN); T.b(2.63, 24, Y - 0.2, yL, -2.676, 8.7, LN); T.b(-74, 24, Y - 0.2, yL, 8.7, 10, LN); T.b(-74, 24, Y - 0.2, yL, -71, -17, LN); T.b(36, 134, Y - 0.2, yL, -5, 10, PAVE);     // home strip lot, park, east strip lot
  for (const [a, b] of [[-150, 23], [37, 160]]) for (const zc of [-11, 16]) { T.b(a, b, yR, yM, zc - 0.22, zc - 0.08, YE); T.b(a, b, yR, yM, zc + 0.08, zc + 0.22, YE); }
  for (const [a, b] of [[-95, -18], [-4, 9], [23, 95]]) { T.b(29.78, 29.92, yR, yM, a, b, YE); T.b(30.08, 30.22, yR, yM, a, b, YE); }
  for (let x = -146; x < 20; x += 6) T.b(x, x + 3, yR, yM, -9.07, -8.93, WH);                                             // parking lane
  const zebX = (xc, z0, z1) => { for (let z = z0 + 0.5; z < z1; z += 1) T.b(xc - 1.3, xc + 1.3, yR, yM, z - 0.25, z + 0.25, WH); }, zebZ = (zc, x0, x1) => { for (let x = x0 + 0.5; x < x1; x += 1) T.b(x - 0.25, x + 0.25, yR, yM, zc - 1.3, zc + 1.3, WH); };
  zebX(24.2, -15, -7); zebX(35.8, -15, -7); zebZ(-16.4, 26, 34); zebZ(-5.6, 26, 34); zebX(24.2, 12, 20); zebX(35.8, 12, 20); zebZ(10.6, 26, 34); zebZ(21.4, 26, 34);
  const signal = (x, z) => { if (!clearOf(x, z, 5.2, 0.4)) return; T.box(x, Y + 2.4, z, 0.18, 4.4, 0.18, '#3a3d46'); T.box(x, Y + 4.5, z, 0.42, 1.2, 0.42, '#23252c'); T.box(x, Y + 2.6, z, 0.3, 0.36, 0.3, '#23252c');
    for (const s of [-1, 1]) { TG.box(x + s * 0.22, Y + 4.15, z, 0.04, 0.24, 0.24, '#38e07a', 0, 1.6); T.box(x + s * 0.22, Y + 4.85, z, 0.04, 0.24, 0.24, '#5a1a18'); TG.box(x, Y + 4.85, z + s * 0.22, 0.24, 0.24, 0.04, '#ff3b30', 0, 1.6); T.box(x, Y + 4.15, z + s * 0.22, 0.24, 0.24, 0.04, '#143a20'); TG.box(x, Y + 2.6, z + s * 0.16, 0.2, 0.22, 0.03, '#ff8a3a', 0, 1.3); } };
  for (const [x, z] of [[25, -6], [35, -6], [25, -16], [35, -16], [35, 11], [25, 21], [35, 21]]) signal(x, z);
  const lampPost = (x, z, dz) => { if (!clearOf(x, z, 5.6, 0.5) || !sunOK(x, z, 5.6, 0.2)) return; T.box(x, Y + 2.7, z, 0.14, 5.2, 0.14, '#3a3d46'); T.box(x, Y + 5.3, z + dz * 0.6, 0.14, 0.12, 1.3, '#3a3d46'); T.box(x, Y + 5.2, z + dz * 1.15, 0.3, 0.12, 0.5, '#d9d4c4'); };
  for (const x of [-136, -110, -66, -44, -22, 60, 90, 120]) { lampPost(x, -5.4, -1); lampPost(x + 13, 10.4, 1); }
  G.benches.forEach(([x, z, ry]) => { const p = T.at(x, z > -10 ? yW : yL, z, ry); p(0, 0.45, 0, 1.6, 0.07, 0.46, '#a8794e'); p(0, 0.8, -0.22, 1.6, 0.4, 0.07, '#a8794e'); for (const s of [-0.7, 0.7]) p(s, 0.22, 0, 0.08, 0.44, 0.44, '#3a3d46'); });

  // ---------------- apartment building (hero room: x -5.87..2.43, z -2.476..3.124, floor -1, ceiling 1.9) ----------------
  const ap = G.apt, WB = '#b56d4e', WU = '#efe2c8', INW = '#ecdfc8', ACC = '#5f7f7a';
  T.b(ap.x0, -6.02, Y, 1.9, ap.z0, ap.z1, WB); T.b(-6.02, ap.x1, Y, 1.9, 3.27, ap.z1, WB);                         // rest of the ground floor (solid)
  T.b(-6.02, -5.0, Y, 1.9, ap.z0, -2.476, WB); T.b(-2.6, ap.x1, Y, 1.9, ap.z0, -2.476, WB); T.b(-5.0, -2.6, Y, -0.2, ap.z0, -2.476, WB); T.b(-5.0, -2.6, 1.75, 1.9, ap.z0, -2.476, WB); // south wall; exit window x -5..-2.6, y -0.2..1.75
  T.b(2.43, ap.x1, Y, 1.9, -2.476, 0.55, WB); T.b(2.43, ap.x1, Y, 1.9, 2.3, 3.27, WB); T.b(2.43, ap.x1, Y, -0.35, 0.55, 2.3, WB); T.b(2.43, ap.x1, 1.4, 1.9, 0.55, 2.3, WB);            // east wall; return window z 0.55..2.3, y -0.35..1.4
  T.b(ap.x0, ap.x1, 1.9, 2.2, ap.z0, ap.z1, '#d9d0bf'); T.b(ap.x0, ap.x1, 2.2, 5.1, ap.z0, ap.z1, WU);              // slab, upper floor
  T.b(ap.x0 - 0.2, ap.x1 + 0.2, 5.1, 5.34, ap.z0 - 0.2, ap.z1 + 0.2, '#8d8f97');                                    // roof deck + parapet
  for (const [a, b, c, d] of [[ap.x0 - 0.2, ap.x1 + 0.2, ap.z0 - 0.2, ap.z0 + 0.1], [ap.x0 - 0.2, ap.x1 + 0.2, ap.z1 - 0.1, ap.z1 + 0.2], [ap.x0 - 0.2, ap.x0 + 0.1, ap.z0, ap.z1], [ap.x1 - 0.1, ap.x1 + 0.2, ap.z0, ap.z1]]) T.b(a, b, 5.34, 5.78, c, d, '#4b4f5c');
  for (let i = 0; i < 4; i++) { T.b(-17 + i * 3.4, -14.4 + i * 3.4, 5.34, 5.5, 4.2, 7.6, '#27375a'); T.b(-17 + i * 3.4, -14.4 + i * 3.4, 5.5, 5.53, 5.85, 5.95, '#8fa3c8'); }   // solar panels
  T.b(-3, -1.2, 5.34, 6.2, 0.5, 2, '#c9ccd2'); T.b(-2.8, -1.4, 6.2, 6.3, 0.7, 1.8, '#6f7480'); T.b(0.4, 1.6, 5.34, 5.9, 5, 6.4, '#c9ccd2'); T.b(-8, -5.6, 5.34, 7.6, 2, 4.6, '#d9d0bf'); T.b(-8.1, -5.5, 7.6, 7.75, 1.9, 4.7, '#4b4f5c'); // AC, vents, stair hut
  for (const [a, b, c, d] of [[-5.06, -2.54, 1.75, 1.83], [-5.06, -2.54, -0.28, -0.2], [-5.06, -5.0, -0.2, 1.75], [-2.6, -2.54, -0.2, 1.75]]) T.b(a, b, c, d, ap.z0 - 0.06, -2.45, TRIM);          // exit window frame
  for (const [a, b, c, d] of [[0.49, 2.36, 1.4, 1.48], [0.49, 2.36, -0.43, -0.35], [0.49, 0.55, -0.35, 1.4], [2.3, 2.36, -0.35, 1.4]]) T.b(2.405, ap.x1 + 0.06, c, d, a, b, TRIM);                // return window frame
  T.b(-4.95, -2.65, -0.5, -0.27, ap.z0 - 0.32, ap.z0, '#7a5238'); for (let i = 0; i < 9; i++) T.box(-4.8 + i * 0.26, -0.2, ap.z0 - 0.16, 0.2, 0.16, 0.22, ['#e2574c', '#f2c14e', '#f4f1e8', '#4f8a3c'][i % 4]); // flower box
  for (const x of [-17.2, -13.6]) win(T, TG, x, 0.55, ap.z0, 1.7, 1.5, 0, -1, kindS(x * 3));
  [-17.2, -13.6, -10, -6.4, -3.8, -0.6].forEach((x, i) => win(T, TG, x, 3.6, ap.z0, 1.7, 1.5, 0, -1, [2, 1, 2, 0, 2, 1][i]));
  [-0.8, 5.5].forEach((z, i) => win(T, TG, ap.x1, 3.6, z, 1.6, 1.5, 1, 0, i)); win(T, TG, ap.x1, 0.55, 6, 1.6, 1.5, 1, 0, 1);
  for (let i = 0; i < 6; i++) { win(T, TG, -17 + i * 3.4, 3.6, ap.z1, 1.6, 1.5, 0, 1, kindN(i)); win(T, TG, -17 + i * 3.4, 0.55, ap.z1, 1.6, 1.5, 0, 1, kindN(i + 9)); }
  T.b(-10.2, -8.8, Y, 1.3, ap.z0 - 0.05, ap.z0, '#3a2f2a'); TG.b(-10.0, -9.0, -0.6, 1.1, ap.z0 - 0.08, ap.z0 - 0.05, '#ffcf85', 1.1); T.b(-10.6, -8.4, 1.4, 1.52, ap.z0 - 1.3, ap.z0, '#4b4f5c'); T.b(-10.3, -8.7, Y, yL + 0.05, -5, ap.z0, '#cfc8ba'); // entrance
  for (const bx of [-13.6, -0.6]) { T.b(bx - 1.3, bx + 1.3, 2.1, 2.22, ap.z0 - 1.1, ap.z0, '#d9d0bf'); T.b(bx - 1.3, bx + 1.3, 2.22, 3.1, ap.z0 - 1.1, ap.z0 - 1.04, '#3a3d46'); T.b(bx - 1.3, bx - 1.24, 2.22, 3.1, ap.z0 - 1.1, ap.z0, '#3a3d46'); T.b(bx + 1.24, bx + 1.3, 2.22, 3.1, ap.z0 - 1.1, ap.z0, '#3a3d46'); T.box(bx + 0.7, 2.5, ap.z0 - 0.6, 0.4, 0.56, 0.4, '#4f8a3c'); }
  for (const [a, b] of [[-18.6, -11], [-8, -5.5], [-2.2, 2.4]]) T.b(a, b, Y, Y + 0.85, ap.z0 - 0.75, ap.z0 - 0.1, '#4a7d3a');                                       // hedges
  // interior shell (room layer): floor, wall linings, ceiling, partitions
  for (let i = 0; i < 20; i++) R.b(-5.87, 2.43, Y, Y + 0.02, -2.476 + i * 0.28, -2.476 + (i + 1) * 0.28, ['#9a6b42', '#a37449', '#8f623c'][(i * 7) % 3]);
  T.b(-6.02, -5.87, Y, 1.9, -2.476, 3.27, INW); T.b(-5.87, 2.43, Y, 1.9, 3.124, 3.27, INW); R.b(-5.87, 2.43, 1.87, 1.9, -2.476, 3.124, '#f3ede0');
  for (const [a, b, c, d] of [[-5.87, -5.0, Y, 1.9], [-2.6, 2.43, Y, 1.9], [-5.0, -2.6, Y, -0.2], [-5.0, -2.6, 1.75, 1.9]]) R.b(a, b, c, d, -2.476, -2.452, INW);
  for (const [a, b, c, d] of [[-2.476, 0.55, Y, 1.9], [2.3, 3.124, Y, 1.9], [0.55, 2.3, Y, -0.35], [0.55, 2.3, 1.4, 1.9]]) R.b(2.406, 2.43, c, d, a, b, ACC);
  R.b(-5.87, 2.43, Y, Y + 0.12, -2.452, -2.43, TRIM); R.b(2.39, 2.406, Y, Y + 0.12, -2.45, 3.12, TRIM);
  for (const [a, b] of [[-5.36, -5.04], [-2.56, -2.24]]) R.b(a, b, -0.75, 1.82, -2.44, -2.36, '#e9dcc3'); R.b(-5.45, -2.15, 1.8, 1.84, -2.44, -2.38, '#3a3d46');     // curtains
  for (const [a, b] of [[0.22, 0.5], [2.35, 2.63]]) R.b(2.33, 2.4, -0.8, 1.48, a, b, '#e9dcc3');
  // rug + couch (faces +x) + coffee table
  R.b(0.15, 2.15, Y + 0.02, Y + 0.035, -1.9, 1.5, '#b5533c'); R.b(0.32, 1.98, Y + 0.035, Y + 0.045, -1.73, 1.33, '#ead9bd'); for (let i = 0; i < 6; i++) R.b(0.45, 1.85, Y + 0.045, Y + 0.05, -1.55 + i * 0.52, -1.37 + i * 0.52, i % 2 ? '#2d4a6b' : '#d9a441');
  const CO = '#4f8296', CO2 = '#426f82';
  R.b(-0.6, 0.5, -0.9, -0.7, -1.74, 0.94, CO2); R.b(-0.62, -0.3, -0.9, -0.04, -1.74, 0.94, CO2); R.b(-0.62, 0.52, -0.9, -0.3, -1.76, -1.52, CO); R.b(-0.62, 0.52, -0.9, -0.3, 0.72, 0.96, CO);
  for (const zc of [-1.14, -0.4, 0.34]) { R.b(-0.3, 0.52, -0.7, -0.52, zc - 0.36, zc + 0.36, CO, 1 + (zc + 0.4) * 0.05); R.b(-0.32, -0.15, -0.5, -0.08, zc - 0.35, zc + 0.35, CO, 0.94); }
  R.box(-0.08, -0.36, 0.56, 0.16, 0.36, 0.36, '#d9a441', 0.25); R.box(-0.1, -0.38, -1.38, 0.16, 0.34, 0.32, '#b5533c', -0.2); R.b(-0.64, -0.28, -0.04, -0.01, 0.42, 0.86, '#e3c58a'); R.b(-0.655, -0.62, -0.42, -0.01, 0.42, 0.86, '#e3c58a'); for (const z of [0.5, 0.64, 0.78]) R.b(-0.66, -0.27, -0.42, 0.0, z, z + 0.05, '#b5533c'); // pillows, throw
  for (const [x, z] of [[-0.55, -1.7], [0.45, -1.7], [-0.55, 0.9], [0.45, 0.9]]) R.box(x, -0.95, z, 0.07, 0.1, 0.07, '#2a2622');
  R.b(0.95, 1.55, -0.64, -0.6, -1.25, 0.25, '#a8794e'); R.b(0.99, 1.51, -0.86, -0.82, -1.2, 0.2, '#8f623c'); for (const [x, z] of [[1, -1.2], [1.5, -1.2], [1, 0.2], [1.5, 0.2]]) R.box(x, -0.8, z, 0.05, 0.38, 0.05, '#2a2622');
  R.box(1.1, -0.55, -0.95, 0.09, 0.1, 0.09, '#f4f1e8'); R.box(1.38, -0.55, 0.05, 0.09, 0.1, 0.09, '#e2574c'); R.box(1.3, -0.585, -0.5, 0.36, 0.03, 0.36, '#d9c7a8', 0.3); R.box(1.3, -0.565, -0.5, 0.26, 0.02, 0.26, '#e8a23a', 0.3); // mugs, pizza box
  R.box(1.12, -0.56, -0.2, 0.2, 0.08, 0.2, '#3f6fb5'); R.box(1.12, -0.5, -0.2, 0.16, 0.05, 0.16, '#f2c14e'); R.box(1.42, -0.585, -0.95, 0.05, 0.03, 0.17, '#23252c'); R.box(1.2, -0.54, 0.12, 0.07, 0.12, 0.07, '#d93a3a');      // snack bowl, remote, can
  // TV wall: console, TV body (the screen is a textured plane), shelf, posters, plant
  R.b(1.98, 2.4, -0.98, -0.52, -1.45, 0.45, '#e9e2d2'); R.b(1.97, 1.99, -0.92, -0.58, -1.4, -0.52, '#a8794e'); R.b(1.97, 1.99, -0.92, -0.58, -0.48, 0.4, '#a8794e');
  R.b(2.3, 2.4, -0.23, 0.63, -1.2, 0.3, '#17181c'); R.b(2.05, 2.32, -0.52, -0.44, -1.0, 0.1, '#23252c'); R.box(2.12, -0.46, 0.27, 0.16, 0.12, 0.3, '#f4f1e8'); RG.box(2.035, -0.46, 0.27, 0.01, 0.02, 0.2, '#6ac8ff', 0, 1.6);
  R.box(2.15, -0.38, -1.3, 0.16, 0.26, 0.16, '#c8553d'); for (const [dx, dy, dz] of [[0, 0, 0], [0.05, 0.12, 0.06], [-0.04, 0.2, -0.05], [0.02, 0.3, 0.02]]) R.box(2.15 + dx, -0.16 + dy, -1.3 + dz, 0.2 - dy * 0.3, 0.14, 0.2 - dy * 0.3, GREENS[((dy * 10) | 0) % 4]);
  R.b(2.22, 2.4, 0.95, 0.99, -1.15, 0.25, '#a8794e'); [['#c8553d', 0.2], ['#2d4a6b', 0.26], ['#d9a441', 0.18], ['#f4f1e8', 0.24], ['#4f8a3c', 0.2], ['#7a4a8a', 0.27]].forEach(([c, h], i) => R.box(2.31, 0.99 + h / 2, -1.05 + i * 0.09, 0.14, h, 0.07, c)); R.box(2.3, 1.1, -0.05, 0.12, 0.22, 0.12, '#f2c14e');
  [[-2.0, 0.55, 0.5, 0.7, '#e8a23a', '#2d4a6b'], [-1.5, 0.75, 0.36, 0.48, '#7fb5a8', '#f4f1e8'], [-1.52, 0.2, 0.36, 0.36, '#c8553d', '#f2c14e']].forEach(([z, y, w, h, a, b]) => { R.box(2.395, y, z, 0.02, h + 0.06, w + 0.06, '#2a2622'); R.box(2.385, y, z, 0.02, h, w, a); R.box(2.378, y - h * 0.15, z, 0.02, h * 0.4, w * 0.6, b); });
  const plant = (A, x, z, s, pot) => { A.box(x, Y + 0.02 + 0.2 * s, z, 0.34 * s, 0.4 * s, 0.34 * s, pot); A.box(x, Y + 0.55 * s, z, 0.07, 0.4 * s, 0.07, '#5a4630'); [[0, 0.95, 0, 0.6], [0.2, 0.75, 0.12, 0.42], [-0.18, 0.82, -0.15, 0.46], [0.05, 1.25, -0.05, 0.4], [-0.1, 1.1, 0.2, 0.34]].forEach(([dx, dy, dz, w], i) => A.box(x + dx * s, Y + dy * s, z + dz * s, w * s, 0.3 * s, w * s, GREENS[i % 4], i * 0.6)); };
  plant(R, 2.02, -2.05, 1.25, '#e9e2d2'); plant(R, -5.4, 2.7, 1.0, '#c8553d'); plant(R, -4.6, -2.1, 0.55, '#d9a441'); plant(R, -3.1, -2.12, 0.5, '#e9e2d2');
  // side wall (exit-window wall): bookshelf, posters, floor lamp, bench under the window
  R.b(-2.0, -1.95, Y + 0.02, 0.95, -2.45, -2.12, '#a8794e'); R.b(-0.25, -0.2, Y + 0.02, 0.95, -2.45, -2.12, '#a8794e'); R.b(-2.0, -0.2, 0.9, 0.95, -2.45, -2.12, '#a8794e'); R.b(-1.95, -0.25, Y + 0.02, 0.9, -2.45, -2.41, '#6f4d30');
  for (let s = 0; s < 5; s++) { const y0 = -0.9 + s * 0.37; R.b(-1.95, -0.25, y0 - 0.03, y0, -2.43, -2.12, '#a8794e'); let x = -1.92; for (let i = 0; x < -0.4 && i < 22; i++) { const q = s * 31 + i, w = 0.04 + hash(q, 1) * 0.05, h = 0.2 + hash(q, 2) * 0.12; if (hash(q, 3) > 0.18) R.box(x + w / 2, y0 + h / 2, -2.25, w, h, 0.18, ['#c8553d', '#2d4a6b', '#d9a441', '#f4f1e8', '#4f8a3c', '#7a4a8a', '#e2574c', '#3f6474'][(hash(q, 4) * 8) | 0]); x += w + 0.008 + (hash(q, 5) > 0.85 ? 0.12 : 0); } }
  R.box(-0.7, 1.08, -2.28, 0.26, 0.24, 0.22, '#c8553d'); R.box(-0.7, 1.3, -2.28, 0.34, 0.24, 0.3, '#4f8a3c'); R.box(-1.6, 1.06, -2.28, 0.2, 0.2, 0.16, '#23252c');
  [[0.4, 0.55, 0.5, 0.66, '#f2c14e', '#c8553d'], [1.05, 0.7, 0.4, 0.4, '#2d4a6b', '#7fb5a8'], [1.05, 0.2, 0.4, 0.34, '#ead9bd', '#b5533c']].forEach(([x, y, w, h, a, b]) => { R.box(x, y, -2.44, w + 0.06, h + 0.06, 0.02, '#2a2622'); R.box(x, y, -2.43, w, h, 0.02, a); R.box(x, y + h * 0.1, -2.424, w * 0.55, h * 0.45, 0.02, b); });
  R.box(-2.28, Y + 0.04, -2.05, 0.3, 0.04, 0.3, '#2a2622'); R.box(-2.28, -0.2, -2.05, 0.04, 1.6, 0.04, '#2a2622'); RG.box(-2.28, 0.74, -2.05, 0.34, 0.32, 0.34, '#ffd9a0', 0, 1.35);
  R.b(-4.9, -2.75, -0.62, -0.56, -2.42, -2.05, '#a8794e'); for (const x of [-4.8, -2.85]) R.box(x, -0.8, -2.24, 0.06, 0.4, 0.3, '#2a2622'); R.box(-3.8, -0.5, -2.22, 0.5, 0.1, 0.3, '#ead9bd'); R.box(-4.3, -0.5, -2.22, 0.3, 0.12, 0.26, '#d9a441');
  // back wall: door, coats, desk with a monitor; far wall: sideboard, record player, guitar, pictures
  R.b(-5.87, -5.84, Y, 1.12, 1.2, 2.1, '#8f623c'); R.box(-5.82, 0.0, 1.95, 0.04, 0.05, 0.05, '#d9d4c4'); R.b(-5.87, -5.83, 0.6, 0.66, -0.4, 0.7, '#6f4d30'); [['#c8553d', -0.2], ['#2d4a6b', 0.15], ['#d9a441', 0.5]].forEach(([c, z]) => R.box(-5.78, 0.15, z, 0.14, 0.86, 0.3, c));
  R.b(-5.85, -5.2, -0.28, -0.24, -2.3, -0.9, '#a8794e'); for (const z of [-2.25, -0.95]) R.box(-5.5, -0.62, z, 0.6, 0.7, 0.05, '#2a2622'); R.box(-5.7, 0.08, -1.6, 0.05, 0.4, 0.7, '#17181c'); RG.box(-5.67, 0.08, -1.6, 0.01, 0.34, 0.62, '#7fa8d9', 0, 0.9); R.box(-5.7, -0.18, -1.6, 0.14, 0.12, 0.2, '#17181c'); R.box(-4.85, -0.55, -1.6, 0.45, 0.08, 0.45, '#3a3d46'); R.box(-4.85, -0.78, -1.6, 0.06, 0.4, 0.06, '#2a2622'); R.box(-4.64, -0.3, -1.6, 0.05, 0.5, 0.42, '#3a3d46');
  R.b(0.9, 2.3, Y + 0.02, -0.18, 2.74, 3.12, '#e9e2d2'); R.box(1.3, -0.12, 2.92, 0.44, 0.1, 0.34, '#2a2622'); R.box(1.3, -0.06, 2.92, 0.3, 0.02, 0.3, '#17181c'); R.box(2.0, 0.0, 2.95, 0.2, 0.34, 0.16, '#7fb5a8');
  [[-0.8, 0.6, 0.6, 0.44, '#7fb5a8', '#f2c14e'], [0.2, 0.6, 0.44, 0.6, '#c8553d', '#ead9bd'], [1.5, 0.7, 0.7, 0.5, '#2d4a6b', '#e8a23a']].forEach(([x, y, w, h, a, b]) => { R.box(x, y, 3.11, w + 0.06, h + 0.06, 0.02, '#2a2622'); R.box(x, y, 3.1, w, h, 0.02, a); R.box(x, y - h * 0.12, 3.094, w * 0.6, h * 0.4, 0.02, b); });
  R.box(-4.7, -0.62, 2.9, 0.36, 0.44, 0.12, '#c8763a', 0.3); R.box(-4.7, -0.1, 2.9, 0.07, 0.62, 0.05, '#5a3a22', 0.3); R.box(-4.7, 0.24, 2.9, 0.1, 0.14, 0.05, '#2a2622', 0.3);

  // ---------------- townhouses west of the apartment, east yard, coffee shop, parking ----------------
  ['#d9a79a', '#a9c0c8', '#e8d9b0', '#b9c7a6'].forEach((c, u) => { const x0 = -60 + u * 9, xc = x0 + 4.45;
    T.b(x0, x0 + 8.9, Y, 5.4, -2.4, 8.2, c); for (let k = 0; k < 4; k++) T.box(xc, 5.4 + 0.3 + k * 0.6, 2.9, 9.3 - k * 2.3, 0.62, 11.2, ROOFS[u], 0, 1 - k * 0.04 + (k === 3 ? 0.14 : 0));
    T.box(xc - 2.4, Y + 1.1, -2.45, 1.0, 2.2, 0.1, ['#6b3f2e', '#2d4a6b', '#3f6474', '#8a2f2a'][u]); T.b(xc - 3.2, xc - 1.6, Y, Y + 0.35, -3.6, -2.4, '#cfc8ba'); T.b(xc - 2.9, xc - 1.9, Y, yL + 0.05, -5, -3.6, '#cfc8ba');
    win(T, TG, xc + 1.6, 0.6, -2.4, 2.2, 1.5, 0, -1, kindS(u + 40)); win(T, TG, xc - 2.2, 3.5, -2.4, 1.5, 1.4, 0, -1, kindS(u + 50)); win(T, TG, xc + 1.8, 3.5, -2.4, 1.5, 1.4, 0, -1, kindS(u + 60)); win(T, TG, xc - 2, 3.5, 8.2, 1.5, 1.4, 0, 1, kindN(u + 70)); win(T, TG, xc + 2, 0.6, 8.2, 1.5, 1.4, 0, 1, kindN(u + 80));
    T.b(x0 + 5, x0 + 8.4, Y, Y + 0.7, -3.2, -2.5, '#4a7d3a'); });
  win(T, TG, -24.1, 3.5, 3, 1.5, 1.4, 1, 0, 1);
  T.b(3.4, 4.6, Y, yL + 0.05, -5, 9.9, '#cfc8ba'); T.b(5.6, 11.4, Y, Y + 0.95, -4.9, -4.3, '#4a7d3a'); T.b(6.2, 8.2, yL, Y + 0.9, -1.6, -0.8, '#a8794e'); T.b(5.9, 8.5, yL, Y + 0.6, -2.3, -1.9, '#a8794e'); T.b(5.9, 8.5, yL, Y + 0.6, -0.5, -0.1, '#a8794e'); // side path, hedge, picnic table
  const sh = G.shop, SHC = '#2f6266', yD = yW + 0.02;
  T.b(12, 24, Y, yD, -5, -1, '#b08a62'); for (let x = 12.3; x < 24; x += 0.6) T.b(x, x + 0.04, yD, yD + 0.02, -5, -1, '#8f6d4a');                                                 // patio deck
  T.b(sh.x0, sh.x1, Y, sh.h - 1, sh.z0, sh.z1, SHC); T.b(sh.x0, sh.x1, sh.h - 1, sh.h, sh.z0, sh.z1, '#f1e7d3'); T.b(sh.x0 - 0.15, sh.x1 + 0.15, sh.h, sh.h + 0.22, sh.z0 - 0.15, sh.z1 + 0.15, '#3a3d46'); T.b(sh.x0 + 0.2, sh.x1 - 0.2, sh.h + 0.22, sh.h + 0.26, sh.z0 + 0.2, sh.z1 - 0.2, '#8d8f97');
  for (const [a, b] of [[13.5, 16.3], [18.2, 22.0]]) { TG.b(a, b, -0.55, 1.5, sh.z0 - 0.06, sh.z0, '#ffcf85', 1.25); T.b(a - 0.08, b + 0.08, 1.5, 1.6, sh.z0 - 0.1, sh.z0, TRIM); T.b(a - 0.08, b + 0.08, -0.65, -0.55, sh.z0 - 0.1, sh.z0, TRIM); for (let i = 0; i <= 3; i++) { const x = a + ((b - a) * i) / 3; T.b(x - 0.03, x + 0.03, -0.55, 1.5, sh.z0 - 0.09, sh.z0 - 0.05, TRIM); } }
  T.b(16.7, 17.8, yD, 1.3, sh.z0 - 0.05, sh.z0, '#7a5238'); TG.b(16.85, 17.65, 0.1, 1.15, sh.z0 - 0.08, sh.z0 - 0.05, '#ffcf85', 1.2); TG.b(sh.x1, sh.x1 + 0.06, -0.55, 1.5, -0.4, 1.9, '#ffcf85', 1.2); TG.b(sh.x0 + 1, sh.x1 - 1, -0.4, 1.4, sh.z1, sh.z1 + 0.06, '#ffcf85', 1.1);
  for (let i = 0; i < 16; i++) T.b(sh.x0 + i * 0.6, sh.x0 + (i + 1) * 0.6 - 0.02, 1.75, 1.87, sh.z0 - 1.5, sh.z0, i % 2 ? '#f1e7d3' : '#c8553d'); T.b(sh.x0, sh.x0 + 9.58, 1.6, 1.76, sh.z0 - 1.5, sh.z0 - 1.44, '#c8553d');   // awning
  { const p = T.at(17.75, sh.h + 0.22, sh.z0 + 0.5, 0); p(0, 0.08, 0, 1.5, 0.12, 1.5, '#f4f1e8'); p(0, 0.62, 0, 1.0, 1.0, 1.0, '#f4f1e8'); p(0, 1.14, 0, 0.84, 0.06, 0.84, '#6b3f2e'); p(0.66, 0.66, 0, 0.3, 0.6, 0.22, '#f4f1e8'); p(0.6, 0.66, 0, 0.14, 0.3, 0.24, SHC); // roof sign: a cup
    for (let i = 0; i < 3; i++) p(-0.15 + i * 0.15, 1.45 + i * 0.22, 0, 0.12, 0.2, 0.12, '#f4f1e8', 0.95); }
  T.b(sh.x0 + 1, sh.x0 + 2.4, sh.h + 0.22, sh.h + 0.8, 0.4, 1.7, '#c9ccd2'); T.b(sh.x1 - 2.2, sh.x1 - 1.2, sh.h + 0.22, sh.h + 0.7, 0.6, 1.6, '#8d8f97');
  G.tables.forEach(([x, z], i) => { const y = yD; T.box(x, y + 0.37, z, 0.08, 0.74, 0.08, '#3a3d46'); T.box(x, y + 0.75, z, 0.8, 0.05, 0.8, '#ead9bd'); T.box(x - 0.16, y + 0.83, z + 0.1, 0.09, 0.11, 0.09, '#f4f1e8'); T.box(x + 0.18, y + 0.83, z - 0.12, 0.09, 0.11, 0.09, '#f4f1e8');
    for (const s of [-1, 1]) { T.box(x + s * 0.72, y + 0.44, z, 0.42, 0.05, 0.42, '#c8553d'); T.box(x + s * 0.93, y + 0.68, z, 0.05, 0.5, 0.42, '#c8553d'); T.box(x + s * 0.72, y + 0.21, z, 0.34, 0.42, 0.04, '#3a3d46'); }
    T.box(x, y + 1.4, z + 0.55, 0.06, 2.8, 0.06, '#d9d4c4'); T.box(x, y + 2.62, z + 0.3, 2.3, 0.1, 2.3, i % 2 ? '#f1e7d3' : '#e2674c'); T.box(x, y + 2.74, z + 0.3, 1.3, 0.1, 1.3, i % 2 ? '#e2674c' : '#f1e7d3'); });
  for (const x of [12.3, 15.9, 19, 21.7]) { T.b(x, x + 1.5, yW, yW + 0.5, -5.05, -4.65, '#7a5238'); T.b(x + 0.05, x + 1.45, yW + 0.5, yW + 0.85, -5.0, -4.7, GREENS[(x | 0) % 4]); }
  for (let i = 0; i <= 12; i++) TG.box(12.2 + i * 0.98, 1.97 - Math.sin((i / 12) * Math.PI) * 0.22, -4.9, 0.09, 0.09, 0.09, '#ffe2a0', 0, 1.6); for (const x of [12.2, 23.96]) T.box(x, Y + 1.6, -4.9, 0.07, 3.0, 0.07, '#3a3d46');
  { const p = T.at(11.6, yW, -5.7, 0.3); p(0, 0.45, 0, 0.6, 0.9, 0.08, '#2a2622'); p(0, 0.55, 0.045, 0.46, 0.5, 0.02, '#ead9bd'); }                                               // A-frame board
  T.b(12.5, 24, Y, yL + 0.05, 4.6, 9.8, RD); for (const x of [15.3, 18.1, 20.9]) T.b(x - 0.06, x + 0.06, yL + 0.05, yL + 0.09, 5, 9.6, WH);
  [[22.3, '#e9e6dc'], [19.5, '#3f6fb5']].forEach(([x, c]) => carInto(T, TG, x, yL + 0.05, 7.4, Math.PI / 2, c));
  T.box(-8, yW + 0.3, -5.5, 0.26, 0.6, 0.26, '#d93a3a'); T.box(-8, yW + 0.66, -5.5, 0.16, 0.14, 0.16, '#d93a3a'); T.box(9.6, yW + 0.6, -5.5, 0.5, 1.2, 0.5, '#2d4a8b'); T.box(9.6, yW + 1.24, -5.5, 0.54, 0.1, 0.54, '#23408a'); T.box(24.6, yW + 0.45, -5.4, 0.5, 0.9, 0.5, '#3a3d46');
  [[-52, '#c8553d'], [-33, '#e9e6dc'], [-21.5, '#3a3d46'], [-14.5, '#d9a441'], [5.5, '#7fb5a8'], [16.5, '#8a2f2a'], [47, '#e9e6dc'], [61, '#3f6fb5']].forEach(([x, c]) => carInto(T, TG, x, yR, -8.05, 0, c)); // parked on street A
  // trees: street trees, park
  [-58, -49, -40, -31, -22, -14, 5.9, 10.6].forEach((x, i) => tree(T, x, -4.1 + (i % 2) * 0.3, 6 + hash(i, 70) * 1.8, i + 3));
  for (let x = -70, i = 0; x <= 22; x += 8.5, i++) tree(T, x, -18.7, 6.2 + hash(i, 71) * 2.5, i + 20);
  for (let i = 0; i < 60; i++) { const x = -72 + hash(i, 72) * 94, z = -69 + hash(i, 73) * 47; if (Math.abs(z + 44) > 2.6 && Math.abs(x + 28) > 2.6) tree(T, x, z, 5.5 + hash(i, 74) * 4, i + 40); }
  for (const [x, z] of [[-68, 2], [-66, 6.5], [7.8, 8.2], [-21.5, 2], [-21.3, 6.6]]) tree(T, x, z, 5.6, x * 3);
  T.b(-74, 24, yL, yL + 0.06, -45.2, -42.8, '#cdbf9f'); T.b(-29.2, -26.8, yL, yL + 0.06, -71, -17, '#cdbf9f');                                                                   // park paths
  { const p = T.at(-50, yL, -32, 0.3); p(0, 0.03, 0, 8, 0.06, 6, '#e3d2a4'); for (const s of [-1.6, 1.6]) { p(s, 1.2, -1.2, 0.1, 2.4, 0.1, '#d93a3a'); p(s, 1.2, 1.2, 0.1, 2.4, 0.1, '#d93a3a'); } p(0, 2.4, 0, 3.4, 0.1, 0.1, '#d93a3a'); for (const s of [-0.7, 0.7]) { p(s, 1.5, 0, 0.03, 1.7, 0.03, '#3a3d46'); p(s, 0.62, 0, 0.44, 0.05, 0.2, '#2d4a6b'); }
    p(3, 0.9, 1.5, 1.2, 0.1, 1.2, '#f2c14e'); p(3, 0.45, 1.5, 0.1, 0.9, 0.1, '#3f6fb5'); p(4.5, 0.5, 1.5, 2.2, 0.08, 0.7, '#f2c14e'); }                                           // playground

  // ---------------- suburb: 3D houses within about 640 m (the painted tiles take over beyond) ----------------
  const HB = (A, hf, cx, cy, cz, sx, sy, sz, col, ry, k) => A.box(cx, Y + (cy - Y) * hf, cz, sx, sy * hf, sz, col, ry, k);
  const house = (bx, bz, l, seed) => { const x = bx + l.cx, z = bz + l.cz, hf = 1 - sstep(470, 640, Math.hypot(x, z)), h = l.two ? 5.6 : 3.2, f = l.f, j = 0.93 + 0.14 * hash(seed, 1); if (hf < 0.06 || !clearOf(x, z, h + 3, 8)) return;
    HB(SB, hf, x, Y + h / 2, z, l.w, h, l.d, l.wall, 0, j); for (let k = 0; k < 3; k++) HB(SB, hf, x, Y + h + 0.28 + k * 0.55, z, l.w + 0.7 - k * 0.3, 0.56, (l.d + 0.8) * (1 - k * 0.31), l.roof, 0, 1 - k * 0.05 + (k === 2 ? 0.16 : 0));
    HB(SB, hf, x - l.gs * l.w * 0.3, Y + h + 1.5, z - f * 1.2, 0.7, 1.7, 0.7, '#8a5a48');
    const qx = x + l.gs * (l.w / 2 + 1.7), qz = z + f * (l.d / 2 - 2.75); HB(SB, hf, qx, Y + 1.3, qz, 3.4, 2.6, 5.5, l.wall, 0, j * 0.95); HB(SB, hf, qx, Y + 2.7, qz, 3.7, 0.2, 5.8, l.roof, 0, 0.9); HB(SB, hf, qx, Y + 1.1, qz + f * 2.76, 2.6, 2.1, 0.06, '#f3efe6');
    HB(SB, hf, qx, Y + 0.05, z + f * (l.d / 2 + l.set / 2), 3.2, 0.1, l.set, '#b9b3a8'); HB(SB, hf, x, Y + 1.05, z + f * (l.d / 2 + 0.04), 1.0, 2.1, 0.1, '#6b3f2e'); HB(SB, hf, x, Y + 0.1, z + f * (l.d / 2 + 0.6), 1.6, 0.2, 1.2, '#cfc8ba');
    const ys = l.two ? [1.5, 4.2] : [1.5]; let n = 0;
    for (const wy of ys) for (const wx of [-0.3, 0.3]) for (const s of [1, -1]) { const lit = hash(seed * 13 + n++, 2) < 0.38; HB(lit ? SBG : SB, hf, x + wx * l.w, Y + wy, z + s * (l.d / 2 + 0.03), 1.3, 1.1, 0.08, lit ? '#ffd27a' : GLASS, 0, lit ? 1.25 : 1); }
    for (const wy of ys) for (const s of [1, -1]) { const lit = hash(seed * 13 + n++, 2) < 0.38; HB(lit ? SBG : SB, hf, x + s * (l.w / 2 + 0.03), Y + wy, z - f * 1.5, 0.08, 1.1, 1.3, lit ? '#ffd27a' : GLASS, 0, lit ? 1.25 : 1); }
    if (l.pool) { HB(SB, hf, x, Y + 0.08, z - f * (l.d / 2 + 5), 5.6, 0.16, 3.6, '#e9e2d2'); HB(SB, hf, x, Y + 0.1, z - f * (l.d / 2 + 5), 5, 0.17, 3, '#4fc3d9'); }
    if (hf > 0.25) l.trees.forEach(([tx, tz, th], i) => tree(SB, bx + tx, bz + tz, th * hf, seed * 3 + i));
    if (hf > 0.6 && hash(seed, 4) < 0.62) carInto(SB, null, qx, Y + 0.1, z + f * (l.d / 2 + l.set * 0.5), Math.PI / 2, CARS[(hash(seed, 6) * 6) | 0]); };
  const stripB = (bx, b, seed) => { const x = bx + b.cx, z = 2.2, h = b.h, hf = 1 - sstep(470, 640, Math.hypot(x, z)); if (hf < 0.06 || !clearOf(x, z, h + 1.5, 10)) return;
    HB(SB, hf, x, Y + h / 2, z, b.w, h, 13, b.wall, 0, 0.94 + 0.12 * hash(seed, 1)); HB(SB, hf, x, Y + h + 0.12, z, b.w + 0.3, 0.24, 13.3, b.roof); for (const s of [-1, 1]) { HB(SB, hf, x, Y + h + 0.42, z + s * 6.5, b.w + 0.3, 0.4, 0.3, shade(b.roof, 0.8)); HB(SB, hf, x + (s * b.w) / 2, Y + h + 0.42, z, 0.3, 0.4, 13.3, shade(b.roof, 0.8)); }
    HB(SB, hf, x - 3, Y + h + 0.7, z - 1.2, 2, 0.9, 1.6, '#c9ccd2'); for (let i = 0; i < 3; i++) { HB(SB, hf, x + 1 + i * 1.9, Y + h + 0.34, z - 3.6, 1.6, 0.14, 2.6, '#27375a'); HB(SB, hf, x - 5.5 + i * 1.5, Y + h + 0.36, z + 3.8, 1, 0.24, 1, '#bfe0ea'); } HB(SB, hf, x - 6, Y + h + 0.8, z - 4, 0.5, 1.1, 0.5, '#6f7480'); HB(SB, hf, x + 3.5, Y + h + 0.5, z + 2.5, 1.2, 0.5, 1.2, '#8d8f97'); HB(SB, hf, x, Y + 2.9, z - 7.1, b.w - 1, 0.14, 1.3, ['#c8553d', '#2d4a6b', '#3f6474', '#d9a441', '#f1e7d3'][b.i]);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const q = seed * 9 + i + s + 2, lit = hash(q, 2) < 0.6; HB(lit ? SBG : SB, hf, x + ((i - 1.5) * b.w) / 4.4, Y + 1.5, z + s * 6.53, b.w / 5.6, 1.9, 0.08, lit ? '#ffcf85' : GLASS, 0, lit ? 1.2 : 1); if (h > 6.4) { const l2 = hash(q, 7) < 0.4; HB(l2 ? SBG : SB, hf, x + ((i - 1.5) * b.w) / 4.4, Y + 5, z + s * 6.53, 1.4, 1.3, 0.08, l2 ? '#ffd27a' : GLASS, 0, l2 ? 1.2 : 1); } } };
  let nb = 0;
  for (let bi = -7; bi <= 6; bi++) { const bx = 30 + 110 * bi;
    if (bi !== -1 && Math.abs(bx + 55) < 660) STRIP.forEach((b) => stripB(bx, b, (bi + 20) * 17 + b.i + 400));
    for (let bj = -11; bj <= 10; bj++) { const bz = (bj >= 0 ? 16 : -11) + 66 * bj; if ((bi === -1 && bj === -1) || Math.hypot(bx + 55, bz + 33) > 640) continue; nb++;
      LOTS.forEach((l) => house(bx, bz, l, (bi + 20) * 400 + (bj + 20) * 13 + l.k)); SB.b(bx + 6.5, bx + 103.5, Y, Y + 1.3, bz + 32.94, bz + 33.06, '#c9b08a'); for (let i = 1; i < 6; i++) SB.b(bx + 6 + i * 16.333 - 0.05, bx + 6 + i * 16.333 + 0.05, Y, Y + 1.2, bz + 22, bz + 44, '#c9b08a'); } }
  for (let i = 0; i < 70; i++) { const u = hash(i, 91) * 2 - 1, c = CARS[i % 6]; if (i % 3 === 0) { const z = u * 300; if (Math.abs(z + 11) > 12 && Math.abs(z - 16) > 12 && clearOf(30, z, 3, 4)) carInto(SB, null, hash(i, 92) < 0.5 ? 33.1 : 26.9, yR - 0.02, z, Math.PI / 2, c); } else { const x = u * 300; if (Math.abs(x) > 150) carInto(SB, null, x, Y, hash(i, 93) < 0.5 ? -8 : 19, 0, c); } } // parked cars further out

  // ---------------- meshes into layers ----------------
  const blocks = SC.layer('town.core', { size: 2000, small: [0.17, 1.7] }), room = SC.layer('town.room'); // town.core fades with the ground cap (same r range), after everything in it has converged to the ground colour
  blocks.add(T.mesh(LIT), TG.mesh(GLOW, false), SB.mesh(LIT), SBG.mesh(GLOW, false)); room.add(R.mesh(LIT), RG.mesh(GLOW, false));
  console.log('corridor clear: shop corner', clearOf(13, 2.4, 4.45, 0), '| picnic table', clearOf(7.2, -1.2, 0.9, 1), '| lot cars', clearOf(22.3, 7.4, 1.7, 1), clearOf(19.5, 7.4, 1.7, 1), '| patio umbrella', clearOf(14.6, -3, 3.1, 1.2));
  console.log(`town: ${T.count + TG.count} hero boxes, ${R.count + RG.count} room boxes, ${SB.count + SBG.count} suburb boxes in ${nb} blocks`);

  // ---------------- TV: our own voxel city-driving game (canvas, redrawn per frame; no real game's art, logo or interface) ----------------
  const gcv = mkCan(160, 90), gc = gcv.getContext('2d'), gtex = new THREE.CanvasTexture(gcv); gtex.colorSpace = THREE.SRGBColorSpace; gtex.magFilter = gtex.minFilter = THREE.NearestFilter; gtex.generateMipmaps = false;
  const drawGame = (t) => { const x = gc, ph = (k) => ((t * k) / TR.T) % 1, cx = 80 + Math.sin(TAU * ph(9)) * 7, xc = (u) => cx + (80 - cx) * u, hw = (u) => 5 + 66 * u;
    const g = x.createLinearGradient(0, 0, 0, 40); g.addColorStop(0, '#2b2a6b'); g.addColorStop(0.55, '#c8507a'); g.addColorStop(1, '#ffb65a'); x.fillStyle = g; x.fillRect(0, 0, 160, 40); x.fillStyle = '#fff0b0'; x.fillRect(98, 25, 12, 12);
    for (let i = 0; i < 24; i++) { const bx = ((((i * 9 - ph(4) * 216) % 216) + 216) % 216) - 20, bh = 7 + ((hash(i, 7) * 24) | 0); x.fillStyle = i % 2 ? '#2a2150' : '#3b2a5e'; x.fillRect(bx | 0, 40 - bh, 8, bh); x.fillStyle = '#ffd27a'; for (let k = 0; k < 4; k++) if (hash(i * 5 + k, 8) > 0.45) x.fillRect((bx | 0) + 2 + (k % 2) * 3, 40 - bh + 2 + k * 4, 1, 2); }
    x.fillStyle = '#58784a'; x.fillRect(0, 40, 160, 50); x.fillStyle = '#6a8a52'; for (let k = 0; k < 6; k++) { const u = ((k + ph(280)) % 6) / 6; x.fillRect(0, (40 + 50 * u * u) | 0, 160, Math.ceil(1 + 3 * u)); }
    x.fillStyle = '#3b3a48'; x.beginPath(); x.moveTo(xc(0) - hw(0), 40); x.lineTo(xc(0) + hw(0), 40); x.lineTo(xc(1) + hw(1), 90); x.lineTo(xc(1) - hw(1), 90); x.fill();
    x.fillStyle = '#f2e9c8'; for (let k = 0; k < 7; k++) { const u = (((k + ph(280)) % 7) / 7) ** 2, w = 1 + 3 * u; for (const l of [-0.33, 0.33]) x.fillRect((xc(u) + l * hw(u) - w / 2) | 0, (40 + 50 * u) | 0, Math.ceil(w), Math.ceil(1 + 6 * u)); }
    [['#3f8fd9', -0.66, 0.0, 13], ['#f2c14e', 0.0, 0.4, 17], ['#e9e6dc', 0.66, 0.7, 11]].forEach(([c, l, o, k]) => { const u = ((o + ph(k)) % 1) ** 2 * 0.8, w = 4 + 24 * u, h = 3 + 14 * u, px = xc(u) + l * hw(u) - w / 2, py = 40 + 50 * u - h; x.fillStyle = c; x.fillRect(px | 0, py | 0, w | 0, h | 0); x.fillStyle = '#1b2230'; x.fillRect((px + w * 0.15) | 0, (py + h * 0.1) | 0, (w * 0.7) | 0, (h * 0.35) | 0); x.fillStyle = '#ff3b30'; x.fillRect(px | 0, (py + h * 0.6) | 0, Math.ceil(w * 0.2), Math.ceil(h * 0.2)); x.fillRect((px + w * 0.8) | 0, (py + h * 0.6) | 0, Math.ceil(w * 0.2), Math.ceil(h * 0.2)); });
    const hx = 80 + Math.sin(TAU * ph(23)) * 15; x.fillStyle = 'rgba(10,10,20,0.5)'; x.fillRect((hx - 17) | 0, 82, 34, 4); x.fillStyle = '#e23d3d'; x.fillRect((hx - 16) | 0, 68, 32, 15); x.fillStyle = '#b52a2a'; x.fillRect((hx - 13) | 0, 62, 26, 8); x.fillStyle = '#1b2230'; x.fillRect((hx - 11) | 0, 63, 22, 5); x.fillStyle = '#ff7a5a'; x.fillRect((hx - 15) | 0, 72, 7, 3); x.fillRect((hx + 8) | 0, 72, 7, 3); x.fillStyle = '#17181c'; x.fillRect((hx - 16) | 0, 81, 6, 4); x.fillRect((hx + 10) | 0, 81, 6, 4);
    x.fillStyle = '#e8e8e8'; x.fillRect(125, 56, 30, 30); x.fillStyle = '#1b2230'; x.fillRect(126, 57, 28, 28); x.fillStyle = '#5b6a84'; const mo = (ph(40) * 9) | 0; for (let k = 0; k < 4; k++) { x.fillRect(126, 57 + ((k * 9 + mo) % 27), 28, 2); x.fillRect(128 + k * 8, 57, 2, 28); } x.fillStyle = '#6ad1ff'; x.fillRect(139, 60, 2, 12); x.fillStyle = '#ffe14a'; x.fillRect(138, 70, 4, 4);
    for (let k = 0; k < 6; k++) { x.fillStyle = k < 4 + ((ph(46) * 2) | 0) ? ['#5fd97a', '#5fd97a', '#d9d95f', '#d9d95f', '#e2674c', '#e2674c'][k] : '#2a3040'; x.fillRect(6 + k * 4, 84 - k, 3, 2 + k); }
    gtex.needsUpdate = true; };
  drawGame(0);
  const tvS = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.81), new THREE.MeshBasicMaterial({ map: gtex, color: new THREE.Color(1.35, 1.35, 1.35) })); tvS.position.set(2.295, 0.2, -0.45); tvS.rotation.y = -Math.PI / 2; room.add(tvS);

  // ---------------- moving cars (straight runs that wrap 440 m away; v = L / T so the loop closes) ----------------
  const LC = 440, V1 = LC / TR.T, cars = [];
  [['x', -10.5, 1, 2 - V1 * 9, '#e9e6dc'], ['x', -10.5, 1, 190 - V1 * 9, '#3f6fb5'], ['x', -13.5, -1, 40 + V1 * 9, '#c8553d'], ['x', -13.5, -1, -150 + V1 * 9, '#3a3d46'], ['z', 28, 1, 4 - V1 * 12.5, '#d9a441'], ['z', 28, 1, -170, '#8d8f97'],
    ['z', 32, -1, -34 + V1 * 12.5, '#7fb5a8'], ['z', 32, -1, 150, '#e9e6dc'], ['x', 18, 1, 8 - V1 * 12.5, '#8a2f2a'], ['x', 14, -1, 52 + V1 * 13.3, '#f4f1e8']].forEach(([ax, lane, dir, p0, col]) => {
    const A1 = Asm(), A2 = Asm(); carInto(A1, A2, 0, 0, 0, 0, col); const g = new THREE.Group(); g.add(A1.mesh(LIT), A2.mesh(GLOW, false)); g.rotation.y = ax === 'x' ? (dir > 0 ? 0 : Math.PI) : (dir > 0 ? -Math.PI / 2 : Math.PI / 2); blocks.add(g); cars.push({ g, ax, lane, dir, p0 }); });

  // ---------------- sky dome (backdrop: direction only) ----------------
  const skyU = { uSun: { value: new THREE.Vector3(...TR.SUN_DIR) }, uA: { value: 1 }, uHzWarm: hazeU.uHzWarm, uHzCool: hazeU.uHzCool, uMidW: { value: new THREE.Color('#f79a6a') }, uMidC: { value: new THREE.Color('#8f8cc8') }, uZen: { value: new THREE.Color('#3d5bb0') } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 48, 24), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uSun, uHzWarm, uHzCool, uMidW, uMidC, uZen; uniform float uA; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); float s = max(dot(normalize(d.xz + vec2(1e-5)), normalize(uSun.xz)), 0.0), s2 = s * s, sd = max(dot(d, uSun), 0.0);
        vec3 c = mix(mix(uHzCool, uHzWarm, s2), mix(uMidC, uMidW, s2 * 0.85), smoothstep(0.0, 0.17, d.y)); c = mix(c, uZen, smoothstep(0.08, 0.7, d.y));
        c += vec3(1.0, 0.58, 0.22) * (pow(sd, 10.0) * 0.45 + pow(sd, 90.0) * 1.2) + vec3(1.0, 0.92, 0.72) * smoothstep(0.9990, 0.9994, sd) * 8.0;
        gl_FragColor = vec4(c, uA); }` })); sky.frustumCulled = false; sky.renderOrder = 5; SC.backdrop.add(sky);

  // ---------------- lights: golden sun + cool sky fill outdoors; lamp, sun bounce and TV indoors (the phone light is in _people.js) ----------------
  const sun = S.sunLight, hemi = S.hemi, base = { sc: new THREE.Color(), si: 0, hs: new THREE.Color(), hg: new THREE.Color(), hi: 0 };
  const GOLD = new THREE.Color('#ffab58'), HS = new THREE.Color('#a9b8ea'), HG = new THREE.Color('#c9a174');
  const pl = (c, d, p) => { const l = new THREE.PointLight(c, 0, d, 2); l.position.set(...p); room.add(l); return l; };
  const lampL = pl('#ffb46a', 7, [-2.1, 0.8, -1.85]), bounce = pl('#ffb060', 7, [1.0, -0.75, 1.7]), tvL = pl('#ffa98a', 5, [1.45, 0.3, -0.75]);
  const scam = sun.shadow.camera, tmpC = new THREE.Color();

  // ---------------- air on the fast climb / fall: wind streaks (town.wind) and one cloud to pass through (town.cloud) ----------------
  // Both are world-anchored and pure functions of the camera record (c.pos, c.r, c.rate), so they repeat on the fall home.
  const noOcc = (m, n) => { m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.onBeforeRender = (r, scene, cam, geo) => geo.setDrawRange(0, scene.overrideMaterial ? 0 : n); return m; }; // never an occluder in the depth pre-pass
  const NW = 3200, wp = new Float32Array(NW * 6), we = new Float32Array(NW * 2), D2R = Math.PI / 180;
  for (let i = 0; i < NW; i++) { const az = (2 + 76 * hash(i, 101)) * D2R, el = (3 + 44 * hash(i, 102)) * D2R, rho = 10 ** (1.9 + 4.0 * hash(i, 103)), x = rho * Math.cos(el) * Math.cos(az), y = rho * Math.sin(el), z = rho * Math.cos(el) * Math.sin(az); wp.set([x, y, z, x, y, z], i * 6); we[i * 2] = -1; we[i * 2 + 1] = 1; }
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.BufferAttribute(wp, 3)); wg.setAttribute('aEnd', new THREE.BufferAttribute(we, 1));
  const windU = { uDir: { value: new THREE.Vector3(1, 0, 0) }, uR: { value: 1 }, uS: { value: 0 }, uA: { value: 0 }, uCol: { value: new THREE.Color() } }, WGOLD = new THREE.Color('#ffd9a0'), WWHITE = new THREE.Color('#f2f6ff');
  // each mote is a 1-px line between where it is seen from r 10^(-S/2) and r 10^(+S/2), S in proportion to the radial rate (same idea as the star streaks)
  const wind = noOcc(new THREE.LineSegments(wg, new THREE.ShaderMaterial({ uniforms: windU, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: 'attribute float aEnd; uniform vec3 uDir; uniform float uR, uS, uA; varying float vA; void main(){ vec3 Q = position - uDir * uR * (pow(10.0, aEnd * uS * 0.5) - 1.0); vec3 v = position - uDir * uR; float d = length(v) / uR; vA = uA * smoothstep(0.04, 0.14, d) * smoothstep(0.035, 0.12, length(cross(v / max(length(v), 1e-6), uDir))) * (1.0 - smoothstep(0.3, 0.7, d)) * (0.2 + 0.8 * step(0.0, aEnd * uS)); gl_Position = projectionMatrix * viewMatrix * vec4(Q, 1.0); }',
    fragmentShader: 'uniform vec3 uCol; varying float vA; void main(){ gl_FragColor = vec4(uCol * vA, 1.0); }' })), NW * 2); wind.renderOrder = 11;
  // the cloud: a noise field in the shell 1.5-6 km from C, ray-marched for the 0.9 km in front of the lens only, so it is seen while the camera is in it and clears behind (shell 1.9-3.9 km: about 6 frames on the climb, 2 on the fall)
  const cloudU = { uO: { value: new THREE.Vector3() }, uF: { value: new THREE.Vector3() }, uRt: { value: new THREE.Vector3() }, uU: { value: new THREE.Vector3() }, uSun: { value: new THREE.Vector3(...TR.SUN_DIR) }, uTan: { value: Math.tan((TR.FOV * D2R) / 2) }, uAsp: { value: S.W / S.H }, uK: { value: 0.0095 }, uLit: { value: new THREE.Vector3(1.3, 1.18, 1.0) }, uShade: { value: new THREE.Vector3(0.56, 0.56, 0.68) } };
  const cloud = noOcc(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: cloudU, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec2 vQ; void main(){ vQ = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform vec3 uO, uF, uRt, uU, uSun, uLit, uShade; uniform float uTan, uAsp, uK; varying vec2 vQ;
      float h3(vec3 p){ p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float vn3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
      float nz(vec3 p){ return vn3(p / 2400.0 + 1.7) * 0.32 + vn3(p / 900.0) * 0.32 + vn3(p / 330.0 + 7.3) * 0.23 + vn3(p / 120.0 + 3.1) * 0.13; }
      float dens(vec3 p){ float rho = length(p), ca = dot(p / max(rho, 1.0), vec3(0.912, 0.203, 0.363)), bm = smoothstep(0.966, 0.985, ca);
        float pS = smoothstep(1900.0, 2700.0, rho) * (1.0 - smoothstep(3100.0, 3900.0, rho)) * (1.0 - bm);                       // the climb's shell (carved where the fall bank is)
        float pB = bm * smoothstep(1500.0, 2400.0, rho) * (1.0 - smoothstep(8000.0, 12000.0, rho));                              // bank along the fall approach: finer, thinner wisps (the fall crosses 2.4 km per frame)
        float d = 0.0; if (pS > 0.0) d = pS * smoothstep(0.5 - 0.06 * pS, 0.7, nz(p)); if (pB > 0.0) d = max(d, pB * 0.5 * smoothstep(0.5, 0.66, nz(p * 2.6 + 11.0))); return d; }
      void main(){ vec3 d = normalize(uF + uRt * (vQ.x * uTan * uAsp) + uU * (vQ.y * uTan)); const float L = 900.0; float tmax = L; if (d.y < 0.0) tmax = min(tmax, (-1.0 - uO.y) / d.y);
        float T = 1.0, dt = tmax / 12.0, j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); vec3 col = vec3(0.0);
        for (int i = 0; i < 12; i++) { float t = (float(i) + j) * dt; vec3 p = uO + d * t; float dn = dens(p) * (1.0 - smoothstep(0.45 * L, L, t));
          if (dn > 0.002) { float lit = exp(-2.2 * (dens(p + uSun * 110.0) + dens(p + uSun * 380.0))), a = 1.0 - exp(-dn * dt * uK); col += T * a * mix(uShade, uLit, lit); T *= 1.0 - a; } }
        gl_FragColor = vec4(col, 1.0 - T); }` })), 6); cloud.renderOrder = 10;
  SC.layer('town.cloud', { size: 3000, small: [0.02, 0.2], big: [2.6, 26] }).add(cloud);                             // full for r 1-13 km; the shader is zero outside r 1.0-4.8 km anyway
  SC.layer('town.wind', { size: 100, small: [2.2e-5, 2.2e-4], big: [0.144, 1.44] }).add(wind);                      // r 60 m .. 4,000 km (full 600 m .. 400 km)
  const airL = SC.layers.filter((l) => l.id === 'town.cloud' || l.id === 'town.wind');   // kept just under 'solid' (alpha <= 0.99) so both draw after town.core, which is fading at these distances

  return {
    replaces: ['town.ground', 'town.blocks', 'town.room'],
    update(c) {
      const lr = Math.log10(c.r), h = Math.max(0.5, c.pos[1] - Y), lh = Math.log10(h), t = c.t;
      const wT = 1 - TR.ss(Math.log10(1.5e5), Math.log10(7e5), lr), ind = 1 - TR.ss(Math.log10(4.2), Math.log10(9), lr), Lw = 1 - TR.ss(1.7, 2.5, lr), lrE = lerp(Math.log10(1.8 * h), lr, TR.ss(0.33, 0.5, -c.fwd[1])), cvg = TR.ss(Math.log10(300), Math.log10(2500), lrE), shF = TR.ss(Math.log10(300), 3, lrE);
      base.sc.set(S.L.sun); base.si = S.L.sunI; base.hs.set(S.L.hemiSky); base.hg.set(S.L.hemiGround); base.hi = S.L.hemiI;
      sun.color.copy(base.sc).lerp(GOLD, wT); sun.intensity = lerp(base.si, 7, wT);
      hemi.color.copy(base.hs).lerp(HS, wT); hemi.groundColor.copy(base.hg).lerp(HG, wT); hemi.intensity = lerp(base.hi, lerp(1.35, 0.75, ind), wT);
      lampL.intensity = 3 * Lw; bounce.intensity = 5 * Lw; tvL.intensity = (3.2 + 0.35 * Math.sin((TAU * 67 * t) / TR.T) + 0.2 * Math.sin((TAU * 151 * t) / TR.T)) * Lw;
      const S2 = clamp(3.2 * c.r, 13, 640); scam.left = scam.bottom = -S2; scam.right = scam.top = S2; scam.near = 150 - 1.15 * S2 - 30; scam.far = 150 + 1.15 * S2 + 30; scam.updateProjectionMatrix();
      hazeU.uHz.value = (1 / 1500) * ((200 * (1 - Math.exp(-h / 200))) / h) * (1 - TR.ss(2, lerp(Math.log10(400), 3.2, TR.ss(0.33, 0.5, -c.fwd[1])), lh));   // looking down on the climb the near haze lasts to h ~1.6 km, until the ground has converged (no dip at F824); on the level fall it ends at 400 m as before
      hazeU.uHzFar.value = 0.9 * TR.ss(Math.log10(120), Math.log10(1500), lh) * (1 - TR.ss(4.3, 5, lh)); hazeU.uDh.value = 3570 * Math.sqrt(h);
      convU.uConv.value = cvg; convU.uR.value = c.r; convU.uGroundLit.value.copy(sun.color).multiplyScalar(sun.intensity * TR.SUN_DIR[1]).add(tmpC.copy(hemi.color).multiplyScalar(hemi.intensity)).multiply(capU.uLand.value).multiplyScalar(1 / Math.PI);
      capU.uShF.value = shF; if ('intensity' in sun.shadow) sun.shadow.intensity = 1 - shF;   // real shadows hand over to the painted ones before town.core starts to fade (r 1 km)
      skyU.uA.value = 1 - TR.ss(3.9, 5.1, lh);
      if (Lw > 0.01) drawGame(t);
      const aR = clamp((Math.abs(c.rate) - 0.3) / 3.1, 0, 1); windU.uDir.value.set(c.pos[0] / c.r, c.pos[1] / c.r, c.pos[2] / c.r); windU.uR.value = c.r; windU.uS.value = clamp(c.rate / 60, -0.14, 0.14); windU.uA.value = (0.4 - 0.1 * TR.ss(3, 4.5, lh)) * aR; for (const l of airL) l.alpha = Math.min(l.alpha, 0.99); windU.uCol.value.copy(WGOLD).lerp(WWHITE, TR.ss(2.5, 3.8, lh));
      cloud.visible = c.r > 990 && c.r < 12500; cloudU.uO.value.set(c.pos[0], c.pos[1], c.pos[2]); cloudU.uF.value.set(c.fwd[0], c.fwd[1], c.fwd[2]); cloudU.uRt.value.set(c.right[0], c.right[1], c.right[2]); cloudU.uU.value.set(c.up[0], c.up[1], c.up[2]);
      for (const k of cars) { const p = ((((k.p0 + k.dir * V1 * t) % LC) + LC * 1.5) % LC) - LC / 2; if (k.ax === 'x') k.g.position.set(p, G.roadY, k.lane); else k.g.position.set(k.lane, G.roadY, p); }
    },
  };
}

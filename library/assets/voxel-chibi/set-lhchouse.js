// @reel letter-he-carried
// set-lhchouse.js: the front of a rich Roman house (spot `lhcHouse`): huge dark double door, five real window openings with small warm rooms behind,
// and a courtyard with a low table seen through the door. Proof: reels/_lhc_house_proof.
//
// HOW TO USE (perf):  SET = 'fjallbacka', SPOT = 'lhcHouse';  mood = () => lhcHouseMood('lhcHouseDay', { door: 0, court: 0 })
//   door 0..1  both leaves swing INWARD, 0 -> 95 deg.   court 0..1  golden light pool on the table and on extraChair.   Pure functions of (mood, t).
//   Window actors: pose { pos: windows[i].pos, y: windows[i].y } at size 1.0.  Order: low left, low right, high left, high right, high middle.
//   Doorway actors: inDoor (stands on the step), holdOut / holdIn (the two-shot at the open door).
// Light: every block is lit in stage space by one virtual sun with analytic shadows (boxes) plus virtual lamps in its own shader: no scene lights.
// This file imports nothing and touches no browser global at top level.
export const GROUND = -0.8;
const G = GROUND, D = Math.PI / 180;

/** a camera from orbit numbers; side = metres to screen right. Returns pos / look / fov plus the numbers, so orbit(C.at, { ...C, az }) works too (side 0) */
const cam0 = (at, az, dist, h, lookH, fov, side = 0) => { const c = Math.cos(az * D), s = Math.sin(az * D), x = at[0] + side * c, z = at[2] - side * s; return { at, az, dist, h, lookH, fov, side, pos: [x + dist * s, G + h, z + dist * c], look: [x, G + lookH, z], roll: 0 }; };
const win = (x, sill, y) => ({ pos: [x, G, -1.9], y, x, sill });

export const LHC_HOUSE = {
  front: -1.5, thick: 0.25, h: 4.6, door: { x: 0.75, h: 2.7, z: -1.66 }, step: { z: [-1.5, -1.0], x: [-1.0, 1.0], h: 0.08 }, winW: 0.56, winH: 0.75,
  windows: [win(-1.22, 1.0, 0.78), win(1.22, 1.0, 0.78), win(-1.22, 3.0, 2.82), win(1.22, 3.0, 2.82), win(0, 3.15, 2.93)],
  walk: [[0, G, 5], [0, G, -0.7]], knock: [0, G, -0.75], inDoor: [0, G + 0.08, -1.35], back: [0.55, G, -2.3],
  hookAt: [0, G, 0], behindAt: [0, G, -0.25], holdOut: [0.34, G, -0.84], holdIn: [-0.36, G + 0.08, -1.32],
  table: [0, G, -4.6], tableTop: 0.4, stools: [[-0.52, G, -5.05], [0, G, -5.07], [0.52, G, -5.05], [-1.1, G, -4.62], [1.1, G, -4.62]], extraChair: [0.42, G, -3.95],
  cams: {
    hook: cam0([0, G, 0], 55, 3.8, 0.85, 0.75, 42, 0.3),        // the lead at hookAt left of centre, the door filling the right third, cut by the edge
    behind: cam0([0, G, 0], 6, 4.6, 0.7, 1.1, 46),
    front: cam0([0, G, -1.5], 0, 6.2, 0.5, 2.0, 50),
    hold: cam0([0, G, -1.15], 20, 3.0, 0.85, 0.8, 42),
    through: cam0([0, G, -4.6], 0, 6.2, 1.05, 0.6, 50),          // lens at z 1.6, the jambs frame the table
  },
};
export const LHC_HOUSE_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-60, 60], room: 'lhcHouse' };
export const LHC_HOUSE_MOODS = {
  lhcHouseDay:  { gain: '#fff6e6', lift: '#020200', sat: 1.1, exposure: 1.0, vig: 0.2, hour: 10.5, fjGain: '#fffdfa', fjExposure: 1.0, card: [1.0, 0.97, 0.91], fog: '#dfe6dc', key: 1 },
  lhcHouseDusk: { gain: '#ffeeda', lift: '#05020a', sat: 1.08, exposure: 1.0, vig: 0.3, hour: 10.5, fjGain: '#fff3e6', fjExposure: 1.0, card: [1.0, 0.8, 0.6], fog: '#d89a68', key: 0 },
};
/** a mood with its house keys set: lhcHouseMood('lhcHouseDusk', { door: 1, court: 1 }) */
export const lhcHouseMood = (name = 'lhcHouseDay', keys = {}) => ({ ...LHC_HOUSE_MOODS[name], ...keys });

export function lhcHouseSets({ THREE, tools, hh }) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
  const geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color();

  function makeLhcHouse(grp) {
    const { canvasTex } = tools(grp), S = LHC_HOUSE, Z = S.front, H = S.h, DW = S.door.x, DH = S.door.h;

    // ============ light ============
    // shadow boxes [x0, x1, y0, y1, z0, z1]: facade, eave, door surround, court colonnades, roofs, tree, table, walls, cypresses, pots, bench
    const OCC = [
      [-5, -DW - 0.02, 0, H, -1.74, -1.55], [DW + 0.02, 5, 0, H, -1.74, -1.55], [-DW - 0.02, DW + 0.02, DH + 0.02, H, -1.74, -1.55], [-5.3, 5.3, 4.68, 4.86, -1.7, -1.08],
      [-0.93, -DW, 0, DH, -1.62, -1.38], [DW, 0.93, 0, DH, -1.62, -1.38], [-1.02, 1.02, DH + 0.06, DH + 0.34, -1.6, -1.34],
      [-1.72, -1.52, 0, 2.2, -3.4, -3.2], [-1.72, -1.52, 0, 2.2, -5.0, -4.8], [-1.72, -1.52, 0, 2.2, -6.6, -6.4], [1.52, 1.72, 0, 2.2, -3.4, -3.2], [1.52, 1.72, 0, 2.2, -5.0, -4.8], [1.52, 1.72, 0, 2.2, -6.6, -6.4],
      [-2.9, -1.4, 2.28, 2.45, -8, -2.7], [1.4, 2.9, 2.28, 2.45, -8, -2.7], [-1.35, -0.45, 1.25, 1.85, -6.75, -5.95], [-0.82, 0.82, 0.32, 0.4, -4.86, -4.34],
      [-3.95, -3.7, 0, 0.55, -1.4, 5.5], [3.7, 3.95, 0, 0.55, -1.4, 5.5], [-2.5, -2.14, 0.3, 2.5, -1.05, -0.69], [2.3, 2.66, 0.3, 2.5, -1.05, -0.69], [-1.66, -1.36, 0, 0.45, -1.36, -1.06], [1.36, 1.66, 0, 0.45, -1.36, -1.06],
    ];
    const STREET = [[-12, -1.3, 13.4], [-1.3, 0.1, 14.3], [0.1, 1.5, 13.0], [1.5, 12, 13.9]], street0 = OCC.length; for (const [x0, x1, h] of STREET) OCC.push([x0, x1, 0, h, 9, 9.4]);
    const uSun = { value: new THREE.Vector3(1.3, 1.15, 0.93) }, uDir = { value: new THREE.Vector3(0.3, 0.85, 0.45).normalize() }, uSoft = { value: 1 }, uCourt = { value: 0 }, uHaze = { value: new THREE.Color('#bcd4e4') };
    function rig({ sun = true } = {}) {
      const L = [], u = { uSky: { value: new THREE.Vector3(0.5, 0.5, 0.55) }, uBnc: { value: new THREE.Vector3(0.2, 0.15, 0.1) }, uL: { value: [] }, uC: { value: [] }, uSunK: { value: sun ? 1 : 0 } };
      return { u, L, lamp(x, y, z, r, c, id = null) { L.push({ c, id, i: L.length, s: hh(L.length * 7.3 + x) * 6 }); u.uL.value.push(new THREE.Vector4(x, G + y, z, r)); u.uC.value.push(new THREE.Vector3(...c)); },
        set(fn) { for (const l of L) u.uC.value[l.i].set(...l.c).multiplyScalar(fn(l)); } };
    }
    const u0 = OCC.map((b) => new THREE.Vector3(b[0], G + b[2], b[4])), u1 = OCC.map((b) => new THREE.Vector3(b[1], G + b[3], b[5]));
    function litMaterial(R, uM) {
      const n = R.L.length, no = OCC.length, m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
      m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, R.u, { uM, uSun, uDir, uSoft, uCourt, uHaze, uO0: { value: u0 }, uO1: { value: u1 } });
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP; varying vec3 vSN; uniform mat4 uM;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vSP = (uM * instanceMatrix * vec4(position, 1.)).xyz; vSN = mat3(uM) * mat3(instanceMatrix) * normal;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vSP; varying vec3 vSN; uniform vec3 uSky, uBnc, uSun, uDir, uHaze; uniform float uSoft, uSunK, uCourt; uniform vec3 uO0[${no}], uO1[${no}];
${n ? `uniform vec4 uL[${n}]; uniform vec3 uC[${n}];` : ''}
float lhcShade(vec3 p) { float sh = 1.; vec3 inv = 1. / uDir; for (int i = 0; i < ${no}; i++) { vec3 a = (uO0[i] - p) * inv, b = (uO1[i] - p) * inv, mn = min(a, b), mx = max(a, b); float tn = max(max(mn.x, mn.y), mn.z), tf = min(min(mx.x, mx.y), mx.z), e = uSoft * (0.008 + 0.02 * max(tn, 0.)); sh = min(sh, 1. - smoothstep(-e, e, tf - max(tn, 0.01))); } return sh; }`)
          .replace('#include <color_fragment>', `#include <color_fragment>
 vec3 N = normalize(vSN); vec3 li = uSky * (0.8 + 0.22 * N.y + 0.1 * N.z) + uBnc * max(0., 0.4 - N.y);
 float nd = dot(N, uDir) * uSunK; if (nd > 0.) li += uSun * nd * lhcShade(vSP + N * 0.015);
 ${n ? `for (int i = 0; i < ${n}; i++) { vec3 d = uL[i].xyz - vSP; float r = length(d), a = clamp(1. - r / uL[i].w, 0., 1.); li += uC[i] * a * a * (0.35 + 0.65 * max(0., dot(N, d / r))); }` : ''}
 li *= 1. - 0.34 * uCourt * step(vSP.z, -2.74) * smoothstep(0.75, 1.9, length((vSP.xz - vec2(0.12, -4.35)) * vec2(0.8, 1.0)));
 diffuseColor.rgb *= li; diffuseColor.rgb = mix(diffuseColor.rgb, uHaze, 0.62 * smoothstep(9., 46., length(vSP.xz)));`);
      };
      m.customProgramCacheKey = () => `lhchouse${n}`; return m;
    }
    /** voxel kit: add(tone, x, y0, z, w, h, d, ry, m): x z centre, y0 bottom above the ground, m = brightness. One instanced mesh. R null = self-lit blocks. */
    function kit(par, R, { base = G, gain = 1 } = {}) {
      const A = [], uM = { value: new THREE.Matrix4() };
      return { uM, mesh: null,
        add(t, x, y0, z, w, h, d, ry = 0, m = 1) { A.push([t, x, base + y0 + h / 2, z, w, h, d, ry, m]); },
        done() {
          const mat = R ? litMaterial(R, uM) : new THREE.MeshBasicMaterial({ color: new THREE.Color(gain, gain, gain), fog: false }), im = new THREE.InstancedMesh(geo, mat, A.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
          A.forEach(([t, x, y, z, w, h, d, ry, m], i) => { im.setMatrixAt(i, M.compose(p.set(x, y, z), q.setFromAxisAngle(up, ry), s.set(w, h, d))); im.setColorAt(i, _c.set(t).multiplyScalar(m)); });
          im.frustumCulled = false; par.add(im); this.mesh = im; return this;
        } };
    }

    // ============ palettes ============
    const PLAS = ['#e6cc9a', '#e2c692', '#e9d1a2', '#dec08c', '#e4ca96'], PLASD = ['#d6b783', '#d2b07c'], OCHRE = ['#a8472e', '#a14129', '#b04e33', '#9a3d28', '#a9492f'], STONE = ['#e6dcc4', '#ddd2b8', '#eee5d0', '#d4c8ac'], STONED = ['#bcae90', '#b2a486', '#c6b89a'];
    const TILE = ['#b85a34', '#c46640', '#a84e2c', '#cd7048'], WOODX = ['#3a241a', '#33201a', '#412a1e', '#2d1c16'], WOOD = ['#8a5f3a', '#7a5232', '#966a42', '#6b4628'], BRZ = ['#c8964a', '#b58440', '#dcae60'];
    const PAVE = ['#cdb48a', '#bfa47a', '#d9c49c', '#b59a70', '#c6ad82'], RUT = ['#8e7452', '#98805e', '#856b4a'], DIRT = ['#bd9f70', '#b29466', '#c6a97a'], CLAY = ['#b8683c', '#c4774a', '#a85c34'], GRN = ['#6c8a46', '#7f9c52', '#5c7a3e', '#8ea75c'], CYP = ['#3f5e34', '#4a6c3a', '#365230', '#557840'], LIN = ['#efe2c6', '#e4d4b4', '#f6ecd6'];

    const OR = rig(), IR = rig({ sun: false });
    OR.lamp(0, 1.55, -4.45, 2.9, [1.7, 1.05, 0.36], 'court'); OR.lamp(0.45, 0.85, -3.8, 1.5, [1.5, 0.92, 0.3], 'court');
    for (const [x, sill] of [[-1.22, 1.0], [1.22, 1.0], [-1.22, 3.0], [1.22, 3.0], [0, 3.15]]) IR.lamp(x + (x > 0 ? -0.22 : 0.22), sill + 0.72, -2.42, 1.35, [1.75, 1.0, 0.42], 'room');
    IR.lamp(0, 1.9, -2.85, 2.6, [1.0, 0.8, 0.52], 'pass'); IR.lamp(0.35, 2.2, -2.2, 1.8, [0.5, 0.32, 0.16], 'room');
    const V = kit(grp, OR), I = kit(grp, IR), GL = kit(grp, null, { gain: 1.25 });

    const jar = (K, x, y, z, s, C = CLAY) => [[0.05, 0.03], [0.085, 0.05], [0.105, 0.07], [0.1, 0.06], [0.075, 0.045], [0.045, 0.06], [0.06, 0.025]].reduce((yy, [r, h], i) => { K.add(C[i % C.length], x, yy, z, r * 2 * s, h * s, r * 1.4 * s); K.add(C[(i + 1) % C.length], x, yy, z, r * 1.4 * s, h * s * 0.99, r * 2 * s); return yy + h * s; }, y);
    const leaves = (K, x, y, z, rx, ry, rz, n, s, pal, sd) => { for (let i = 0; i < n; i++) { const a = hh(sd + i * 3.3) * 6.283, v = hh(sd + i * 5.1) * 2 - 1, q = Math.sqrt(1 - v * v) * (0.55 + 0.45 * hh(sd + i * 9.7)); K.add(pick(pal, hh(sd + i * 1.9)), x + rx * q * Math.cos(a), y + ry * v, z + rz * q * Math.sin(a), s, s * 0.8, s, a, 0.9 + 0.25 * clamp(v)); } };
    /** coursed wall in the x direction at face z (faces +z), clean holes [[x0, x1, y0, y1]] */
    function wall(K, z, x0, x1, y0, y1, pal, { holes = [], bw = 0.24, bh = 0.13, dep = 0.25, jit = 0.014, sd = 0, m = 1, dark = null, back = '#6a4a30' } = {}) {
      const n = Math.max(1, Math.round((y1 - y0) / bh)), b = (y1 - y0) / n;
      for (let r = 0; r < n; r++) {
        const y = y0 + r * b, yc = y + b / 2; let segs = [[x0, x1]];
        for (const [a, c, p, q] of holes) if (yc > p && yc < q) segs = segs.flatMap(([s, e]) => [[s, Math.min(e, a)], [Math.max(s, c), e]].filter(([u, v]) => v - u > 0.01));
        for (const [s, e] of segs) K.add(back, (s + e) / 2, y, z - dep + 0.014, Math.max(0.01, e - s - 0.02), b + 0.001, 0.02, 0, m);
        for (const [s, e] of segs) for (let a = s, i = 0; a < e - 0.001; i++) { const j = hh(sd + r * 7.31 + i * 3.17 + s * 5.1), q = hh(sd * 1.7 + r * 3.9 + i * 11.3 + s); let w = bw * (0.7 + 0.7 * j); if (e - a - w < bw * 0.45) w = e - a; K.add(dark && q < 0.07 ? pick(dark, j) : pick(pal, hh(q * 91 + r)), a + w / 2, y, z - dep / 2 + jit * (q - 0.5), w - 0.004, b - 0.003, dep, 0, m * (y < 0.25 ? 0.82 + 0.72 * y : 1) * (0.96 + 0.08 * q)); a += w; }
      }
    }

    // ============ facade ============
    const holesMain = [[-DW, DW, 0, DH], ...S.windows.map((w) => [w.x - S.winW / 2, w.x + S.winW / 2, w.sill, w.sill + S.winH])];
    // exact course breaks at every sill and lintel so the openings are true to size
    const bands = [0, 0.93, 1.0, 1.75, 2.7, 2.78, 3.0, 3.15, 3.75, 3.9, 4.6];
    for (let i = 0; i < bands.length - 1; i++) { const a = bands[i], b = bands[i + 1], low = b <= 0.931; wall(V, Z, -5, 5, a, b, low ? OCHRE : PLAS, { holes: holesMain, sd: 11 + i, dark: low ? null : PLASD, bh: low ? 0.155 : 0.13, back: low ? '#5c2418' : '#8a6a46' }); }
    for (let x = -5; x < 5; x += 0.25) { if (Math.abs(x + 0.125) > 0.93) { V.add(pick(STONE, hh(x * 7.1)), x + 0.125, 0.93, Z + 0.015, 0.246, 0.07, 0.08); V.add(pick(STONED, hh(x * 3.7)), x + 0.125, 0, Z + 0.012, 0.246, 0.13, 0.07); V.add(pick(OCHRE, hh(x * 4)), x + 0.125, 0.86, Z + 0.006, 0.246, 0.035, 0.03, 0, 0.75); }
      if (Math.abs(x + 0.125) > 1.55) { V.add(pick(STONE, hh(x * 9.3)), x + 0.125, 2.72, Z + 0.015, 0.246, 0.09, 0.08); V.add(pick(OCHRE, hh(x)), x + 0.125, 2.64, Z + 0.004, 0.246, 0.05, 0.025); } }
    // pale pilasters and framed red panels on the outer wall (keeps the wide wall rich)
    for (const x of [-4.6, -3.35, -2.02, 2.02, 3.35, 4.6]) { V.add(STONED[0], x, 0.13, Z + 0.04, 0.3, 0.14, 0.11); for (let j = 0; j < 14; j++) V.add(pick(STONE, hh(x * 3 + j * 7)), x, 1.0 + j * 0.246, Z + 0.025, 0.2, 0.242, 0.08); V.add(STONE[2], x, 4.45, Z + 0.04, 0.3, 0.1, 0.12); V.add(STONE[0], x, 2.72, Z + 0.04, 0.27, 0.11, 0.12); }
    const panel = (cx, y0, w, h) => { for (const [dx, dy, ww, hh2] of [[0, 0, w, 0.035], [0, h - 0.035, w, 0.035], [-w / 2 + 0.018, 0.035, 0.035, h - 0.07], [w / 2 - 0.018, 0.035, 0.035, h - 0.07]]) V.add(OCHRE[0], cx + dx, y0 + dy, Z + 0.012, ww, hh2, 0.022); };
    for (const s of [-1, 1]) for (const [cx, w] of [[2.685, 0.92], [3.975, 0.86]]) { panel(s * cx, 1.3, w, 1.14); panel(s * cx, 3.15, w, 1.12);
      for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; V.add(k % 2 ? GRN[0] : GRN[2], s * cx + 0.14 * Math.sin(a), 3.7 + 0.14 * Math.cos(a), Z + 0.02, 0.085, 0.085, 0.03); } V.add(BRZ[0], s * cx, 3.66, Z + 0.02, 0.09, 0.09, 0.035); }
    // eave: rafter ends, fascia, stepped tile roof with ridged cover tiles
    for (let x = -5.1; x < 5.2; x += 0.3) V.add(WOOD[3], x, 4.5, Z + 0.17, 0.085, 0.11, 0.34);
    V.add(WOOD[1], 0, 4.6, Z + 0.3, 10.6, 0.08, 0.1);
    for (let r = 0; r < 4; r++) for (let x = -5.3, i = 0; x < 5.3; x += 0.2, i++) { const z = Z + 0.32 - r * 0.2, y = 4.66 + r * 0.1; V.add(pick(TILE, hh(i * 3.1 + r * 7)), x + 0.1, y, z, 0.196, 0.06, 0.24); V.add(pick(TILE, hh(i * 5.7 + r)), x + 0.1, y + 0.05, z, 0.085, 0.055, 0.245, 0, 1.12); if (r === 0) V.add(TILE[2], x + 0.1, y + 0.01, z + 0.13, 0.11, 0.1, 0.03, 0, 1.15); }
    for (let x = -5.3; x < 5.3; x += 0.3) V.add(pick(TILE, hh(x * 11)), x + 0.15, 5.03, Z - 0.42, 0.296, 0.11, 0.2);

    // ---- door surround: thick pale stone jambs, lintel, cornice, two corbel heads
    for (const s of [-1, 1]) { for (let j = 0; j < 9; j++) { const q = j % 2; V.add(pick(STONE, hh(j * 3.1 + s)), s * (DW + 0.085 + 0.008 * q), j * DH / 9, Z - 0.06, 0.17 + 0.016 * q, DH / 9 - 0.006, 0.36); } V.add(STONED[1], s * (DW + 0.1), 0, Z - 0.01, 0.23, 0.22, 0.32); V.add(STONE[2], s * (DW + 0.09), DH - 0.11, Z + 0.0, 0.23, 0.11, 0.36); }
    for (let i = 0; i < 5; i++) V.add(pick(STONE, hh(i * 9.1)), -0.76 + i * 0.38, DH, Z - 0.05, 0.374, 0.24, 0.38);
    for (const s of [-1, 1]) V.add(STONE[1], s * 0.92, DH, Z - 0.05, 0.1, 0.24, 0.38);
    V.add(STONE[2], 0, DH + 0.24, Z + 0.02, 2.04, 0.08, 0.4); for (let x = -0.9; x < 0.95; x += 0.15) V.add(STONED[0], x, DH + 0.18, Z + 0.15, 0.07, 0.06, 0.06);
    V.add(STONE[3], 0, DH + 0.02, Z + 0.135, 0.2, 0.2, 0.05); for (const x of [-0.042, 0.042]) V.add('#4a3a28', x, DH + 0.13, Z + 0.165, 0.035, 0.03, 0.012); V.add(STONED[1], 0, DH + 0.07, Z + 0.17, 0.05, 0.06, 0.03);
    // reveal behind the frame, down to the passage
    for (const s of [-1, 1]) for (let j = 0; j < 9; j++) V.add(pick(STONED, hh(j + s * 5)), s * (DW + 0.05), j * DH / 9, Z - 0.29, 0.1, DH / 9 - 0.004, 0.1);
    // doorstep
    for (let i = 0; i < 6; i++) { V.add(pick(STONE, hh(i * 3.3)), -0.834 + i * 0.3336, 0, -1.135, 0.33, S.step.h, 0.27); V.add(pick(STONE, hh(i * 5.9)), -0.834 + i * 0.3336, 0, -1.385, 0.33, S.step.h - 0.002, 0.225); }
    for (let i = 0; i < 4; i++) V.add(pick(STONED, hh(i)), -0.56 + i * 0.375, 0, -1.63, 0.37, S.step.h - 0.004, 0.3);

    // ---- window surrounds and shutters laid flat on the wall
    S.windows.forEach((w, wi) => {
      const x = w.x, y = w.sill, hw = S.winW / 2;
      V.add(STONE[2], x, y - 0.07, Z + 0.035, S.winW + 0.12, 0.07, 0.11); V.add(STONE[0], x, y + S.winH, Z + 0.025, S.winW + 0.12, 0.09, 0.09); V.add(STONE[2], x, y + S.winH + 0.09, Z + 0.035, S.winW + 0.17, 0.035, 0.11);
      for (const s of [-1, 1]) for (let j = 0; j < 5; j++) V.add(pick(STONE, hh(wi * 7 + j + s)), x + s * (hw + 0.022), y + j * S.winH / 5, Z + 0.008, 0.044, S.winH / 5 - 0.004, 0.045);
      const sides = wi < 2 ? [Math.sign(x)] : [-1, 1], sw = wi < 2 ? 0.27 : 0.23;
      for (const s of sides) { const cx = x + s * (hw + 0.047 + sw / 2); for (let i = 0; i < 3; i++) V.add(pick(['#3f6a5c', '#47776a', '#376054'], hh(i + wi * 3 + s)), cx - sw / 3 + i * sw / 3, y, Z + 0.035, sw / 3 - 0.005, S.winH, 0.04);
        for (const yy of [0.1, 0.6]) { V.add('#2c4a40', cx, y + yy, Z + 0.062, sw - 0.02, 0.05, 0.018); V.add('#2a221c', cx - s * sw * 0.36, y + yy + 0.01, Z + 0.075, 0.07, 0.028, 0.012); } }
    });

    // ---- rooms behind the windows: back wall z -2.7, side walls, floor, ceiling; a shelf, cloth and a lamp each
    const RW = ['#b98e62', '#b0865c', '#c29668', '#a87e56'], RD = ['#8a5a3c', '#7e5036'];
    const room = (x0, x1, y0, y1, k) => {
      wall(I, -2.7, x0, x1, y0, y1, RW, { sd: 41 + k, dep: 0.1, bw: 0.2, bh: 0.12, back: '#3a2414' });
      for (const x of [x0, x1]) for (let y = y0; y < y1 - 0.01; y += 0.2) for (let z = -2.68; z < -1.8; z += 0.23) I.add(pick(RW, hh(x * 3 + y * 5 + z * 7)), x, y, z + 0.11, 0.06, Math.min(0.198, y1 - y), 0.225, 0, 0.85);
      for (let x = x0; x < x1 - 0.01; x += 0.19) { const w = Math.min(0.186, x1 - x); I.add(pick(WOOD, hh(x * 9 + k)), x + w / 2, y0 - 0.06, -2.22, w, 0.06, 0.96, 0, 0.9); I.add(pick(WOOD, hh(x * 5 + k)), x + w / 2, y1, -2.22, w, 0.06, 0.96, 0, 0.7); }
    };
    [[-1.78, -0.92, 0.55, 2.1], [0.92, 1.78, 0.55, 2.1], [-1.78, -0.56, 2.8, 4.3], [0.56, 1.78, 2.8, 4.3], [-0.54, 0.54, 2.82, 4.34]].forEach(([x0, x1, y0, y1], k) => {
      room(x0, x1, y0, y1, k);
      const w = S.windows[k], s = w.x > 0 ? -1 : 1, lx = w.x + s * 0.22, ly = w.sill + 0.56;
      I.add(WOOD[2], w.x, w.sill + 0.5, -2.62, 0.62, 0.035, 0.14); I.add(CLAY[1], lx, ly - 0.025, -2.6, 0.09, 0.04, 0.08); GL.add('#ffcf72', lx, ly + 0.015, -2.6, 0.032, 0.05, 0.025); GL.add('#fff0c0', lx, ly + 0.05, -2.6, 0.018, 0.035, 0.016);
      jar(I, w.x - s * 0.17, w.sill + 0.535, -2.62, 0.55, k % 2 ? ['#4a7d86', '#568a92'] : CLAY);
      const CUR = k % 2 ? ['#9c3a30', '#ac473a'] : ['#3f6a72', '#4b7a80'];
      I.add(BRZ[1], w.x, w.sill + 0.93, -2.5, 0.8, 0.022, 0.022);
      for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) { const v = j / 11, wd = 0.045 * (1 - 0.55 * Math.max(0, 1 - Math.abs(v - 0.42) / 0.42)); I.add(CUR[i % 2], w.x - s * 0.34 + s * i * wd, w.sill + 0.93 - (j + 1) * 0.078, -2.5 + 0.018 * (i % 2), wd + 0.004, 0.08, 0.025); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; I.add(i % 2 ? '#c8964a' : '#8e3a32', w.x + s * 0.02 + 0.085 * Math.sin(a), w.sill + 0.82 + 0.085 * Math.cos(a), -2.685, 0.045, 0.045, 0.012); }
    });

    // ---- passage behind the door: plastered walls with a red dado, mosaic floor, beamed ceiling
    for (const s of [-1, 1]) for (let y = 0, r = 0; y < 2.72; y += 0.16, r++) for (let z = -2.7, i = 0; z < -1.76; z += 0.235, i++) I.add(y < 0.9 ? pick(OCHRE, hh(r * 3 + i + s)) : pick(RW, hh(r * 7 + i * 3 + s)), s * 0.91, y, z + 0.117, 0.05, 0.157, 0.232);
    for (const s of [-1, 1]) I.add(STONE[1], s * 0.89, 0.9, -2.23, 0.035, 0.05, 0.94);
    for (let x = -0.9, i = 0; x < 0.89; x += 0.15, i++) for (let z = -2.7, j = 0; z < -1.78; z += 0.15, j++) I.add((i === 0 || i === 11) ? '#94432c' : (i === 1 || i === 10) ? '#d8c8a4' : (i + j) % 4 === 0 ? '#8a6e56' : pick(['#cbb48c', '#c2a982', '#d4bf98'], hh(i * 7 + j * 3)), x + 0.075, -0.05, z + 0.075, 0.146, 0.052 + 0.003 * hh(i * 5 + j), 0.146);
    for (let x = -0.9; x < 0.89; x += 0.2) I.add(pick(WOOD, hh(x * 3)), x + 0.1, 2.72, -2.23, 0.196, 0.08, 0.96, 0, 0.8); for (let z = -2.55; z < -1.8; z += 0.34) I.add(WOOD[3], 0, 2.64, z, 1.82, 0.08, 0.09);

    // ---- the inner face of the house toward the court (keeps every view into the court closed)
    wall(V, -2.72, -2.9, -0.9, 0, 4.5, PLAS, { sd: 71, dep: 0.02, back: '#8a6a46' }); wall(V, -2.72, 0.9, 2.9, 0, 4.5, PLAS, { sd: 72, dep: 0.02, back: '#8a6a46' }); wall(V, -2.72, -0.9, 0.9, 4.4, 4.5, PLAS, { sd: 73, dep: 0.02, back: '#8a6a46' });

    // ============ courtyard ============
    for (let x = -2.9, i = 0; x < 2.89; x += 0.29, i++) for (let z = -8.1, j = 0; z < -2.72; z += 0.29, j++) V.add(pick(PAVE, hh(i * 3.7 + j * 9.1)), x + 0.145, -0.1, z + 0.145, 0.282, 0.1 + 0.006 * hh(i + j * 7), 0.282, 0, (i + j) % 2 ? 1.06 : 0.96);
    // back wall: red dado, cream plaster, niche with a jar, painted garden band, tile coping
    wall(V, -8.0, -2.9, 2.9, 0, 0.8, OCHRE, { sd: 81, dep: 0.2 }); wall(V, -8.0, -2.9, 2.9, 0.8, 2.3, PLAS, { sd: 82, dep: 0.2, holes: [[-0.28, 0.28, 1.0, 1.7]], back: '#8a6a46' }); V.add('#2f5866', 0, 1.0, -8.17, 0.56, 0.7, 0.04); jar(V, 0, 1.04, -8.06, 1.5); V.add(STONE[2], 0, 0.96, -7.97, 0.7, 0.06, 0.12); V.add(STONE[0], 0, 1.7, -7.97, 0.7, 0.08, 0.1);
    for (let i = 0; i < 150; i++) { const x = (i % 2 ? 1 : -1) * (0.55 + 1.6 * hh(i * 3.1)), y = 0.84 + 0.55 * hh(i * 5.3) ** 1.5; V.add(i % 9 === 0 ? '#c85a3a' : pick(GRN, hh(i * 7)), x, y, -7.985, 0.07, 0.06, 0.02); }
    for (let x = -2.9; x < 2.89; x += 0.2) { V.add(pick(TILE, hh(x * 13)), x + 0.1, 2.3, -8.05, 0.196, 0.09, 0.36); V.add(pick(TILE, hh(x * 7)), x + 0.1, 2.38, -8.05, 0.09, 0.05, 0.38, 0, 1.12); }
    // upper storey: a shaded loggia with little columns, railing, awnings, its own tiled roof
    wall(V, -8.55, -2.9, 2.9, 2.3, 3.9, ['#9a5a3c', '#8e5036', '#a46244'], { sd: 85, dep: 0.1, back: '#4a2a1c', holes: [[-1.75, -1.25, 2.75, 3.45], [-0.25, 0.25, 2.75, 3.45], [1.25, 1.75, 2.75, 3.45]] }); for (const x of [-1.5, 0, 1.5]) { V.add('#2a1a14', x, 2.75, -8.68, 0.5, 0.7, 0.04); V.add(STONE[2], x, 3.45, -8.52, 0.62, 0.09, 0.14); }
    V.add(STONE[0], 0, 2.42, -8.2, 5.8, 0.09, 0.4); for (let x = -2.85; x < 2.9; x += 0.19) V.add(pick(WOOD, hh(x * 17)), x, 2.51, -8.05, 0.045, 0.34, 0.045); V.add(WOOD[1], 0, 2.85, -8.05, 5.8, 0.06, 0.08);
    for (const x of [-2.25, -0.75, 0.75, 2.25]) { for (let j = 0; j < 8; j++) V.add(pick(STONE, hh(j * 3 + x)), x, 2.51 + j * 0.17, -8.14, 0.14, 0.168, 0.14); V.add(STONE[2], x, 3.87, -8.14, 0.26, 0.08, 0.22); }
    for (const [x, c] of [[-1.5, ['#a83a30', '#e8d4a8']], [1.5, ['#a83a30', '#e8d4a8']], [0, ['#3f6a72', '#e8d4a8']]]) for (let i = 0; i < 7; i++) for (let r = 0; r < 3; r++) V.add(c[i % 2], x - 0.48 + i * 0.16, 3.74 - r * 0.08 - (r === 2 && i % 2 ? 0.03 : 0), -8.08 + r * 0.12, 0.158, 0.05, 0.13);
    for (let r = 0; r < 3; r++) for (let x = -3.0, i = 0; x < 2.99; x += 0.2, i++) { const z = -8.0 - r * 0.22; V.add(pick(TILE, hh(i * 3 + r * 9)), x + 0.1, 3.95 + r * 0.1, z, 0.196, 0.07, 0.26); V.add(pick(TILE, hh(i + r)), x + 0.1, 4.01 + r * 0.1, z, 0.085, 0.055, 0.265, 0, 1.12); }
    for (let i = 0; i < 110; i++) { const u = hh(i * 3.1), x = -2.55 + 0.9 * u + 0.2 * hh(i * 7), y = 3.95 - 1.5 * hh(i * 5.3) * (1 - u); V.add(i % 3 ? pick(GRN, hh(i)) : pick(['#c23a78', '#d44a88', '#b02c68'], hh(i * 9)), x, y, -7.95 + 0.06 * hh(i * 11), 0.09, 0.075, 0.06); }
    for (const x of [-0.9, 0.9]) { V.add('#3a2a1c', x, 2.02, -7.86, 0.012, 0.4, 0.012); V.add(BRZ[1], x, 1.92, -7.86, 0.13, 0.1, 0.11); V.add(BRZ[2], x, 2.02, -7.86, 0.17, 0.025, 0.15); }
    // side walls, colonnades, tiled roof edges
    for (const s of [-1, 1]) {
      for (let y = 0, r = 0; y < 2.7; y += 0.15, r++) for (let z = -8, i = 0; z < -2.75; z += 0.33, i++) V.add(y < 0.8 ? pick(OCHRE, hh(r * 5 + i + s)) : pick(PLAS, hh(r * 3 + i * 7 + s)), s * 2.82, y, z + 0.165, 0.16, 0.147, 0.326);
      for (const z of [-3.3, -4.9, -6.5]) { const x = s * 1.62; V.add(STONED[0], x, 0, z, 0.32, 0.09, 0.32); for (let j = 0; j < 12; j++) { V.add(pick(STONE, hh(j + z + s)), x, 0.09 + j * 0.165, z, 0.19, 0.163, 0.13); V.add(pick(STONE, hh(j * 3 + z)), x, 0.09 + j * 0.165, z, 0.13, 0.161, 0.19); } V.add(j2(x, z), x, 0.09, z, 0.22, 0.55, 0.22); V.add(STONE[2], x, 2.07, z, 0.3, 0.09, 0.3); }
      V.add(WOOD[1], s * 1.62, 2.16, -5.35, 0.14, 0.13, 5.3);
      for (let r = 0; r < 5; r++) for (let z = -8, i = 0; z < -2.74; z += 0.2, i++) { const x = s * (1.45 + r * 0.29), y = 2.27 + r * 0.09; V.add(pick(TILE, hh(i * 3 + r * 5 + s)), x, y, z + 0.1, 0.32, 0.055, 0.196); V.add(pick(TILE, hh(i + r)), x, y + 0.045, z + 0.1, 0.325, 0.05, 0.085, 0, 1.12); }
    }
    function j2(x, z) { return OCHRE[Math.floor(hh(x * 3 + z) * 4)]; }   // red foot of a column
    // small tree in a raised bed, urns, benches
    for (const [x, w] of [[-1.21, 0.1], [-0.59, 0.1]]) V.add(STONE[1], x, 0, -6.35, w, 0.2, 0.72); for (const z of [-6.0, -6.7]) V.add(STONE[0], -0.9, 0, z, 0.72, 0.2, 0.1); V.add('#5c422c', -0.9, 0, -6.35, 0.52, 0.17, 0.6);
    for (let j = 0; j < 9; j++) V.add(pick(WOOD, hh(j * 3)), -0.9 + 0.035 * Math.sin(j * 0.9), 0.17 + j * 0.13, -6.35, 0.12 - 0.005 * j, 0.135, 0.11 - 0.004 * j);
    leaves(V, -0.9, 1.62, -6.35, 0.55, 0.42, 0.45, 340, 0.1, GRN, 5); for (let i = 0; i < 14; i++) V.add(i % 2 ? '#f0902c' : '#f4a838', -0.9 + 0.45 * Math.sin(i * 2.4), 1.4 + 0.5 * hh(i * 3), -6.35 + 0.36 * Math.cos(i * 2.4) + 0.06, 0.075, 0.075, 0.075);
    leaves(V, -0.9, 0.22, -6.35, 0.3, 0.1, 0.3, 40, 0.07, GRN, 31);
    jar(V, 1.2, 0, -6.9, 2.2); jar(V, 0.86, 0, -7.45, 1.5); jar(V, -2.2, 0, -7.4, 2.0); jar(V, 2.2, 0, -5.7, 1.7); jar(V, -2.15, 0, -4.1, 1.4);
    for (const s of [-1, 1]) { V.add(STONE[0], s * 2.45, 0.26, -5.7, 0.34, 0.07, 1.0); for (const z of [-6.1, -5.3]) V.add(STONED[0], s * 2.45, 0, z, 0.28, 0.26, 0.14); }
    // long low table: plank top at 0.40, red runner, bowls with fruit and olives, flat bread, jug, cups
    for (let i = 0; i < 4; i++) V.add(pick(['#a06a3c', '#94602f', '#ad7646'], hh(i * 3)), 0, 0.345, -4.795 + i * 0.13, 1.7, 0.055, 0.126); for (const x of [-0.76, 0.76]) for (const z of [-4.8, -4.4]) V.add(WOOD[3], x, 0, z, 0.08, 0.35, 0.08); V.add(WOOD[1], 0, 0.27, -4.6, 1.5, 0.07, 0.04);
    V.add('#9c3b30', 0, 0.4, -4.6, 1.1, 0.008, 0.24); for (const z of [-4.7, -4.5]) V.add('#d8a84c', 0, 0.408, z, 1.1, 0.003, 0.022);
    const bowl = (x, z, r, fill) => { V.add(CLAY[2], x, 0.405, z, r * 1.2, 0.025, r * 1.2); V.add(CLAY[1], x, 0.43, z, r * 2, 0.04, r * 1.5); V.add(CLAY[0], x, 0.43, z, r * 1.5, 0.042, r * 2); for (let i = 0; i < 11; i++) V.add(pick(fill, hh(i * 3 + x * 9)), x + r * 0.55 * Math.sin(i * 2.4), 0.462 + (i < 4 ? 0.035 : 0), z + r * 0.55 * Math.cos(i * 2.4), r * 0.5, r * 0.46, r * 0.5, i); };
    bowl(-0.46, -4.62, 0.11, ['#c23b2c', '#d8652e', '#8e2a48']); bowl(0.4, -4.68, 0.095, ['#5c6a2c', '#3c3420', '#6e7a34']); bowl(0.02, -4.5, 0.07, ['#e8c85a', '#d8b048']);
    for (const [x, z, a] of [[-0.16, -4.66, 0.4], [-0.05, -4.71, -0.5], [0.68, -4.5, 0.2], [-0.72, -4.5, -0.3]]) { V.add('#d9a35c', x, 0.405, z, 0.16, 0.035, 0.12, a); V.add('#eabf7c', x, 0.44, z, 0.11, 0.018, 0.08, a); }
    jar(V, 0.2, 0.405, -4.7, 0.95, ['#b86a40', '#c87a4c']); for (const [x, z] of [[-0.3, -4.42], [0.62, -4.66], [-0.62, -4.72], [0.28, -4.44]]) { V.add(CLAY[1], x, 0.405, z, 0.055, 0.075, 0.055); V.add('#5a1a20', x, 0.475, z, 0.038, 0.008, 0.038); }
    for (const [x, , z] of S.stools) { V.add(WOOD[0], x, 0.21, z, 0.3, 0.05, 0.28); V.add('#3f6a72', x, 0.26, z, 0.26, 0.025, 0.24); for (const a of [-0.11, 0.11]) for (const b of [-0.1, 0.1]) V.add(WOOD[3], x + a, 0, z + b, 0.045, 0.21, 0.045); }

    // ============ forecourt ============
    for (let x = -3.72, i = 0; x < 3.7; x += 0.24, i++) for (let z = -1.5, j = 0; z < 7.4; z += 0.24, j++) {
      const rut = Math.abs(Math.abs(x + 0.12 - 0.07 * Math.sin(z * 0.8)) - 0.56) < 0.1, q = hh(i * 3.7 + j * 9.1), ck = Math.abs(x + 0.12) > 2.3 && q < 0.4, patch = Math.sin(x * 2.1 + 1.3 * Math.sin(z * 1.1)) + Math.sin(z * 1.7 + x * 0.6);
      V.add(ck ? pick(DIRT, q * 2.5) : rut ? pick(RUT, q) : patch > 0.9 ? pick(['#ac906a', '#b59a72'], q) : patch < -1.0 ? pick(['#dcc8a2', '#e2d0ac'], q) : pick(PAVE, q), x + 0.12, -0.12, z + 0.12, 0.232, 0.12 + 0.012 * (hh(i * 5 + j) - 0.5) - (rut ? 0.022 : 0), 0.232);
    }
    for (let i = 0; i < 520; i++) { const x = (hh(i * 1.31) - 0.5) * 7.2, z = -1.4 + 7.8 * hh(i * 2.71); if (Math.abs(x) < 1.4 && hh(i * 3.9) < 0.75) continue; if (Math.abs(x) < 1.06 && z < -0.95) continue; const s = 0.018 + 0.03 * hh(i * 5.3) ** 2; V.add(pick([...STONED, ...STONE], hh(i * 7.1)), x, -0.004, z, s * 1.3, s * 0.6, s); }
    for (let i = 0; i < 90; i++) { const s = i % 2 ? 1 : -1, x = s * (1.55 + 2.1 * hh(i * 3.3)), z = -1.38 + 0.2 * hh(i * 5) + (i > 44 ? 6.6 * hh(i * 9) : 0), xx = i > 44 ? s * 3.55 : x; for (let k = 0; k < 6; k++) V.add(pick(GRN, hh(i + k)), xx + 0.09 * (hh(i * 7 + k) - 0.5), 0, z + 0.09 * (hh(i * 11 + k) - 0.5), 0.022, 0.05 + 0.08 * hh(i + k * 5), 0.022); if (i % 7 === 0) V.add(i % 2 ? '#d8402e' : '#f2d24a', xx, 0.1, z, 0.04, 0.035, 0.04); }
    for (let i = 0; i < 150; i++) { const x = (hh(i * 2.17 + 4) - 0.5) * 5.2, z = -0.9 + 5.6 * hh(i * 1.93 + 8); if (Math.abs(x) < 1.06 && z < -0.95) continue; V.add(pick(['#d9b860', '#c9a24c', '#8a7438', '#9a6a34', '#7a8a44'], hh(i * 4.1)), x, 0.001, z, 0.012 + 0.012 * hh(i), 0.006, 0.06 + 0.07 * hh(i * 3), hh(i * 6.7) * 3.14); }
    for (const [x, z, sd] of [[-1.62, 0.9, 3], [1.7, 1.7, 9], [-1.9, 2.6, 15], [1.55, -0.5, 21]]) for (let i = 0; i < 26; i++) { const a = hh(sd + i * 3.3) * 6.283, r = 0.24 * Math.sqrt(hh(sd + i * 5.7)); V.add(pick([...GRN, ...DIRT], hh(sd + i)), x + r * Math.cos(a), 0, z + r * Math.sin(a), 0.025, 0.03 + 0.06 * hh(sd + i * 9) * (1 - r * 3), 0.025); }
    // low garden walls with caps
    for (const s of [-1, 1]) { for (let r = 0; r < 4; r++) for (let z = -1.4 + (r % 2) * 0.12, i = 0; z < 5.6; z += 0.3, i++) V.add(pick(r % 3 === 0 ? STONED : STONE, hh(i * 3 + r * 7 + s)), s * 3.82, r * 0.12, z + 0.15, 0.24, 0.117, 0.292); for (let z = -1.45; z < 5.6; z += 0.4) V.add(pick(STONE, hh(z * 5 + s)), s * 3.82, 0.48, z + 0.2, 0.32, 0.075, 0.395); }
    // big pots by the door with shrubs, outer amphorae, stone bench, torches on bronze brackets
    for (const s of [-1, 1]) { V.add(STONED[0], s * 1.51, 0, -1.21, 0.34, 0.05, 0.32); jar(V, s * 1.51, 0.05, -1.21, 1.6); leaves(V, s * 1.51, 0.66, -1.21, 0.19, 0.19, 0.17, 90, 0.06, GRN, 51 + s); for (let i = 0; i < 7; i++) V.add('#d8402e', s * 1.51 + 0.16 * Math.sin(i * 2.4), 0.6 + 0.2 * hh(i + s), -1.21 + 0.14 * Math.cos(i * 2.4) + 0.03, 0.045, 0.045, 0.045); }
    jar(V, -3.05, 0, -1.22, 1.9); jar(V, -3.4, 0, -1.2, 1.3); jar(V, 3.2, 0, -1.22, 1.8);
    V.add(STONE[2], 3.45, 0.25, -0.6, 0.34, 0.07, 1.0); for (const z of [-0.98, -0.22]) V.add(STONED[1], 3.45, 0, z, 0.28, 0.25, 0.14);
    for (const s of [-1, 1]) { const x = s * 1.82; V.add('#3a2a1c', x, 1.62, Z + 0.06, 0.05, 0.05, 0.14); V.add(BRZ[1], x, 1.62, Z + 0.14, 0.09, 0.09, 0.09); V.add(BRZ[2], x, 1.71, Z + 0.14, 0.12, 0.03, 0.12); V.add('#3a2a1c', x, 1.5, Z + 0.03, 0.04, 0.3, 0.04); }
    // vine up the left corner, a smaller one right
    for (const [x0, n, top, sd] of [[-2.55, 260, 2.6, 3], [2.62, 130, 1.5, 8]]) for (let i = 0; i < n; i++) { const u = i / n, y = 0.15 + top * u + 0.12 * (hh(i * 5.7 + sd) - 0.5), x = x0 + 0.2 * Math.sin(u * 8 + sd) + (0.18 + 0.4 * u) * (hh(i * 3.1 + sd) - 0.5); if (i % 9 === 0) V.add(WOOD[1], x0 + 0.2 * Math.sin(u * 8 + sd), 0.15 + top * u, Z + 0.015, 0.035, 0.24, 0.02); V.add(pick(GRN, hh(i * 7.7 + sd)), x, y, Z + 0.03 + 0.05 * hh(i + sd), 0.08, 0.065, 0.045); }
    // two cypresses in stone beds
    for (const [x, z, h] of [[-2.32, -0.87, 2.7], [2.48, -0.87, 2.5]]) { V.add(STONE[1], x, 0, z, 0.46, 0.16, 0.46); V.add(WOOD[3], x, 0.16, z, 0.09, 0.2, 0.09); for (let y = 0.3; y < h; y += 0.09) { const u = (y - 0.3) / (h - 0.3), r = 0.2 * Math.sin(Math.PI * (0.16 + 0.84 * u)) ** 0.7; for (let i = 0; i < 9; i++) { const a = i * 0.7 + y * 9, q = i ? r * (0.55 + 0.45 * hh(y * 31 + i)) : 0; V.add(pick(CYP, hh(y * 17 + i * 3 + x)), x + q * Math.sin(a), y, z + q * Math.cos(a), r * 0.85 + 0.03, 0.11, r * 0.85 + 0.03, a); } } }

    // ============ land, hills, far town ============
    for (let x = -40; x < 40; x += 1.1) for (let z = -48; z < 22; z += 1.1) {
      if (x > -4.6 && x < 3.6 && z > -9 && z < 7) continue;
      const far = Math.max(Math.abs(x) - 8, -z - 11, z - 16, 0), h = far <= 0 ? 0 : Math.min(9, 0.19 * far * (1 + 0.5 * Math.sin(x * 0.23 + 1) + 0.4 * Math.sin(z * 0.19 + x * 0.11))), hs = Math.max(0, Math.round(h / 0.3) * 0.3), q = hh(x * 3.1 + z * 1.7);
      V.add(far <= 0 ? pick(DIRT, q) : pick(hs > 3 ? ['#8f9a5c', '#a2a468', '#b8ac74'] : ['#a3a457', '#b9a862', '#8c9a4c', '#c4ae6c'], q), x + 0.55, -1.4, z + 0.55, 1.12, 1.37 + hs + 0.02 * q, 1.12);
      if (far > 2 && q < 0.07) { if (q < 0.028) { for (let j = 0; j < 6; j++) V.add(pick(CYP, hh(j + x)), x + 0.55, hs + j * 0.3, z + 0.55, 0.5 - j * 0.07, 0.32, 0.5 - j * 0.07); } else { V.add(pick(['#f0e2c4', '#e8d4b0', '#f4ead4'], q * 9), x + 0.55, hs, z + 0.55, 1.0, 0.75, 0.9); V.add(pick(TILE, q * 13), x + 0.55, hs + 0.75, z + 0.55, 1.14, 0.18, 1.04); V.add('#5c4430', x + 0.4, hs + 0.1, z + 1.01, 0.16, 0.32, 0.03); } }
      else if (far > 0.5 && q > 0.86) V.add(pick(GRN, hh(z * 3)), x + 0.55, hs, z + 0.55, 0.62, 0.42, 0.62, q * 6);
    }
    for (let x = -4.6; x < 3.6; x += 0.4) for (let z = -9; z < 7; z += 0.4) if (!(Math.abs(x + 0.2) < 3.3 && z > -8.4)) V.add(pick(DIRT, hh(x * 5.1 + z * 3.3)), x + 0.2, -0.16, z + 0.2, 0.41, 0.135, 0.41);
    for (let i = 0; i < 6; i++) { const x = [-3.6, 2.2, -0.8, 4.2, -5.5, 0.9][i], z = -11.5 - 2 * hh(i * 3); for (let j = 0; j < 11; j++) V.add(pick(CYP, hh(i * 7 + j)), x, 0.6 + j * 0.34, z, 0.7 * Math.sin(0.35 + j * 0.23) + 0.1, 0.36, 0.6 * Math.sin(0.35 + j * 0.23) + 0.1, j); V.add(WOOD[3], x, -0.2, z, 0.2, 0.9, 0.2); }
    V.done(); I.done(); GL.done();

    // ============ the two door leaves: very dark planks, bronze straps and studs, a lion boss with a ring ============
    const lw = DW - 0.006, lh = DH - S.step.h - 0.012, leaf = (s) => {
      const g = new THREE.Group(); g.position.set(s * DW, G + S.step.h, S.door.z); grp.add(g); const K = kit(g, OR, { base: 0 }), X = (d) => -s * d;   // d = metres from the hinge
      for (let i = 0; i < 4; i++) { K.add(pick(WOODX, hh(i * 3.7 + s)), X((i + 0.5) * lw / 4), 0.006, 0, lw / 4 - 0.008, lh, 0.07, 0, 1.0 + 0.1 * hh(i + s)); K.add(WOODX[3], X((i + 0.5) * lw / 4 + 0.03), 0.2 + 0.4 * hh(i * 9 + s), 0.036, 0.012, 1.4, 0.004); }
      K.add('#1c120d', X(lw / 2), 0.008, -0.004, lw, lh - 0.008, 0.05);
      for (const y of [0.1, 0.62, 1.42, 2.0, 2.44]) { K.add('#564028', X(lw / 2), y, 0.042, lw - 0.03, 0.085, 0.018); for (let i = 0; i < 5; i++) { const x = X(0.09 + i * (lw - 0.18) / 4); K.add(BRZ[1], x, y + 0.016, 0.058, 0.055, 0.055, 0.02); K.add(BRZ[2], x, y + 0.029, 0.072, 0.028, 0.028, 0.014); } }
      for (const y of [0.34, 1.72, 2.22]) for (let i = 0; i < 4; i++) K.add(BRZ[0], X(0.13 + i * (lw - 0.26) / 3), y, 0.047, 0.035, 0.035, 0.022);
      if (s < 0) K.add('#2a1a12', X(lw), 0.008, 0.042, 0.032, lh - 0.008, 0.018);
      const kx = X(lw - 0.2), ky = 1.02; K.add(BRZ[1], kx, ky + 0.02, 0.05, 0.15, 0.15, 0.03); K.add(BRZ[2], kx, ky + 0.055, 0.068, 0.085, 0.085, 0.025); for (const dx of [-0.022, 0.022]) K.add('#2a1a0c', kx + dx, ky + 0.11, 0.082, 0.018, 0.016, 0.006);
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; K.add(i % 2 ? BRZ[2] : BRZ[0], kx + 0.092 * Math.sin(a), ky - 0.04 - 0.092 * Math.cos(a), 0.085, 0.04, 0.04, 0.025); }
      K.done(); return { g, K, s };
    };
    const doors = [leaf(-1), leaf(1)];

    // ============ sky, clouds, glows ============
    const dome = (st, r, order) => { const t = canvasTex(8, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, col] of st) g.addColorStop(p, col); c.fillStyle = g; c.fillRect(0, 0, w, h); }); const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false })); m.position.y = G; m.renderOrder = order; grp.add(m); return m; };
    dome([[0, '#4a4478'], [0.3, '#8a6288'], [0.4, '#d8846a'], [0.46, '#f4b070'], [0.495, '#fcd898'], [0.52, '#a8785c'], [1, '#4a3428']], 84, -5);
    const day = dome([[0, '#2264c0'], [0.24, '#3886d8'], [0.37, '#64ace8'], [0.44, '#98ccf0'], [0.482, '#cce6ee'], [0.5, '#e4eee0'], [0.52, '#b4a884'], [1, '#6a5a40']], 83.5, -4);
    const clouds = kit(grp, null); for (const [x, y, z, w] of [[-9, 13, -40, 7], [7, 17, -42, 6], [-22, 9, -34, 6], [15, 8, -38, 8], [1, 23, -40, 5]]) { clouds.add('#ffffff', x, y, z, w, 0.8, 1); clouds.add('#fbfdff', x + w * 0.1, y + 0.8, z, w * 0.55, 0.7, 1); clouds.add('#e8f2fa', x - w * 0.22, y - 0.4, z, w * 0.6, 0.42, 1); } clouds.done();
    const radT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.25, 0.6], [0.55, 0.18], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const glows = [], glow = (color, x, y, z, w, h, op, id, flat = false, add = true) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: radT, color, transparent: true, opacity: op, depthWrite: false, fog: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.position.set(x, G + y, z); if (flat) m.rotation.x = -Math.PI / 2; m.renderOrder = 3; grp.add(m); glows.push({ m, op, id }); };
    S.windows.forEach((w, i) => { const s = w.x > 0 ? -1 : 1; glow('#ffb050', w.x + s * 0.22, w.sill + 0.6, -2.55, 0.5, 0.5, 0.55, 'lamp'); });
    for (const s of [-1, 1]) { glow('#ffae48', s * 1.82, 1.82, Z + 0.22, 0.55, 0.7, 0.75, 'torch'); glow('#ffdc8c', s * 1.82, 1.8, Z + 0.2, 0.14, 0.24, 1, 'torch'); }
    for (const [x, z, w, d, o] of [[-1.51, -1.21, 0.8, 0.7, 0.5], [1.51, -1.21, 0.8, 0.7, 0.5], [-2.32, -0.87, 1.0, 0.9, 0.45], [2.48, -0.87, 1.0, 0.9, 0.45]]) glow('#2a1c10', x, 0.012, z, w, d, o, 'shade', true, false);
    glow('#2a1c10', 0, 0.012, -4.6, 2.2, 0.9, 0.5, 'shade', true, false); for (const [x, , z] of S.stools) glow('#2a1c10', x, 0.014, z, 0.55, 0.5, 0.45, 'shade', true, false);
    glow('#ffb838', 0, 0.022, -4.45, 3.0, 2.2, 0.44, 'court', true); glow('#ffc448', 0.42, 0.026, -3.95, 1.0, 0.85, 0.75, 'court', true); glow('#ffd070', 0, 0.415, -4.6, 1.8, 0.6, 0.16, 'court', true); glow('#ffc458', 0.1, 0.95, -4.3, 2.4, 1.9, 0.16, 'court');

    const tmp = new THREE.Color();
    return { frame(k2, n, M, t = 0) {
      const key = clamp(M.key ?? 1), ev = 1 - key, door = clamp(M.door ?? 0), court = clamp(M.court ?? 0), fl = (s) => 0.93 + 0.07 * Math.sin(t * 9 + s * 5) * Math.sin(t * 5.3 + s);
      uDir.value.set(lerp(-0.72, 0.3, key), lerp(0.4, 0.84, key), lerp(0.56, 0.46, key)).normalize(); uSun.value.set(lerp(1.75, 1.3, key), lerp(0.86, 1.14, key), lerp(0.36, 0.9, key)); uSoft.value = lerp(3.5, 0.7, key); uHaze.value.copy(tmp.set('#e8a878')).lerp(_c.set('#b8d2e4'), key);
      OR.u.uSky.value.set(lerp(0.34, 0.5, key), lerp(0.28, 0.52, key), lerp(0.44, 0.6, key)); OR.u.uBnc.value.set(lerp(0.16, 0.26, key), lerp(0.08, 0.19, key), lerp(0.05, 0.12, key));
      uCourt.value = court; STREET.forEach(([, , h], i) => { u1[street0 + i].y = G + lerp(-1, h, clamp((key - 0.5) * 2)); });
      OR.set((l) => court * lerp(1.15, 0.85, key));
      IR.u.uSky.value.set(lerp(0.2, 0.34, key), lerp(0.13, 0.25, key), lerp(0.11, 0.19, key)); IR.set((l) => (l.id === 'pass' ? door * lerp(0.7, 1, key) + 0.15 : lerp(1.2, 0.85, key) * fl(l.s)));
      const a = door * 95 * D; for (const d of doors) { d.g.rotation.y = -d.s * a; d.g.updateMatrix(); d.K.uM.value.copy(d.g.matrix); }
      day.material.opacity = key; clouds.mesh.material.color.setRGB(lerp(1.0, 1.0, key), lerp(0.66, 1.0, key), lerp(0.52, 1.0, key));
      for (const g of glows) g.m.material.opacity = g.op * (g.id === 'court' ? court : g.id === 'torch' ? ev * fl(g.m.position.x) : g.id === 'lamp' ? lerp(1.0, 0.55, key) * fl(g.m.position.y) : 1);
    } };
  }
  return { makeLhcHouse };
}

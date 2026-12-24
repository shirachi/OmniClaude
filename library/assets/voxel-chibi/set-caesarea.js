// @reel name-under-stairs
// set-caesarea.js: the seaside theatre at Caesarea with the old staircase (spot `caesarea`), 2026-12-19, name-under-stairs (the Pilate stone, reused as a step).
//   A stair climbs away from the lens (to -z) through curved seat rows. Rows, kerbs and the round floor are all concentric about CAESAREA.ringC, so from above they read as rings.
//   Tall rows rise behind the stair and to the right; on the left only a low kerb runs on, open to beach, sea, the harbour mole and the sky.
// HOW TO USE:  export const SET = 'fjallbacka', SPOT = 'caesarea';   export const mood = (f) => caesMood(0);            // era 0 .. 1
//   caesMood(1, { temple: k })  caesMood(1, { temple: 1, fall: k })      moodMix() DROPS era / temple / fall / dig: blend the numbers and call caesMood instead.
//   import { CAESAREA, CAES_CAMS, caesMood } from '../../../library/assets/voxel-chibi/set-caesarea.js';   cam = orbit(...CAES_CAMS.hook) (acting.mjs orbit).
// MOOD KEYS (0..1, closed form, any frame): era 0 = new and clean .. 1 = sunny ruin, half buried (the dig of 1961, no date anywhere). dig = the excavation things (default = era; gone while a temple stands).
//   temple = the white columned building grows round the stair, bottom to top, plate TIBERIEUM over the columns. fall = it crumbles outward and turns to dust; at 1 only the stair is left.
// This file must import nothing and touch no browser global at top level. Voxel build (SET_QUALITY_BAR.md); canvas only for sky, glows, soft dust and the TIBERIEUM plate. Proof: reels/_set_nus_caesarea_proof.
export const GROUND = -0.8;
const G0 = GROUND, OZ = 4.2, R0 = 4.2, RD = 0.66, RH = 0.32, H0 = 0.2;
/** Stage-local chibi metres. The set leaves `gap` EMPTY in every era: the stone prop (perf/_stone.mjs) fills it. Floor at G, flat for z 0..1.4, |x| < 1.3.
 *  stone = upright stone's back bottom edge (it stands on z 0..0.2, tilts back into gap). pilate = carving, in front of the face (screen left at az 60); pilateProud = behind the block, seen over it.
 *  digger = kneeling or crouching at the step; diggerStand = beside it. foot = on top of the flat stone. stepTop(i) = top centre of stair step i (0 = the stone's step).
 *  tag = where the dig tag stands (lay 0.6, on the floor in front of the step, so name and tag stack in a 9:16 frame: CAES_CAMS.reveal). yearBoard = clear flat floor for the big board lying face up (bottom edge at `at`, yearBoard s 2, lay 1), readable in CAES_CAMS.rings and crane. statueTop = top of the temple's gable plinth (temple 1).
 *  ringC = centre of all rings. Clear air for lenses: az -20..65 up to dist 4.2 at h 0.6+, up to dist 7 at h 1+; az 0 up to dist 9.5 at h 0.9+; anything above h 4 except over the right rows. */
export const CAESAREA = {
  stone: [0, G0, 0], gap: { x: [-0.45, 0.45], z: [-0.66, 0], top: G0 + H0 }, pilate: [-0.12, G0, 0.66], pilateProud: [0.1, G0 + 0.02, -0.4], pilateSide: [-0.78, G0, 0.1], foot: [0, G0 + H0, -0.33],
  digger: [-0.36, G0, 0.42], diggerStand: [-0.74, G0, 0.3], tag: [0.04, G0, 0.4], ringC: [0, G0, OZ], rings: [4.2, 4.86, 5.52], yearBoard: { at: [0, G0 + 0.02, 3.2], w: 2.0, d: 1.0, s: 2 },
  yearStand: [-1.0, G0, -0.02], statueTop: [0, G0 + 5.34, -2.0], stairW: 2.1, sunFrom: [-0.5, 0.65, 0.55],
};
export const stepTop = (i) => [0, G0 + H0 + 0.16 * i, i ? -0.66 - 0.33 * (i - 0.5) : -0.33];
/** proved cameras: orbit(at, opts) from acting.mjs */
export const CAES_CAMS = {
  hook: [[0, G0, 0], { az: 60, dist: 3.5, h: 1.02, lookH: 0.36, fov: 40 }], hookClose: [[0, G0, 0.36], { az: 60, dist: 2.7, h: 0.95, lookH: 0.34, fov: 40 }], slam: [[0, G0, -0.2], { az: 60, dist: 3.3, h: 1.15, lookH: 0.08, fov: 40 }],
  rings: [[0, G0, OZ], { az: 0, dist: 0.6, h: 19, lookH: 0, fov: 46 }], ringsIn: [[0, G0, OZ], { az: 0, dist: 0.4, h: 9, lookH: 0, fov: 46 }], crane: [[0, G0, 0.4], { az: 4, dist: 5.6, h: 5.2, lookH: 0.2, fov: 42 }],
  dig: [[-0.16, G0, 0], { az: 26, dist: 3.5, h: 1.0, lookH: 0.28, fov: 44 }], reveal: [[0.04, G0, 0.28], { az: 10, dist: 1.6, h: 2.45, lookH: 0, fov: 44 }],
  temple: [[0, G0, -0.6], { az: 6, dist: 10.2, h: 1.5, lookH: 1.6, fov: 54 }], stairOnly: [[0, G0, -0.4], { az: 6, dist: 6, h: 1.3, lookH: 0.5, fov: 44 }],
};
export const CAESAREA_SPOT = { at: [-110, 150, -100], yaw: 70, k: 1.7, ok: [-20, 65], room: 'caesarea' };
const DAY = { gain: '#fff8ec', lift: '#020200', sat: 1.14, exposure: 1.0, vig: 0.18, hour: 10.3, fjGain: '#fffdfa', fjExposure: 1.14, card: [1.0, 0.975, 0.93], fog: '#dcebf0', key: 1 };
export const CAESAREA_MOODS = {
  caesareaDay: { ...DAY, era: 0, temple: 0, fall: 0 },                                                                       // new: white stone, deep blue sea
  caesareaRuin: { ...DAY, gain: '#fff4de', fjGain: '#fffaf0', card: [1.0, 0.965, 0.9], fog: '#ece4cc', era: 1, temple: 0, fall: 0 },   // the ruin in full sun
};
export const caesMood = (era = 0, keys = {}) => ({ ...CAESAREA_MOODS[era > 0.5 ? 'caesareaRuin' : 'caesareaDay'], era, ...keys });

export function caesareaSets({ THREE, tools, hh }) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), pick = (a, r) => a[Math.min(a.length - 1, Math.floor(clamp(r, 0, 0.9999) * a.length))];
  const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k, D = Math.PI / 180;
  const geo = new THREE.BoxGeometry(1, 1, 1), _c = new THREE.Color(), _d = new THREE.Color();
  const mixHex = (a, b, k) => `#${_c.set(a).lerp(_d.set(b), Math.round(clamp(k) * 10) / 10).getHexString()}`, ramp = (R, u) => { let i = 0; while (i < R.length - 2 && u > R[i + 1][0]) i++; return mixHex(R[i][1], R[i + 1][1], (u - R[i][0]) / (R[i + 1][0] - R[i][0])); };
  /** voxel kit: add(tone, x, y0, z, w, h, d, ry, rx, rz, data), x z centre, y0 bottom; tone '#new' or '#new|#old'; one InstancedMesh per tone.
   *  look(era) sets colours; move(fn) re-poses every block: fn(block) -> null (as built) | { s, dx, dy, dz, rx, ry, rz } (s 0 = gone) */
  function kit(grp, G, { E0 = 0.34, basic = false, shadow = true, cast = shadow } = {}) {
    const by = new Map(), ms = [], M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
    const put = (im, i, b, o) => { const s = o ? Math.max(o.s ?? 1, 1e-4) : 1; im.setMatrixAt(i, M4.compose(P.set(b.x + (o?.dx ?? 0), G + b.y0 + b.h * s / 2 + (o?.dy ?? 0), b.z + (o?.dz ?? 0)), Q.setFromEuler(E.set(b.rx + (o?.rx ?? 0), b.ry + (o?.ry ?? 0), b.rz + (o?.rz ?? 0), 'YXZ')), S.set(b.w * s, b.h * s, b.d * s))); };
    return {
      add(t, x, y0, z, w, h, d, ry = 0, rx = 0, rz = 0, u) { let L = by.get(t); if (!L) by.set(t, (L = [])); L.push({ x, y0, z, w, h, d, ry, rx, rz, u }); },
      done() {
        for (const [t, L] of by) {
          const [a, b] = t.split('|'), m = basic ? new THREE.MeshBasicMaterial({ color: a, fog: false }) : new THREE.MeshLambertMaterial({ color: a, emissive: new THREE.Color(a), emissiveIntensity: E0, fog: false }), im = new THREE.InstancedMesh(geo, m, L.length);
          L.forEach((q, i) => put(im, i, q)); im.castShadow = cast && !basic; im.receiveShadow = shadow && !basic; im.frustumCulled = false; grp.add(im); ms.push({ m, im, L, a: new THREE.Color(a), b: new THREE.Color(b ?? a) });
        }
        by.clear();
      },
      look(k, e = 1) { for (const { m, a, b } of ms) { m.color.copy(a).lerp(b, k); if (!basic) { m.emissive.copy(m.color); m.emissiveIntensity = E0 * e; } } },
      move(fn) { for (const { im, L } of ms) { L.forEach((b, i) => put(im, i, b, fn(b))); im.instanceMatrix.needsUpdate = true; } },
      show(v) { for (const { im } of ms) im.visible = v; },
    };
  }
  // new|old tone pairs: cream marble turning to honey limestone
  const ST = ['#f1ebe0|#cbbfa4', '#e7dfd1|#b9ac90', '#f8f3ea|#d8cdb3', '#dad1c3|#a69a7e', '#ede6d9|#c1b598'], SD = ['#bfb3a0|#8d7a5a', '#b3a794|#806d50', '#c9bdab|#998665'], LICH = ['#d9cebd|#a09a74', '#e4dac9|#b0a37c'], NOSE = ['#fcf7ee|#e8dab8', '#f7f1e6|#dfcfab', '#fffbf4|#efe3c6'], FOOT = ['#8d8578|#5f4c33', '#837b6e|#68553b'];
  const SAND = ['#ecd09a', '#e5c68c', '#f1d9a6', '#deba7e', '#e9cb93'], GRASS = ['#8f9c4e', '#a3a65a', '#7f8e46', '#b6ac62'], DRY = ['#cdb76a', '#bda658', '#dcc97e', '#a99a52'], WOOD = ['#8a6340', '#7a5636', '#98704a', '#6b4a2e'];
  const theta = (x, z) => Math.atan2(x, OZ - z) / D, rad = (x, z) => Math.hypot(x, z - OZ);
  /** seat rows standing at angle a (deg, 0 = behind the stair, + right): eight behind and right, stepping down to one kerb on the sea side, two far right and in front; gaps = the entrances */
  const gapAt = (a) => { const q = Math.abs(a); return q > 166 || (q > 104 && q < 118); };
  const rowsAt = (a) => (gapAt(a) ? 0 : a < -16.5 ? Math.max(a > -100 ? 1 : 2, Math.round(8 - (-16.5 - a) / 1.1)) : a > 48 ? Math.max(2, Math.round(8 - (a - 48) / 2)) : 8);
  const top = (k) => H0 + RH * k, stepH = (z) => (z > 0 ? 0 : z > -0.66 ? H0 : H0 + 0.16 * Math.min(14, Math.floor((-z - 0.66) / 0.33) + 1));
  const coastX = (z) => -9.2 + 0.7 * Math.sin(z * 0.34 + 1) + 0.25 * Math.sin(z * 1.1) - (z < -12 ? (z + 12) * 0.9 : 0), inland = (x, z) => Math.min(x - coastX(z), z + 19 + 0.6 * Math.sin(x * 0.5));
  const surf = (x, z) => {                                                                                                // height of the built ground at (x, z)
    if (Math.abs(x) < 1.25 && z < 0.02 && z > -5.3) return stepH(z);
    const R = rad(x, z), a = theta(x, z), n = rowsAt(a), k = Math.floor((R - R0) / RD); if (R < R0) return 0; if (k < n) return top(k);
    const q = R - R0 - n * RD, base = lerp(-0.95, 0, ss(-0.4, 2.6, inland(x, z))); return n > 2 ? Math.max(base, top(n - 1) * (1 - ss(0.2, 3.6, q)) + base) : base;
  };

  function makeCaesarea(grp) {
    const { G, canvasTex, light } = tools(grp), WY = -0.42;
    const V = kit(grp, G, { E0: 0.24 }), NEW = kit(grp, G, { E0: 0.24 }), OLD = kit(grp, G, { E0: 0.24 }), DIG = kit(grp, G, { E0: 0.24 }), TM = kit(grp, G, { E0: 0.28 });
    const FAR = kit(grp, G, { E0: 0.55, shadow: false }), FARN = kit(grp, G, { E0: 0.55, shadow: false }), FARO = kit(grp, G, { E0: 0.55, shadow: false }), W = kit(grp, G, { basic: true }), CL = kit(grp, G, { basic: true });
    /** point on the circle of radius R at angle a (deg) and the turn that lays a block along it */
    const at = (R, a) => [R * Math.sin(a * D), OZ - R * Math.cos(a * D), -a * D];
    const arc = (R, w, a0, a1, fn) => { const n = Math.max(1, Math.round((a1 - a0) * D * R / w)), da = (a1 - a0) / n; for (let i = 0; i < n; i++) fn(a0 + (i + 0.5) * da, i, da * D * R); };

    // ---- the round floor: rings of paving (cream, rose, slate) about ringC, flat at G; joints show a darker bed
    const CRM = ['#efe6d6|#dcc79e', '#e7dcc8|#d0ba90', '#f5eee0|#e6d4ae'], ROSE = ['#d79a80|#c08058', '#cc8c72|#b3744e', '#dfa78e|#c98c66'], SLT = ['#84a0b0|#8f8a78', '#7994a5|#827d6c', '#91abba|#9c9785'], INL = ['#5f7886|#6b5f4a', '#6a8290|#75684f'], BED = ['#b9ae9c|#99865f', '#aca18f|#8c7a56'];
    for (let i = 0; i < 24; i++) V.add('#b9aa92|#a98f66', 0, -0.4 - 0.0006 * i, OZ, 14.8, 0.375, 2.0, i * Math.PI / 24);
    for (let r = 0; r < 14; r++) {
      const rm = r * 0.3 + 0.15, C = r === 0 ? ROSE : r % 4 === 3 ? ROSE : r % 4 === 1 ? SLT : CRM;
      if (r === 0) { V.add(SLT[0], 0, -0.1, OZ, 0.3, 0.1, 0.3, 0.785); V.add(ROSE[0], 0, -0.1, OZ, 0.46, 0.098, 0.46); continue; }
      arc(rm, r < 4 ? 0.17 : 0.215, -180, 180, (a, i, w) => { const [x, z, ry] = at(rm, a), j = hh(i * 3.1 + r * 17.3), act = Math.abs(x) < 1.6 && z < 1.6; V.add(pick(C, j), x, -0.1, z, w * (1 + 0.15 / rm), (act ? 0.1 : 0.1 - 0.006 * hh(i * 7.7 + r)) - 0.0012 * (i % 2), 0.262, ry); { const [jx, jz, jr] = at(rm, a + w / rm / D / 2); V.add(pick(BED, j), jx, -0.05, jz, 0.0075, 0.0507, 0.262, jr); }
        for (let q = 0; q < 2; q++) { const c = 0.01 + 0.022 * hh(i * 5.9 + r * 3 + q * 7) ** 2; OLD.add(pick(['#99865f', '#8c7a56', '#b5a27a'], hh(i * 2.3 + q)), x + 0.17 * (hh(i * 9.1 + r + q * 3) - 0.5), -0.03, z + 0.2 * (hh(i * 6.7 + r * 5 + q) - 0.5), c * 1.5, 0.0304 - 0.0002 * q, c, ry + hh(i + q) * 3); }
        if (r % 2 && i % 2 === 0) V.add(r % 4 === 3 ? CRM[2] : CRM[0], x, -0.05, z, 0.085, 0.0525, 0.085, ry + 0.785); });
      arc(rm + 0.15, 0.4, -180, 180, (a, i, w) => { const [x, z, ry] = at(rm + 0.15, a); if (r < 13) V.add(pick(INL, hh(i * 3 + r)), x, -0.1, z, w + 0.012, 0.0985, 0.032, ry); });
    }
    for (let i = 0; i < 6; i++) V.add(CRM[i % 3], -1.05 + (i + 0.5) * 0.35, -0.12, 0.07, 0.342, 0.113, 0.16);              // threshold in front of the step
    // ---- low outer rings flush with the ground, the two entrances, then beach and dunes
    for (let r = -2; r < 5; r++) { const rm = R0 + 2 * RD + 0.26 + r * 0.42, C = r < 0 ? CRM : r % 3 === 1 ? ROSE : r % 3 === 2 ? SLT : CRM; arc(rm, 0.46, -180, 180, (a, i, w) => { const [x, z, ry] = at(rm, a); if (rowsAt(a) > (r < 0 ? 1 : 2 + r * 0.6) || inland(x, z) < 1.2) return; const j = hh(i * 3.7 + r * 11); V.add(pick(C, j), x, -0.12, z, w * 1.02 - 0.016, 0.12 - 0.02 * j, 0.4, ry); }); }
    for (const s of [-1, 1]) for (const [a0, a1] of [[104, 118], [166, 180]]) for (let r = 0; r < 4; r++) { const rm = R0 + 0.17 + r * 0.33; arc(rm, 0.36, a0, a1, (a, i, w) => { const [x, z, ry] = at(rm, s * a); V.add(pick(CRM, hh(i * 5 + r * 3 + s)), x, -0.12, z, w - 0.014, 0.118, 0.316, ry); }); }
    const tile = (K, x, z, s) => {
      const a0 = theta(x, z), n = rowsAt(a0), R = rad(x, z), h = n > 2 ? Math.min(surf(x, z), ...[-6, -3, 3, 6].map((q) => surf(...at(R, a0 + q)))) : surf(x, z), d = inland(x, z), j = hh(x * 4.7 + z * 9.1), q = hh(x * 1.9 + z * 5.3), g = Math.sin(x * 0.8 + 0.9 * Math.sin(z * 0.6)) + Math.sin(z * 0.9 + 1);
      K.add(d < 1.1 ? pick(['#d8c294', '#cfb888', '#dfcaa0'], q) : n > 2 || g > 0.9 ? pick(GRASS, q) : g > 0.35 ? pick(DRY, q) : pick(SAND, q), x, -1.1, z, s, 1.1 + h - 0.03 + 0.035 * j, s);
    };
    for (let x = -11; x < 13; x += 0.36) for (let z = -13; z < 14; z += 0.36) { const R = rad(x, z), n = rowsAt(theta(x, z)); if (R > (n > 2 ? R0 + n * RD - 0.1 : 7.4) && R < 11.5 && inland(x, z) > -0.9) tile(V, x, z, 0.36); }
    for (let x = -30; x < 46; x += 0.95) for (let z = -22; z < 26; z += 0.95) if (rad(x, z) > 11 && inland(x, z) > -0.6) { const u = Math.max(0, x - 13), h = surf(x, z) + 0.05 * u + (x > 12 ? 0.4 * Math.sin(x * 0.3 + z * 0.22) + 0.25 * hh(x + z * 7) : 0); FAR.add(pick(hh(x * 0.31 + z * 0.17) < 0.5 ? SAND : [...DRY, ...GRASS], hh(x * 3.1 + z * 1.7)), x, -1.1, z, 0.96, 1.07 + Math.max(0, h), 0.96); }

    // ---- seat rows: core, riser blocks, seat slabs with a light nosing. In the ruin slabs go missing, whole blocks near the rim too
    for (let k = 0; k < 8; k++) {
      const Ri = R0 + k * RD, Rm = Ri + RD / 2, T = top(k), a0 = Math.asin(1.06 / Ri) / D;
      for (const s of [-1, 1]) {
        arc(Rm, 0.8, a0, 180, (b, i, w) => { const a = s * b, [x, z, ry] = at(Rm, a); if (rowsAt(a) <= k) return; V.add(pick(['#b8aa90|#a08a5e', '#ad9f86|#8f8a52', '#c2b49a|#ab9a64'], hh(i * 3 + k * 7 + s)), x, -0.1, z, w + 0.08, T - (k ? 0.2 : 0.1), RD - 0.02, ry); });
        arc(Ri + 0.16, 0.36, a0, 180, (b, i, w) => {
          const a = s * b; if (rowsAt(a) <= k) return; const j = hh(i * 3.7 + k * 13.1 + s * 5), [x, z, ry] = at(Ri + 0.17 + 0.016 * (j - 0.5), a), near = Math.abs(x) < 2.2 && k < 2, gone = !near && hh(i * 7.3 + k * 3.9 + s) < (k > 5 ? 0.42 : k > 2 ? 0.1 : 0.04), K = gone ? NEW : V;
          K.add(j < 0.16 ? pick(LICH, j * 6) : pick(ST, hh(i * 5.1 + k * 7.7 + s)), x, -0.08, z, w - 0.01, T + 0.005, 0.34, ry); K.add(pick(SD, j), x, T - RH - 0.004, z, w + 0.006, 0.075, 0.356, ry);                     // riser, dark foot line
          if (k) K.add(pick(SD, hh(i * 9 + k)), x, T - 0.1, z, w - 0.004, 0.028, 0.352, ry);
        });
        for (const [o, d, w0] of [[0.155, 0.35, 0.44], [0.495, 0.33, 0.5]]) arc(Ri + o, w0, a0, 180, (b, i, w) => {
          const a = s * b; if (rowsAt(a) <= k) return; const j = hh(i * 4.3 + k * 9.7 + s * 3 + o), [x, z, ry] = at(Ri + o - (o < 0.2 ? 0.02 : 0), a), near = Math.abs(x) < 2 && k < 2, gone = !near && hh(i * 6.1 + k * 5.3 + s * 2 + o) < (k > 5 ? 0.55 : k > 2 ? 0.2 : 0.08);
          (gone ? NEW : V).add(j < 0.13 ? pick(LICH, j * 7) : pick(ST, hh(i * 2.9 + k * 3.3 + s)), x, T - 0.075, z, w - 0.012, 0.075 - 0.007 * j, d - 0.008, ry); if (o > 0.2 && k < rowsAt(a) - 1) V.add(pick(FOOT, j), x + Math.sin(a * D) * 0.12, T - 0.05, z - Math.cos(a * D) * 0.12, w + 0.03, 0.054, 0.1, ry); if (o < 0.2 && !gone) V.add(pick(NOSE, j), x - Math.sin(a * D) * 0.17, T - 0.05, z + Math.cos(a * D) * 0.17, w - 0.02, 0.048, 0.028, ry);
        });
      }
      if (k) for (let q = 0; q < 2; q++) { const [x, z, ry] = at(Ri - 0.1 + q * 0.14, 27); V.add(pick(NOSE, hh(k + q)), x, T - RH, z, 0.7, RH * (q + 1) / 2 - 0.03 * q + 0.012, 0.2, ry); }   // side aisle
    }
    // rim: a low arcade with a tiled roof while new; stumps when old
    const Rr = R0 + 8 * RD + 0.2, Y7 = top(7), ROOF = ['#b8583e', '#a94e37', '#c4664a'];
    arc(Rr, 0.62, -19, 49, (a, i, w) => {
      const [x, z, ry] = at(Rr, a); if (Math.abs(x) < 0.75) return; const j = hh(i * 3.3); V.add(pick(ST, j), x, Y7 - 0.6, z, w, 0.68, 0.5, ry);
      for (let q = 0; q < 3; q++) (q * 0.2 < 0.9 * hh(i * 7.7) - 0.15 ? V : NEW).add(pick(ST, hh(i + q * 3)), x, Y7 + 0.08 + q * 0.2, z, 0.2 - 0.01 * q, 0.2, 0.2, ry);
      NEW.add(pick(NOSE, j), x, Y7 + 0.68, z, w + 0.01, 0.1, 0.34, ry); NEW.add(pick(ROOF, j), x, Y7 + 0.78, z, w + 0.01, 0.06, 0.6, ry); NEW.add(pick(ROOF, hh(i * 5)), x, Y7 + 0.84, z, w + 0.01, 0.06, 0.34, ry); const [bx, bz] = at(Rr + 0.24, a); NEW.add('#a88a78', bx, Y7 + 0.08, bz, w, 0.6, 0.04, ry);
    });
    for (const s of [-1, 1]) { for (let q = 0; q < 5; q++) (q < 2 ? V : NEW).add(pick(ST, hh(q * 3 + s)), s * 0.86, Y7 - 0.1 + q * 0.26, OZ - Rr, 0.3, 0.256, 0.4); NEW.add('#c9a45e', s * 0.86, Y7 + 1.2, OZ - Rr, 0.36, 0.06, 0.46); NEW.add('#c9a45e', s * 0.86, Y7 + 1.26, OZ - Rr, 0.16, 0.16, 0.16, 0.785); }

    // ---- the stair: step 0 = two neighbour blocks each side and the empty gap (exact faces, no jitter), then worn steps between stepped cheeks
    const EX = ['#eae2d4|#bdb095', '#f3ecdf|#c9bca1', '#e5dccd|#b3a68a'];
    V.add('#a89a82|#8d7753', 0, -0.2, -0.33, 0.9, 0.197, 0.66);                                                             // bed of the gap, just under G
    for (const s of [-1, 1]) {
      V.add(EX[s > 0 ? 0 : 1], s * 0.599, -0.2, -0.33, 0.298, H0 + 0.2, 0.66); V.add(EX[2], s * 0.9005, -0.2, -0.33, 0.297, H0 + 0.2, 0.66); V.add(SD[0], s * 0.7495, -0.1, -0.335, 0.02, H0 + 0.09, 0.645);
      for (let q = 0; q < 3; q++) V.add(pick(ST, hh(q * 3 + s * 2)), s * 1.15, -0.1 + q * 0.14, -0.25, 0.2, 0.138, 0.84); V.add(pick(NOSE, 0.5), s * 1.15, 0.32, -0.25, 0.25, 0.05, 0.88);
    }
    for (let i = 1; i <= 14; i++) {
      const z1 = -0.66 - 0.33 * (i - 1), T = H0 + 0.16 * i, n = 4 + (i % 2), w = 2.1 / n; V.add(SD[i % 3], 0, -0.1, z1 - 0.18, 2.1, T + 0.05, 0.33);
      for (let q = 0; q < n; q++) { const x = -1.05 + (q + 0.5) * w, j = hh(i * 7.1 + q * 3.3), mid = 1 - Math.abs(x) / 1.05; V.add(j < 0.12 ? pick(LICH, j * 8) : pick(ST, hh(i * 3.9 + q * 5.1)), x, T - 0.16, z1 - 0.167, w - 0.012, 0.158 - 0.008 * j * mid, 0.326); V.add(pick(NOSE, j), x, T - 0.046, z1 + 0.004, w - 0.03, 0.04, 0.026); V.add(SD[(i + q) % 3], x, T - 0.16, z1 + 0.002, w, 0.018, 0.02); }
    }
    for (const s of [-1, 1]) for (let k = 1; k < 8; k++) { const z0 = -0.66 - RD * (k - 1), T = top(k) + 0.12; for (let q = 0; q < 2; q++) { const K = k > 5 && hh(k * 3 + q + s) < 0.6 ? NEW : V; K.add(pick(ST, hh(k * 5 + q * 3 + s)), s * 1.15, -0.1, z0 - 0.165 - q * 0.33, 0.2, T + 0.05, 0.326); K.add(pick(NOSE, hh(k + q * 7 + s)), s * 1.15, T - 0.05, z0 - 0.165 - q * 0.33, 0.24, 0.05, 0.33); } }

    // cushions left out for the show (new only)
    for (let i = 0; i < 90; i++) { const a = -20 + 74 * hh(i * 2.3), k = 1 + Math.floor(6 * hh(i * 3.7)), [x, z, ry] = at(R0 + k * RD + 0.26, a); if (Math.abs(x) < 1.5 || rowsAt(a) <= k || Math.abs(a - 27) < 5) continue; const c = pick([['#b23a32', '#e3bb5c'], ['#2f7f8c', '#f2e6c8'], ['#d9a441', '#b23a32'], ['#b23a32', '#f2e6c8']], hh(i * 5.1)); NEW.add(c[0], x, top(k) - 0.002, z, 0.25, 0.06, 0.22, ry); NEW.add(c[1], x, top(k) + 0.012, z, 0.256, 0.022, 0.226, ry); }

    // ---- new only: laurel pots, masts with red and gold pennants along the rim
    const laurel = (K, x, y, z, s) => { for (const [r, h, q] of [[0.07, 0.04, 0], [0.09, 0.07, 0.04], [0.105, 0.03, 0.11]]) K.add('#b8663e', x, y + q * s, z, r * 2 * s, h * s, r * 2 * s); for (let i = 0; i < 46; i++) { const b = i * 2.4, u = i / 46, r = 0.15 * Math.sqrt(1 - u) * (0.7 + 0.3 * hh(i * 3)); K.add(pick(['#4f7a3e', '#5f8c48', '#3f6a34', '#74a056'], hh(i * 5 + x)), x + Math.sin(b) * r * s, y + (0.13 + 0.34 * u) * s, z + Math.cos(b) * r * s, 0.085 * s, 0.07 * s, 0.085 * s, b); } };
    for (const s of [-1, 1]) laurel(NEW, s * 1.15, 0.37, -0.42, 0.9); laurel(NEW, -1.9, H0, 0.08, 1.0); laurel(NEW, 2.0, H0, 0.0, 1.0); laurel(NEW, -3.1, H0, 0.95, 1.0);
    const flags = [-15, -6, 12, 24, 37].map((a, i) => {
      const [x, z] = at(Rr + 0.35, a); for (let q = 0; q < 6; q++) NEW.add(q % 2 ? '#8a6240' : '#9a7048', x, Y7 + q * 0.36, z, 0.07, 0.36, 0.07); NEW.add('#d8b060', x, Y7 + 2.16, z, 0.12, 0.1, 0.12);
      const g = new THREE.Group(); g.position.set(x, Y7 + 1.55, z); grp.add(g); const K = kit(g, G, { E0: 0.4 }); for (let c = 0; c < 8; c++) for (let r = 0; r < 4; r++) if (c < 6 || r === 0 || r === 3) K.add(c === 0 || c === 7 ? '#e3bb5c' : pick(['#b23a32', '#a4332c', '#c0463a'], hh(c * 3 + r)), 0.09 + c * 0.1, r * 0.13, 0, 0.102, 0.132, 0.03, 0, 0, 0, c); K.done(); return [g, K, i];
    });

    // ---- umbrella pines behind the rim, two on the right dunes
    const pines = [[-10, 10.9, 1.0], [13, 11.6, 1.25], [24, 10.8, 1.05], [36, 11.7, 1.2], [47, 11.2, 1.0], [66, 11, 1.1], [80, 12.6, 1.2]].map(([a, R, s], pi) => {
      const [x, z] = at(R, a), g = new THREE.Group(); g.position.set(x, G + surf(x, z) - 0.05, z); grp.add(g); const K = kit(g, 0, { E0: 0.32 });
      for (let i = 0; i < 8; i++) K.add(pick(['#8a6248', '#7a543c', '#96705a'], hh(i + pi)), 0.1 * Math.sin(i * 0.5 + pi) * s, i * 0.26 * s, 0, (0.22 - 0.012 * i) * s, 0.265 * s, 0.2 * s); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) K.add('#7a543c', q * (0.12 + 0.14 * i) * s, (1.75 + 0.1 * i) * s, 0.05 * q * i * s, 0.14 * s, 0.14 * s, 0.1 * s);
      for (let ix = -6; ix <= 6; ix++) for (let iz = -5; iz <= 5; iz++) for (let iy = 0; iy < 4; iy++) { const e = (ix / 6.2) ** 2 + (iz / 5.2) ** 2 + ((iy - 0.6) / 3.2) ** 2, j = hh(ix * 5.1 + iz * 9.7 + iy * 13.3 + pi * 31); if (e > 1 - 0.16 * j || (e < 0.45 && iy) || j < 0.12) continue; K.add(pick(iy > 1 ? ['#7fa055', '#8cae60', '#739450'] : iy ? ['#5f8444', '#6c924c', '#577a3e'] : ['#48683a', '#3f5d34', '#52743e'], j), ix * 0.19 * s, (2.02 + iy * 0.17) * s + 0.03 * j, iz * 0.19 * s, 0.2 * s, 0.18 * s, 0.2 * s); }
      K.done(); return [g, pi];
    });

    // ---- old only: sand drifts over the row ends and beside the cut, fallen drums, rubble, weeds
    const BL = [[-3.6, 0.2, 1.3, 0.5], [-5.4, 2.6, 1.2, 0.4], [3.9, -0.5, 1.5, 0.95], [5.3, 1.9, 1.4, 0.6], [-2.6, -1.7, 1.15, 1.1], [-4.9, 6.6, 1.4, 0.6], [4.7, 7.3, 1.5, 0.66], [1.6, 9.9, 1.3, 0.4], [2.7, -2.4, 1.2, 1.25]];
    const drift = (x, z) => {
      let h = 0; const ax = Math.abs(x); if (ax < 1.56 && z > -5.4 && z < 2.2) return 0; for (const [bx, bz, r, H] of BL) { const e = Math.hypot(x - bx, z - bz) / r; if (e < 1) h = Math.max(h, H * (1 - e * e) ** 1.3); }
      if (z > 0.1 && z < 2.0) h = Math.max(h, 0.3 * (1 - ss(1.9, 2.75, ax + 0.12 * Math.sin(z * 4))) * (1 - ss(1.5, 2.0, z)) * ss(0.05, 0.4, z)); return h > 0.02 ? h + 0.03 * Math.sin(x * 5 + z * 3) : 0;
    };
    const ground = (x, z) => Math.max(surf(x, z), drift(x, z));
    for (let x = -7.6; x < 7.6; x += 0.13) for (let z = -5; z < 11.8; z += 0.13) { const h = drift(x, z), s = surf(x, z), j = hh(x * 5.3 + z * 3.7); if (h < s + 0.02 || h < 0.03) continue; OLD.add(j > 0.93 ? '#c2a674' : pick(SAND, hh(x * 2.3 + z * 7.1)), x, s - 0.04, z, 0.132, h - s + 0.04 + 0.018 * j, 0.132); }
    for (let x = -4.1; x < 4.1; x += 0.085) for (let z = 0.1; z < 8.3; z += 0.085) { const n = Math.sin(x * 1.7 + 2 + 0.5 * Math.sin(z * 2.3)) * Math.sin(z * 1.5 + 0.6 + 0.6 * Math.sin(x * 1.9)), j = hh(x * 7.3 + z * 3.9); if (rad(x, z) > 4.12) continue; const clear = Math.abs(x) < 1.4 && z < 3.6; if (clear || rad(x, z) < 1.7 || n + 0.25 * j < 0.66) continue; OLD.add(pick(SAND, hh(x * 3.3 + z)), x, -0.02, z, 0.087, 0.028 + 0.014 * j + 0.03 * Math.max(0, n - 0.5), 0.087); }   // blown sand on the floor, rings stay visible
    const RUB = ['#d6c096', '#c9b187', '#e0cda6', '#b9a078'];
    const drum = (x, y, z, r, len, ry, sd) => { const c = r / 3.4; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const e = Math.hypot(i, j); if (e > 3.5) continue; const L = len - 0.05 * hh(sd + i * 3 + j * 7), fl = e > 2.6 && Math.round(Math.atan2(i, j) * 4) % 2 === 0; OLD.add(fl ? '#b9a078' : pick(RUB, hh(sd + i * 5 + j)), x + Math.cos(ry) * i * c, y + r + j * c - c / 2, z - Math.sin(ry) * i * c, c * 1.02, c * 1.02, L, ry); } };
    drum(-2.35, 0, 1.15, 0.23, 0.62, 0.5, 1); drum(-3.05, 0.02, 1.95, 0.23, 0.8, -0.5, 2); drum(2.75, 0.02, 2.3, 0.23, 0.7, 1.1, 3); drum(-2.1, top(1), -0.72, 0.17, 0.5, 1.0, 4); drum(2.2, top(1), -0.75, 0.19, 0.55, -0.9, 5); drum(2.9, 0, 6.2, 0.25, 0.9, 0.3, 6); drum(-2.6, 0, 7.0, 0.25, 1.1, 1.0, 7); drum(-1.75, top(3), -2.75, 0.17, 0.6, 1.4, 8);
    for (const [x, y, z, s, ry] of [[-1.72, 0, 1.3, 1, 0.5], [3.3, 0, 3.1, 1.2, 0.2], [-3.9, 0, 3.6, 1.2, 0.9]]) { for (const [w, h, q] of [[0.26, 0.08, 0], [0.32, 0.09, 0.08], [0.4, 0.07, 0.17]]) OLD.add(pick(RUB, hh(q * 30 + x)), x, y + q * s, z, w * s, h * s, w * s, ry); for (let i = 0; i < 8; i++) OLD.add('#ecdcb6', x + Math.sin(ry + i * 0.785) * 0.16 * s, y + 0.07 * s, z + Math.cos(ry + i * 0.785) * 0.16 * s, 0.06 * s, 0.1 * s, 0.06 * s, ry + i * 0.785); }   // fallen capitals
    for (let i = 0; i < 260; i++) { const [x, z] = at(4.3 + 5.4 * hh(i * 2.7), -32 + 96 * hh(i * 1.3)); if (Math.abs(x) < 1.35) continue; const s = 0.05 + 0.12 * hh(i * 5.1) ** 2; OLD.add(pick(RUB, hh(i * 3.9)), x, ground(x, z) - 0.01, z, s * 1.3, s * 0.8, s, hh(i * 7) * 3); }
    for (let i = 0; i < 150; i++) { const [x, z] = at(2 + 5 * hh(i * 3.1), hh(i * 1.9) * 360); if (Math.abs(x) < 1.35 && z < 3.4) continue; const s = 0.02 + 0.05 * hh(i * 5.7) ** 2; OLD.add(pick(RUB, hh(i * 4.9)), x, Math.max(0, ground(x, z)) - 0.005, z, s * 1.3, s * 0.8, s, i); }
    const sways = [], clump = (x, z, n, h, r, sd, T, fl) => {
      const g = new THREE.Group(); g.position.set(x, G + ground(x, z) - 0.02, z); grp.add(g); const K = kit(g, 0, { cast: false, E0: 0.4 });
      for (let i = 0; i < n; i++) { const b = i * 2.4 + sd, q = r * Math.sqrt((i + 0.3) / n), h1 = h * (0.5 + 0.5 * hh(sd + i * 1.7)), lx = (hh(sd + i * 3.3) - 0.5) * 0.45; for (let k = 0; k < 3; k++) K.add(pick(T, hh(sd + i * 5.9)), Math.sin(b) * q + lx * h * ((k + 0.5) / 3) ** 2, h1 * k / 3, Math.cos(b) * q, 0.026 - 0.004 * k, h1 / 3 + 0.005, 0.026 - 0.004 * k); if (fl && i % 4 === 0) K.add(pick(fl, hh(sd + i)), Math.sin(b) * q + lx * h, h1 - 0.01, Math.cos(b) * q, 0.05, 0.04, 0.05); }
      K.done(); sways.push([g, sd]);
    };
    const POP = ['#d8402e', '#e45a3a', '#c93628'], YEL = ['#f2cf4a', '#f6dc74'], WHT = ['#fbf6e6', '#f2ead2'];
    for (const [x, z, n, h, r, T, fl] of [[-1.42, 0.22, 16, 0.24, 0.09, GRASS, POP], [1.42, 0.2, 14, 0.2, 0.08, DRY, null], [-1.35, -0.8, 12, 0.2, 0.07, GRASS, YEL], [1.36, -1.5, 14, 0.24, 0.08, GRASS, POP], [-1.4, -2.2, 14, 0.26, 0.08, DRY, null], [0.98, -2.02, 8, 0.13, 0.05, GRASS, null], [-0.95, -1.7, 8, 0.12, 0.05, GRASS, YEL], [0.9, -3.3, 12, 0.2, 0.07, GRASS, null], [-0.6, -4.0, 14, 0.24, 0.1, DRY, null],
      [-2.9, 0.7, 20, 0.34, 0.16, DRY, null], [-3.5, 0.2, 20, 0.38, 0.16, GRASS, YEL], [-4.4, 1.2, 22, 0.4, 0.2, DRY, null], [3.1, 0.4, 20, 0.34, 0.16, GRASS, POP], [4.2, 0.4, 22, 0.42, 0.2, DRY, null], [-2.2, -1.5, 20, 0.36, 0.14, GRASS, POP], [2.4, -1.9, 18, 0.34, 0.14, DRY, YEL], [-2.0, 2.4, 10, 0.12, 0.08, GRASS, null], [2.1, 3.6, 10, 0.14, 0.08, GRASS, WHT]]) clump(x, z, n, h, r, x * 3.7 + z, T, fl);
    for (let i = 0; i < 46; i++) { const a = -30 + 88 * hh(i * 2.1), k = 2 + Math.floor(6 * hh(i * 3.3)), [x, z] = at(R0 + k * RD + 0.06, a); if (Math.abs(x) < 1.4 || rowsAt(a) <= k) continue; clump(x, z, 10, 0.16 + 0.22 * hh(i * 5), 0.08, i * 1.37, hh(i * 7) < 0.55 ? GRASS : DRY, hh(i * 9) < 0.3 ? POP : null); }
    for (let i = 0; i < 26; i++) { const [x, z] = at(5.7 + 3 * hh(i * 3.9), 60 + 240 * hh(i * 2.7)); if (inland(x, z) < 1.6) continue; clump(x, z, 16, 0.25 + 0.2 * hh(i * 5), 0.16, i * 2.1, hh(i * 7) < 0.4 ? GRASS : DRY, i % 4 ? null : YEL); }

    // ---- the dig: string round the cut, buckets, sieve, finds tray, a striped sunshade with crates on the rows
    const cord = (x0, z0, x1, z1, y) => DIG.add('#f6f0dc', (x0 + x1) / 2, y, (z0 + z1) / 2, 0.014, 0.014, Math.hypot(x1 - x0, z1 - z0), Math.atan2(x1 - x0, z1 - z0));
    const PG = [[-1.52, 0.28], [-1.52, 1.62], [1.52, 1.62], [1.52, 0.28]]; PG.forEach(([x, z], i) => { DIG.add('#8a6240', x, 0, z, 0.045, 0.26, 0.045); DIG.add('#d8563c', x, 0.2, z, 0.052, 0.05, 0.052); if (i < 3) cord(x, z, PG[i + 1][0], PG[i + 1][1], 0.2); });
    const bucket = (x, y, z, C, fill) => {
      for (let l = 0; l < 4; l++) for (let i = 0; i < 12; i++) { const b = i / 12 * 6.283, r = 0.074 + 0.008 * l; DIG.add(l === 3 ? C[1] : C[0], x + Math.sin(b) * r, y + l * 0.042, z + Math.cos(b) * r, 0.045, 0.043, 0.02, b); } DIG.add(C[0], x, y, z, 0.12, 0.02, 0.12);
      for (let i = 0; i < 9; i++) DIG.add(pick(fill, hh(i * 3 + x)), x + 0.07 * (hh(i) - 0.5), y + 0.1 + 0.03 * hh(i * 5), z + 0.07 * (hh(i * 7) - 0.5), 0.06, 0.05, 0.06); for (let i = 0; i < 7; i++) { const q = Math.PI * i / 6; DIG.add('#5c6670', x + Math.cos(q) * 0.095, y + 0.155 + Math.sin(q) * 0.07, z + 0.03, 0.026, 0.02, 0.014, 0, 0, q); }
    };
    bucket(0.9, 0, 0.3, ['#4f88a8', '#78aac4'], SAND); bucket(-1.36, 0, 0.5, ['#c8b04a', '#dcc868'], SAND); { const [, y, z] = stepTop(3); bucket(0.82, y - G0, z, ['#a9b2b6', '#cfd6d8'], RUB); }
    { const x = -1.2, z = 1.12;   // sieve on legs over its heap
      for (const q of [-1, 1]) { DIG.add(WOOD[2], x, 0.3, z + q * 0.2, 0.5, 0.08, 0.03); DIG.add(WOOD[2], x + q * 0.24, 0.3, z, 0.03, 0.08, 0.4); for (const p of [-1, 1]) DIG.add(WOOD[1], x + q * 0.22, 0, z + p * 0.18, 0.035, 0.3, 0.035); }
      for (let i = -5; i <= 5; i++) DIG.add('#8d9496', x + i * 0.043, 0.31, z, 0.008, 0.008, 0.38); for (let i = -4; i <= 4; i++) DIG.add('#8d9496', x, 0.312, z + i * 0.043, 0.46, 0.008, 0.008);
      for (let i = 0; i < 14; i++) DIG.add(pick([...SAND, '#b8663e'], hh(i * 3)), x + 0.3 * (hh(i * 5) - 0.5), 0.32, z + 0.24 * (hh(i * 7) - 0.5), 0.05, 0.03 + 0.03 * hh(i), 0.05); for (let i = 0; i < 40; i++) { const r = 0.2 * hh(i * 3.1), b = i * 2.4; DIG.add(pick(SAND, hh(i)), x + Math.sin(b) * r, 0, z + Math.cos(b) * r, 0.07, 0.12 * (1 - r / 0.22) + 0.01, 0.07); } }
    { const [, y, z] = stepTop(4), x = -0.62, Y = y - G0; DIG.add(WOOD[0], x, Y, z, 0.42, 0.02, 0.24); for (const q of [-1, 1]) { DIG.add(WOOD[2], x, Y, z + q * 0.12, 0.44, 0.05, 0.02); DIG.add(WOOD[2], x + q * 0.21, Y, z, 0.02, 0.05, 0.24); } for (let i = 0; i < 11; i++) DIG.add(pick(['#b8663e', '#c97a50', '#a5573a', '#4f88a8', '#e8dcc0'], hh(i * 3.7)), x - 0.16 + 0.032 * i, Y + 0.02, z + 0.13 * (hh(i * 5) - 0.5), 0.05, 0.03 + 0.02 * hh(i), 0.045, i); }   // finds tray
    { const [cx, cz, ry] = at(5.86, -17.5), y = top(2), C = Math.cos(ry), Sn = Math.sin(ry), P = (u, v) => [cx + u * C + v * Sn, cz - u * Sn + v * C];
      for (const u of [-0.62, 0.62]) for (const v of [-0.42, 0.42]) { const [x, z] = P(u, v); DIG.add(WOOD[0], x, v > 0 ? top(1) : y, z, 0.05, (v > 0 ? RH : 0.16) + 0.82, 0.05, ry); }
      for (let i = 0; i < 10; i++) for (let j = 0; j < 5; j++) { const [x, z] = P((i - 4.5) * 0.145, (j - 2) * 0.2), sag = 0.05 * Math.sin((i + 0.5) / 10 * Math.PI), c = i % 2 ? pick(['#f5ecd6', '#ece0c4'], hh(i + j)) : pick(['#4f9aa0', '#458c92'], hh(i * 3 + j)); DIG.add(c, x, y + 0.82 + (2 - j) * 0.042 - sag, z, 0.147, 0.03, 0.205, ry); if (j === 4) { const [p, q] = P((i - 4.5) * 0.145, 0.5); DIG.add(c, p, y + 0.62 - sag + 0.03 * (i % 2), q, 0.147, 0.12, 0.02, ry); } }
      for (const [u, h] of [[-0.3, 0.2], [0.12, 0.26]]) { const [x, z] = P(u, 0.05); for (let l = 0; l < 3; l++) DIG.add(WOOD[(l + (u > 0 ? 1 : 0)) % 4], x, y + l * h / 3, z, 0.34, h / 3 - 0.012, 0.28, ry + u); } }

    // ---- the Tiberieum: white podium, six columns, red wall, plate, gable. data u = [height order 0..1, seed, 1 = inside or behind: fades, no tumbling]
    const WH = ['#f7f2e8', '#efe8da', '#fbf8f1', '#e8dfcf', '#f3ecdf'], GOLD = ['#d8a94a', '#e6bf68', '#c99638'], REDW = ['#a84a3c', '#9c4236', '#b25446'], PB = 1.5, CZ = -2.02, CT = 3.6;
    const T = (c, x, y, z, w, h, d, ry = 0, rz = 0) => TM.add(c, x, y, z, w, h, d, ry, 0, rz, [clamp((y + h / 2) / 5.3), hh(x * 7.3 + y * 5.1 + z * 3.7), z < -2.95 || (Math.abs(x) < 1 && z < -2.7) ? 1 : 0]);
    for (const s of [-1, 1]) {
      for (let r = 0; r < 6; r++) for (let i = 0; i < 4; i++) T(pick(WH, hh(r * 3 + i * 7 + s)), s * (1.46 + i * 0.38), r * 0.23, -1.79, 0.374, 0.224, 0.2 + 0.02 * hh(i + r * 3)); T('#e0d6c4', s * 2.03, 0, -2.3, 1.5, 1.36, 0.86);
      for (let r = 0; r < 6; r++) for (let i = 0; i < 3; i++) T(pick(WH, hh(r * 5 + i * 3 + s)), s * 2.72, r * 0.23, -1.9 - i * 0.36, 0.14, 0.224, 0.354); for (let r = 0; r < 6; r++) T(pick(WH, hh(r * 9 + s)), s * 1.2, 0.3 + r * 0.2, -2.22, 0.12, 0.194, 1.04);
      for (let i = 0; i < 4; i++) { T(pick(WH, hh(i * 3 + s)), s * (1.47 + i * 0.4), 1.38, -2.2, 0.395, 0.12, 1.16); T(GOLD[i % 3], s * (1.47 + i * 0.4), 1.33, -1.655, 0.395, 0.04, 0.05); }
      for (const cx of [1.4, 1.97, 2.54]) {
        const x = s * cx; T(WH[1], x, PB, CZ, 0.42, 0.06, 0.42); T(WH[2], x, PB + 0.06, CZ, 0.36, 0.05, 0.36, 0.785); for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) T(q === 1 ? '#e6ddcc' : pick(WH, hh(r * 3 + q + cx)), x, PB + 0.11 + r * 0.4, CZ, 0.262 - 0.008 * r, 0.394, 0.262 - 0.008 * r, q * 0.5236);
        T(GOLD[0], x, PB + 1.71, CZ, 0.3, 0.05, 0.3, 0.785); for (let q = 0; q < 8; q++) T(WH[q % 2 ? 2 : 0], x + Math.sin(q * 0.785) * 0.13, PB + 1.76, CZ + Math.cos(q * 0.785) * 0.13, 0.1, 0.16 + 0.04 * (q % 2), 0.1, q * 0.785); T(WH[2], x, PB + 1.97, CZ, 0.42, 0.13, 0.42);
      }
      for (let r = 0; r < 9; r++) for (let i = 0; i < 4; i++) { const x = s * (1.1 + i * 0.5 + (r % 2 ? 0.05 : 0)); if (r === 0 && i) continue; T(r < 2 ? '#e8dfcf' : pick(REDW, hh(r * 5 + i * 3 + s)), x, PB - 0.3 + r * 0.27, -2.86, 0.495, 0.264, 0.2); }
      for (let z = -3.2; z > -7; z -= 0.6) for (let r = 0; r < 8; r++) T(pick(WH, hh(z * 3 + r * 7 + s)), s * 2.72, r * 0.47, z, 0.2, 0.464, 0.594);
      for (let r = 0; r < 6; r++) T(GOLD[r % 3], s * 0.8, 1.3 + r * 0.3, -2.74, 0.1, 0.294, 0.08);
      T('#5a2e24', s * 0.95, 1.2, -3.6, 0.1, 2.1, 1.3); T(GOLD[0], s * 2.76, CT + 0.82, -1.95, 0.2, 0.16, 0.2); T(GOLD[1], s * 2.76, CT + 0.98, -1.95, 0.12, 0.18, 0.12, 0.785);
    }
    T(GOLD[1], 0, 3.04, -2.73, 1.8, 0.1, 0.1); T(WH[2], 0, 3.14, -2.76, 2.0, 0.1, 0.16); T('#3a1f1a', 0, 1.2, -4.2, 2.4, 2.4, 0.1); T('#4a2620', 0, 3.1, -3.6, 2.0, 0.1, 1.3); T('#6b3428', 0, 3.1, -2.86, 1.72, 0.64, 0.2);
    for (let i = 0; i < 12; i++) { const x = -2.64 + i * 0.48; T(pick(WH, hh(i * 3)), x, CT, -2.02, 0.475, 0.5, 0.5); T(pick(WH, hh(i * 5)), x, CT + 0.5, -2.02, 0.475, 0.1, 0.66); T(WH[2], x, CT + 0.6, -2.02, 0.475, 0.08, 0.78); T('#d8cdb8', x, CT + 0.4, -2.44, 0.475, 0.26, 0.5); } for (let i = 0; i < 24; i++) T(i % 2 ? GOLD[1] : '#e2d8c6', -2.76 + i * 0.24, CT + 0.505, -1.69, 0.12, 0.085, 0.05);
    for (let r = 0; r < 7; r++) { const hw = 2.86 - r * 0.42, y = CT + 0.68 + r * 0.14, n = Math.max(1, Math.round(hw * 2 / 0.5)); for (let i = 0; i < n; i++) T(r === 0 ? WH[2] : pick(['#e9dfcc', '#e2d7c2'], hh(i + r * 3)), -hw + (i + 0.5) * hw * 2 / n, y, -2.06, hw * 2 / n - 0.004, 0.14, 0.44); for (const s of [-1, 1]) { T(WH[2], s * (hw - 0.16), y, -1.87, 0.46, 0.15, 0.24); for (let z = -2.6; z > -7; z -= 0.8) T(pick(ROOF, hh(z * 3 + r + s)), s * (hw - 0.2), y, z, 0.46, 0.15, 0.79); } }
    for (let i = 0; i < 18; i++) { const b = i / 18 * 6.283; T(GOLD[i % 3], Math.sin(b) * 0.27, CT + 1.04 + Math.cos(b) * 0.27, -1.8, 0.1, 0.08, 0.06, 0, -b); } T(GOLD[1], 0, CT + 0.99, -1.81, 0.2, 0.2, 0.05, 0, 0.785); T(WH[0], 0, CT + 1.6, -2.0, 0.6, 0.08, 0.5); T(WH[2], 0, CT + 1.68, -2.0, 0.5, 0.06, 0.42);   // gable wreath, statue plinth (top 5.34)
    const plateT = canvasTex(2048, 256, (c, w, h) => {
      c.fillStyle = '#7c1f22'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e6bf68'; c.lineWidth = 16; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#fff6dc'; c.font = 'bold 188px Georgia, "Times New Roman", serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const s = [...'TIBERIEUM'], ws = s.map((q) => c.measureText(q).width), tot = ws.reduce((a, b) => a + b, 0) + 22 * (s.length - 1); c.translate(w / 2, h / 2 + 10); c.scale(Math.min(1.3, (w - 130) / tot), 1); let x = -tot / 2; s.forEach((q, i) => { c.fillText(q, x + ws[i] / 2, 0); x += ws[i] + 22; });
    });
    plateT.anisotropy = 8; const plate = new THREE.Group(), pb = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#5c1518', fog: false })), pf = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.525), new THREE.MeshBasicMaterial({ map: plateT, fog: false, color: '#f0ece4' })); pb.scale.set(4.24, 0.56, 0.08); pf.position.z = 0.043; plate.add(pb, pf); grp.add(plate);

    // ---- sea, foam, glints; the harbour mole with lighthouse (new) / broken arches (old)
    const base = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#2f86aa', fog: false })); base.position.y = G + WY - 0.12; grp.add(base);
    const WD = [[0, '#6fcac0'], [0.16, '#48b2bb'], [0.4, '#2f95b8'], [0.72, '#3a8fc2'], [1, '#86bfd8']];
    const sea = (lo, hi, w, d) => { for (let z = 26, r = 0; z > -72; z -= d, r++) for (let x = -72 + (r % 2) * w / 2; x < 60; x += w) { const q = Math.hypot(x, z); if (q < lo || q >= hi || inland(x, z) > 0.5 || (z > -14 && x > 0)) continue; const j = hh(x * 3.1 + z * 7.7), sh = clamp(-inland(x, z) / 9), u = clamp(0.4 * sh + 0.62 * clamp((q - 14) / 52) + (j < 0.2 ? -0.06 : j > 0.86 ? 0.07 : 0)); W.add(j > 0.972 && q < 34 ? '#dff2f2' : ramp(WD, Math.round(u * 20) / 20), x, WY - 0.06, z, w - 0.004, 0.06 + 0.014 * (j - 0.5), d - 0.003); } };
    sea(0, 24, 0.62, 0.28); sea(24, 44, 1.3, 0.56); sea(44, 74, 2.8, 1.3);
    const NG = 300, glints = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, transparent: true, opacity: 0.85 }), NG); glints.frustumCulled = false; grp.add(glints);
    const GL = Array.from({ length: NG }, (_, i) => { const b = (-95 + 85 * hh(i * 3.3)) * D, q = 11 + 34 * hh(i * 1.7) ** 1.4, x = Math.sin(b) * q, z = -Math.cos(b) * q; return inland(x, z) < -0.2 ? [x, z, (0.1 + 0.14 * hh(i * 5.1)) * (1 + q * 0.03), 0.03 * (1 + q * 0.05), 1.1 + 1.6 * hh(i * 6.3), hh(i * 8.9) * 6.283] : null; });
    const FX = []; for (let z = 22; z > -17; z -= 0.18) if (hh(z * 9.1) < 0.86) FX.push([coastX(z) + 0.1, z]); const foam = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#f6fcfa', fog: false }), FX.length * 2); foam.frustumCulled = false; grp.add(foam);
    const WHT2 = ['#f3eadb', '#ebe0cd', '#e4d8c3'], HON = ['#d6c096', '#c9b187', '#b9a078'];
    for (let i = 0; i < 64; i++) {
      const u = i / 63, x = lerp(-13, -37, u), z = lerp(-25, -9.5, u), ry = Math.atan2(-24, 15.5) + Math.PI / 2, j = hh(i * 3.3); for (let q = 0; q < 2; q++) FAR.add(`${pick(['#d8ccb6', '#cbbfa8'], j)}|${pick(['#b09a74', '#a08b66'], j)}`, x + q * 0.5, WY - 0.3, z + q * 0.8, 0.5, 0.75 + 0.1 * j - 0.1 * q, 0.95, ry);
      if (i % 4 === 1 && i < 56 && Math.abs(i - 50) > 4) { const w = 1.15, h = 0.9 + 0.8 * hh(i * 7), X = x + 0.3; FARN.add(pick(WHT2, j), X, WY + 0.3, z, w, h, 1.0, ry); FARN.add(pick(ROOF, j), X, WY + 0.3 + h, z, w * 1.1, 0.14, 1.15, ry); FARN.add(pick(ROOF, hh(i)), X, WY + 0.44 + h, z, w * 1.1, 0.14, 0.6, ry); for (const q of [-0.3, 0, 0.3]) FARN.add('#5c6a78', X + q * Math.cos(ry) + 0.52 * Math.sin(ry), WY + 0.6, z - q * Math.sin(ry) + 0.52 * Math.cos(ry), 0.16, 0.36, 0.04, ry); }
    }
    { const x = -32.2, z = -12.6; for (let r = 0; r < 9; r++) { const s = r < 4 ? 2.1 - 0.06 * r : r < 7 ? 1.5 - 0.05 * r : 0.8; FARN.add(pick(WHT2, hh(r * 3)), x, WY + 0.2 + r * 0.72, z, s, 0.72, s, 0.5); if (r === 3 || r === 6) FARN.add('#cbbfa8', x, WY + 0.84 + r * 0.72, z, s + 0.3, 0.12, s + 0.3, 0.5); } FARN.add('#ffcf70', x, WY + 6.7, z, 0.5, 0.4, 0.5, 0.5); FARN.add('#c4664a', x, WY + 7.1, z, 1.0, 0.18, 1.0, 0.5); FARN.add('#c4664a', x, WY + 7.28, z, 0.5, 0.2, 0.5, 0.5); }
    for (let i = 0; i < 11; i++) { if (i === 5 || i === 8) continue; const u = i / 11, x = lerp(-15, -36, u), z = lerp(-23.5, -10, u), ry = 0.571, h = 2.5 - 0.5 * hh(i * 5) * (i > 4 ? 2 : 0.5); for (let r = 0; r < 5; r++) FARO.add(pick(HON, hh(i * 3 + r)), x, WY + 0.2 + r * h / 5, z, 0.62, h / 5 + 0.005, 0.8, ry); if (i !== 4 && i !== 7 && i < 10) for (let q = 0; q < 7; q++) { const v = (q + 0.5) / 7, r = Math.sin(v * Math.PI); FARO.add(pick(HON, hh(i * 7 + q)), x - 1.91 * v, WY + 0.2 + h - 0.75 + 0.62 * r, z + 1.23 * v, 0.36, 0.95 - 0.62 * r + 0.06 * hh(q + i), 0.8, ry); } }   // aqueduct arches along the mole
    const ship = (s, kind) => {
      const g = new THREE.Group(); grp.add(g); const K = kit(g, 0, { shadow: false, E0: 0.5 });
      for (let i = 0; i < 18; i++) { const u = ((i + 0.5) / 18) * 2 - 1, w = 0.42 * Math.sqrt(1 - u * u * 0.92), y = 0.45 * Math.abs(u) ** 2.6; for (let l = 0; l < 4; l++) for (const q of [-1, 1]) K.add(l === 3 ? '#4a2f1e' : l === 2 ? (kind ? '#3f88b0' : '#b4513c') : kind ? '#f0e6d0' : pick(WOOD, hh(i + l * 3)), u * 1.5, y + l * 0.13 - 0.1, q * w * (0.7 + 0.1 * l), 0.17, 0.14, 0.08); K.add(WOOD[1], u * 1.5, y + 0.05, 0, 0.17, 0.05, w * 1.6); }
      if (kind) for (let i = 0; i < 9; i++) { const w = 1.3 * (1 - i / 9); K.add(i % 3 === 2 ? '#e8ddc4' : '#fbf6e8', 0.1 + w / 2, 0.5 + i * 0.22, 0.04, w, 0.222, 0.04); K.add(WOOD[0], 0.05, 0.1 + i * 0.26, 0, 0.07, 0.27, 0.07); }
      else for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) K.add(i % 2 ? '#f4ead2' : '#b23a32', (i - 3.5) * 0.23, 0.66 + j * 0.22, 0.1 + 0.16 * Math.sin((j + 0.5) / 7 * 3.14) * Math.sin((i + 0.5) / 8 * 3.14), 0.232, 0.224, 0.04);
      K.done(); g.scale.setScalar(s); return g;
    };
    const ships = [[ship(0.95, 0), -27, -5.5, 0.5, 0.3, 0], [ship(0.9, 0), -34, -23, -0.3, 1.9, 0], [ship(0.85, 1), -22, -7.5, 0.4, 0.9, 1], [ship(0.7, 1), -30, -24, -0.4, 2.7, 1]];

    // ---- sky: gradient dome, chunky clouds, haze ring
    const dome = canvasTex(8, 1024, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, '#1657bc'], [0.24, '#2a7cd8'], [0.36, '#52a2ea'], [0.43, '#70bbf0'], [0.475, '#a4d8f2'], [0.495, '#d6eef0'], [0.508, '#a0cede'], [1, '#4a88a0']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); }), dm = new THREE.Mesh(new THREE.SphereGeometry(84, 48, 32), new THREE.MeshBasicMaterial({ map: dome, side: THREE.BackSide, depthWrite: false, fog: false })); dm.position.y = G; dm.renderOrder = -5; grp.add(dm);
    const cloud = (ad, y, r, s, sd) => { const a = ad * D, ox = Math.sin(a) * r, oz = -Math.cos(a) * r, n = 8; for (let j = 0; j < n; j++) { const u = (j - (n - 1) / 2) / (n / 2), e = 1 - u * u, w = (1.6 + 1.5 * hh(sd + j * 1.7)) * s, x = ox + u * 4.6 * s * Math.cos(a), z = oz + u * 4.6 * s * Math.sin(a); CL.add('#d8e8f0', x, y - 0.2 * s, z, w * 0.94, 0.24 * s, 1.1 * s, -a); CL.add(pick(['#f8faf6', '#eef4f4'], hh(sd + j)), x, y, z, w, (0.45 + 0.6 * e) * s, 1.3 * s, -a); if (hh(sd + j * 2.9) < 0.3 + 0.6 * e) CL.add('#ffffff', x + 0.3 * s * (hh(sd + j * 6.1) - 0.5), y + (0.45 + 0.55 * e) * s, z, w * 0.62, (0.35 + 0.35 * e) * s, 1.1 * s, -a); } };
    for (const [ad, y, s] of [[-80, 13, 1.1], [-70, 22, 1.2], [-60, 11.5, 0.9], [-54, 18, 1.2], [-44, 25, 1.1], [-38, 13, 1.0], [-26, 20, 1.2], [-13, 27, 1.2], [-4, 17, 0.9], [8, 23, 1.2], [21, 17, 1.0], [33, 25, 1.2], [46, 18, 1.1]]) cloud(ad, y, 66, s, ad * 3.7 + 11);
    const hazeT = canvasTex(4, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.6, 'rgba(255,255,255,.5)'); g.addColorStop(0.88, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }), haze = new THREE.Mesh(new THREE.CylinderGeometry(58, 58, 6, 48, 1, true), new THREE.MeshBasicMaterial({ map: hazeT, transparent: true, depthWrite: false, fog: false, opacity: 0.22, side: THREE.BackSide })); haze.position.y = G + 2.1; haze.renderOrder = 2; grp.add(haze);
    for (const K of [V, NEW, OLD, DIG, TM, FAR, FARN, FARO, W, CL]) K.done();

    // ---- soft things: dust of the rising and falling building, motes, gulls
    const rt = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [p, a] of [[0, 1], [0.25, 0.62], [0.55, 0.22], [0.8, 0.05], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const puffs = Array.from({ length: 40 }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, transparent: true, depthWrite: false, fog: false, color: i % 3 ? '#efe2c4' : '#fbf3e0', opacity: 0 })); m.renderOrder = 5; grp.add(m); return m; });
    const birdM = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), birds = [[-12, 6.4, -9, 0.8, 0.4], [-15, 7.6, -11, 0.7, 1.9], [-6, 7.2, -15, 0.8, 3.3], [4, 8, -17, 0.8, 4.4]].map(([x, y, z, s, p]) => { const g = new THREE.Group(), w = [-1, 1].map((q) => { const o = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(geo, birdM); b.scale.set(0.2 * s, 0.05 * s, (0.2 - 0.05 * i) * s); b.position.set(q * (0.1 + 0.18 * i) * s, (i === 1 ? 0.05 : i ? 0.03 : 0) * s, 0); o.add(b); } g.add(o); return o; }), b = new THREE.Mesh(geo, birdM); b.scale.set(0.12 * s, 0.1 * s, 0.4 * s); g.add(b); grp.add(g); return { g, w, x, y, z, p }; });
    const NM = 40, moteM = new THREE.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0.3, fog: false }), motes = new THREE.InstancedMesh(geo, moteM, NM); motes.frustumCulled = false; grp.add(motes);

    const key = light('#fff0d4', -5, 7, 6), fill = light('#b4d0f4', 4, 4.5, 5), bounce = light('#ffe6c0', 0.3, 1.2, 2.6), rim = light('#fff0da', 5, 4, -4), M4 = new THREE.Matrix4(), easeOut = (k) => 1 - (1 - k) ** 3;
    let eraWas = null, tmWas = null;                                                                                       // caches only: every pose is a function of (M, t)
    return { frame(k2, n, M, t) {
      const era = clamp(M.era ?? 0), tp = clamp(M.temple ?? 0), fall = clamp(M.fall ?? 0), up = tp > 0, dig = clamp(M.dig ?? era) * (1 - ss(0, 0.06, tp));
      if (era !== eraWas) {
        eraWas = era; for (const K of [V, NEW, OLD, FAR, FARN, FARO]) K.look(era); NEW.show(era < 0.999); OLD.show(era > 0.001); FARN.show(era < 0.999); FARO.show(era > 0.001);
        NEW.move((b) => { const h = hh(b.x * 5.1 + b.z * 3.3 + b.y0), k = ss(0.1 + 0.5 * h, 0.35 + 0.5 * h, era); return k ? { s: 1 - k, dy: -0.25 * k, rz: 0.5 * k * (h - 0.5) } : null; });
        OLD.move((b) => { const h = hh(b.x * 3.7 + b.z * 7.9), k = ss(0.2 + 0.4 * h, 0.55 + 0.4 * h, era); return k < 1 ? { s: k } : null; }); FARN.move(() => (era ? { s: 1 - era } : null)); FARO.move(() => (era < 1 ? { s: era } : null));
      }
      flags.forEach(([g, K, i]) => { g.visible = era < 0.3; if (g.visible) K.move((b) => ({ dz: 0.0125 * b.u * Math.sin(t * 3.1 - b.u * 0.8 + i), dy: 0.005 * b.u * Math.sin(t * 2.3 - b.u * 0.6 + i * 2) })); });
      DIG.show(dig > 0.001); if (dig > 0.001) DIG.move(() => (dig < 1 ? { s: dig } : null));
      const tk = tp * 10 + fall; TM.show(up && fall < 0.999);
      if (up && tk !== tmWas) {
        tmWas = tk; TM.move(({ u: [o, h, inner], x, y0, z }) => {
          const k = easeOut(clamp((tp - o * 0.68 - 0.08 * h) / 0.24)), q = clamp((fall - 0.3 * (1 - o) - 0.16 * h) / 0.54); if (k <= 0) return { s: 0 }; if (inner && fall > 0) { const e = ss(0.12 + 0.25 * (1 - o), 0.3 + 0.25 * (1 - o), fall); return { s: k * (1 - e), dy: -0.5 * e }; } if (q <= 0) return k < 1 ? { s: k, dy: -0.5 * (1 - k) } : null;
          const sd = x === 0 ? (h < 0.5 ? -1 : 1) : Math.sign(x), tx = Math.abs(x) < 1.5 ? 1.7 - Math.abs(x) + 0.5 * h : 0.3 + 0.8 * h, dx = sd * tx * (1 - (1 - q) ** 2), dz = (h - 0.45) * 0.9 * q, y = Math.max(surf(x + dx, z + dz), y0 + 0.25 * q - 14 * q * q);
          return { s: k * (1 - ss(0.62, 1, q)), dx, dz, dy: y - y0, rx: 2.2 * q * (h - 0.5), rz: -sd * 1.5 * q * h };
        });
      }
      { const a = easeOut(clamp((tp - 0.52) / 0.2)), q = clamp((fall - 0.1) / 0.5); plate.visible = a > 0 && q < 0.999; plate.position.set(0, G + CT + 0.25 - 0.5 * (1 - a) - 5.5 * q * q, -1.72 + 0.1 * q); plate.rotation.set(0.5 * q, 0, 0.16 * q); plate.scale.setScalar(Math.max(1e-3, a * (1 - ss(0.5, 0.95, q)))); }
      const rise = up && tp < 1 ? Math.sin(Math.PI * tp) : 0, dust = up && fall > 0 ? ss(0.04, 0.35, fall) * (1 - ss(0.62, 1, fall)) : 0;
      puffs.forEach((m, i) => { const o = 0.5 * rise + 0.8 * dust; m.visible = o > 0.004; if (!m.visible) return; const h = hh(i * 3.1), s = i % 2 ? 1 : -1, g = fall > 0 ? fall : tp; m.position.set(s * (1.35 + 1.9 * h + 0.9 * g), G + 0.25 + 2.6 * hh(i * 5.3) * g + 0.1 * Math.sin(t * 0.8 + i), -0.75 - 0.8 * hh(i * 7.7)); m.scale.setScalar(1.1 + 1.9 * g * (0.6 + h)); m.material.opacity = o * (0.5 + 0.5 * hh(i * 9.1)); });
      for (const [g, sd] of sways) { g.visible = era > 0.36 && !(up && fall < 0.8 && Math.abs(g.position.x) < 2.8 && g.position.z < -1.6); g.scale.setScalar(Math.max(1e-3, ss(0.35, 1, era))); g.rotation.z = 0.035 * Math.sin(t * 1.1 + sd) + 0.014 * Math.sin(t * 2.7 + sd * 2); } pines.forEach(([g, i]) => { g.rotation.z = 0.01 * Math.sin(t * 0.8 + i); });
      key.intensity = lerp(8, 9, era) * k2; fill.intensity = 7 * k2; bounce.intensity = 1.1 * k2; rim.intensity = 4 * k2; haze.material.color.set(M.fog ?? '#dcebf0');
      GL.forEach((g, i) => { const a = g ? Math.max(0, Math.sin(t * g[4] + g[5])) ** 2 : 0; M4.makeScale(g ? g[2] * a + 1e-5 : 1e-5, 0.004, g ? g[3] : 1e-5); M4.setPosition(g ? g[0] : 0, G + WY + 0.016, g ? g[1] : 0); glints.setMatrixAt(i, M4); }); glints.instanceMatrix.needsUpdate = true;
      FX.forEach(([x, z], i) => { M4.makeScale(0.26 + 0.2 * hh(i), 0.02, 0.2); M4.setPosition(x + 0.22 * Math.sin(t * 0.9 + z * 0.5), G + WY + 0.03, z); foam.setMatrixAt(i * 2, M4); M4.makeScale(0.14, 0.016, 0.17); M4.setPosition(x - 0.75 + 0.3 * Math.sin(t * 0.7 + z * 0.4 + 1) + 0.2 * hh(i * 3), G + WY + 0.02, z + 0.05); foam.setMatrixAt(i * 2 + 1, M4); }); foam.instanceMatrix.needsUpdate = true;
      for (const [g, x, z, ry, p, o] of ships) { g.visible = o ? era > 0.5 : era <= 0.5; g.position.set(x + 0.25 * Math.sin(t * 0.12 + p), G + WY + 0.04 * Math.sin(t * 0.8 + p), z); g.rotation.set(0.02 * Math.sin(t * 0.7 + p), ry, 0.025 * Math.sin(t * 0.9 + p)); }
      for (const b of birds) { b.g.position.set(b.x + 1.6 * Math.sin(t * 0.16 + b.p), G + b.y + 0.3 * Math.sin(t * 0.5 + b.p), b.z); b.g.rotation.y = 1.2 + 0.4 * Math.sin(t * 0.16 + b.p); const fl = 0.35 * Math.sin(t * 5 + b.p * 3) * (0.5 + 0.5 * Math.sin(t * 0.7 + b.p)); b.w[0].rotation.z = -fl - 0.15; b.w[1].rotation.z = fl + 0.15; }
      for (let i = 0; i < NM; i++) { const s = 0.005 + 0.007 * hh(i * 3.1), x = ((hh(i * 1.7) * 6 + t * (0.05 + 0.06 * hh(i))) % 6) - 3; M4.makeScale(s, s, s); M4.setPosition(x, G + 0.12 + 1.5 * hh(i * 2.9) + 0.05 * Math.sin(t * 0.8 + i), -2 + 4 * hh(i * 4.3)); motes.setMatrixAt(i, M4); } motes.instanceMatrix.needsUpdate = true; moteM.opacity = 0.16 + 0.2 * era;
    } };
  }
  return { makeCaesarea };
}

// _d.mjs: lip sync, clasped-to-cupped hands, shawl breeze, scroll and overlay mounting for crumbs-under-the-table s12-s16 (owner: S4b engineer C). Loads in node (bake) and in the browser: no fs, no top-level browser globals.
import { ss, clamp, lerp, track, G, kit, cards, plead, strokes, roundLoaf, grip, hand } from './_a.mjs';
export * from './_a.mjs';
const U = 1.45 / 1009, D = Math.PI / 180, F = (eyes, brows, browLift = 0, mouth = 'MBP') => ({ eyes, brows, mouth, browLift });
/** men: eyes and brows only (bearded). Jesus' brows are always there, so a lift is a lift and never a pop-in */
const MEN = { listen: F('open', 'worried', -10), lift1: F('open', 'worried', -17), lift2: F('wide', 'worried', -25), glad: F('sparkle', 'worried', -20), cold: F('halflid', 'none'), doubt: F('open', 'skeptical', -4), puzzled: F('open', 'worried', -4), blank: F('open', 'none') };
export const men = (n) => { if (!MEN[n]) throw new Error(`men ${n}`); return MEN[n]; };
export const bump = (f, a, b, c) => ss(a, b, f) * (1 - ss(b, c, f));
/** hand-placed blinks, closed in the middle of 5 frames */
export const blinkAt = (f, ...ts) => Math.max(0, ...ts.map((t) => clamp(1 - Math.abs(f - t - 1.5) / 2.2)));

// ---- n17, "Yes, Lord, but even the dogs eat the crumbs which fall from their masters' table." audio/vo_words.json n17 on vo_map start 36.284 s; seconds into the file. The gaps stay closed.
const N17 = 36.284 * 30, LIPS = [[0.12, 0.40, 'E E MBP'], [0.54, 0.90, 'LTH O O E'], [0.98, 1.10, 'MBP A'], [1.10, 1.36, 'E FV E'], [1.36, 1.56, 'LTH A'], [1.56, 1.82, 'LTH O O'], [1.82, 2.06, 'E E LTH'], [2.06, 2.20, 'LTH A'], [2.20, 2.44, 'U A MBP'],
  [2.44, 2.60, 'U E'], [2.60, 2.84, 'FV O LTH'], [2.84, 3.04, 'FV A MBP'], [3.04, 3.18, 'LTH E'], [3.18, 3.64, 'MBP A A E U'], [3.64, 3.92, 'LTH E MBP U']];
/** her mouth at absolute frame F (1 f ahead of the sound); closed = the shape of her shut lips in the pauses */
export function lips(abs, closed = null) { const s = (abs + 1 - N17) / 30; for (const [a, b, v] of LIPS) if (s >= a && s < b) { const q = v.split(' '); return q[Math.min(q.length - 1, Math.floor(((s - a) / (b - a)) * q.length))]; } return closed; }

const SOFT = { E: ['call', 0.42], A: ['call', 0.64], LTH: ['call', 0.34], FV: ['soft'], MBP: ['soft'] };
/** the humble voice: open shapes keep their corners down (plead's own mouths), O and U are the rig's. Returns { rig: pose.mouth, pl: { mouth, open } } for the pose and for plead */
export function softLips(abs) { const v = lips(abs) ?? 'MBP', q = SOFT[v]; return q ? { rig: 'MBP', pl: { mouth: q[0], open: q[1] ?? 1 } } : { rig: v, pl: { mouth: 'rig' } }; }

// ---- her hands: one set of 13 strokes that goes from clasped at the chest (k 0, the look of claspStrokes) to one cup of two open palms (k 1) -------------------------------
const M = { hem: -150.4, leg: 164, SH: 72.8, SY: -373.1 };
/** rig point (x, y with the kneel already in it) -> card metres, with lean and squash */
const rig = (p, x, y) => { const l = (p.lean ?? 0) * D, yy = y - M.hem, sq = p.sq ?? 1; return [((x * Math.cos(l) - yy * Math.sin(l)) * U) / Math.sqrt(sq), -(M.hem + x * Math.sin(l) + yy * Math.cos(l)) * U * sq]; };
/** c = the hands' centre on her card, k 0 clasped .. 1 cupped, s = cup size, far = how far back the far shoulder sits (1 = the rig's) */
export function palms(p, c, k = 0, { s = 1.15, far = 1 } = {}) {
  const cy = Math.cos(p.yaw * D), sy = M.SY + M.leg * 0.62 * (p.kneel ?? 0) + (p.crouch ?? 0) - (p.rise ?? 0), w = 0.034, O = [], m = (a, b) => a.map((v, i) => lerp(v, b[i], k)), at = (x0, y0, x1, y1, q) => [c[0] + x0, c[1] + y0, c[0] + x1, c[1] + y1, q];
  for (const i of [-1, 1]) { const S = rig(p, i * M.SH * cy * (i < 0 ? far : 1), sy + 0.02 / U), E0 = [S[0] + i * 0.012, S[1] - 0.115], T = [c[0] + i * lerp(0.016, 0.03 * s, k), c[1] - lerp(0.006, 0.012, k)], E = [lerp(E0[0], lerp(S[0], T[0], 0.5), k), lerp(E0[1], Math.min(S[1], T[1]) - 0.045, k)]; O.push([...S, ...E, w], [...E, ...T, w]); }
  const q = (a) => a.map((v) => v * s);
  O.push(m(at(-0.015, 0, -0.006, 0.02, 0.044), at(...q([-0.05, 0.014, -0.008, -0.006]), 0.037 * s)), m(at(0.017, -0.002, 0.008, 0.018, 0.044), at(...q([0.008, -0.006, 0.05, 0.014]), 0.037 * s)));
  for (const [i, d] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) O.push(m(at(i * 0.008, 0.008, i * 0.008, 0.012, 0.02), at(...q(d ? [i * 0.038, 0.016, i * 0.047, 0.034] : [i * 0.052, 0.014, i * 0.069, 0.04]), (d ? 0.015 : 0.018) * s)));   // fingertips curling up at both rims
  const L = [[-0.046, 0.02, -0.01, 0.003], [0, 0, 0, -0.022], [0.01, 0.003, 0.046, 0.02]]; for (let i = 0; i < 3; i++) O.push([...m(at(-0.013 + 0.002 * i, 0.022 - 0.0125 * i, 0.015 + 0.002 * i, 0.028 - 0.0125 * i, 0.0032), at(...q(L[i]), 0.0042)), '#6a4434']);
  return O;
}
export const NECK = [[0.051, 0.378, 0.053, 0.395, 0.03, '#d9a268']];   // skin behind the gap that a lifted head opens at the collar (s13)

// ---- wind in her shawl (browser): the card's own texture pushed sideways, only at the loose lower back edge of the shawl and the curl by her cheek. 0 at a 0: the art is untouched
export function breeze(card) {
  const mesh = card.children[0], m = mesh.material, u = { uWind: { value: [0, 0, 0] } }, size = () => { const q = mesh.geometry.parameters; return `vec2(${q.width.toFixed(4)}, ${q.height.toFixed(4)})`; };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vCp = position.xy;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uWind; varying vec2 vCp;').replace('#include <map_fragment>', `float back = (1.0 - smoothstep(-0.2, -0.08, vCp.x + 0.12 * smoothstep(0.3, 0.62, vCp.y))) * (1.0 - smoothstep(0.4, 0.72, vCp.y));
      float curl = smoothstep(0.165, 0.235, vCp.x) * (1.0 - smoothstep(0.44, 0.6, vCp.y)) * smoothstep(0.36, 0.42, vCp.y);
      vec2 off = vec2(uWind.x * back + uWind.z * curl, uWind.y * back * (vCp.x + 0.1) * 4.0); vec4 sampledDiffuseColor = texture2D(map, vMapUv + off / ${size()}); diffuseColor *= sampledDiffuseColor;`); };
  m.customProgramCacheKey = () => 'crumbs-breeze'; m.needsUpdate = true;
  return { set([x = 0, y = 0, z = 0] = []) { const v = u.uWind.value; v[0] = x; v[1] = y; v[2] = z; } };
}
/** wind at frame t: a slow swell with a small flutter on it, exactly 0 at t 0 */
export const wind = (t, a = 1) => [a * (0.0115 * Math.sin(t * 0.17) + 0.003 * Math.sin(t * 0.43)), a * 0.011 * Math.sin(t * 0.25), a * 0.006 * Math.sin(t * 0.21)];

// ---- overlays: a perf exports over(f, P, cam) -> { actorId: { plead, back, front, wind, loaf: [x, y, rz], grip: [x, y, ang, s] } }; mount() draws them in the browser ------------------------
export const LOAF_R = 0.125;   // s10's loaf: one size all film long
export const mount = (ACTORS, over, { loaf = null, after = null } = {}) => async (S, W) => {
  const K = kit(S, W), c = cards(K, Object.keys(ACTORS)), mo = c.mother, pl = mo && plead(K, mo), fr = mo && strokes(K, mo, 16), bk = mo && strokes(K, mo, 1), br = mo && breeze(mo), L = loaf && roundLoaf(K, { r: LOAF_R, light: W.cardLight, parent: c[loaf] }), gr = loaf && grip(K, c[loaf]), lf = loaf && strokes(K, c[loaf], 2), more = after && (await after(K, S, W, c));
  return (f, P, cam) => { const o = over(f, P, cam), m = o.mother ?? {};
    if (mo) { pl.set(P.mother, m.plead); fr.set(m.front); bk.set(m.back, -0.006); br.set(m.wind); }
    if (L) { const [x, y, rz = 0] = o[loaf].loaf, [a, b, g = 0, s = 1] = o[loaf].grip; L.set({ pos: [x, y, 0.03], rx: -0.12, ry: -0.18, rz }); gr.set({ pos: [a, b, 0.1], ang: g, s }); lf.set(o[loaf].front, 0.095); }
    more?.(f, P, cam, o); };
};

// ---- s14: the scroll (browser) --------------------------------------------------------------------------------------------------------------------------------------------
/** a big cream scroll that rolls open sideways from its middle. pos = centre. set({ pos, k 0 rolled .. 1 open, gold 0..1 the line under the text, rz, s }) */
export function bigScroll(K, { w = 0.695, h = 0.46, top = 'MATTHEW', mid = '15:27', paper = '#f7ecd0', ink = '#2a160c' } = {}) {
  const T = K.T, g = new T.Group(), X = 2160, Y = Math.round((X * h) / w); K.stage.add(g);
  const cv = document.createElement('canvas'); cv.width = X; cv.height = Y; const c = cv.getContext('2d'), hh = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  c.fillStyle = paper; c.fillRect(0, 0, X, Y); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(150,104,48,${0.02 + 0.045 * hh(i)})`; c.fillRect(X * hh(i + 400), Y * hh(i + 800), 60 + 260 * hh(i + 1200), 4 + 7 * hh(i + 1600)); }
  for (const [y, q] of [[0, 1], [Y, -1]]) { const gr = c.createLinearGradient(0, y, 0, y + q * Y * 0.13); gr.addColorStop(0, 'rgba(176,122,58,0.5)'); gr.addColorStop(1, 'rgba(176,122,58,0)'); c.fillStyle = gr; c.fillRect(0, 0, X, Y); }
  const font = (s) => `700 ${s}px "Palatino Linotype", Georgia, "Times New Roman", serif`, line = (t, size, y, max) => { c.font = font(size); const m = c.measureText(t).width; c.font = font(Math.min(size, (size * max) / m)); c.fillText(t, X / 2, y); };
  c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; line(top, Y * 0.34, Y * 0.43, X * 0.86); line(mid, Y * 0.42, Y * 0.8, X * 0.8);
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; const pm = new T.MeshBasicMaterial({ map: tex, fog: false }); pm.color.setScalar(0.92);
  const INK = new T.MeshBasicMaterial({ color: '#150b08', fog: false }), pl = new T.Mesh(new T.PlaneGeometry(1, 1), pm), ol = new T.Mesh(new T.PlaneGeometry(1, 1), INK), bk = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial({ color: '#cdb27c' })); bk.castShadow = true; bk.position.z = -0.012; ol.position.z = -0.004; g.add(bk, ol, pl);
  const gl = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: '#d99a26', fog: false })); gl.position.set(0, -h * 0.385, 0.002); g.add(gl);
  const lit = (a) => new T.MeshLambertMaterial({ color: a, emissive: new T.Color(a), emissiveIntensity: 0.3, flatShading: true }), cyl = (r, l, n) => new T.CylinderGeometry(r, r, l, n), add = (p, geo, mat, y = 0) => { const o = new T.Mesh(geo, mat); o.position.y = y; o.castShadow = !!mat.isMeshLambertMaterial; p.add(o); return o; };
  const ROLL = [-1, 1].map(() => { const e = new T.Group(), roll = new T.Group(), edge = new T.Group(); g.add(e); e.add(edge, roll); add(roll, cyl(1, h + 0.012, 12), lit('#e9d5a4')); add(edge, cyl(1, h + 0.03, 12), new T.MeshBasicMaterial({ color: '#150b08', side: T.BackSide, fog: false }));
    for (const q of [-1, 1]) { add(e, cyl(0.013, 0.06, 8), lit('#7b4a28'), q * (h / 2 + 0.03)); add(e, cyl(0.024, 0.026, 8), lit('#c98a3a'), q * (h / 2 + 0.062)); add(e, cyl(0.031, 0.038, 8), new T.MeshBasicMaterial({ color: '#150b08', side: T.BackSide, fog: false }), q * (h / 2 + 0.062)); } return { e, roll, edge }; });
  return { obj: g, set({ pos = [0, 0, 0], k = 1, gold = 0, rz = 0, s = 1 } = {}) { const q = Math.max(0.03, k), ww = w * q; g.position.set(...pos); g.rotation.z = rz; g.scale.setScalar(s); tex.repeat.x = q; tex.offset.x = (1 - q) / 2; pl.scale.set(ww, h, 1); ol.scale.set(ww, h + 0.018, 1); bk.scale.set(ww, h, 0.012);
    gl.visible = gold > 0.01; gl.scale.set(w * 0.56 * Math.max(0.01, gold), 0.011, 1); const r = lerp(0.062, 0.034, k); ROLL.forEach(({ e, roll, edge }, i) => { const d = i ? 1 : -1; e.position.set(d * (ww / 2 + r * 0.55), 0, r * 0.5); roll.scale.set(r, 1, r); edge.scale.set(r + 0.009, 1, r + 0.009); roll.rotation.y = (d * ww) / 2 / r; }); return this; } };
}
/** soft additive light that stays BEHIND things (depth-tested, unlike _b's pool): the ink in front of it stays dark. set({ pos, w, k }) */
export function backGlow(K, color = '#ffbe62') {
  const T = K.T, cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [0.3, 0.6], [0.65, 0.16], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); K.stage.add(s); return { set({ pos, w = 1, k = 0 }) { s.visible = k > 0.01; s.position.set(...pos); s.scale.setScalar(w); s.material.opacity = k; } };
}
/** her breath as wind: n golden dust flecks streaming left behind the scroll, so none crosses the words, closed form. set(f, k) */
export function motes(K, n = 26, color = '#ffe2a0') {
  const T = K.T, hh = (x) => { const q = Math.sin(x * 91.7 + 17.3) * 43758.5453; return q - Math.floor(q); }, mat = new T.MeshBasicMaterial({ color, fog: false, transparent: true, depthWrite: false }), geo = new T.BoxGeometry(1, 1, 1), L = Array.from({ length: n }, () => { const m = new T.Mesh(geo, mat); K.stage.add(m); return m; });
  return { set(f, k = 1) { mat.opacity = 0.85 * k; L.forEach((m, i) => { const v = 0.006 + 0.012 * hh(i), x = 0.9 - ((((hh(i + 50) * 1.8 + f * v) % 1.8) + 1.8) % 1.8), s = 0.005 + 0.007 * hh(i + 90); m.visible = k > 0.01; m.position.set(x, G + 0.25 + 1.25 * hh(i + 130) + 0.03 * Math.sin(f * 0.07 + i), -0.62 + 0.52 * hh(i + 170)); m.scale.set(s * (1 + 60 * v), s, s); m.rotation.z = 0.2 * Math.sin(f * 0.05 + i * 2); }); } };
}
export { hand as handPt };

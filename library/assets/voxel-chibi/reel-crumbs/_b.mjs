// _b.mjs: shared marks, faces, hands, bread and glow for crumbs-under-the-table s18-s21 (owner: S4 engineer B). Loads in node (bake) and in the browser: no fs, no top-level browser globals.
import { orbit, camPath, ss, clamp, lerp, track, mix, GROUND as G } from '../acting.mjs';
import { TYRE_ROAD, TYRE_HOME } from '../set-tyre.js';
import { kit } from '../props.js';
import { puppy, longTable, crumb, crumbFrom, blanket, wordPlate } from '../props-tyre.mjs';
export { orbit, camPath, ss, clamp, lerp, track, mix, G, TYRE_ROAD, TYRE_HOME, kit, puppy, longTable, crumb, crumbFrom, blanket, wordPlate };
import { roundLoaf, plead } from './_a.mjs';
export { onCard, plead, roundLoaf, grip, ex as exA } from './_a.mjs';
export const SET = 'fjallbacka';
export const C = (x, z, az, dist, h, lookH, fov) => orbit([x, G, z], { az, dist, h, lookH, fov });
export const A = (a, b, o = {}) => ({ a, b, ...o });
export const bump = (f, a, b, c) => ss(a, b, f) * (1 - ss(b, c, f));
/** hand-placed blinks: closed in the middle of 5 frames */
export const blinkAt = (f, ...ts) => Math.max(0, ...ts.map((t) => clamp(1 - Math.abs(f - t - 1.5) / 2.2)));

// ---- faces (throws on an unknown name). Jesus has a beard: the rig drops his mouth, so eyes and brows carry him
const F = (eyes, brows, browLift = 0, mouth = 'MBP') => ({ eyes, brows, mouth, browLift });
const EX = { attentive: F('open', 'hopeful', 0), hopeful: F('open', 'worried', -14), surprise: F('wide', 'worried', -16, 'awe'), warm: F('sparkle', 'hopeful', 0, 'rest'), beam: F('sparkle', 'hopeful', 0, 'grin'),
  wonder: F('sparkle', 'hopeful', 0, 'awe'), touched: F('sparkle', 'worried', -16, 'rest'), kind: F('open', 'hopeful', 0), tender: F('sparkle', 'worried', -20), wake: F('wide', 'hopeful', 0, 'awe'), hope: F('sparkle', 'hopeful', 0, 'MBP') };   // hope: the same shining eyes on both sides of the s18-s19 cut, no smile
export const ex = (n) => { if (!EX[n]) throw new Error(`expr ${n}`); return EX[n]; };

// ---- where a hand is, in card metres (rig_lineup.mjs arm geometry; numbers from each member's cast.json, lineup.json, arm.png) ----
const U = 1.45 / 1009, D = Math.PI / 180;
const RIG = { jesus: { k: 0.7739, H: 239, feet: 452.4, h: 292, sw: 99, sy: 32, drop: 73, aw: 37, ah: 189 }, mother: { k: 0.8405, H: 273, feet: 398.6, h: 305, sw: 100, sy: 34, drop: 0, aw: 48, ah: 269 }, girl: { k: 0.8526, H: 241, feet: 322, h: 264, sw: 73, sy: 29, drop: 0, aw: 37, ah: 203 } };
export function handOn(who, p, side = 'R') {
  const { k, H, feet, h, sw, sy: shy, drop, aw, ah } = RIG[who], s = side === 'L' ? -1 : 1, top0 = -feet - 0.03 * H + drop, hem = top0 + h * k, leg = -(hem - 0.05 * H), lift = (p.crouch ?? 0) - (p.rise ?? 0) + leg * (0.5 * (p.sit ?? 0) + 0.62 * (p.kneel ?? 0));
  const AW = aw * k, AH = ah * k, piv = AW * 0.42, L = (AH - piv - AW * 0.3) / 2, SH = Math.max(sw * k - AW * 0.28, sw * k * 0.6), SY = top0 + lift + shy * k + piv * 0.3, q = p.arms[side], aa = q.a + 24 * clamp((90 - q.a) / 70), a1 = aa * D, a2 = (aa + (q.b ?? 0)) * D, ph = ((q.fwd ?? 0) * Math.PI) / 2, cy = Math.cos(p.yaw * D), sn = Math.sin(p.yaw * D);
  const R = L * (Math.sin(a1) + Math.sin(a2)), x = s * (SH + R * Math.cos(ph)) * cy + R * Math.sin(ph) * sn, y = SY + L * (Math.cos(a1) + Math.cos(a2)), r = (p.lean ?? 0) * D, dy = y - hem, sq = p.sq ?? 1;
  return [((x * Math.cos(r) - dy * Math.sin(r)) * U) / Math.sqrt(sq), -(hem + x * Math.sin(r) + dy * Math.cos(r)) * U * sq];
}
/** arm angles that put a hand at card point [x, y] (coarse, then fine search) */
export function armTo(who, p, side, [x, y], o = { front: true }) {
  let best = null; const cost = (a, b) => { const [hx, hy] = handOn(who, { ...p, sq: 1, arms: { ...p.arms, [side]: A(a, b, o) } }, side); return Math.hypot(hx - x, hy - y) + 0.00008 * Math.abs(b); };
  const scan = (a0, a1, b0, b1, q) => { for (let a = a0; a <= a1; a += q) for (let b = b0; b <= b1; b += q) { const e = cost(a, b); if (!best || e < best.e) best = { e, a, b }; } };
  scan(-20, 130, -160, 160, 6); const { a, b } = best; scan(a - 6, a + 6, b - 6, b + 6, 1); return A(best.a, best.b, o);
}
export const mixArm = (p, q, k, o = {}) => A(lerp(p.a, q.a, k), lerp(p.b, q.b, k), { fwd: lerp(p.fwd ?? 0, q.fwd ?? 0, k), front: true, ...o });
/** card point [x, y] of a pose (metres, z = toward the lens) as a stage point */
export function onStage(cam, p, [x, y], z = 0) { const az = Math.atan2(cam.pos[0] - p.pos[0], cam.pos[2] - p.pos[2]), c = Math.cos(az), s = Math.sin(az); return [p.pos[0] + x * c + z * s, p.pos[1] + (p.y ?? 0) + y, p.pos[2] - x * s + z * c]; }
/** put a group on a card point, square to the card */
export function stick(o, cam, p, pt, z = 0.05, rz = 0, rx = 0) { o.position.set(...onStage(cam, p, pt, z)); o.rotation.set(rx, Math.atan2(cam.pos[0] - p.pos[0], cam.pos[2] - p.pos[2]), rz, 'YXZ'); return o; }

// ================================================= world props (browser) ======================================================
export function cards(K, ids) { const g = K.stage.children.filter((o) => o.isGroup && o.children[0]?.customDepthMaterial && o.children[0].material?.alphaTest === 0.5); if (g.length !== ids.length) throw new Error(`cards ${g.length} != ${ids.length}`); return Object.fromEntries(ids.map((id, i) => [id, { group: g[i], mesh: g[i].children[0] }])); }
/** gold light of the crumb painted on an unlit card: falls off from card point [x, y]; multiplies the art, so the ink stays ink. set({ at, k 0..1, r metres }) */
export function goldOn(card) {
  const m = card.mesh.material, u = { uGold: { value: [0, 0, 0, 0.3] } };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vCp = position.xy;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uGold; varying vec2 vCp;').replace('#include <map_fragment>', '#include <map_fragment>\n { float d = length(vCp - uGold.xy) / uGold.w; diffuseColor.rgb *= mix(vec3(1.0), vec3(1.5, 1.16, 0.6), uGold.z * exp(-d * d)); }'); };
  m.customProgramCacheKey = () => 'crumbs-gold'; m.needsUpdate = true;
  return { set({ at = [0, 0], k = 0, r = 0.3 }) { const v = u.uGold.value; v[0] = at[0]; v[1] = at[1]; v[2] = k; v[3] = r; } };
}
/** round loaf in two halves that meet (br 0) or come apart (br 1) with a cream torn face. base at y 0, width 0.17 * s; flat in depth so it sits on a card */
export function bread(K, s = 1, { deep = 0.45, CR = ['#b06c2a', '#c4823a', '#d89a50', '#e8b870'] } = {}) {
  const half = (d) => { const P = []; let y = 0;
    for (const [r, h, c] of [[0.075, 0.026, 0], [0.085, 0.026, 1], [0.074, 0.02, 2], [0.048, 0.012, 3]]) { for (const [w, e, q] of [[r, 1.15 * r, 0], [0.8 * r, 1.6 * r, 0.0006], [0.55 * r, 1.95 * r, 0.0012]]) P.push([(d * w * s) / 2, y * s, 0, w * s, (h - q) * s, e * s * deep, CR[c]]); P.push([d * 0.004 * s, (y + 0.002) * s, 0, 0.012 * s, (h - 0.004) * s, 1.97 * r * s * deep, '#f6e2b4']); y += h; }
    P.push([d * 0.018 * s, 0.083 * s, 0, 0.036 * s, 0.004 * s, 0.014 * s, '#f6e2b8'], [d * 0.003 * s, 0.083 * s, 0, 0.006 * s, 0.004 * s, 0.06 * s * deep, '#f6e2b8']); return K.build({ parts: P }).obj; };
  const g = new K.T.Group(), l = half(-1), r = half(1); g.add(l, r); g.traverse((o) => { if (o.material?.emissive) { o.material.emissive.copy(o.material.color); o.material.emissiveIntensity = 0.42; } }); K.stage.add(g);
  return { obj: g, set({ br = 0, gap = 0.05 * br * s, show = true, s: q = 1 } = {}) { g.visible = show; g.scale.setScalar(q); l.position.set(-gap, 0, 0); r.position.set(gap, 0, 0); l.rotation.z = 0.35 * br; r.rotation.z = -0.35 * br; } };
}
/** ink hands drawn over a held thing, so the fingers are seen to hold it. kind 'grip' = fist with fingers round an edge, 'cup' = open palm, fingers curled up on one side, thumb on the other. warm 0..1 lights the rim */
export function inkHand(K, kind = 'grip', { s = 1 } = {}) {
  const T = K.T, W = 480, H = 320, M = 0.18, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), q = W / M, P = (x, y) => [W / 2 + x * q, H / 2 - y * q]; c.lineCap = c.lineJoin = 'round';
  const line = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w * q; c.beginPath(); c.moveTo(...P(...pts[0])); if (pts.length === 3) c.quadraticCurveTo(...P(...pts[1]), ...P(...pts[2])); else c.lineTo(...P(...pts[1])); c.stroke(); }, INK = '#0f0b0a', RIM = '#b8742c';
  if (kind === 'cup') { const all = [[[[-0.044, 0.002], [0, -0.052], [0.044, 0.002]], 0.034], [[[0.04, 0], [0.068, 0.008], [0.07, 0.034]], 0.018], [[[0.03, -0.006], [0.056, -0.004], [0.053, 0.022]], 0.018], [[[-0.04, 0], [-0.062, 0.008], [-0.058, 0.03]], 0.021]]; for (const [p, w] of all) line(p, w, INK);
    line([[-0.036, 0.012], [0, -0.028], [0.036, 0.01]], 0.0035, RIM); line([[0.063, 0.018], [0.0635, 0.034]], 0.003, RIM); }
  else if (kind === 'flat') { line([[-0.022, 0.004], [0.03, 0]], 0.03, INK); line([[0.02, 0.003], [0.056, -0.002]], 0.019, INK); line([[-0.012, -0.004], [0.004, -0.02], [0.02, -0.021]], 0.015, INK); line([[0.028, 0.0005], [0.056, -0.002]], 0.0025, '#4a342a'); }
  else { line([[-0.012, 0], [0.004, 0]], 0.042, INK); for (const y of [0.014, 0, -0.014]) line([[0, y], [0.026, y * 1.1]], 0.015, INK); for (const y of [0.007, -0.007]) line([[0.012, y], [0.027, y * 1.1]], 0.0025, '#4a342a'); }
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(M * s, (M * s * H) / W), new T.MeshBasicMaterial({ map: t, alphaTest: 0.5, alphaToCoverage: true, side: T.DoubleSide, fog: false })), g = new T.Group(); g.add(m); K.stage.add(g);
  return { obj: g, set({ show = true, flip = 1 } = {}) { g.visible = show; m.scale.x = flip; } };
}
/** card point of the mother's eye i (0 near, 1 far) in her 3/4 view: rig_lineup.mjs head transform, numbers from martha_tyre */
export function eyeOn(p, i) {
  const R = RIG.mother, hem = -R.feet - 0.03 * R.H + R.h * R.k, lift = -(hem - 0.05 * R.H) * 0.62 * (p.kneel ?? 0) - (p.rise ?? 0), t = (p.tilt ?? 0) * D, look = p.look ?? [0, 0], x = ([249, 313][i] + look[0] * 0.014 * R.H - 181) * (1 - (0.08 * Math.abs(p.yaw - 45)) / 22.5), y = 176.9 + look[1] * 0.012 * R.H - 273;
  const hx = x * Math.cos(t) - y * Math.sin(t), hy = -R.feet + lift + (p.headDy ?? 0) + x * Math.sin(t) + y * Math.cos(t), r = (p.lean ?? 0) * D, dy = hy - hem, sq = p.sq ?? 1; return [((hx * Math.cos(r) - dy * Math.sin(r)) * U) / Math.sqrt(sq), -(hem + hx * Math.sin(r) + dy * Math.cos(r)) * U * sq];
}
/** wet shine: the crumb's gold mirrored along the lower edge of an eye */
export function wetEye(K) {
  const T = K.T, cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.lineCap = 'round'; c.strokeStyle = '#ffd27c'; c.lineWidth = 13; c.beginPath(); c.ellipse(64, 62, 33, 43, 0, 0.3 * Math.PI, 0.86 * Math.PI); c.stroke(); c.strokeStyle = '#fff6dc'; c.lineWidth = 6; c.beginPath(); c.ellipse(64, 62, 33, 43, 0, 0.5 * Math.PI, 0.72 * Math.PI); c.stroke();
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(0.066, 0.066), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false })), g = new T.Group(); g.add(m); K.stage.add(g); g.renderOrder = m.renderOrder = 5; return { obj: g, set(k) { g.visible = k > 0.02; m.material.opacity = k; } };
}
/** soft additive sunbeam or glow pool: a radial sprite at a stage point */
export function pool(K, color = '#ffc060') {
  const T = K.T, cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [0.25, 0.55], [0.6, 0.14], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), color, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, fog: false })); s.renderOrder = 4; K.stage.add(s); return { set({ pos, w = 0.8, k = 0 }) { s.visible = k > 0.01; s.position.set(...pos); s.scale.setScalar(w); s.material.opacity = k; } };
}
/** the crumb lying in a hand: rest point (stage) for a pose, sunk a little behind the fingers of the 'cup' hand */
export const palmRest = (cam, p, who = 'mother', side = 'R') => { const [x, y] = handOn(who, p, side); return onStage(cam, p, [x, y + 0.006], 0.03); };
/** crumb(K, WARM): a warmer, less grey inside, so the glowing crumb reads as fresh bread */
export const WARM = { soft: ['#ffd88c', '#fac874', '#ffe4a8', '#f0ba62'] };

// ================================================= S4b additions ======================================================
export const DARK = ['#6e3a14', '#874a19', '#9f5d22', '#b87632'];   // darker crust: separates from the cream tunic and dress
/** where the crumb lies on the cloth at the lens-side lip: end of s18, start of s19 */
export const LIP = [0.012, G + 0.533, -0.5];
const back = (g) => { const t = clamp(g) - 1; return 1 + 2.2 * t * t * t + 1.2 * t * t; }, inv = (u) => { let a = 0, b = 0.546; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (back(m) < u) a = m; else b = m; } return (a + b) / 2; };
/** longTable k for s18: comes out of the road at an even speed (f13-27), settles with a small overshoot, dishes pop on, laid at f37 */
export const tableK = (f) => (f <= 13 ? 0 : f < 27 ? 0.62 * inv(ss(12, 27, f)) : lerp(0.62 * inv(1), 1, ss(26.5, 37, f)));
/** height of the cloth above the road for that k */
export const tableTop = (f) => 0.53 - 0.81 * (1 - back(tableK(f) / 0.62));
/** steps on the spot or along a path: ph = phase in steps, w 0..1. legs for rig_lineup (lift, out) and a little bob */
export const steps = (ph, w = 1) => { const s = Math.sin(ph * Math.PI), c = Math.cos(ph * Math.PI); return { legs: { L: { lift: 26 * Math.max(0, s) * w, out: -12 * c * w }, R: { lift: 26 * Math.max(0, -s) * w, out: 12 * c * w } }, rise: 5 * Math.abs(s) * w, tilt: 1.6 * s * w }; };
/** place the crumb at a point without its own fall: rolls by `roll` (rad) */
export function restCrumb(cr, p, o = {}) { cr.set({ from: p, to: p, k: 1, ...o }); const c = cr.obj.children[0]; c.rotation.set(o.roll ?? 0, -0.25, o.roll ?? 0); return cr; }
/** loose bits of bread falling from a break (closed form). set(t frames after it, at) */
export function bits(K, { n = 7, floor = G + 0.535, color = '#f0c983' } = {}) { const L = Array.from({ length: n }, (_, i) => K.build({ parts: [[0, 0, 0, 0.011 + 0.004 * (i % 2), 0.01, 0.011, i % 3 ? color : '#a8642a']] }).obj);
  return { set(t, at) { L.forEach((o, i) => { const a = i * 2.4, u = Math.max(0, t) / 30, y = at[1] + 0.25 * (0.4 + 0.1 * (i % 3)) * u * 4 - 4.2 * u * u; o.visible = t >= 0; o.position.set(at[0] + 0.28 * Math.sin(a) * Math.min(u, 0.3), Math.max(floor, y), at[2] + 0.1 + 0.2 * Math.cos(a) * Math.min(u, 0.3)); o.rotation.set(a + (y > floor ? 5 * u : 0), a, 0); }); } }; }

// ================================================= revision round 1 (2026-12-17) ==============================================
export const LOAF_R = 0.125;   // the loaf of s10-s16
/** head-art point (martha_tyre 3/4 view, neck at [181, 273]) as a card point of a pose */
export const headPt = (p, [ax, ay]) => { const a = eyeOn({ ...p, look: [0, 0] }, 0), b = eyeOn({ ...p, look: [0, 0] }, 1), ux = [(b[0] - a[0]) / 64, (b[1] - a[1]) / 64], k = 1 - (0.08 * Math.abs(p.yaw - 45)) / 22.5, dx = ax - 249, dy = (ay - 176.9) / k; return [a[0] + ux[0] * dx + ux[1] * dy, a[1] + ux[1] * dx - ux[0] * dy]; };
/** hopeful brows (inner ends up) that fade in and out instead of switching. set(pose, k 0..1) */
export function softBrow(K, group) { const pl = plead(K, group), root = group.children[group.children.length - 1]; let mat = null; root.traverse((o) => { if (o.material) mat = o.material; }); return { set(p, k) { pl.set({ ...p, hidden: k < 0.02 }, { brow: 0.12, mouth: 'rig' }); mat.opacity = k; } }; }
/** her lips parting from the closed line (k 0) to the small round mouth of 'awe' (k 1), over the rig's closed mouth */
export function gasp(K) {
  const T = K.T, g = new T.Group(), geo = new T.CircleGeometry(1, 32), add = (c, z) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: c, fog: false, depthWrite: false, transparent: true })); m.position.z = z; m.renderOrder = 6 + z * 100; g.add(m); return m; }, ink = add('#150b09', 0.002); K.stage.add(g);
  return { obj: g, set(k) { g.visible = k > 0 && k < 1; ink.scale.set(lerp(0.0135, 0.0145, k), lerp(0.003, 0.0165, k), 1); } };
}
/** the s10-s16 round loaf that can be broken: whole until `broken`, then two halves with a ragged cream face. The scored top faces the lens. obj is placed by the caller; set({ broken, gap (m, each half), open 0..1 turns the torn faces to the lens }) */
export function breakLoaf(K, { light = null, r = LOAF_R } = {}) {
  const T = K.T, g = new T.Group(), whole = roundLoaf(K, { r, light, parent: g }), u = 0.011, hs = (n) => { const x = Math.sin(n * 91.7) * 4375.85; return x - Math.floor(x); }, cut = (y) => u * (Math.floor(2.6 * hs(Math.round(y / u / 2))) - 0.8), CREAM = ['#f9e6b9', '#f1d69c', '#e6c283'].map((c) => new T.Color(c)); K.stage.add(g);
  const half = (d) => { const o = new T.Group(), q = new T.Group(); roundLoaf(K, { r, light, parent: q }); o.add(q); g.add(o); q.children[0].children.forEach((m, body) => { const geo = m.geometry, P = geo.attributes.position, C2 = geo.attributes.color, I = geo.index.array, out = [];
      for (let v = 0, n = 0; v < P.count; v += 20, n += 30) { const x = (P.getX(v) + P.getX(v + 1)) / 2, y = (P.getY(v) + P.getY(v + 2)) / 2, e = d * (x - cut(y)); if (e < 0) continue; for (let i = 0; i < 30; i++) out.push(I[n + i]); if (body && C2 && e < 1.9 * u) for (let i = 0; i < 20; i++) { const c = CREAM[Math.floor(3 * hs(n + y * 400))], sh = i < 4 || (i > 3 && i < 12) ? 1 : 0.86; C2.setXYZ(v + i, c.r * sh, c.g * sh, c.b * sh); if (e < 1.4 * u && i < 4) P.setZ(v + i, P.getZ(v + i) - u * (1 + Math.floor(2 * hs(n + 5)))); } }
      geo.setIndex(out); }); q.position.x = -d * r * 0.5; return o; };
  const L = half(-1), R = half(1);
  return { obj: g, set({ broken = false, gap = 0, open = 0, show = true, rz = 0 } = {}) { g.visible = show; whole.obj.visible = !broken; for (const [o, d] of [[L, -1], [R, 1]]) { o.visible = broken; o.position.set(d * (r * 0.5 + gap), 0, 0); o.rotation.set(0, 0.6 * d * open, -d * rz * open, 'YXZ'); } } };
}
/** a flat open hand, palm up, fingers spread toward screen right, seen a little from above. obj is placed by the caller; set({ rim 0..1 }) = gold light on its upper edge */
export function openPalm(K) {
  const T = K.T, W = 640, H = 400, M = 0.24, q = W / M, layer = (draw) => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.lineCap = c.lineJoin = 'round'; c.translate(W / 2, H / 2); c.scale(q, -q); draw(c); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const F = [[[0.026, 0.013], [0.062, 0.031], 0.0185], [[0.034, 0.005], [0.08, 0.0135], 0.02], [[0.034, -0.005], [0.083, -0.0065], 0.02], [[0.026, -0.012], [0.07, -0.0255], 0.0185]], TH = [[-0.028, 0.004], [-0.046, 0.02], [-0.044, 0.042]];
  const line = (c, a, b, w, col, m = null) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(...a); if (m) c.quadraticCurveTo(...m, ...b); else c.lineTo(...b); c.stroke(); }, body = (c, col, g = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(0, -0.001, 0.047 + g, 0.0225 + g, 0, 0, 7); c.fill(); for (const [a, b, w] of F) line(c, a, b, w + 2 * g, col); line(c, TH[0], TH[2], 0.02 + 2 * g, col, TH[1]); line(c, [-0.05, -0.012], [-0.02, -0.006], 0.03 + 2 * g, col); };
  const ink = layer((c) => { body(c, '#0f0b0a'); c.save(); c.globalAlpha = 1; c.fillStyle = '#3d2519'; c.beginPath(); c.ellipse(0.002, 0.0015, 0.036, 0.0135, 0, 0, 7); c.fill(); for (const [a, b, w] of F) line(c, [a[0], a[1]], [b[0], b[1]], w * 0.3, '#3d2519'); c.restore(); });
  const rim = layer((c) => { body(c, '#ffc45e'); c.globalCompositeOperation = 'destination-out'; c.translate(0.0006, -0.0046); body(c, '#000'); });
  const g = new T.Group(), geo = new T.PlaneGeometry(M, (M * H) / W), m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: ink, alphaTest: 0.5, alphaToCoverage: true, fog: false })), e = new T.Mesh(geo, new T.MeshBasicMaterial({ map: rim, transparent: true, depthWrite: false, fog: false })); e.position.z = 0.001; g.add(m, e); K.stage.add(g);
  return { obj: g, set({ show = true, rim: k = 0 } = {}) { g.visible = show; e.visible = k > 0.01; e.material.opacity = k; } };
}
/** the plate's English line in the same heavy serif as the Greek word above it */
export function serifLine(K, plate, text = 'little dogs') {
  const en = plate.obj.children.find((o) => o.geometry.type === 'PlaneGeometry'), cv = en.material.map.image, c = cv.getContext('2d'), font = (s) => `700 ${s}px "Palatino Linotype", "Segoe UI", Georgia, "Times New Roman", serif`; let s = cv.height * 0.86; c.clearRect(0, 0, cv.width, cv.height); c.font = font(s); const w = c.measureText(text).width, max = cv.width * 0.94; if (w > max) s *= max / w; c.font = font(s); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fbf0d6'; c.fillText(text, cv.width / 2, cv.height * 0.72); en.material.map.needsUpdate = true; return plate;
}
/** her hopeful face at the s18-s19 cut: lids a little low, soft brows. One constant, so the two sides cannot drift */
export const HOPE = { lid: 0.12, brow: 1 };
/** the crumb lying on an openPalm: in front of the palm, on its middle */
export const onPalm = (cam, p) => { const [x, y] = handOn('mother', p, 'R'); return onStage(cam, p, [x, y + 0.002], 0.115); };

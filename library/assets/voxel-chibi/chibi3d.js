// voxel-chibi characters for engine3d scenes (browser module). Two versions of the same cast member:
//   billboard(S, parent, {dir})  the 2D layered character baked by sprite-bake.mjs, shown as a camera-facing card that casts a shadow
//   bubble(S, parent, spec)      a smooth, rounded 3D build of the same design ("3D bubble"), posed by the same performance values
// Both return { group, set(p, camPos, yaw), lampWorld (THREE.Vector3) } where p = perf(f) from a perf-*.mjs module.
const D2R = Math.PI / 180, lerp = (a, b, k) => a + (b - a) * k;

export async function billboard(S, parent, { dir, tint = '#fff6ea', gain = 1.0, from = -Infinity, to = Infinity }) {   // from/to: load only this frame range (long bakes split over shots)
  const T = S.THREE, man = await (await fetch(`${dir}/manifest.json`, { cache: 'no-store' })).json(), L = new T.TextureLoader();
  const ids = Object.keys(man.frames).map(Number).filter((f) => f >= from && f < to).sort((a, b) => a - b), tex = {};
  await Promise.all(ids.map(async (f) => { const t = await L.loadAsync(`${dir}/${String(f).padStart(5, '0')}.png`); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; tex[f] = t; }));
  const w = man.w / man.ppm, h = man.h / man.ppm, geo = new T.PlaneGeometry(w, h); geo.translate((man.w / 2 - man.feet[0]) / man.ppm, (man.feet[1] - man.h / 2) / man.ppm, 0);
  const mat = new T.MeshBasicMaterial({ map: tex[ids[0]], alphaTest: 0.5, alphaToCoverage: true, side: T.DoubleSide, color: new T.Color(tint).multiplyScalar(gain) });
  const mesh = new T.Mesh(geo, mat); mesh.castShadow = true; mesh.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex[ids[0]], alphaTest: 0.5 });
  const group = new T.Group(); group.add(mesh); parent.add(group); const lampWorld = new T.Vector3(); let last = null;
  return { group, man, lampWorld, light: null, set(p, camPos) {   // light: optional THREE.Color multiplied into the card (a set's time of day); null = unchanged
    const f = ids.reduce((b, x) => (Math.abs(x - p.f) < Math.abs(b - p.f) ? x : b), ids[0]); mat.map = tex[f]; mesh.customDepthMaterial.map = tex[f];
    if (last != null && last !== f) tex[last].dispose(); last = f;                                              // free the previous frame's GPU copy (long or 1.5x bakes)
    group.rotation.y = Math.atan2(camPos[0] - group.position.x, camPos[2] - group.position.z);                 // yaw only: the card stays upright
    mat.color.set(tint).multiplyScalar(gain * lerp(1, 0.9, p.sad ?? 0)); if (this.light) mat.color.multiply(this.light);
    const lp = man.frames[f].lamp; group.updateMatrixWorld(); lampWorld.set((lp[0] - man.feet[0]) / man.ppm, (man.feet[1] - lp[1]) / man.ppm, 0.06).applyMatrix4(group.matrixWorld);
  } };
}

// ---- 3D bubble build. spec: colours of one cast member (default = East Asian Scholar)
export const SCHOLAR = { skin: '#fbc097', hair: '#8f4a30', hairDark: '#733a26', robe: '#f1dcb6', vest: '#7c8087', sash: '#9a5a3c', hat: '#4b4441', band: '#b9a58c', ink: '#1c1513', glasses: '#4a2a20', nose: '#f29a86' };
export function bubble(S, parent, spec = SCHOLAR) {
  const T = S.THREE, M = (c, o = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.45, ...o });
  const mats = { skin: M(spec.skin), hair: M(spec.hair, { roughness: 0.65 }), hairD: M(spec.hairDark, { roughness: 0.7 }), robe: M(spec.robe, { roughness: 0.75, clearcoat: 0.1 }), vest: M(spec.vest, { roughness: 0.8, clearcoat: 0.1, side: T.DoubleSide }), sash: M(spec.sash, { roughness: 0.75 }), hat: M(spec.hat, { roughness: 0.7 }), band: M(spec.band), ink: M(spec.ink, { roughness: 0.4, clearcoat: 0.6 }), gl: M(spec.glasses, { roughness: 0.3, clearcoat: 0.8 }), nose: M(spec.nose), mouth: M('#8a3a2c'), white: M('#fff8ec'), blush: new T.MeshBasicMaterial({ color: '#ff8f80', transparent: true, opacity: 0.55, depthWrite: false }), yellow: new T.MeshBasicMaterial({ color: '#ffd23a' }), tear: M('#7cc4f4', { roughness: 0.15, clearcoat: 1 }) };
  const add = (par, geo, mat, pos = [0, 0, 0], scl = [1, 1, 1], rot = [0, 0, 0]) => { const m = new T.Mesh(geo, mat); m.position.set(...pos); m.scale.set(...scl); m.rotation.set(...rot); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };
  const SPH = new T.SphereGeometry(1, 40, 28), CAP = (r, l) => new T.CapsuleGeometry(r, l, 10, 20);
  const root = new T.Group(), body = new T.Group(), head = new T.Group(); parent.add(root); root.add(body); body.add(head);
  // legs (black sticks, as on the character sheets)
  const legs = [-1, 1].map((s) => add(root, CAP(0.042, 0.2), mats.ink, [s * 0.085, 0.14, 0]));
  // robe (lathe bell), open vest, sash with tails, scroll
  const prof = [[0.02, 0.2], [0.27, 0.2], [0.285, 0.26], [0.25, 0.42], [0.2, 0.58], [0.165, 0.7], [0.12, 0.78], [0.05, 0.82], [0, 0.83]].map(([x, y]) => new T.Vector2(x, y));
  add(body, new T.LatheGeometry(prof, 48), mats.robe, [0, 0, 0], [1, 1, 0.82]);
  const vp = [[0.305, 0.24], [0.31, 0.3], [0.275, 0.44], [0.225, 0.6], [0.19, 0.72], [0.14, 0.8], [0.07, 0.845]].map(([x, y]) => new T.Vector2(x, y));
  add(body, new T.LatheGeometry(vp, 40, 0.62, Math.PI * 2 - 1.24), mats.vest, [0, 0, 0], [1, 1, 0.84]);                                // open at the front (+z)
  add(body, new T.TorusGeometry(0.212, 0.03, 12, 40), mats.sash, [0, 0.55, 0], [1, 0.82, 1], [Math.PI / 2, 0, 0]);
  add(body, CAP(0.026, 0.2), mats.sash, [0.03, 0.42, 0.19], [1, 1, 0.6], [0.12, 0, 0.06]); add(body, CAP(0.026, 0.16), mats.sash, [-0.025, 0.44, 0.185], [1, 1, 0.6], [0.12, 0, -0.1]);
  add(body, new T.CylinderGeometry(0.038, 0.038, 0.2, 20), mats.white, [-0.2, 0.5, 0.1], [1, 1, 1], [0.1, 0, 0.12]);
  add(body, CAP(0.05, 0.03), mats.skin, [0, 0.84, 0]);
  // arms: black tubes rebuilt per frame (shoulder -> elbow -> hand)
  const armMesh = [0, 1].map(() => add(body, new T.BufferGeometry(), mats.ink)), hands = [0, 1].map(() => add(body, SPH, mats.ink, [0, 0, 0], [0.046, 0.046, 0.046]));
  // head
  head.position.set(0, 1.08, 0.01); const R = 0.27;
  add(head, SPH, mats.skin, [0, 0, 0], [R, R * 0.94, R * 0.93]); for (const s of [-1, 1]) add(head, SPH, mats.skin, [s * R * 0.97, -0.03, -0.02], [0.05, 0.06, 0.035]);
  // hair: back volume, crown, parted fringe, side locks with flicked ends
  add(head, SPH, mats.hair, [0, 0.03, -0.06], [R * 1.05, R * 1.03, R * 1.0]); add(head, SPH, mats.hair, [0, 0.12, 0.02], [R * 1.02, R * 0.82, R * 0.98]);
  for (const [x, y, z, sx, sy, sz, rz, dk] of [[-0.15, 0.215, 0.17, 0.15, 0.062, 0.09, 0.5], [0.13, 0.22, 0.18, 0.14, 0.06, 0.09, -0.45], [-0.25, 0.03, 0.08, 0.055, 0.15, 0.1, 0.12], [0.25, 0.03, 0.08, 0.05, 0.14, 0.1, -0.12], [-0.26, -0.2, -0.06, 0.06, 0.17, 0.1, 0.2], [0.26, -0.2, -0.06, 0.06, 0.17, 0.1, -0.2], [-0.3, -0.36, -0.04, 0.06, 0.075, 0.07, 0.9, 1], [0.3, -0.36, -0.04, 0.06, 0.075, 0.07, -0.9, 1], [0, -0.22, -0.2, 0.26, 0.22, 0.13, 0], [-0.17, -0.4, -0.14, 0.09, 0.09, 0.08, 0.6, 1], [0.17, -0.4, -0.14, 0.09, 0.09, 0.08, -0.6, 1], [0.02, 0.2, 0.17, 0.05, 0.06, 0.07, 0]]) add(head, SPH, dk ? mats.hairD : mats.hair, [x, y, z], [sx, sy, sz], [0, 0, rz]);
  // hat with band and two ribbon tails
  const hat = new T.Group(); hat.position.set(0.05, 0.3, -0.02); hat.rotation.set(-0.12, 0, -0.2); head.add(hat);
  add(hat, new T.CylinderGeometry(0.125, 0.135, 0.13, 32), mats.hat, [0, 0.06, 0]); add(hat, new T.CylinderGeometry(0.139, 0.139, 0.035, 32), mats.band, [0, 0.012, 0]);
  const ribbons = [0, 1].map((i) => { const g = new T.Group(); g.position.set(0.11, 0.0, -0.07 - i * 0.04); hat.add(g); add(g, CAP(0.028, 0.3), mats.hat, [0, -0.17, 0], [1, 1, 0.35]); return g; });
  // face (real geometry on the head surface)
  const at = (yaw, pit, r = 1.0) => [Math.sin(yaw) * Math.cos(pit) * R * r, Math.sin(pit) * R * 0.94 * r, Math.cos(yaw) * Math.cos(pit) * R * 0.93 * r];
  const EY = 0.36, eyes = [-1, 1].map((s) => add(head, SPH, mats.ink, at(s * EY, -0.02, 1.0), [0.033, 0.047, 0.016], [0, s * EY, 0]));
  const eyeArc = [-1, 1].map((s) => add(head, new T.TorusGeometry(0.036, 0.009, 8, 20, Math.PI), mats.ink, at(s * EY, -0.04, 1.01), [1, 1, 1], [0, s * EY, 0]));
  for (const s of [-1, 1]) add(head, new T.TorusGeometry(0.075, 0.0085, 10, 36), mats.gl, at(s * EY, -0.02, 1.07), [1, 1, 1], [0, s * EY, 0]);
  add(head, CAP(0.007, 0.05), mats.gl, at(0, 0, 1.085), [1, 1, 1], [0, 0, Math.PI / 2]);
  const brows = [-1, 1].map((s) => add(head, CAP(0.013, 0.06), mats.hairD, at(s * EY, 0.36, 1.1), [1, 1, 1], [0, s * EY, Math.PI / 2]));
  add(head, SPH, mats.nose, at(0, -0.2, 1.0), [0.024, 0.026, 0.02]);
  const mY = -0.5, mouthLine = add(head, CAP(0.009, 0.045), mats.mouth, at(0, mY, 1.0), [1, 1, 1], [0, 0, Math.PI / 2]);
  const smile = add(head, new T.TorusGeometry(0.042, 0.011, 8, 20, Math.PI), mats.mouth, at(0, mY + 0.07, 1.03), [1, 1, 1], [0.35, 0, Math.PI]);
  const frown = add(head, new T.TorusGeometry(0.042, 0.011, 8, 20, Math.PI), mats.mouth, at(0, mY - 0.16, 1.08), [1, 1, 1], [-0.35, 0, 0]);
  const openM = add(head, SPH, mats.mouth, at(0, mY, 1.0), [0.03, 0.04, 0.014]);
  const blush = [-1, 1].map((s) => add(head, new T.CircleGeometry(0.04, 20), mats.blush, at(s * 0.62, -0.3, 1.015), [1, 0.7, 1], [0.2, s * 0.62, 0]));
  const bang = [0, 1].map((i) => add(head, CAP(0.014, 0.07), mats.yellow, [-0.32 - i * 0.07, 0.4 + i * 0.02, 0.1], [1, 1, 1], [0, 0, 0.35 + i * 0.25]));
  const bangDot = [0, 1].map((i) => add(head, SPH, mats.yellow, [-0.285 - i * 0.045, 0.33 - i * 0.005, 0.1], [0.016, 0.016, 0.016]));
  const tear = add(head, SPH, mats.tear, [0, 0, 0], [0.018, 0.027, 0.014]);
  for (const m of [...blush, ...bang, ...bangDot, tear]) m.castShadow = false;
  // lantern in the right hand
  const lamp = new T.Group(); body.add(lamp); add(lamp, CAP(0.008, 0.07), mats.sash, [0, -0.045, 0]);
  const paperMat = new T.MeshStandardMaterial({ color: '#ffe2a4', emissive: '#ffb648', emissiveIntensity: 2.2, roughness: 0.8 }), paper = add(lamp, SPH, paperMat, [0, -0.17, 0], [0.065, 0.08, 0.065]);
  add(lamp, new T.CylinderGeometry(0.045, 0.045, 0.02, 20), mats.sash, [0, -0.095, 0]); add(lamp, new T.CylinderGeometry(0.045, 0.045, 0.02, 20), mats.sash, [0, -0.245, 0]);
  const lampWorld = new T.Vector3(), V = (a) => new T.Vector3(...a);
  const fill = new T.PointLight('#ffe6d0', 2.2, 9, 1.2); parent.add(fill);                                                       // soft face fill from the camera side
  const tube = (m, pts) => { m.geometry.dispose(); m.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V), false, 'catmullrom', 0.3), 16, 0.036, 10, false); };
  const EXPR = { happy: { arc: 1, brow: [0.02, 0], mouth: 'smile', blush: 1 }, smile: { brow: [0.03, 0], mouth: 'smile', blush: 0.6 }, surprised: { wide: 1, brow: [0.09, 0], mouth: 'open', bang: 1 }, sad: { brow: [0.015, -0.5], mouth: 'frown' }, sadClosed: { arc: -1, brow: [0, -0.55], mouth: 'frown' }, neutral: { brow: [0, 0], mouth: 'line' }, angry: { brow: [-0.04, 0.5], mouth: 'frown' } };
  return { group: root, lampWorld, paperMat, EXPR, set(p, camPos, yaw = 0) {
    const e = EXPR[p.expr] ?? EXPR.neutral, bob = (p.bob ?? 0) * 0.03;
    root.rotation.y = yaw; body.position.y = bob; body.rotation.x = (p.lean ?? 0) * D2R; body.scale.set(1, p.squash ?? 1, 1);
    legs.forEach((l, i) => { const s = (i ? 1 : -1) * (p.step ?? 0); l.position.set((i ? 1 : -1) * 0.085, 0.14 + Math.max(0, s) * 0.05, s * 0.07); l.rotation.x = -s * 0.5; });
    head.rotation.set((p.tilt ?? 0) * D2R * 0.9, (p.look?.[0] ?? 0) * 0.12, (p.tilt ?? 0) * D2R * 0.25);
    const blinkS = Math.max(0.08, 1 - (p.blink ?? 0)), g = p.look ?? [0, 0];
    eyes.forEach((m, i) => { const s = i ? 1 : -1, q = at(s * EY + g[0] * 0.06, -0.02 - g[1] * 0.07, 1.0); m.visible = !e.arc; m.position.set(...q); m.scale.set(e.wide ? 0.03 : 0.033, (e.wide ? 0.052 : 0.047) * blinkS, 0.016); });
    eyeArc.forEach((m) => { m.visible = !!e.arc; m.rotation.z = e.arc < 0 ? Math.PI : 0; m.position.y = at(0, e.arc < 0 ? 0.03 : -0.06)[1]; });
    brows.forEach((m, i) => { const s = i ? 1 : -1, q = at(s * EY, 0.36, 1.1); m.position.set(q[0], q[1] + e.brow[0], q[2]); m.rotation.z = Math.PI / 2 + s * e.brow[1]; });
    mouthLine.visible = e.mouth === 'line'; smile.visible = e.mouth === 'smile'; frown.visible = e.mouth === 'frown'; openM.visible = e.mouth === 'open';
    blush.forEach((m) => { m.visible = !!e.blush; }); mats.blush.opacity = 0.55 * (e.blush ?? 0);
    const bk = e.bang ? 1 : 0; [...bang, ...bangDot].forEach((m) => { m.visible = bk > 0; });
    tear.visible = (p.tear ?? 0) > 0.02; if (tear.visible) tear.position.set(...at(EY + 0.05, -0.2 - p.tear * 0.55, 1.03));
    ribbons.forEach((r, i) => { r.rotation.set(-(p.wind ?? 0) * 0.5 - (p.flutter ?? 0) * 0.15 * (i ? 1 : -0.6), 0, -0.25 - (p.wind ?? 0) * 0.9 + (p.flutter ?? 0) * 0.2); });
    // arms: the right hand carries the lantern forward (+z is the character's front), the left hangs and swings
    const r = p.raise ?? 0, shR = [0.15, 0.76, 0.03], hR = [lerp(0.27, 0.2, r), lerp(0.36, 0.84, r), lerp(0.1, 0.34, r)], elR = [lerp(0.25, 0.3, r), lerp(0.55, 0.66, r), lerp(0.02, 0.14, r)];
    const sw = (p.step ?? 0) * 0.12, shL = [-0.15, 0.76, 0.03], hL = [-0.29, 0.38, 0.05 - sw], elL = [-0.25, 0.56, -sw * 0.4];
    tube(armMesh[0], [shR, elR, hR]); tube(armMesh[1], [shL, elL, hL]); hands[0].position.set(...hR); hands[1].position.set(...hL);
    lamp.position.set(...hR); lamp.rotation.set((p.flutter ?? 0) * 0.12 - (p.lean ?? 0) * D2R, 0, (p.wind ?? 0) * 0.5);
    const lit = (p.lit ?? 1) * (p.flick ?? 1); paperMat.emissiveIntensity = 2.6 * lit; paperMat.color.set(lit > 0.05 ? '#ffe2a4' : '#c9b79a');
    root.updateMatrixWorld(true); paper.getWorldPosition(lampWorld);
    if (camPos) fill.position.set(lerp(root.position.x, camPos[0], 0.55), root.position.y + 1.5, lerp(root.position.z, camPos[2], 0.55));
  } };
}
// warm point light + glow card that follows a lantern
export function lanternLight(S, parent, { intensity = 5 } = {}) {
  const T = S.THREE, light = new T.PointLight('#ffb866', 0, 7, 1.6); parent.add(light);
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,214,130,1)'); gr.addColorStop(0.35, 'rgba(255,180,90,0.35)'); gr.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const glow = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); parent.add(glow);
  return { set(pos, lit) { light.position.copy(pos); light.intensity = intensity * lit; glow.position.copy(pos); glow.scale.setScalar(1.25 * (0.6 + 0.4 * lit)); glow.material.opacity = 0.85 * lit; glow.visible = lit > 0.01; } };
}

// heavens-declare multi-scale render system (owner: Agent 2). Top half is PURE (Node + browser); createScale(S) is browser-only (uses S.THREE).
// Physical truth = metres in float64 (_traj.js). Each band is a THREE.Group in its own unit with origin C. Per frame every visible band is drawn
// in its own pass, far band first, with the camera placed at cam_m / unit and its own near/far, and the depth buffer cleared between bands.
// three.js builds modelView = view x model in float64 on the CPU, so the GPU only ever sees camera-relative float32 numbers (no jitter).
// Layers (sub-groups of a band) fade by their size on screen (size / frame height at distance r), never by time: the same rule out and back.
import * as TR from './_traj.js';
const { AU, LY, KLY, GLY, D2R } = TR;
export const BANDS = [ // render order is the reverse of this list (cosmos first, town last = on top)
  { id: 'town', unit: 1, label: 'm', reach: 2.5e6 },
  { id: 'earth', unit: 1e3, label: 'km', reach: 4e7 },
  { id: 'near', unit: 1e6, label: '10^3 km', reach: 4e9 },
  { id: 'solar', unit: AU, label: 'AU', reach: 15 * AU },
  { id: 'stars', unit: LY, label: 'ly', reach: 3e4 * LY },
  { id: 'galaxy', unit: KLY, label: '10^3 ly', reach: 500 * KLY },
  { id: 'cosmos', unit: GLY, label: '10^9 ly', reach: 300 * GLY }];
export const BAND = Object.fromEntries(BANDS.map((b) => [b.id, b]));
// size = characteristic extent in metres. frac = size / (2 r tan(fov/2)) = extent in frame heights.
// small [lo, hi]: alpha 0 below lo, 1 above hi (the layer is too small to draw).  big [lo, hi]: alpha 1 below lo, 0 above hi (the camera is inside it).
// inv [lo, hi]: the complement of small (stand-in markers that take over when the real thing is sub-pixel).  time [a, b]: event gate (only the cross).
// Layers are created in this order; inside a band that is also the draw order of fading layers.
export const LAYERS = {
  'town.ground': { size: 2e6, small: [17, 170] },             // spherical ground cap, radius 1,000 km: carries the horizon until r ~ 100 km
  'town.blocks': { size: 2000, small: [0.01, 0.1] },
  'town.room': { size: 12, small: [0.003, 0.03] },
  'town.home': { size: 1.2742e7, inv: [0.0006, 0.006] },      // HOME point, takes over when the globe is a few pixels
  'earth.globe': { size: 1.2742e7, small: [0.0006, 0.006] },  // always on under the ground cap (the cap hides it while r < 10 km)
  'earth.atmo': { size: 1.2942e7, small: [0.0006, 0.006], big: [9, 40] }, // 100 km shell: only drawn from outside (r > ~280 km), so the sky never flips in one frame
  'near.magneto': { size: 6.4e8, small: [0.002, 0.02], big: [1.2, 12] },
  'solar.sun': { size: 3e11, small: [0.0003, 0.003], big: [5, 500] },
  'solar.orbits': { size: 5e11, small: [0.001, 0.01], big: [3, 30] },
  'stars.near': { size: 3e15, small: [0.0005, 0.005], big: [30, 300] },   // fills 1e13-1e18 m (between the solar system and the star field); zero through H4
  'stars.field': { size: 1.9e20, small: [0.05, 0.5], big: [30, 3e5] },
  'stars.bh1': { size: 2.95e19, small: [0.01, 0.1], big: [3, 30] },
  'galaxy.disc': { size: 9.46e20, small: [0.001, 0.01], big: [1.5, 15] },
  'galaxy.local': { size: 1e23, small: [0.001, 0.01], big: [30, 300] },   // fills 1e21-1e25 m (between the galaxy and the cosmic web)
  'cosmos.web': { size: 8.8e26, big: [10, 1e4] },
  'cosmos.cross': { size: 2.84e26, big: [3, 30], time: [48.5, 48.9] },   // v3: the cross forms with the verse from 48.9 (the module animates the forming itself)
};
const lss = (lo, hi, x) => TR.ss(Math.log10(lo), Math.log10(hi), Math.log10(x));
export const fracOf = (size, c) => size / (2 * c.r * Math.tan((c.fov * D2R) / 2));
/** the size-fade rule. Use it for whole layers (automatic) and for your own sub-objects: mat.opacity = base * layerAlpha({size, small, big}, c) */
export function layerAlpha(def, c) {
  const f = fracOf(def.size, c); let a = 1;
  if (def.small) a *= lss(def.small[0], def.small[1], f);
  if (def.big) a *= 1 - lss(def.big[0], def.big[1], f);
  if (def.inv) a *= 1 - lss(def.inv[0], def.inv[1], f);
  if (def.time) a *= TR.ss(def.time[0], def.time[1], c.t);
  return a;
}
export const alphas = (c, defs = LAYERS) => Object.fromEntries(Object.entries(defs).map(([k, d]) => [k, layerAlpha(d, c)]));
export const nearFar = (band, r) => { const far = Math.max(1e5 * r, band.reach); return [far / 5e7 / band.unit, far / band.unit]; }; // in band units
// screen anchor for a callout: world point in BAND UNITS -> design px (same maths as the render camera)
export const anchor = (c, bandId, p) => { const u = BAND[bandId].unit; return TR.project(c, [p[0] * u, p[1] * u, p[2] * u]); };

// ------------------------------------------------------------------ browser only ------------------------------------------------------------------
export function createScale(S, { bg = '#0a0d14' } = {}) {
  const THREE = S.THREE, defs = { ...LAYERS }, layers = [], bands = {};
  S.scene.background = null; S.scene.fog = null;                       // fog density is per scene unit: it cannot span bands
  S.renderer.shadowMap.autoUpdate = false;                             // shadows are refreshed only in the town pass
  for (const o of S.scene.children) if (o.isMesh || o.isPoints || o.isLine) o.visible = false;      // kit leftovers at the scene root (the default sky dome) would draw in every band pass
  for (const b of BANDS) { const g = new THREE.Group(); g.name = 'band:' + b.id; S.scene.add(g); bands[b.id] = { ...b, group: g, layers: [] }; }
  const backdrop = new THREE.Group(); backdrop.name = 'backdrop'; S.scene.add(backdrop); // direction-only layer (camera at its origin): far star dome, later the sky
  // SC.layer('town.blocks') -> THREE.Group in band units, origin C. Pass a def {size, small, big} to register a new layer.
  function layer(id, def) {
    let l = layers.find((x) => x.id === id); if (l) return l.group;
    if (def) defs[id] = def; if (!defs[id]) throw new Error('unknown layer ' + id);
    const b = bands[id.split('.')[0]], g = new THREE.Group(); g.name = id; b.group.add(g);
    l = { id, def: defs[id], group: g, alpha: 1 }; layers.push(l); b.layers.push(l); return g;
  }
  for (const id of Object.keys(LAYERS)) layer(id);                     // fixed creation order, whoever fills them
  const keep = new Set([backdrop, ...Object.values(bands).map((b) => b.group)]);
  const aux = new THREE.WebGLRenderTarget(S.W, S.H, { type: THREE.HalfFloatType });
  const qmat = new THREE.ShaderMaterial({
    uniforms: { tD: { value: aux.texture }, uA: { value: 1 } }, depthTest: false, depthWrite: false, transparent: true,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tD; uniform float uA; varying vec2 v; void main(){ gl_FragColor = texture2D(tD, v) * uA; }',
  });
  const qscene = new THREE.Scene(), qmesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), qmat), qcam = new THREE.Camera(); qmesh.frustumCulled = false; qscene.add(qmesh);
  const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false });
  const bgc = new THREE.Color(bg), m4 = new THREE.Matrix4(), V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
  let st = null;
  // SC.frame(t): the only per-frame call. Sets the camera orientation and every layer's alpha from t. Returns the camera record (metres).
  function frame(t, rec) {   // voxel-chibi: rec = a custom camera record (see ../set.js camRec); default is the heavens-declare trajectory
    const c = rec ?? TR.cam(t), cam = S.camera;
    cam.fov = c.fov; cam.quaternion.setFromRotationMatrix(m4.makeBasis(V(c.right), V(c.up), V(c.fwd).negate()));
    for (const l of layers) l.alpha = l.group.children.length ? layerAlpha(l.def, c) : 0;
    st = c; return c;
  }
  const setCam = (pos, unit, near, far) => { const cam = S.camera; cam.position.set(pos[0] / unit, pos[1] / unit, pos[2] / unit); cam.near = near; cam.far = far; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); };
  const pass = S.composer.passes[0];
  pass.render = (renderer, writeBuffer, readBuffer) => {
    if (!st) return;
    S.scene.background = null; S.scene.fog = null;                     // a later S.look() sets both again; a colour background would clear every band pass
    for (const o of S.scene.children) if (o.visible && !keep.has(o) && !o.isLight && (o.isMesh || o.isPoints || o.isLine || o.isGroup || o.isSprite)) { o.visible = false; console.warn(`scene-root object hidden (${o.name || o.type}): add it to SC.layer(id) or SC.backdrop`); }
    const old = renderer.autoClear, groups = [backdrop, ...layers.map((l) => l.group)], only = (set) => { for (const g of groups) g.visible = set.includes(g); };
    renderer.autoClear = false;
    renderer.setRenderTarget(readBuffer); renderer.setClearColor(bgc, 1); renderer.clear(true, true, true);
    setCam([0, 0, 0], 1, 0.1, 200); only([backdrop]); renderer.render(S.scene, S.camera);
    for (let i = BANDS.length - 1; i >= 0; i--) {
      const b = bands[BANDS[i].id], vis = b.layers.filter((l) => l.alpha > 0.004); if (!vis.length) continue;
      const [near, far] = nearFar(b, st.r); setCam(st.pos, b.unit, near, far);
      const solid = vis.filter((l) => l.alpha >= 0.996), fading = vis.filter((l) => l.alpha < 0.996), sg = solid.map((l) => l.group);
      if (solid.length) { only(sg); renderer.setRenderTarget(readBuffer); renderer.clearDepth(); if (b.id === 'town') renderer.shadowMap.needsUpdate = true; renderer.render(S.scene, S.camera); }
      for (const l of fading) {
        // group opacity: the layer is drawn alone into a transparent buffer and composited premultiplied. The band's solid layers are laid into that
        // buffer's depth first, so a fading layer is occluded exactly as it will be once it is solid (no switch when alpha reaches 1).
        renderer.setRenderTarget(aux); renderer.setClearColor(0x000000, 0); renderer.clear(true, true, true);
        if (solid.length) { only(sg); S.scene.overrideMaterial = depthOnly; renderer.render(S.scene, S.camera); S.scene.overrideMaterial = null; }
        only([l.group]); renderer.render(S.scene, S.camera);
        renderer.setRenderTarget(readBuffer); qmat.uniforms.uA.value = l.alpha; renderer.render(qscene, qcam);
      }
    }
    only(groups); renderer.setClearColor(bgc, 1); renderer.autoClear = old;
  };
  // browser-side check of the published projection: returns the pixel error between TR.project and three's own projection
  function anchorError(t, bandId, p) {
    const c = frame(t), b = bands[bandId], [near, far] = nearFar(b, c.r); setCam(c.pos, b.unit, near, far);
    const v = new THREE.Vector3(p[0], p[1], p[2]).project(S.camera), a = anchor(c, bandId, p);
    return Math.hypot((v.x * 0.5 + 0.5) * 1080 - a.x, (0.5 - v.y * 0.5) * 1920 - a.y);
  }
  return { layer, frame, bands, layers, backdrop, anchorError, layerAlpha, toBand: (id, pm) => { const u = BAND[id].unit; return new THREE.Vector3(pm[0] / u, pm[1] / u, pm[2] / u); }, get cam() { return st; } };
}

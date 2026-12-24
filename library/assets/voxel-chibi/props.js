// voxel-chibi world props (browser, engine3d). Use inside a perf's extras(S, W):
//   export async function extras(S, W) {
//     const K = kit(S, W), crate = K.box({ pos: [22, -0.8, -5.6], size: [0.5, 0.5, 0.5], color: '#b9813f' }), sg = K.sign({ pos: [24, -0.8, -6.4], text: 'CLOSED' });
//     const dust = K.burst({ color: '#e9dfcf', n: 14 });
//     return (f, poses, cam) => { crate.at(...); if (f === 40) dust.fire([22, -0.8, -5.6], f); dust.step(f); sg.face(cam.pos); };
//   }
// Jungle (2026-12-02): plane (park / fly, step(f, rpm)), spear (standing in sand), hats (five on the sand), fire (cooking fire, step(f, k)), radio (glowing dial, step(f, on)).
// Also: ice (crack / hole / refreeze, set({...})), smoke (rising column, set(k, f)), candle (flame + warm light, step(f)), fleas (hopping specks, step(f, density)), toilet, stickies; sign({ fit, bg: null, yaw }) puts text on a wall.
// Everything is a pure function of the frame you pass in (renders are deterministic and frames can be rendered out of order):
// bursts keep their start frame and recompute positions from it.
// Props live in the world (W.stage), never on the camera. In-world text (signs, counters, labels) does caption work: change it on the spoken word.
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function kit(S, W) {
  const T = S.THREE, stage = W.stage;
  const lam = (color, o = {}) => new T.MeshLambertMaterial({ color, ...o });
  const wrap = (obj) => ({ obj, at(x, y, z) { obj.position.set(x, y, z); return this; }, rot(rx = 0, ry = 0, rz = 0) { obj.rotation.set(rx, ry, rz); return this; }, scale(k) { obj.scale.setScalar(k); return this; }, show(v = true) { obj.visible = v; return this; } });
  const add = (mesh, pos) => { mesh.castShadow = true; mesh.receiveShadow = true; if (pos) mesh.position.set(...pos); stage.add(mesh); return mesh; };
  return {
    T, stage,
    /** Voxel box. size [w, h, d] in metres; pos = centre of its base. */
    box({ pos = [0, 0, 0], size = [0.5, 0.5, 0.5], color = '#b9813f', glow = 0 } = {}) {
      const g = new T.BoxGeometry(...size); g.translate(0, size[1] / 2, 0);
      return wrap(add(new T.Mesh(g, glow ? new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(1 + glow) }) : lam(color)), pos));
    },
    /** Low-poly ball (bomb, boulder, fruit). r in metres; pos = its centre. */
    ball({ pos = [0, 0, 0], r = 0.2, color = '#2a2a30', glow = 0 } = {}) {
      return wrap(add(new T.Mesh(new T.IcosahedronGeometry(r, 1), glow ? new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(1 + glow) }) : lam(color, { flatShading: true })), pos));
    },
    /** Group of boxes from a list [[x, y, z, w, h, d, color], ...] (metres, relative to pos): carts, crates, tables, machines. */
    build({ pos = [0, 0, 0], parts = [] } = {}) {
      const grp = new T.Group(); for (const [x, y, z, w, h, d, c] of parts) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), lam(c ?? '#b9813f')); m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; grp.add(m); }
      grp.position.set(...pos); stage.add(grp); return wrap(grp);
    },
    /** Sign board with text that can change per frame: set(text) redraws only when the text changes. face(camPos) turns it to the camera (optional).
     *  On a wall: post 0, pos = the board's bottom centre just in front of the wall, yaw (rad) to turn it. fit: true shrinks long lines instead of squeezing them
     *  ("1 Thessalonians 5:18"); bg: null = no board, the text is painted or scratched straight on the wall; res = canvas width in px (macro shots: 1024). */
    sign({ pos = [0, 0, 0], text = '', w = 1.4, h = 0.7, post = 1.1, bg = '#f6efdc', ink = '#1a1614', accent = null, font = 'bold 120px Arial', fit = false, yaw = 0, res = 512, thick = 0.06 } = {}) {
      const LW = 512, LH = Math.round((512 * h) / w), sc = res / 512, cv = document.createElement('canvas'); cv.width = LW * sc; cv.height = LH * sc; const cx = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; let cur = null;
      const draw = (t, col) => { const b = col ?? bg; cx.setTransform(sc, 0, 0, sc, 0, 0); cx.clearRect(0, 0, LW, LH); if (b) { cx.fillStyle = b; cx.fillRect(0, 0, LW, LH); cx.strokeStyle = ink; cx.lineWidth = 18; cx.strokeRect(9, 9, LW - 18, LH - 18); } cx.fillStyle = accent ?? ink; cx.font = font; cx.textAlign = 'center'; cx.textBaseline = 'middle';
        const lines = String(t).split('\n'); let fs = Math.min(parseInt(font.match(/(\d+)px/)[1], 10), (LH - 50) / lines.length); cx.font = font.replace(/\d+px/, `${fs}px`);
        if (fit) { const mw = Math.max(1, ...lines.map((ln) => cx.measureText(ln).width)); if (mw > LW - 60) { fs *= (LW - 60) / mw; cx.font = font.replace(/\d+px/, `${fs}px`); } }
        lines.forEach((ln, i) => { const wd = cx.measureText(ln).width, k = Math.min(1, (LW - 60) / wd); cx.save(); cx.translate(LW / 2, LH / 2 + (i - (lines.length - 1) / 2) * fs * 1.05); cx.scale(k, 1); cx.fillText(ln, 0, 4); cx.restore(); }); tex.needsUpdate = true; };
      const side = () => (bg ? lam(ink) : new T.MeshBasicMaterial({ visible: false }));
      const grp = new T.Group(), board = new T.Mesh(new T.BoxGeometry(w, h, thick), [side(), side(), side(), side(), new T.MeshBasicMaterial(bg ? { map: tex } : { map: tex, transparent: true, depthWrite: false }), side()]); board.position.y = post + h / 2; board.castShadow = !!bg; grp.add(board);
      if (post > 0) { const p = new T.Mesh(new T.BoxGeometry(0.09, post, 0.09), lam('#5a4636')); p.position.y = post / 2; p.castShadow = true; grp.add(p); }
      grp.position.set(...pos); grp.rotation.y = yaw; stage.add(grp); draw(text);
      return { ...wrap(grp), set(t, col) { const key = `${t}|${col}`; if (key !== cur) { cur = key; draw(t, col); } return this; }, face(camPos) { grp.rotation.y = Math.atan2(camPos[0] - grp.position.x, camPos[2] - grp.position.z); return this; } };
    },
    /** Particle burst (dust, sparks, coins, leaves, debris). fire(pos, f0) arms it; step(f) places every piece from f - f0, so it is deterministic. */
    burst({ n = 16, color = '#e9dfcf', size = 0.07, speed = 2.4, up = 3.0, gravity = 9, life = 24, glow = 0, spread = 1 } = {}) {
      const mat = glow ? new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(1 + glow) }) : lam(color), geo = new T.BoxGeometry(size, size, size), ps = [];
      for (let i = 0; i < n; i++) { const m = new T.Mesh(geo, mat); m.visible = false; stage.add(m); ps.push(m); }
      let o = [0, 0, 0], f0 = -1e9, seed = 0;
      return { fire(pos, f, sd = 0) { o = pos; f0 = f; seed = sd; return this; },
        step(f) { const t = (f - f0) / 30, alive = f >= f0 && f < f0 + life;
          ps.forEach((m, i) => { m.visible = alive; if (!alive) return; const a = hash(i + seed * 31) * Math.PI * 2, v = speed * (0.4 + 0.6 * hash(i * 7 + seed)), vy = up * (0.5 + 0.5 * hash(i * 13 + seed));
            m.position.set(o[0] + Math.cos(a) * v * t * spread, Math.max(o[1] + size / 2, o[1] + vy * t - 0.5 * gravity * t * t), o[2] + Math.sin(a) * v * t * spread); m.rotation.set(t * 9 * hash(i), t * 7 * hash(i + 3), 0); m.scale.setScalar(1 - 0.6 * ((f - f0) / life)); }); return this; } };
    },
    /** Flat glowing disc on the ground (hole, pool of light, target). */
    disc({ pos = [0, 0, 0], r = 0.5, color = '#ffb347', glow = 1.5 } = {}) {
      const m = new T.Mesh(new T.CircleGeometry(r, 28), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(1 + glow) })); m.rotation.x = -Math.PI / 2; m.position.set(pos[0], pos[1] + 0.012, pos[2]); stage.add(m); return wrap(m);
    },
    /** White toilet (chibi size: seat 0.27 high). Back against a wall at pos, facing +z rotated by yaw (rad). set(up 0..1) flips seat + lid up (eased by the caller). */
    toilet({ pos = [0, 0, 0], yaw = 0, color = '#f6f6f2' } = {}) {
      const grp = new T.Group(), m = lam(color), part = (par, w, h, d, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
      part(grp, 0.2, 0.2, 0.26, 0, 0.1, 0.16); part(grp, 0.3, 0.06, 0.36, 0, 0.21, 0.2); part(grp, 0.34, 0.3, 0.13, 0, 0.36, -0.01); part(grp, 0.37, 0.04, 0.15, 0, 0.53, -0.01);
      part(grp, 0.05, 0.02, 0.03, 0.12, 0.555, 0.0).material = lam('#c9ccd0');                                 // flush lever
      const hinge = new T.Group(); hinge.position.set(0, 0.245, 0.06); grp.add(hinge);
      part(hinge, 0.3, 0.025, 0.32, 0, 0.0125, 0.16); const lid = part(hinge, 0.31, 0.02, 0.33, 0, 0.035, 0.165);    // seat ring, lid on top
      grp.position.set(...pos); grp.rotation.y = yaw; stage.add(grp);
      return { ...wrap(grp), set(up = 0) { hinge.rotation.x = -Math.min(1, Math.max(0, up)) * 1.62; return this; }, lid };
    },
    /** Sticky notes on a wall or mirror: n yellow squares in a grid over w x h (centre pos, facing +z rotated by yaw). set(n) shows the first n. */
    stickies({ pos = [0, 0, 0], yaw = 0, w = 0.5, h = 0.4, n = 7, color = '#f7e14a', size = 0.1 } = {}) {
      const grp = new T.Group(), mat = new T.MeshLambertMaterial({ color }), cols = Math.ceil(Math.sqrt(n * w / h)), rows = Math.ceil(n / cols), ps = [];
      for (let i = 0; i < n; i++) { const o = new T.Mesh(new T.BoxGeometry(size, size, 0.008), mat), c = i % cols, r = Math.floor(i / cols);
        o.position.set((c - (cols - 1) / 2) * (w / cols) + (hash(i) - 0.5) * 0.03, ((rows - 1) / 2 - r) * (h / rows) + (hash(i + 9) - 0.5) * 0.03, 0.006); o.rotation.z = (hash(i + 4) - 0.5) * 0.35; grp.add(o); ps.push(o); }
      grp.position.set(...pos); grp.rotation.y = yaw; stage.add(grp);
      return { ...wrap(grp), notes: ps, set(k) { ps.forEach((o, i) => { o.visible = i < k; }); return this; } };
    },
    /** Candle stub on a tin dish (chibi size: 0.09 high with its flame). pos = base centre. step(f, lit 0..1) flickers the flame, the glow and a warm
     *  point light as a pure function of f (seed offsets two candles). Pair with MOOD 'candle' indoors. */
    candle({ pos = [0, 0, 0], h = 0.06, color = '#e6dfca', intensity = 1.5, dist = 3.4, seed = 0, glow = 0.3 } = {}) {
      const grp = new T.Group(), cyl = (r, hh, col, y, basic) => { const g = new T.CylinderGeometry(r, r, hh, 10); g.translate(0, hh / 2, 0); const m = new T.Mesh(g, basic ? new T.MeshBasicMaterial({ color: col }) : lam(col)); m.position.y = y; m.castShadow = !basic; grp.add(m); return m; };
      cyl(0.034, 0.008, '#77736c', 0); cyl(0.013, h, color, 0.008); cyl(0.0022, 0.012, '#1c1814', 0.008 + h, true);
      const fg = new T.SphereGeometry(0.0085, 10, 8); fg.translate(0, 0.0085, 0); const fy = 0.016 + h, flame = new T.Mesh(fg, new T.MeshBasicMaterial({ color: new T.Color('#ffc46a').multiplyScalar(2.4) })); flame.position.y = fy; grp.add(flame);
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const c2 = cv.getContext('2d'), g = c2.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,196,120,.85)'); g.addColorStop(0.3, 'rgba(255,150,60,.28)'); g.addColorStop(1, 'rgba(255,120,40,0)'); c2.fillStyle = g; c2.fillRect(0, 0, 64, 64); }
      const halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); halo.position.y = fy + 0.012; grp.add(halo);
      const light = new T.PointLight('#ffa858', intensity, dist, 2); light.position.y = fy + 0.16; grp.add(light);
      grp.position.set(...pos); stage.add(grp);
      const o = { ...wrap(grp), light, flame, step(f, lit = 1) { const k = Math.min(1, Math.max(0, lit)), fl = 1 + 0.09 * Math.sin(f * 0.83 + seed * 2.3) + 0.05 * Math.sin(f * 2.31 + seed * 5.1) + 0.1 * (hash(Math.floor(f / 3) + seed * 17.3) - 0.5);
        flame.visible = halo.visible = k > 0.01; flame.scale.set(0.9 + 0.1 * fl, 2.2 * fl * (0.4 + 0.6 * k), 0.9 + 0.1 * fl); flame.rotation.z = 0.12 * Math.sin(f * 0.61 + seed) + 0.1 * (hash(Math.floor(f / 2) + seed * 3.1) - 0.5);
        halo.scale.setScalar(glow * (0.85 + 0.15 * fl)); halo.material.opacity = 0.9 * k; light.intensity = intensity * k * (0.8 + 0.2 * fl); return this; } };
      o.step(0, 1); return o;
    },
    /** Fleas: n fleas hopping over a w x d patch (local x-z plane, centre pos; rot() stands the patch up for a sleeve or a wall). step(f, density 0..1)
     *  shows the first n * density of them; every hop is a closed-form arc from f and the flea's seed (sit 0.5-1.4 s, hop 5 f, up to `hop` metres high).
     *  Each flea is about 2r long: a glossy brown flattened body (head down, segment bands, dark edge) and six dark legs with big bent hind legs; the legs tuck
     *  in a hop and spread on landing. Far away it still reads as a dark speck. detail: false = the old plain speck. color overrides the body colour. */
    fleas({ pos = [0, 0, 0], size = [0.6, 0.4], n = 48, r = 0.008, color = null, hop = 0.06, seed = 0, detail = true } = {}) {
      const grp = new T.Group(), d = new T.Object3D(); let im, edge = null, legs = null;
      if (!detail) im = new T.InstancedMesh(new T.IcosahedronGeometry(r * 0.62, 1).scale(1, 0.8, 1.5), new T.MeshBasicMaterial({ color: color ?? '#120d0a' }), n);
      else {
        // local space: head at +z, patch surface at y = -0.4 r (units below are r)
        const merge = (gs) => { const P = [], N = [], C = []; for (const g0 of gs) { const g = g0.index ? g0.toNonIndexed() : g0; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); if (g.attributes.color) C.push(...g.attributes.color.array); }
          const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); if (C.length) o.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return o; };
        const base = new T.Color(color ?? '#3b2416'), dark = new T.Color('#0c0604'), tint = (g, fn) => { const ps = g.attributes.position, cs = new Float32Array(ps.count * 3), c = new T.Color(); for (let i = 0; i < ps.count; i++) { c.copy(base).lerp(dark, fn(ps.getZ(i), ps.getY(i))); cs[i * 3] = c.r; cs[i * 3 + 1] = c.g; cs[i * 3 + 2] = c.b; } g.setAttribute('color', new T.BufferAttribute(cs, 3)); return g; };
        // abdomen + thorax: one oval, taller than wide, poles on z; dark bands between segments, darker belly
        const body = tint(new T.SphereGeometry(1, 14, 24).rotateX(Math.PI / 2), (z, y) => Math.min(1, (z < 0.62 && Math.abs(((z + 1) * 3.4) % 1 - 0.5) > 0.24 ? 1 : 0) + (y < -0.4 ? 0.6 : 0))).scale(0.33, 0.5, 0.9).rotateX(0.24).translate(0, 0.32, -0.08);
        const head = tint(new T.SphereGeometry(1, 10, 8), () => 0.45).scale(0.17, 0.2, 0.22).rotateX(0.6).translate(0, 0.07, 0.76);
        const bg = merge([body, head]).scale(r, r, r), eg = bg.clone(), ep = eg.attributes.position, en = eg.attributes.normal; eg.deleteAttribute('color');
        for (let i = 0; i < ep.count; i++) ep.setXYZ(i, ep.getX(i) + en.getX(i) * r * 0.075, ep.getY(i) + en.getY(i) * r * 0.075, ep.getZ(i) + en.getZ(i) * r * 0.075);
        im = new T.InstancedMesh(bg, new T.MeshPhongMaterial({ vertexColors: true, specular: '#2a1a10', shininess: 34 }), n);
        edge = new T.InstancedMesh(eg, new T.MeshBasicMaterial({ color: '#0b0604', side: T.BackSide }), n); edge.instanceMatrix = im.instanceMatrix;
        const seg = (a, b, t) => { const g = new T.BoxGeometry(t, t, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) + t * 0.5); d.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); d.lookAt(b[0], b[1], b[2]); d.updateMatrix(); return g.applyMatrix4(d.matrix); }, ls = [];
        for (const s of [-1, 1]) { const L = (pts, t) => { for (let i = 0; i + 1 < pts.length; i++) ls.push(seg([pts[i][0] * s, pts[i][1], pts[i][2]], [pts[i + 1][0] * s, pts[i + 1][1], pts[i + 1][2]], Array.isArray(t) ? t[i] : t)); };
          L([[0.18, 0.0, 0.56], [0.42, 0.0, 0.76], [0.5, -0.4, 0.94]], 0.085); L([[0.24, -0.02, 0.24], [0.56, 0.04, 0.3], [0.66, -0.4, 0.46]], 0.085);       // fore, mid
          L([[0.24, 0.08, -0.22], [0.5, 0.74, -0.72], [0.56, -0.3, -0.5], [0.62, -0.4, -1.08]], [0.2, 0.13, 0.1]); }                                       // hind: thick thigh, high knee, long foot
        ls.push(seg([0, 0.0, 0.9], [0, -0.3, 0.98], 0.07));                                                                                                 // mouthparts
        d.position.set(0, 0, 0); d.rotation.set(0, 0, 0);
        legs = new T.InstancedMesh(merge(ls).scale(r, r, r), lam('#140b07'), n); legs.frustumCulled = false; edge.frustumCulled = false; grp.add(edge, legs);
      }
      im.frustumCulled = false; grp.add(im); grp.position.set(...pos); stage.add(grp);
      const at = (i, c) => [(hash(i * 13.1 + seed) - 0.5) * size[0] * 0.82 + (hash(i * 3.3 + c * 57.7 + seed) - 0.5) * size[0] * 0.18, (hash(i * 29.3 + seed) - 0.5) * size[1] * 0.82 + (hash(i * 5.9 + c * 91.3 + seed) - 0.5) * size[1] * 0.18];
      const o = { ...wrap(grp), mesh: im, step(f, density = 1) { const k = Math.round(n * Math.min(1, Math.max(0, density))); im.count = k; if (legs) legs.count = edge.count = k;
        for (let i = 0; i < k; i++) { const per = 15 + Math.floor(hash(i * 1.7 + seed * 5) * 28), g = Math.floor(f) + Math.floor(hash(i * 7.9 + seed) * per) + 1000 * per, c = Math.floor(g / per), u = Math.min(1, (g - c * per + (f - Math.floor(f))) / 5), a = at(i, c - 1), b = at(i, c), e = u * u * (3 - 2 * u);
          d.position.set(a[0] + (b[0] - a[0]) * e, r * 0.4 + hop * (0.45 + 0.55 * hash(i * 2.9 + c)) * 4 * u * (1 - u), a[1] + (b[1] - a[1]) * e); d.rotation.set(0, hash(i * 4.3 + c) * 6.283, u < 1 ? 0.5 : 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
          if (legs) { const tk = Math.min(1, 6 * u * (1 - u)), land = u < 1 ? 0 : Math.exp(-(g - c * per + (f - Math.floor(f)) - 5) / 2.2);   // tuck in the air, splay on landing, settle
            d.scale.set(1 - 0.3 * tk + 0.32 * land, 1 - 0.4 * tk, 1 - 0.12 * tk); d.updateMatrix(); legs.setMatrixAt(i, d.matrix); d.scale.set(1, 1, 1); } }
        im.instanceMatrix.needsUpdate = true; if (legs) legs.instanceMatrix.needsUpdate = true; return this; } };
      o.step(0, 1); return o;
    },
    /** Pond ice at pos (centre on the ice surface), reach r (metres). set({ crack 0..1, hole 0..1, refreeze 0..1 }): cracks spider out from the centre (radials first,
     *  then branches and rings), the hole opens as black water with a jagged white edge and tilted shards, refreeze greys the hole over (dawn). Redraws only on a change. */
    ice({ pos = [0, 0, 0], r = 1.5, seed = 0, res = 1024 } = {}) {
      const grp = new T.Group(), segs = [], E = 1.15 * r, H = (k) => hash(k * 1.37 + seed * 17.9);
      const line = (x, y, a, L, d0, w, id, depth) => { let d = 0, q = 0; while (d < L) { const st = r * (0.045 + 0.05 * H(id * 31 + q)); a += (H(id * 57 + q * 3) - 0.5) * 0.75; const nx = x + Math.cos(a) * st, ny = y + Math.sin(a) * st;
        segs.push([x, y, nx, ny, d0 + d, w * (1 - 0.55 * d / L)]); if (depth < 2 && d > 0.15 * r && H(id * 91 + q * 7) < 0.2) line(nx, ny, a + (H(id + q) < 0.5 ? -1 : 1) * (0.6 + 0.5 * H(id * 3 + q)), L * 0.35, d0 + d, w * 0.6, id * 13 + q + 7, depth + 1); d += st; x = nx; y = ny; q++; } };
      const N = 9; for (let i = 0; i < N; i++) line(0, 0, (i + 0.6 * (H(i * 3.1) - 0.5)) * 2 * Math.PI / N, r * (0.62 + 0.38 * H(i * 5.3)), 0, 1, i + 1, 0);
      for (const rr of [0.3, 0.62]) for (let i = 0; i < N; i++) { if (H(i * 7 + rr * 50) < 0.35) continue; const a0 = (i + 0.2) * 2 * Math.PI / N, a1 = (i + 0.85 + 0.3 * H(i)) * 2 * Math.PI / N, m = 5;
        for (let j = 0; j < m; j++) { const ua = a0 + (a1 - a0) * j / m, ub = a0 + (a1 - a0) * (j + 1) / m, ra = r * rr * (0.92 + 0.16 * H(i * 11 + j)), rb = r * rr * (0.92 + 0.16 * H(i * 11 + j + 1));
          segs.push([Math.cos(ua) * ra, Math.sin(ua) * ra, Math.cos(ub) * rb, Math.sin(ub) * rb, r * rr * 1.25, 0.55]); } }
      const holeR = Array.from({ length: 30 }, (_, j) => (j % 2 ? 0.78 : 1) * (0.82 + 0.36 * H(j * 4.7 + 100)));                     // jagged outline (unit)
      const cv = document.createElement('canvas'); cv.width = cv.height = res; const cx = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
      const P = (x) => (x / E * 0.5 + 0.5) * res, poly = (rad, sc) => { cx.beginPath(); holeR.forEach((v, j) => { const a = j / holeR.length * 2 * Math.PI, rr = rad * v * sc; cx[j ? 'lineTo' : 'moveTo'](P(Math.cos(a) * rr), P(Math.sin(a) * rr)); }); cx.closePath(); };
      let cur = null; const st = { crack: 0, hole: 0, refreeze: 0 };
      const draw = () => { const { crack, hole, refreeze } = st, reach = crack * r * 1.3, px = res / (2 * E); cx.clearRect(0, 0, res, res); cx.lineCap = 'round';
        if (crack > 0) { const g = cx.createRadialGradient(P(0), P(0), 0, P(0), P(0), 0.45 * r * px * crack); g.addColorStop(0, 'rgba(225,236,248,.22)'); g.addColorStop(1, 'rgba(225,236,248,0)'); cx.fillStyle = g; cx.fillRect(0, 0, res, res);
          for (const pass of [0, 1]) for (const [x0, y0, x1, y1, d0, w] of segs) { if (d0 >= reach) continue; const L = Math.hypot(x1 - x0, y1 - y0), k = Math.min(1, (reach - d0) / L);
            cx.strokeStyle = pass ? 'rgba(232,242,252,.92)' : 'rgba(14,22,32,.9)'; cx.lineWidth = Math.max(1.5, (pass ? 2.6 : 6) * w * res / 1024 * (0.7 + 0.3 * crack));
            cx.beginPath(); cx.moveTo(P(x0) + pass, P(y0) - pass); cx.lineTo(P(x0 + (x1 - x0) * k) + pass, P(y0 + (y1 - y0) * k) - pass); cx.stroke(); } }
        if (hole > 0) { const rh = hole * 0.55 * r; poly(rh, 1.13); cx.fillStyle = '#dbe7f2'; cx.fill(); poly(rh, 1.0); cx.fillStyle = '#03060a'; cx.fill();
          cx.save(); poly(rh, 1.0); cx.clip(); cx.fillStyle = 'rgba(120,145,180,.22)'; cx.beginPath(); cx.ellipse(P(-0.15 * rh), P(-0.1 * rh), 0.5 * rh * px, 0.12 * rh * px, -0.3, 0, 7); cx.fill();
          for (let j = 0; j < 7; j++) { const a = H(j * 9 + 300) * 6.28, d = rh * (0.25 + 0.6 * H(j * 5 + 301)), s = rh * px * (0.06 + 0.08 * H(j + 302)); cx.fillStyle = 'rgba(205,220,235,.85)'; cx.fillRect(P(Math.cos(a) * d) - s / 2, P(Math.sin(a) * d) - s / 3, s, s * 0.66); }
          if (refreeze > 0) { poly(rh, 1.02); cx.fillStyle = `rgba(122,134,147,${0.94 * refreeze})`; cx.fill(); cx.strokeStyle = `rgba(60,72,86,${0.7 * refreeze})`; cx.lineWidth = 2 * res / 1024;
            for (let j = 0; j < 6; j++) { const a = H(j * 13 + 400) * 6.28; cx.beginPath(); cx.moveTo(P(Math.cos(a) * rh * 0.9), P(Math.sin(a) * rh * 0.9)); cx.lineTo(P(Math.cos(a + 2.4) * rh * 0.7), P(Math.sin(a + 2.4) * rh * 0.7)); cx.stroke(); }
            for (let j = 0; j < 90; j++) { cx.fillStyle = `rgba(215,225,235,${0.35 * refreeze})`; const a = H(j + 500) * 6.28, d = rh * Math.sqrt(H(j + 600)); cx.fillRect(P(Math.cos(a) * d), P(Math.sin(a) * d), 3, 2); } }
          cx.restore(); }
        tex.needsUpdate = true; };
      const plane = new T.Mesh(new T.PlaneGeometry(2 * E, 2 * E).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
      plane.position.y = 0.006; plane.renderOrder = 2; grp.add(plane);
      const NS = 12, shards = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), lam('#b9c7d4'), NS), d3 = new T.Object3D(); shards.castShadow = true; grp.add(shards);
      grp.position.set(...pos); stage.add(grp);
      const o = { ...wrap(grp), plane, set({ crack = st.crack, hole = st.hole, refreeze = st.refreeze } = {}) {
        const c = (v) => Math.round(Math.min(1, Math.max(0, v)) * 400) / 400; st.crack = c(crack); st.hole = c(hole); st.refreeze = c(refreeze); const key = `${st.crack}|${st.hole}|${st.refreeze}`; if (key === cur) return this; cur = key; draw();
        const rh = st.hole * 0.55 * r, vis = st.hole > 0.12; shards.visible = vis;
        if (vis) for (let i = 0; i < NS; i++) { const a = (i + 0.4 * H(i + 700)) / NS * 2 * Math.PI, j = Math.round(a / (2 * Math.PI) * holeR.length) % holeR.length, d = rh * holeR[j] * (1.0 + 0.08 * H(i + 701));
          d3.position.set(Math.cos(a) * d, 0.004 - 0.02 * st.refreeze, Math.sin(a) * d); d3.rotation.set(0, -a, (0.08 + 0.22 * H(i + 702)) * (1 - 0.5 * st.refreeze)); d3.scale.set(r * (0.07 + 0.05 * H(i + 703)), 0.02, r * (0.1 + 0.07 * H(i + 704)));
          d3.updateMatrix(); shards.setMatrixAt(i, d3.matrix); }
        shards.instanceMatrix.needsUpdate = true; return this; } };
      return o.set({ crack: 0 });
    },
    /** Thin rising smoke column (a far-off fire at dawn). pos = its base; h = column height, w = puff width at the base, lean = drift per metre risen [x, z].
     *  set(k 0..1, f = frame) shows it at strength k; puffs rise in closed form from f (deterministic, any frame order). */
    smoke({ pos = [0, 0, 0], h = 7, w = 0.5, n = 28, color = '#6c686e', lean = [0.35, 0], speed = 0.07, seed = 0 } = {}) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const c2 = cv.getContext('2d'), g = c2.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.55, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c2.fillStyle = g; c2.fillRect(0, 0, 64, 64); }
      const map = new T.CanvasTexture(cv), grp = new T.Group(), ps = [];
      for (let i = 0; i < n; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map, color, transparent: true, depthWrite: false, opacity: 0, fog: false })); s.renderOrder = 1; grp.add(s); ps.push(s); }
      grp.position.set(...pos); stage.add(grp);
      const o = { ...wrap(grp), puffs: ps, set(k = 1, f = 0) { const a = Math.min(1, Math.max(0, k));
        ps.forEach((s, i) => { const u = ((i / n + (f / 30) * speed + 0.013 * hash(i + seed * 7)) % 1 + 1) % 1, y = u * h, wob = 0.012 * h * Math.sin(u * 7 + i * 1.7 + seed);
          s.position.set(lean[0] * y * u + wob, y, lean[1] * y * u); s.scale.setScalar(w * (0.6 + 3.2 * u) * (0.85 + 0.3 * hash(i * 3 + seed)));
          s.material.rotation = hash(i * 5 + seed) * 6.28 + u * 1.2; s.material.opacity = a * 0.85 * Math.min(1, u * 10) * (1 - u) ** 1.3; s.visible = a > 0.005; }); return this; } };
      return o.set(0, 0);
    },
    // ---- jungle props (2026-12-02, Ecuador 1956-58; acting.mjs RIVER / VILLAGE / MISSION give their spots). Chibi metres; every animated part is a pure function of f.
    /** Small yellow single-prop high-wing plane (Piper-type, wingspan 4.0, length 2.6). pos = ground point under the main wheels, nose to +z turned by yaw (rad).
     *  park() = tail-dragger on the ground (nose up 0.2 rad, tail wheel down); fly({ pitch, bank }) = level flight attitude (rad; move it with .at()), gear stays down.
     *  step(f, rpm): prop turns rpm revolutions per frame (0 = still, blades at rest; over 0.25 the blades blur into a disc). */
    plane({ pos = [0, 0, 0], yaw = 0, color = '#f2c230', trim = '#1d1d1f', scale = 1 } = {}) {
      const grp = new T.Group(), att = new T.Group(), body = new T.Group(), Y = lam(color), D = lam(trim), WR = 0.15, TH = 0.2;
      const part = (par, m, w, h, d, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
      const seg = (par, m, a, b, t) => { const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), o = new T.Mesh(new T.BoxGeometry(t, v.length(), t), m); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); o.castShadow = true; par.add(o); return o; };
      // fuselage (axle at the body origin): cowl, cabin with windows, tail cone stepping down, a dark side stripe
      part(body, Y, 0.36, 0.34, 0.36, 0, 0.6, 0.62); part(body, D, 0.3, 0.26, 0.02, 0, 0.6, 0.805); part(body, Y, 0.42, 0.5, 0.86, 0, 0.7, 0.05);
      const glass = new T.MeshLambertMaterial({ color: '#5d7488' }); part(body, glass, 0.44, 0.2, 0.5, 0, 0.84, 0.05); part(body, glass, 0.36, 0.2, 0.04, 0, 0.84, 0.47);
      part(body, Y, 0.34, 0.34, 0.5, 0, 0.62, -0.62); part(body, Y, 0.26, 0.24, 0.5, 0, 0.53, -1.1); part(body, Y, 0.16, 0.16, 0.46, 0, 0.45, -1.56);
      part(body, D, 0.43, 0.035, 0.86, 0, 0.56, 0.05); part(body, D, 0.35, 0.035, 0.5, 0, 0.5, -0.62); part(body, D, 0.27, 0.03, 0.5, 0, 0.44, -1.1);
      // high wing on the cabin, V struts, tail surfaces
      part(body, Y, 4.0, 0.06, 0.62, 0, 0.98, 0.05); part(body, D, 0.3, 0.065, 0.63, 1.85, 0.98, 0.05); part(body, D, 0.3, 0.065, 0.63, -1.85, 0.98, 0.05);
      for (const s of [-1, 1]) { seg(body, D, [s * 0.2, 0.48, 0.25], [s * 1.25, 0.95, 0.25], 0.03); seg(body, D, [s * 0.2, 0.48, -0.15], [s * 1.25, 0.95, -0.1], 0.03); }
      part(body, Y, 1.3, 0.03, 0.32, 0, 0.47, -1.65); part(body, Y, 0.03, 0.44, 0.36, 0, 0.72, -1.68); part(body, D, 0.035, 0.12, 0.37, 0, 0.88, -1.68);
      // main gear (axle at origin) and the tail wheel, placed so the ground attitude TH puts it on the ground
      const tire = new T.MeshLambertMaterial({ color: '#141414' }), wheel = (r, x, y, z) => { const g = new T.CylinderGeometry(r, r, r * 0.6, 14); g.rotateZ(Math.PI / 2); const o = new T.Mesh(g, tire); o.position.set(x, y, z); o.castShadow = true; body.add(o); };
      for (const s of [-1, 1]) { seg(body, D, [s * 0.16, 0.46, 0.08], [s * 0.42, 0, 0], 0.035); seg(body, D, [s * 0.16, 0.46, -0.25], [s * 0.42, 0, 0], 0.03); wheel(WR, s * 0.42, 0, 0); }
      const tl = 1.6, rt = 0.05, ty = (-WR + rt + tl * Math.sin(TH)) / Math.cos(TH); seg(body, D, [0, 0.38, -1.56], [0, ty, -tl], 0.025); wheel(rt, 0, ty, -tl);
      // spinner + 2-blade prop, and a blur disc for a running engine
      const sp = new T.Mesh(new T.ConeGeometry(0.07, 0.12, 8).rotateX(Math.PI / 2), D); sp.position.set(0, 0.6, 0.87); body.add(sp);
      const prop = new T.Group(); prop.position.set(0, 0.6, 0.85); body.add(prop); part(prop, D, 0.06, 0.74, 0.02, 0, 0, 0);
      const disc = new T.Mesh(new T.CircleGeometry(0.38, 24), new T.MeshBasicMaterial({ color: '#c8c8c8', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); disc.position.set(0, 0.6, 0.86); body.add(disc);
      body.position.y = WR; att.add(body); grp.add(att); grp.position.set(...pos); grp.rotation.y = yaw; grp.scale.setScalar(scale); stage.add(grp);
      const o = { ...wrap(grp), prop, park() { att.rotation.set(0, 0, 0); body.rotation.set(-TH, 0, 0); return this; },
        fly({ pitch = 0, bank = 0 } = {}) { body.rotation.set(0, 0, 0); att.rotation.set(-pitch, 0, bank, 'YXZ'); return this; },
        step(f, rpm = 0) { const blur = rpm > 0.25; prop.rotation.z = 0.35 + f * rpm * 2 * Math.PI; prop.visible = !blur; disc.material.opacity = blur ? 0.32 : 0; disc.visible = blur; return this; } };
      return o.park().step(0, 0);
    },
    /** Waorani palm-wood spear standing in the ground: long dark shaft (len, default 1.5 = 1.5x a chibi), carved barbs below the point, two fibre bindings.
     *  pos = ground point, sink = how deep it stands in the sand, lean = [rx, rz] (rad), yaw (rad). Held spears are drawn on the card: hold: { R: { kind: 'spear' } }. */
    spear({ pos = [0, 0, 0], len = 1.5, sink = 0.12, lean = [0, 0], yaw = 0, color = '#3a2417', bind = '#d9c79a' } = {}) {
      const grp = new T.Group(), m = lam(color), L2 = len, shaft = new T.Mesh(new T.CylinderGeometry(0.012, 0.019, L2 * 0.86, 6), m); shaft.position.y = L2 * 0.43 - sink; shaft.castShadow = true; grp.add(shaft);
      const tip = new T.Mesh(new T.ConeGeometry(0.012, L2 * 0.14, 6), m); tip.position.y = L2 * 0.93 - sink; tip.castShadow = true; grp.add(tip);
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry(0.01, 0.045, 0.01), m); b.position.set(s * 0.016, L2 * (0.8 - i * 0.045) - sink, 0); b.rotation.set(0, i * 0.8, -s * 0.6); grp.add(b); }
      for (const y of [0.7, 0.63]) { const r = new T.Mesh(new T.CylinderGeometry(0.019, 0.019, 0.025, 8), lam(bind)); r.position.y = L2 * y - sink; grp.add(r); }
      grp.position.set(...pos); grp.rotation.set(lean[0], yaw, lean[1], 'YXZ'); stage.add(grp); return wrap(grp);
    },
    /** Five hats lying on the sand (fedora, ball cap, pith helmet, bush hat, straw hat) in a loose row. pos = row centre on the ground, yaw (rad), spread = row scale. */
    hats({ pos = [0, 0, 0], yaw = 0, spread = 1, seed = 0 } = {}) {
      const grp = new T.Group(), cyl = (par, rt, rb, h, c, y) => { const o = new T.Mesh(new T.CylinderGeometry(rt, rb, h, 14), lam(c)); o.position.y = y; o.castShadow = o.receiveShadow = true; par.add(o); return o; };
      const dome = (par, r, c, y, sy = 1) => { const o = new T.Mesh(new T.SphereGeometry(r, 14, 7, 0, 2 * Math.PI, 0, Math.PI / 2), lam(c)); o.scale.y = sy; o.position.y = y; o.castShadow = true; par.add(o); return o; };
      const make = [
        (g) => { cyl(g, 0.2, 0.2, 0.015, '#6b5a46', 0.008); cyl(g, 0.105, 0.125, 0.12, '#6b5a46', 0.075); cyl(g, 0.128, 0.13, 0.03, '#2a211a', 0.03); },                   // fedora
        (g) => { dome(g, 0.13, '#3c5a8a', 0, 0.75); const b = new T.Mesh(new T.BoxGeometry(0.17, 0.012, 0.13), lam('#33507c')); b.position.set(0, 0.006, 0.17); g.add(b); }, // ball cap
        (g) => { cyl(g, 0.2, 0.21, 0.02, '#d9cfb0', 0.01); dome(g, 0.155, '#d9cfb0', 0.02, 0.9); cyl(g, 0.157, 0.157, 0.02, '#8a7a5a', 0.03); },                       // pith helmet
        (g) => { cyl(g, 0.2, 0.2, 0.015, '#7a7a52', 0.008); cyl(g, 0.11, 0.12, 0.11, '#7a7a52', 0.065); const p = new T.Mesh(new T.BoxGeometry(0.16, 0.014, 0.08), lam('#7a7a52')); p.position.set(0.17, 0.05, 0); p.rotation.z = 1.1; g.add(p); },   // bush hat, one side pinned up
        (g) => { cyl(g, 0.24, 0.24, 0.012, '#d8b86a', 0.006); cyl(g, 0.1, 0.11, 0.1, '#d8b86a', 0.06); cyl(g, 0.112, 0.112, 0.025, '#8a3a2a', 0.025); },              // straw hat
      ];
      const off = [[-0.95, 0.12], [-0.48, -0.14], [0, 0.1], [0.5, -0.12], [0.98, 0.16]];
      make.forEach((mk, i) => { const g = new T.Group(); mk(g); g.position.set(off[i][0] * spread, 0, off[i][1] * spread); g.rotation.set((hash(i + seed) - 0.5) * 0.25, hash(i * 3 + seed) * 6.28, (hash(i * 5 + seed) - 0.5) * 0.25); grp.add(g); });
      grp.position.set(...pos); grp.rotation.y = yaw; stage.add(grp); return wrap(grp);
    },
    /** Cooking fire (Waorani style: logs pushed in like spokes, a ring of stones). pos = ground centre, r = ring radius. pot: true sets a clay pot on three stones.
     *  step(f, k 0..1): flames, embers, smoke, glow and a warm point light flicker as a pure function of f and seed (k = strength; 0 = cold ashes). */
    fire({ pos = [0, 0, 0], r = 0.26, seed = 0, pot = false, intensity = 2, dist = 3.5, smoke = true } = {}) {
      const grp = new T.Group(), add2 = (o) => { o.castShadow = true; grp.add(o); return o; };
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + hash(i + seed) * 0.3, s = 0.06 + 0.04 * hash(i * 3 + seed), st = add2(new T.Mesh(new T.BoxGeometry(s * 1.3, s, s), lam(['#7a776f', '#5f5c56', '#8c887e'][i % 3]))); st.position.set(Math.cos(a) * r, s / 2, Math.sin(a) * r); st.rotation.y = a + hash(i * 7) * 0.6; }
      for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 0.4 + seed, lg = new T.Group(); lg.rotation.y = -a; grp.add(lg); const w = add2(new T.Mesh(new T.BoxGeometry(0.5, 0.06, 0.06), lam(i % 2 ? '#6d5236' : '#5a4229'))); w.position.set(0.3, 0.04, 0); lg.add(w); const ch = new T.Mesh(new T.BoxGeometry(0.08, 0.065, 0.065), lam('#1c1410')); ch.position.set(0.06, 0.04, 0); lg.add(ch); }
      const bed = new T.Mesh(new T.CircleGeometry(r * 0.55, 16), new T.MeshBasicMaterial({ color: new T.Color('#ff6a20').multiplyScalar(1.4) })); bed.rotation.x = -Math.PI / 2; bed.position.y = 0.012; grp.add(bed);
      const FC = ['#ffb030', '#ff7a1a', '#ffd35a', '#ff8f24', '#ffc04a'], flames = FC.map((c, i) => { const g = new T.ConeGeometry(0.05 + 0.03 * hash(i + seed), 0.3, 5); g.translate(0, 0.15, 0); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i === 2 ? 2.2 : 1.7) })); const a = i * 2.4; m.position.set(i === 2 ? 0 : Math.cos(a) * 0.06, 0.03, i === 2 ? 0 : Math.sin(a) * 0.06); grp.add(m); return m; });
      if (pot) { for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.3, st = add2(new T.Mesh(new T.BoxGeometry(0.08, 0.14, 0.08), lam('#6d6a63'))); st.position.set(Math.cos(a) * 0.14, 0.07, Math.sin(a) * 0.14); }
        const p = add2(new T.Mesh(new T.SphereGeometry(0.13, 10, 8), lam('#8a4a2a'))); p.scale.y = 0.8; p.position.y = 0.24; const rim = add2(new T.Mesh(new T.CylinderGeometry(0.09, 0.1, 0.04, 10), lam('#7a3e22'))); rim.position.y = 0.33; }
      const ember = new T.MeshBasicMaterial({ color: new T.Color('#ffb040').multiplyScalar(2) }), NE = 14, embers = Array.from({ length: NE }, () => { const m = new T.Mesh(new T.BoxGeometry(0.014, 0.014, 0.014), ember); grp.add(m); return m; });
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const c2 = cv.getContext('2d'), g = c2.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,190,110,.8)'); g.addColorStop(0.35, 'rgba(255,140,50,.25)'); g.addColorStop(1, 'rgba(255,110,40,0)'); c2.fillStyle = g; c2.fillRect(0, 0, 64, 64); }
      const halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), blending: T.AdditiveBlending, depthWrite: false, transparent: true })); halo.position.y = 0.16; grp.add(halo);
      const sv = document.createElement('canvas'); sv.width = sv.height = 64; { const c2 = sv.getContext('2d'), g = c2.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c2.fillStyle = g; c2.fillRect(0, 0, 64, 64); }
      const smap = new T.CanvasTexture(sv), NS = smoke ? 10 : 0, puffs = Array.from({ length: NS }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: smap, color: '#9a948c', transparent: true, depthWrite: false, opacity: 0 })); grp.add(s); return s; });
      const light = new T.PointLight('#ff9a48', intensity, dist, 2); light.position.y = 0.45; grp.add(light);
      grp.position.set(...pos); stage.add(grp);
      const o = { ...wrap(grp), light, step(f, k = 1) { const a = Math.min(1, Math.max(0, k)), fl = 1 + 0.08 * Math.sin(f * 0.71 + seed * 2.3) + 0.05 * Math.sin(f * 1.93 + seed) + 0.1 * (hash(Math.floor(f / 2) + seed * 13.7) - 0.5);
        flames.forEach((m, i) => { const q = 0.75 + 0.25 * Math.sin(f * (0.5 + 0.17 * i) + i * 1.7 + seed) + 0.18 * (hash(Math.floor(f / 2) * 7 + i + seed) - 0.5); m.visible = a > 0.02; m.scale.set(1, Math.max(0.2, q * a * (i === 2 ? 1.25 : 0.9)), 1); m.rotation.set(0.12 * Math.sin(f * 0.37 + i), 0, 0.15 * Math.sin(f * 0.53 + i * 2.1)); });
        embers.forEach((m, i) => { const u = ((f / 30) * (0.35 + 0.3 * hash(i * 3 + seed)) + hash(i + seed * 5)) % 1; m.visible = a > 0.1; m.position.set(0.06 * Math.sin(u * 7 + i) + (hash(i * 7) - 0.5) * 0.12, 0.08 + u * 0.9, 0.06 * Math.cos(u * 5 + i) + (hash(i * 11) - 0.5) * 0.12); m.scale.setScalar(1 - u); });
        puffs.forEach((s, i) => { const u = ((f / 30) * 0.12 + i / NS) % 1; s.position.set(0.12 * u * Math.sin(u * 4 + i) + 0.25 * u * u, 0.35 + u * 1.6, 0.05 * Math.cos(u * 3 + i)); s.scale.setScalar(0.12 + 0.55 * u); s.material.opacity = 0.32 * Math.max(a, 0.25) * Math.min(1, u * 8) * (1 - u); });
        bed.material.color.set('#ff6a20').multiplyScalar(0.25 + 1.2 * a * fl); halo.visible = a > 0.02; halo.scale.setScalar(0.9 * fl * a); halo.material.opacity = 0.85 * a; light.intensity = intensity * a * fl; return this; } };
      return o.step(0, 1);
    },
    /** 1950s shortwave transceiver for a table (0.36 x 0.22 x 0.2): grey case, glowing amber dial with a needle, three knobs, speaker grille, carry handle, whip antenna,
     *  a hand microphone on its cord beside it. pos = base centre, front to +z turned by yaw (rad). step(f, on 0..1): dial glow, pilot lamp and a tiny warm light. */
    radio({ pos = [0, 0, 0], yaw = 0, mic = true } = {}) {
      const grp = new T.Group(), part = (m, w, h, d, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), typeof m === 'string' ? lam(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; grp.add(o); return o; };
      part('#4c5047', 0.36, 0.22, 0.2, 0, 0.11, 0); part('#2a2c27', 0.33, 0.19, 0.012, 0, 0.11, 0.104);
      const dialM = new T.MeshBasicMaterial({ color: '#ffb347' }); part(dialM, 0.15, 0.06, 0.006, 0.06, 0.155, 0.111); for (let i = 0; i < 7; i++) part('#6a4a20', 0.003, 0.012, 0.004, 0.0 + i * 0.02, 0.172, 0.115);
      const needle = part('#1a1208', 0.004, 0.05, 0.004, 0.05, 0.155, 0.116);
      for (let i = 0; i < 3; i++) { const k = new T.Mesh(new T.CylinderGeometry(0.018, 0.02, 0.02, 10).rotateX(Math.PI / 2), lam('#151513')); k.position.set(0.0 + i * 0.06, 0.07, 0.118); grp.add(k); part('#e8e2d0', 0.003, 0.012, 0.004, i * 0.06, 0.079, 0.129); }
      for (let i = 0; i < 6; i++) part('#1a1b18', 0.09, 0.006, 0.006, -0.11, 0.07 + i * 0.022, 0.112);
      const lampM = new T.MeshBasicMaterial({ color: '#ff3a2a' }); part(lampM, 0.012, 0.012, 0.006, -0.11, 0.2, 0.112);
      for (const s of [-1, 1]) part('#2a2c27', 0.012, 0.04, 0.012, s * 0.1, 0.24, 0); part('#2a2c27', 0.22, 0.014, 0.014, 0, 0.26, 0);
      const ant = new T.Mesh(new T.CylinderGeometry(0.003, 0.004, 0.5, 5), lam('#9a9a96')); ant.position.set(0.15, 0.47, -0.07); ant.rotation.z = -0.25; grp.add(ant);
      if (mic) { const mc = part('#1d1d1d', 0.05, 0.08, 0.035, 0.27, 0.04, 0.06); mc.rotation.set(-1.2, 0.4, 0); for (let i = 0; i < 6; i++) part('#222', 0.008, 0.008, 0.03, 0.18 + 0.015 * i, 0.012 + 0.01 * Math.sin(i * 1.6), 0.02 + 0.006 * i); }
      const light = new T.PointLight('#ffb050', 0.5, 1.1, 2); light.position.set(0.06, 0.16, 0.25); grp.add(light);
      grp.position.set(...pos); grp.rotation.y = yaw; stage.add(grp);
      const o = { ...wrap(grp), light, step(f, on = 1) { const a = Math.min(1, Math.max(0, on)), fl = 0.95 + 0.05 * Math.sin(f * 0.9);
        dialM.color.set('#ffb347').multiplyScalar(0.3 + 0.75 * a * fl); lampM.color.set('#ff3a2a').multiplyScalar(0.3 + 1.4 * a); light.intensity = 0.5 * a; needle.position.x = 0.03 + 0.04 * a; return this; } };
      return o.step(0, 1);
    },
    /** Dining-hall place settings along a long wooden table: n pairs of tin plates & cups on both sides of table x. */
    tableRow({ x = -1.65, y = -0.36, z0 = -3.15, z1 = 1.95, n = 9, bread = false, milk = false } = {}) {
      const grp = new T.Group(), plateM = lam('#d6d2c8'), rimM = lam('#9c988e'), cupM = lam('#c2beb4'), breadM = lam('#cf8b3c'), crustM = lam('#a05f22'), milkM = lam('#faf6ec');
      for (let i = 0; i < n; i++) {
        const z = z0 + (z1 - z0) * (i / Math.max(1, n - 1));
        for (const s of [-1, 1]) {
          const px = x + s * 0.21;
          const pl = new T.Mesh(new T.CylinderGeometry(0.095, 0.08, 0.016, 12), plateM); pl.position.set(px, y + 0.008, z); pl.castShadow = pl.receiveShadow = true; grp.add(pl);
          const r = new T.Mesh(new T.CylinderGeometry(0.102, 0.095, 0.008, 12), rimM); r.position.set(px, y + 0.015, z); grp.add(r);
          const cup = new T.Mesh(new T.CylinderGeometry(0.036, 0.03, 0.075, 10), cupM); cup.position.set(px - s * 0.085, y + 0.038, z + 0.095); cup.castShadow = true; grp.add(cup);
          if (milk) { const mk = new T.Mesh(new T.CylinderGeometry(0.031, 0.031, 0.008, 10), milkM); mk.position.set(px - s * 0.085, y + 0.072, z + 0.095); grp.add(mk); }
          if (bread) {
            const lf = new T.Mesh(new T.BoxGeometry(0.11, 0.048, 0.075), breadM); lf.position.set(px, y + 0.04, z); lf.rotation.y = 0.25 * (i % 3 - 1); lf.castShadow = true; grp.add(lf);
            const cr = new T.Mesh(new T.BoxGeometry(0.114, 0.016, 0.078), crustM); cr.position.set(px, y + 0.064, z); cr.rotation.y = lf.rotation.y; grp.add(cr);
          }
        }
      }
      stage.add(grp); return wrap(grp);
    },
    /** Wicker basket overflowing with warm golden bakery loaves (Dawn Baker prop). */
    breadBasket({ pos = [0, 0, 0], yaw = 0, scale = 1 } = {}) {
      const grp = new T.Group(), baskM = lam('#9b6e3c'), rimM = lam('#7c5328'), loafM = lam('#d6923f'), topM = lam('#a86320');
      const base = new T.Mesh(new T.BoxGeometry(0.42, 0.24, 0.32), baskM); base.position.y = 0.12; base.castShadow = base.receiveShadow = true; grp.add(base);
      const rim = new T.Mesh(new T.BoxGeometry(0.46, 0.045, 0.36), rimM); rim.position.y = 0.24; grp.add(rim);
      const loaves = [[-0.11, 0.28, -0.05, 0.2], [0.1, 0.29, -0.04, -0.18], [0, 0.32, 0.06, 0.08], [-0.07, 0.36, 0.0, -0.25], [0.08, 0.36, 0.02, 0.3]];
      for (const [lx, ly, lz, ry] of loaves) {
        const l = new T.Mesh(new T.BoxGeometry(0.18, 0.095, 0.12), loafM); l.position.set(lx, ly, lz); l.rotation.set(0.1, ry, 0.08); l.castShadow = true; grp.add(l);
        const t = new T.Mesh(new T.BoxGeometry(0.17, 0.025, 0.11), topM); t.position.set(lx, ly + 0.05, lz); t.rotation.set(0.1, ry, 0.08); grp.add(t);
      }
      grp.position.set(...pos); grp.rotation.y = yaw; grp.scale.setScalar(scale); stage.add(grp); return wrap(grp);
    },
    /** Victorian wooden milk cart loaded with tin milk churns; broken = true tilts the cart and drops the snapped spoked wheel onto the cobbles. */
    milkCart({ pos = [0, 0, 0], yaw = 0, broken = true, scale = 1 } = {}) {
      const grp = new T.Group(), woodM = lam('#6e4a2c'), darkM = lam('#3d2817'), ironM = lam('#2c2e32'), tinM = lam('#cfd6dc'), brassM = lam('#c9a24b');
      const wheel = (r) => {
        const w = new T.Group();
        const hub = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 0.08, 10).rotateZ(Math.PI / 2), darkM); w.add(hub);
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2;
          const sp = new T.Mesh(new T.BoxGeometry(0.03, r * 1.9, 0.03), woodM); sp.rotation.x = a; w.add(sp);
          const rm = new T.Mesh(new T.BoxGeometry(0.05, 0.055, r * 0.82), ironM); rm.position.set(0, Math.cos(a) * r, Math.sin(a) * r); rm.rotation.x = a; w.add(rm);
        }
        return w;
      };
      const body = new T.Group();
      const bed = new T.Mesh(new T.BoxGeometry(0.92, 0.07, 1.38), woodM); bed.position.y = 0.42; bed.castShadow = bed.receiveShadow = true; body.add(bed);
      for (const sx of [-0.44, 0.44]) { const side = new T.Mesh(new T.BoxGeometry(0.05, 0.34, 1.38), woodM); side.position.set(sx, 0.62, 0); side.castShadow = true; body.add(side); }
      const back = new T.Mesh(new T.BoxGeometry(0.92, 0.34, 0.05), woodM); back.position.set(0, 0.62, -0.66); body.add(back);
      const front = new T.Mesh(new T.BoxGeometry(0.92, 0.34, 0.05), woodM); front.position.set(0, 0.62, 0.66); body.add(front);
      for (const sx of [-0.36, 0.36]) { const sh = new T.Mesh(new T.BoxGeometry(0.045, 0.045, 0.95), darkM); sh.position.set(sx, 0.42, 1.12); body.add(sh); }
      for (const cx of [-0.22, 0.22]) for (const cz of [-0.38, 0.0, 0.38]) {
        const c = new T.Mesh(new T.CylinderGeometry(0.11, 0.13, 0.42, 12), tinM); c.position.set(cx, 0.66, cz); c.castShadow = true; body.add(c);
        const nk = new T.Mesh(new T.CylinderGeometry(0.07, 0.1, 0.09, 10), tinM); nk.position.set(cx, 0.91, cz); body.add(nk);
        const lid = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 0.035, 10), brassM); lid.position.set(cx, 0.97, cz); body.add(lid);
        const band = new T.Mesh(new T.CylinderGeometry(0.125, 0.125, 0.03, 12), brassM); band.position.set(cx, 0.64, cz); body.add(band);
      }
      const wL = wheel(0.36); wL.position.set(-0.52, 0.36, 0); body.add(wL);
      if (broken) {
        body.rotation.z = -0.26; body.position.y = -0.07;
        const wR = wheel(0.36); wR.position.set(0.88, 0.045, 0.18); wR.rotation.set(0, 0.3, Math.PI / 2); grp.add(wR);
      } else {
        const wR = wheel(0.36); wR.position.set(0.52, 0.36, 0); body.add(wR);
      }
      grp.add(body); grp.position.set(...pos); grp.rotation.y = yaw; grp.scale.setScalar(scale); stage.add(grp); return wrap(grp);
    },
    /** Point light that follows a prop (lantern, fire, glow from a hole). */
    // ---- Bible Part-2 props (2026-12-08, cliffside-beside-you). All closed-form in f.
    /** Field of flames on a ring r0..r1 round pos, none inside `wedge` (az deg from +z kept clear for the lens and the faces). step(f, k 0..1): flicker, embers, halos, 3 warm lights. */
    flames({ pos = [0, 0, 0], n = 170, r0 = 1.3, r1 = 4.6, h = 0.55, wedge = [-55, 75], seed = 0, glow = 1.15, intensity = 5, dist = 6 } = {}) {
      const D = Math.PI / 180, grp = new T.Group(), col = new T.Color(), o3 = new T.Object3D(), inW = (a) => { const d = ((a % 360) + 540) % 360 - 180; return d > wedge[0] && d < wedge[1]; };
      const F = []; for (let i = 0; F.length < n && i < n * 8; i++) { const a = hash(i * 1.37 + seed) * 360; if (inW(a)) continue; const u = hash(i * 2.71 + seed + 3), r = r0 + (r1 - r0) * Math.sqrt(u); F.push({ x: r * Math.sin(a * D), z: r * Math.cos(a * D), s: (0.55 + 0.7 * hash(i * 4.1 + seed)) * (0.7 + 0.6 * (r - r0) / (r1 - r0)), ph: hash(i * 5.3 + seed) * 6.28, w: 0.35 + 0.4 * hash(i * 6.7 + seed) }); }
      const geo = new T.ConeGeometry(1, 1, 7); geo.translate(0, 0.5, 0);
      const outer = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: new T.Color(glow, glow, glow) }), F.length), core = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: new T.Color(glow, glow, glow) }), F.length);
      const OC = ['#ff7a1a', '#ff9426', '#ffb030', '#ff6a14', '#e85a10'], CC = ['#ffd35a', '#ffe27a', '#ffc84a'];
      F.forEach((q, i) => { outer.setColorAt(i, col.set(OC[i % 5])); core.setColorAt(i, col.set(CC[i % 3])); }); for (const m of [outer, core]) { m.frustumCulled = false; m.instanceColor.needsUpdate = true; grp.add(m); }
      const NE = 90, emb = new T.InstancedMesh(new T.BoxGeometry(0.018, 0.018, 0.018), new T.MeshBasicMaterial({ color: new T.Color('#ffb040').multiplyScalar(1.3) }), NE); emb.frustumCulled = false; grp.add(emb);
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const c2 = cv.getContext('2d'), g = c2.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,170,80,.7)'); g.addColorStop(0.4, 'rgba(255,120,40,.22)'); g.addColorStop(1, 'rgba(255,90,30,0)'); c2.fillStyle = g; c2.fillRect(0, 0, 64, 64); }
      const hmap = new T.CanvasTexture(cv), halos = []; for (let i = 0; i < 10; i++) { let a = 0, k = i; do { a = hash(k * 3.9 + seed + 50) * 360; k += 17; } while (inW(a)); const r = r0 + (r1 - r0) * (0.4 + 0.5 * hash(i * 2.2 + seed)), s = new T.Sprite(new T.SpriteMaterial({ map: hmap, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.4 })); s.position.set(r * Math.sin(a * D), 0.35, r * Math.cos(a * D)); s.scale.setScalar(1.6); grp.add(s); halos.push(s); }
      const lights = [[0, -1], [-0.8, -0.5], [0.8, -0.6]].map(([x, z]) => { const l = new T.PointLight('#ff9a48', intensity, dist, 2); l.position.set(x * (r0 + r1) / 2, 0.5, z * (r0 + r1) / 2); grp.add(l); return l; });
      grp.position.set(...pos); stage.add(grp);
      const o = { ...wrap(grp), step(f, k = 1) { const a = Math.max(0, Math.min(1, k));
        F.forEach((q, i) => { const fl = 0.74 + 0.2 * Math.sin(f * 0.33 * (1 + q.w) + q.ph) + 0.1 * Math.sin(f * 0.91 + q.ph * 2) + 0.12 * (hash(Math.floor(f / 2) * 3.1 + i + seed) - 0.5), hh = Math.max(0.05, h * q.s * fl * a), wd = 0.09 * q.s * (0.8 + 0.2 * a);
          o3.position.set(q.x, 0, q.z); o3.rotation.set(0.14 * Math.sin(f * 0.21 + q.ph), q.ph, 0.14 * Math.sin(f * 0.27 + q.ph * 1.7)); o3.scale.set(wd, hh, wd); o3.updateMatrix(); outer.setMatrixAt(i, o3.matrix);
          o3.scale.set(wd * 0.55, hh * 0.62, wd * 0.55); o3.updateMatrix(); core.setMatrixAt(i, o3.matrix); });
        outer.instanceMatrix.needsUpdate = core.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < NE; i++) { const q = F[(i * 7) % F.length], u = ((f / 30) * (0.25 + 0.25 * hash(i * 3 + seed)) + hash(i + seed * 5)) % 1; o3.position.set(q.x + 0.15 * Math.sin(u * 6 + i), 0.1 + u * 1.6, q.z + 0.15 * Math.cos(u * 5 + i)); o3.rotation.set(0, 0, 0); o3.scale.setScalar(a * (1 - u)); o3.updateMatrix(); emb.setMatrixAt(i, o3.matrix); }
        emb.instanceMatrix.needsUpdate = true;
        halos.forEach((s, i) => { s.material.opacity = 0.36 * a * (1 + 0.15 * Math.sin(f * 0.4 + i)); });
        lights.forEach((l, i) => { l.intensity = intensity * a * (1 + 0.1 * Math.sin(f * 0.6 + i * 2) + 0.06 * Math.sin(f * 1.7 + i)); }); return this; } };
      return o.step(0, 1);
    },
    /** Wooden cross: upright h, crossbeam beamW at beamY above the foot, a small blank title board, wedge stones. Faces +z turned by yaw (rad). Non-graphic: plain wood only. */
    cross({ pos = [0, 0, 0], h = 1.42, beamY = 0.86, beamW = 1.0, w = 0.1, yaw = 0, color = '#7a5a40', dark = '#6a4c34' } = {}) {
      const grp = new T.Group(), b = (x, y, z, sx, sy, sz, c) => { const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), lam(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; grp.add(m); return m; };
      b(0, h / 2, 0, w, h, w, color); b(0, beamY, 0.005, beamW, w * 0.85, w * 0.85, dark); b(0, h - 0.1, w / 2 + 0.012, 0.2, 0.085, 0.02, '#8a7a62');
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, s = 0.07 + 0.05 * hash(i * 3.1); b(Math.cos(a) * 0.12, s * 0.35, Math.sin(a) * 0.12, s * 1.3, s * 0.7, s, ['#4a4640', '#3c3934', '#55514a'][i % 3]); }
      grp.position.set(...pos); grp.rotation.y = yaw; stage.add(grp); return wrap(grp);
    },
    /** Wooden stocks: two planks (lower + upper) w wide, h high, with ankle holes at x = holes (dark), end posts and iron hasps. Faces +z turned by yaw (rad). */
    stocks({ pos = [0, 0, 0], w = 1.4, h = 0.2, d = 0.09, holes = [-0.4, -0.18, 0.18, 0.4], yaw = 0, color = '#6b4a2e' } = {}) {
      const grp = new T.Group(), b = (x, y, z, sx, sy, sz, c) => { const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), lam(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; grp.add(m); return m; };
      b(0, h * 0.27, 0, w, h * 0.54, d, color); b(0, h * 0.75, 0, w, h * 0.42, d, '#7a5636'); b(0, h * 0.54, d / 2 + 0.002, w, 0.008, 0.004, '#24180e');
      for (const x of holes) { const m = new T.Mesh(new T.CylinderGeometry(0.034, 0.034, 0.01, 12), lam('#140c08')); m.rotation.x = Math.PI / 2; m.position.set(x, h * 0.54, d / 2 + 0.004); grp.add(m); }
      for (const s of [-1, 1]) { b(s * (w / 2 + 0.04), h * 0.6, 0, 0.08, h * 1.2, d * 1.4, '#4f3520'); b(s * (w / 2 - 0.08), h * 0.54, d / 2 + 0.008, 0.05, h * 0.5, 0.012, '#2a2622'); }
      grp.position.set(...pos); grp.rotation.y = yaw; stage.add(grp); return wrap(grp);
    },
    /** Light beam: an additive shaft from `from` to `to` (radius r0 at the top, r1 at the bottom, fading at both ends), a warm pool on the ground at `to`, drifting motes, a point light.
     *  step(f, k 0..1) = strength (ramp it for "light fills the room"). Keep `to` a little behind the faces so the bright core passes behind them. */
    beam({ from = [0, 3, -2], to = [0, 0, 0], r0 = 0.15, r1 = 0.7, color = '#ffd9a0', opacity = 0.2, pool = 0.8, poolOpacity = 0.45, intensity = 3, dist = 4, motes = 50, seed = 0 } = {}) {
      const grp = new T.Group(), A = new T.Vector3(...from), B = new T.Vector3(...to), dir = A.clone().sub(B), len = dir.length(); dir.normalize();
      const gv = document.createElement('canvas'); gv.width = 4; gv.height = 256; { const c2 = gv.getContext('2d'), g = c2.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.2, 'rgba(255,255,255,.8)'); g.addColorStop(0.75, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c2.fillStyle = g; c2.fillRect(0, 0, 4, 256); }
      const sm = new T.MeshBasicMaterial({ map: new T.CanvasTexture(gv), color, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide });
      const shaft = new T.Mesh(new T.CylinderGeometry(r0, r1, len, 28, 1, true), sm); shaft.position.copy(A).add(B).multiplyScalar(0.5); shaft.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); shaft.renderOrder = 4; grp.add(shaft);
      const pv = document.createElement('canvas'); pv.width = pv.height = 64; { const c2 = pv.getContext('2d'), g = c2.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.55, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c2.fillStyle = g; c2.fillRect(0, 0, 64, 64); }
      const pm = new T.MeshBasicMaterial({ map: new T.CanvasTexture(pv), color, transparent: true, opacity: poolOpacity, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
      const pl = new T.Mesh(new T.CircleGeometry(pool, 32).rotateX(-Math.PI / 2), pm); pl.position.copy(B).add(new T.Vector3(0, 0.015, 0)); pl.renderOrder = 3; grp.add(pl);
      const mm = new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(0.9), transparent: true, opacity: 0.7, depthWrite: false, blending: T.AdditiveBlending }), mo = new T.InstancedMesh(new T.BoxGeometry(0.012, 0.012, 0.012), mm, motes), o3 = new T.Object3D(); mo.frustumCulled = false; grp.add(mo);
      const light = new T.PointLight(color, intensity, dist, 2); light.position.copy(B).addScaledVector(dir, 1.0); grp.add(light); stage.add(grp);
      const o = { ...wrap(grp), light, step(f, k = 1) { const a = Math.max(0, Math.min(1, k)), br = 1 + 0.05 * Math.sin(f * 0.09 + seed);
        sm.opacity = opacity * a * br; pm.opacity = poolOpacity * a * br; light.intensity = intensity * a * br; mm.opacity = 0.7 * a;
        for (let i = 0; i < motes; i++) { const u = (hash(i * 1.7 + seed) + f * 0.002 * (0.5 + hash(i * 2.9))) % 1, rr = (r0 + (r1 - r0) * u) * 0.8 * Math.sqrt(hash(i * 4.3 + seed)), an = hash(i * 5.1) * 6.283 + f * 0.01, p = A.clone().lerp(B, u);
          o3.position.set(p.x + rr * Math.cos(an), p.y + 0.03 * Math.sin(f * 0.05 + i), p.z + rr * Math.sin(an)); o3.updateMatrix(); mo.setMatrixAt(i, o3.matrix); } mo.instanceMatrix.needsUpdate = true; return this; } };
      return o.step(0, 1);
    },
    light({ pos = [0, 1, 0], color = '#ffb060', intensity = 6, dist = 6 } = {}) { const l = new T.PointLight(color, intensity, dist, 2); l.position.set(...pos); stage.add(l); return wrap(l); },
  };
}
/** Ballistic point for a thrown or flying prop: from a to b over n frames with arc height h (metres). Returns [x, y, z]. */
export function arc(a, b, f, f0, n, h = 0.8) { const k = Math.max(0, Math.min(1, (f - f0) / n)); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + h * 4 * k * (1 - k), a[2] + (b[2] - a[2]) * k]; }
/** Rolling: distance rolled so far (metres) to a spin angle for a ball of radius r. */
export const rollAngle = (dist, r) => dist / r;

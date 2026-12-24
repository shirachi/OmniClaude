// @reel nobody-went-home
// props-boston.mjs: the shadow on the wall, the paper and pen, word boards, hats, light, mask and snow (Boston, 1863). Proof: reels/_nwh_props_proof.
// Every builder is name(K, options) -> { obj, set({...}) }. set() is a pure function of its arguments: pass every key you need on every frame. Sizes in chibi metres, front = +z.
//   shadowWall(K, { w 4, h 2.6 })   .set({ pos (BOTTOM centre, on the wall face), k 0..1, chain 0..1, broken 0..1, stand 0..1, many 0..1, f, s, ry, show })
//   paperDesk(K)                    .set({ pos (centre of the desk TOP surface), f, hover 0..1 (pen height, 1 = default), s, ry, show })   top 1.3 x 1.0, paper 0.6 x 0.78,
//        the empty signature line is at local (0.02, 0.012, +0.27)
//   plate(K, { text, w, h, dark })  .set({ pos (centre), s, ry, rx, rz, text, show })            '\n' splits lines; a long text splits itself when that makes it bigger
//   verseBoard(K, { w 0.9, h 0.66 }).set({ pos (centre), s, ry, joy 0..1, show })
//   hats(K, { n 14, size 0.22 })     .set({ f0, f, from [[x,y,z]...], show })                     each hat flies up from a `from` point and drops out 0.5 m below it
//   glow(K)                         .set({ pos (centre), s, k 0..1, show })                      gold additive light + point light
//   lanternLight(K)                 .set({ pos (flame), s, k 0..1, f0, f, show })                small brass lantern with a warm flickering light (fades in over 8 f from f0)
//   mask(K)                         .set({ pos (mouth point, just in front of the card), s, ry, rz, down 0..1, show })   0.19 wide at s 1
//        mouth height above ground, standing at size 1: about 0.6 (jim), 0.69 (officeworker)
//   snowPuff(K, { n })              .set({ pos, f0, f, s, show })                                lives 22 f from f0
const PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a || 1e-9)); return k * k * (3 - 2 * k); };
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function place(g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true } = {}) { g.visible = show && s > 0.004; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); }

function tools(K) {
  const T = K.T;
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
  const texOf = (c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const tex = (w, h, draw) => { const c = cv(w, h); draw(c.getContext('2d'), c.width, c.height); return texOf(c); };
  const lam = (color, e = 0.28, o = {}) => new T.MeshLambertMaterial({ color, emissive: new T.Color(color), emissiveIntensity: e, ...o });
  const basic = (color, o = {}) => new T.MeshBasicMaterial({ color, ...o });
  const mesh = (par, geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (!mat.isMeshBasicMaterial) m.castShadow = m.receiveShadow = true; par.add(m); return m; };
  const box = (par, w, h, d, x, y, z, m) => mesh(par, new T.BoxGeometry(w, h, d), typeof m === 'string' ? lam(m) : m, x, y, z);
  const cyl = (par, rt, rb, h, x, y, z, m, seg = 16) => mesh(par, new T.CylinderGeometry(rt, rb, h, seg), typeof m === 'string' ? lam(m) : m, x, y, z);
  const group = (par = K.stage) => { const g = new T.Group(); par.add(g); return g; };
  const radial = () => tex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [0.25, 0.55], [0.6, 0.14], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const sprite = (par, map, color) => { const s = new T.Sprite(new T.SpriteMaterial({ map, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); par.add(s); return s; };
  return { T, cv, texOf, tex, lam, basic, mesh, box, cyl, group, radial, sprite };
}

// ==== the shadow on the wall =============================================================================================================
const SH = '#1c0f0a';   // warm near-black
/** round-ended tapered limb from p (radius r) to q (radius s), canvas units */
function capsule(x, [ax, ay], [bx, by], r, s) {
  const d = Math.hypot(bx - ax, by - ay);
  x.beginPath(); x.arc(ax, ay, r, 0, 2 * PI); x.fill(); x.beginPath(); x.arc(bx, by, s, 0, 2 * PI); x.fill();
  if (d <= Math.abs(r - s)) return;
  const a = Math.atan2(by - ay, bx - ax), o = Math.acos((r - s) / d);
  x.beginPath(); x.moveTo(ax + r * Math.cos(a + o), ay + r * Math.sin(a + o)); x.lineTo(bx + s * Math.cos(a + o), by + s * Math.sin(a + o));
  x.lineTo(bx + s * Math.cos(a - o), by + s * Math.sin(a - o)); x.lineTo(ax + r * Math.cos(a - o), ay + r * Math.sin(a - o)); x.closePath(); x.fill();
}
/** the boy, metres, y up, feet on 0: the cast's own chibi build, always straight, facing the room, never a profile (user's PM 2026-12-22). [before; after the chain is off: a little taller, arms a little wider] */
const BOY = { head: [[0, 1.2], [0, 1.23]], neck: [[0, 0.86], [0, 0.88]], elN: [[0.29, 0.68], [0.32, 0.7]], wrN: [[0.42, 0.6], [0.47, 0.62]], elF: [[-0.29, 0.68], [-0.32, 0.7]], wrF: [[-0.4, 0.54], [-0.46, 0.58]] };
const joints = (k) => Object.fromEntries(Object.entries(BOY).map(([n, [a, b]]) => [n, [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]]));
/** outline of a chibi body: trapezoid with round corners from the shoulders to the hem */
const chibiBody = (x, pt, u, top, hem, y1, y0) => { x.beginPath(); [[-top, y1], [top, y1], [hem, y0], [-hem, y0]].forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...pt(...q))); x.closePath(); x.fill(); x.lineWidth = 0.07 * u; x.stroke(); };
/** draws the boy (big round head, short hair, small body, thin legs with a gap); P maps metres to canvas px, u = px per metre */
function drawBoy(x, J, k, P, u) {
  const dot = ([a, b], r) => { const [X, Y] = P([a, b]); x.beginPath(); x.arc(X, Y, r * u, 0, 2 * PI); x.fill(); }, C = (a, b, r, s) => capsule(x, P(a), P(b), r * u, s * u), [hx, hy] = J.head;
  for (const s of [-1, 1]) { C([s * 0.095, 0.42], [s * 0.095, 0.035], 0.03, 0.03); C([s * 0.095, 0.035], [s * 0.14, 0.03], 0.034, 0.03); }
  chibiBody(x, (a, b) => P([a, b]), u, 0.13, 0.175, J.neck[1] - 0.05, 0.42);
  for (const q of ['N', 'F']) { const s = q === 'N' ? 1 : -1; C([s * 0.14, J.neck[1] - 0.07], J[`el${q}`], 0.036, 0.032); C(J[`el${q}`], J[`wr${q}`], 0.032, 0.032); dot(J[`wr${q}`], 0.045); }
  C(J.neck, J.head, 0.07, 0.08); x.save(); const [X, Y] = P(J.head); x.beginPath(); x.ellipse(X, Y, 0.33 * u, 0.31 * u, 0, 0, 2 * PI); x.fill(); x.restore();
  for (let i = 0; i < 11; i++) { const a = 0.18 + i * (PI - 0.36) / 10; dot([hx + 0.305 * Math.cos(a), hy + 0.29 * Math.sin(a)], 0.058); }   // short curls, even on both sides
  for (const s of [-1, 1]) dot([hx + s * 0.325, hy - 0.05], 0.055);   // ears
}
/** standing person facing the room, height H (metres), feet at [bx, by]: same chibi build, hands out to the chain */
function drawPerson(x, P, u, bx, by, H, kind, v) {
  const p = (dx, dy) => P([bx + dx * H, by + dy * H]), C = (a, b, r, s) => capsule(x, p(...a), p(...b), r * H * u, s * H * u), dot = (a, b, r) => C([a, b], [a, b], r, r);
  const child = kind === 'child', hr = child ? 0.215 : 0.185, hy = 1 - hr, sh = hy - hr + 0.01, girl = child && v > 0.5, dress = kind === 'woman' || girl;
  C([0, sh - 0.03], [0, hy], 0.05, 0.05); dot(0, hy, hr); for (const s of [-1, 1]) dot(s * hr, hy - 0.03, 0.033);
  if (dress) chibiBody(x, p, H * u * 0.8, 0.075, 0.18, sh - 0.03, kind === 'woman' ? 0.14 : 0.24); else chibiBody(x, p, H * u * 0.8, 0.095, 0.115, sh - 0.03, 0.28);
  for (const s of [-1, 1]) { C([s * 0.06, 0.3], [s * 0.06, 0.03], 0.02, 0.02); C([s * 0.06, 0.025], [s * 0.095, 0.022], 0.023, 0.02); C([s * 0.09, sh - 0.05], [s * 0.17, sh - 0.13], 0.026, 0.023); C([s * 0.17, sh - 0.13], [s * 0.2, 0.36], 0.023, 0.023); dot(s * 0.2, 0.36, 0.03); }
  if (kind === 'woman') { for (let i = 0; i < 9; i++) { const a = -0.15 + i * (PI + 0.3) / 8; dot(1.04 * hr * Math.cos(a), hy + 0.015 + 1.04 * hr * Math.sin(a), 0.04); } }   // frilled bonnet, as crowdwoman
  else if (kind === 'man' && v > 0.6) { C([-0.23, hy + 0.09], [0.23, hy + 0.09], 0.016, 0.016); C([-0.07, hy + 0.15], [0.07, hy + 0.15], 0.075, 0.075); }   // brimmed hat
  else if (!girl) for (let i = 0; i < 9; i++) { const a = 0.2 + i * (PI - 0.4) / 8; dot(0.95 * hr * Math.cos(a), hy + 0.95 * hr * Math.sin(a), 0.034); }
}
/** one chain link at [px, py], angle a: i even = seen face on (a ring), odd = edge on (a bar) */
function link(x, [px, py], a, i, len, wid, lw) {
  x.save(); x.translate(px, py); x.rotate(a); x.lineCap = 'round';
  if (i % 2) { x.lineWidth = lw * 1.3; x.beginPath(); x.moveTo(-len * 0.42, 0); x.lineTo(len * 0.42, 0); x.stroke(); }
  else { x.lineWidth = lw; x.beginPath(); x.ellipse(0, 0, len / 2, wid / 2, 0, 0, 2 * PI); x.stroke(); }
  x.restore();
}
/** people of the `many` state: rows from the front (0) up. Metres. */
function crowd(w, h) {
  const R = [], u = h / 2.6;
  [[0.04, 0.92, 0.8], [0.8, 0.84, 0.66], [1.54, 0.76, 0.52]].forEach(([base, H, alpha], r) => {
    const step = 0.385 * u, n = Math.floor((w - 0.2) / step), ox = r % 2 ? step / 2 : 0, list = [];
    for (let i = -Math.ceil(n / 2); i <= Math.ceil(n / 2); i++) {
      const bx = i * step + ox; if (Math.abs(bx) > w / 2 - 0.17) continue;
      if (r === 0 && i === 0) { list.push({ bx: 0, boy: true }); continue; }
      const q = hash(r * 41.3 + i * 7.7), kind = Math.abs(i + r) % 3 === 0 ? 'man' : Math.abs(i + r) % 3 === 1 ? 'woman' : q > 0.35 ? 'child' : 'man';
      list.push({ bx: bx + (hash(i * 3.1 + r) - 0.5) * 0.02, kind, H: H * u * (kind === 'child' ? 0.68 : kind === 'woman' ? 0.93 : 1) * (0.95 + 0.08 * hash(i + r * 9)), v: hash(i * 5.3 + r * 2.9) });
    }
    R.push({ base: base * u, H: H * u, alpha, list });
  });
  return R;
}
export function shadowWall(K, { w = 4, h = 2.6 } = {}) {
  const Q = tools(K), { T, cv, texOf, mesh, group } = Q, g = group(), U = Math.min(420, 1800 / w);
  const main = cv(w * U, h * U), off = cv(w * U, h * U), m = main.getContext('2d'), o = off.getContext('2d'), tex = texOf(main);
  const geo = new T.PlaneGeometry(w, h); geo.translate(0, h / 2, 0);
  const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }), pl = mesh(g, geo, mat, 0, 0, 0.012); pl.renderOrder = 2;
  const P = ([x, y]) => [main.width / 2 + x * U, main.height - y * U], rows = crowd(w, h), k0 = h / 2.6;
  /** draw solid shapes off screen, then lay them on the wall once, soft, so overlaps never darken */
  const layer = (alpha, blur, fn, halo = 0.3) => {
    if (alpha <= 0.004) return; o.clearRect(0, 0, off.width, off.height); o.fillStyle = o.strokeStyle = SH; o.lineJoin = 'round'; fn(o);
    if (halo > 0) { m.filter = `blur(${blur * U * 3.6}px)`; m.globalAlpha = alpha * halo; m.drawImage(off, 0, 0); }
    m.filter = `blur(${blur * U}px)`; m.globalAlpha = alpha; m.drawImage(off, 0, 0); m.filter = 'none'; m.globalAlpha = 1;
  };
  function draw(chain, broken, stand, many) {
    m.clearRect(0, 0, main.width, main.height);
    // the boy: large and alone, then he takes his place in the front row
    const t = ss(0, 0.55, many), J = joints(stand), sc = lerp(1, 0.49, t) * k0, by = lerp(0.04 * k0, rows[0].base, t), bx = 0;
    const BP = ([x, y]) => P([bx + x * sc, by + (y - 0.01) * sc]), bu = U * sc;
    layer(lerp(0.8, rows[0].alpha, t), lerp(0.014, 0.008, t), (x) => drawBoy(x, J, stand, BP, bu));
    // the chain at his near wrist
    if (chain > 0.01 && broken < 0.999 && many < 0.3) {
      const W = J.wrN, A = [0.7, 0.07], c = [(W[0] + A[0]) / 2 - 0.04, Math.min(W[1], A[1]) - 0.02], N = 7, mid = 3, fade = chain * (1 - ss(0, 0.3, many));
      const at = (s) => [0, 1].map((i) => (1 - s) * (1 - s) * A[i] + 2 * s * (1 - s) * c[i] + s * s * W[i]);
      const ang = (s) => { const [ax, ay] = BP(at(Math.max(0, s - 0.04))), [cx, cy] = BP(at(Math.min(1, s + 0.04))); return Math.atan2(cy - ay, cx - ax); };
      const L = 0.135 * bu, Wd = 0.09 * bu, lw = 0.028 * bu, b = broken;
      // lower part: drops slack to the floor, then fades
      layer(0.86 * fade * (1 - ss(0.62, 0.95, b)), 0.004, (x) => {
        x.lineWidth = lw * 1.2; x.beginPath(); const [ax, ay] = BP(A); x.arc(ax, ay, 0.075 * bu, PI, 2 * PI); x.stroke(); capsule(x, BP([A[0] - 0.13, 0.035]), BP([A[0] + 0.13, 0.035]), 0.03 * bu, 0.03 * bu);
        for (let i = 0; i < mid; i++) { const s = (i + 0.7) / (N + 0.4), p = at(s), q = ss(0.02, 0.45, b); link(x, BP([p[0] + 0.1 * q * (i / mid), lerp(p[1], 0.08, q)]), ang(s) * (1 - q), i, L, Wd, lw); }
      }, 0.18);
      // upper part and cuff: slip off the wrist and fall
      const fall = Math.max(0, b - 0.18);
      layer(0.86 * fade * (1 - ss(0.45, 0.82, b)), 0.004, (x) => {
        const move = ([a, c2], i) => BP([a - 0.16 * fall - 0.04 * ss(0, 0.15, b) * (i < N), Math.max(0.08, c2 - 1.5 * fall * fall - 0.05 * ss(0, 0.15, b))]);
        for (let i = mid + 2; i < N; i++) { const s = (i + 0.7) / (N + 0.4); link(x, move(at(s), i), ang(s) + fall * 1.6, i, L, Wd, lw); }
        const [ex, ey] = J.elN, a = Math.atan2(BP(W)[1] - BP([ex, ey])[1], BP(W)[0] - BP([ex, ey])[0]) + PI / 2 + fall * 2.2, [px, py] = move(W, N);
        x.save(); x.translate(px, py); x.rotate(a); x.lineCap = 'round';
        if (b < 0.1) { x.lineWidth = 0.075 * bu; x.beginPath(); x.moveTo(-0.045 * bu, 0); x.lineTo(0.045 * bu, 0); x.stroke(); }
        else { x.lineWidth = 0.034 * bu; x.beginPath(); x.arc(0, 0, 0.062 * bu, 0.35 * PI * ss(0.1, 0.3, b), 2 * PI - 0.35 * PI * ss(0.1, 0.3, b)); x.stroke(); }
        x.restore();
      }, 0.18);
      // the two middle links: thrown apart, falling, fading; short strokes at the break
      layer(0.86 * fade * (1 - ss(0.5, 0.98, b)), 0.004, (x) => {
        for (let j = 0; j < 2; j++) { const s = (mid + j + 0.7) / (N + 0.4), p = at(s), dir = j ? -1 : 1; link(x, BP([p[0] + dir * (0.09 * ss(0, 0.2, b) + 0.22 * b), Math.max(0.07, p[1] + 0.34 * b - 1.15 * b * b + 0.03 * j)]), ang(s) + dir * b * 4.2, mid + j, L, Wd, lw); }
      }, 0.18);
      layer(0.8 * fade * ss(0.01, 0.08, b) * (1 - ss(0.3, 0.6, b)), 0.004, (x) => {
        const p = at((mid + 1.2) / (N + 0.4)); x.lineWidth = 0.022 * bu; x.lineCap = 'round';
        for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.35, r0 = 0.13 + 0.08 * b, r1 = r0 + 0.07 + 0.04 * (i % 2); x.beginPath(); x.moveTo(...BP([p[0] + r0 * Math.cos(a), p[1] + r0 * Math.sin(a)])); x.lineTo(...BP([p[0] + r1 * Math.cos(a), p[1] + r1 * Math.sin(a)])); x.stroke(); }
      }, 0);
    }
    if (many <= 0.001) return;
    // rows of people, coming out from the middle and from the front to the back
    const when = (r, bxx) => 0.12 + 0.42 * (Math.abs(bxx) / (w / 2)) + 0.1 * r, show = (r, q) => ss(when(r, q.bx), when(r, q.bx) + 0.22, many);
    rows.forEach((R, r) => { for (let step = 0; step < 4; step++) {   // drawn in four fade groups
      const group2 = R.list.filter((q) => !q.boy && Math.min(3, Math.floor(Math.abs(q.bx) / (w / 2) * 4)) === step); if (!group2.length) continue;
      const a = show(r, group2[0]); layer(R.alpha * a, 0.009, (x) => group2.forEach((q) => drawPerson(x, P, U, q.bx, R.base - (1 - a) * 0.08, q.H, q.kind, q.v)), 0.2);
    } });
    // one thin chain from hand to hand, along each row and up at its end
    const pts = [];
    rows.forEach((R, r) => {
      const list = r % 2 ? [...R.list].reverse() : R.list, y = (q) => R.base + (q.boy ? 0.34 * R.H : 0.36 * q.H);
      list.forEach((q, i) => { if (i) { const p = list[i - 1], a = [p.bx, y(p)], b = [q.bx, y(q)]; for (let s = 0; s < 1; s += 0.125) pts.push([lerp(a[0], b[0], s), lerp(a[1], b[1], s) - 0.085 * R.H * Math.sin(s * PI)]); } });
      if (r < rows.length - 1) { const q = list[list.length - 1], N = rows[r + 1], nl = (r + 1) % 2 ? [...N.list].reverse() : N.list, a = [q.bx, y(q)], b = [nl[0].bx, N.base + 0.36 * nl[0].H], side = r % 2 ? -1 : 1;
        for (let s = 0; s < 1; s += 0.06) pts.push([lerp(a[0], b[0], s) + side * 0.16 * Math.sin(s * PI), lerp(a[1], b[1], s)]); }
    });
    const reach = ss(0.45, 1, many) * (pts.length - 1);
    layer(0.82 * ss(0.4, 0.6, many), 0.003, (x) => {
      let acc = 0, i = 0; const L = 0.074 * U * k0;
      for (let j = 1; j <= reach; j++) { const a = P(pts[j - 1]), b = P(pts[j]), d = Math.hypot(b[0] - a[0], b[1] - a[1]); acc += d;
        while (acc >= L * 0.74) { acc -= L * 0.74; const s = 1 - acc / Math.max(d, 1e-6); link(x, [lerp(a[0], b[0], s), lerp(a[1], b[1], s)], Math.atan2(b[1] - a[1], b[0] - a[0]), i++, L, L * 0.66, L * 0.2); } }
    }, 0);
  }
  let key = '';
  return { obj: g, set(q = {}) {
    place(g, q); const { k = 1, chain = 0, broken = 0, stand = 0, many = 0, f = 0 } = q;
    const v = [clamp(chain), clamp(broken), clamp(stand), clamp(many)], id = v.map((n) => n.toFixed(3)).join();
    if (id !== key) { key = id; draw(...v); tex.needsUpdate = true; }
    mat.opacity = clamp(k); pl.visible = k > 0.004;
    pl.scale.set(1 + 0.004 * Math.sin(f * 0.23) + 0.002 * Math.sin(f * 0.61), 1 + 0.005 * Math.sin(f * 0.31 + 1), 1);   // the lamp flame breathes
    return this;
  } };
}

// ==== paper, pen and lamp ===============================================================================================================
export function paperDesk(K) {
  const Q = tools(K), { T, tex, lam, basic, mesh, box, cyl, group, radial, sprite } = Q, g = group(), soft = radial();
  const WOOD = ['#6b4126', '#5e3820', '#74482b', '#65391f', '#7a4d2e'];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const len = 1.3 / 3, off = (i % 2) * 0.17; const x0 = -0.65 + j * len + (j ? off - 0.085 : 0), x1 = j === 2 ? 0.65 : -0.65 + (j + 1) * len + off - 0.085;
    box(g, x1 - x0 - 0.006, 0.07, 1.0 / 6 - 0.006, (x0 + x1) / 2, -0.035 - 0.004 * hash(i * 3 + j), -0.5 + (i + 0.5) / 6, lam(WOOD[(i * 2 + j) % 5], 0.3)); }
  box(g, 1.34, 0.05, 1.04, 0, -0.1, 0, '#3f2615');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.08, 0.6, 0.08, sx * 0.58, -0.42, sz * 0.43, '#3f2615');
  // the paper: heading flourish and plain wavy ink strokes, never letters; one empty line at the foot
  const PW = 0.6, PH = 0.78;
  const map = tex(1200, 1560, (x, W, H) => {
    const gr = x.createRadialGradient(W * 0.3, H * 0.25, 100, W * 0.5, H * 0.5, H * 0.8); gr.addColorStop(0, '#fdf3d8'); gr.addColorStop(1, '#d9c296'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(120,85,40,${0.03 + 0.05 * hash(i)})`; x.fillRect(hash(i * 3.3) * W, hash(i * 7.1) * H, 3 + 6 * hash(i * 2), 2); }
    x.strokeStyle = '#2a170c'; x.lineCap = x.lineJoin = 'round';
    const stroke = (X, Y, L, amp, lw, ph) => { x.lineWidth = lw; x.beginPath(); for (let t = 0; t <= 1.001; t += 0.02) { const px = X + L * t, py = Y + amp * Math.sin(t * L * 0.075 + ph) * Math.sin(t * L * 0.021 + ph * 3); t ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); };
    const row = (Y, x0, x1, lw, amp, seed) => { let X = x0, i = 0; while (X < x1 - 40) { let L = 70 + 190 * hash(seed + i * 5.7); if (x1 - X - L < 90) L = x1 - X; stroke(X, Y, L, amp, lw, seed + i); X += L + 34; i++; } };
    row(150, 250, 950, 24, 17, 3); row(232, 400, 800, 15, 10, 9);
    for (let r = 0; r < 12; r++) row(350 + r * 66, r % 6 === 0 ? 210 : 110, r % 6 === 5 ? 720 : 1090, 10, 9, 20 + r * 13);
    x.lineWidth = 9; x.beginPath(); x.moveTo(300, 1372); x.lineTo(1010, 1372); x.stroke();
    x.lineWidth = 7; for (const [a, b] of [[300, 1336], [1010, 1336]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(a, 1372); x.stroke(); }
    row(1450, 500, 820, 8, 6, 77);
  });
  const paper = mesh(g, new T.PlaneGeometry(PW, PH), basic('#e9e4da', { map }), 0, 0.012, 0); paper.rotation.x = -PI / 2;
  box(g, PW + 0.012, 0.008, PH + 0.012, 0, 0.005, 0, '#b89c6c');
  const SIGN = [0.02, 0.012, 0.29];
  const halo = mesh(g, new T.PlaneGeometry(0.62, 0.22), basic('#ffb43c', { map: soft, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.2 }), SIGN[0], 0.015, SIGN[2]); halo.rotation.x = -PI / 2;
  // ink well
  cyl(g, 0.055, 0.075, 0.085, 0.41, 0.043, 0.12, lam('#1d2a3c', 0.4)); cyl(g, 0.034, 0.038, 0.035, 0.41, 0.102, 0.12, lam('#c9973f', 0.35)); cyl(g, 0.022, 0.022, 0.004, 0.41, 0.121, 0.12, basic('#0d0806'));
  // oil lamp
  const L = [-0.41, 0, -0.3], brass = lam('#c08f3a', 0.3);
  cyl(g, 0.09, 0.105, 0.035, L[0], 0.018, L[2], brass); cyl(g, 0.028, 0.045, 0.1, L[0], 0.085, L[2], brass); cyl(g, 0.085, 0.055, 0.075, L[0], 0.17, L[2], brass); cyl(g, 0.045, 0.06, 0.03, L[0], 0.222, L[2], brass);
  const flame = mesh(g, new T.SphereGeometry(0.03, 12, 10), basic('#ffb22e'), L[0], 0.285, L[2]); flame.scale.y = 1.8;
  mesh(g, new T.CylinderGeometry(0.048, 0.062, 0.2, 18, 1, true), basic('#ffe9b0', { transparent: true, opacity: 0.09, side: T.DoubleSide, depthWrite: false }), L[0], 0.335, L[2]);
  const sp = sprite(g, soft, '#ff9c2e'); sp.position.set(L[0], 0.29, L[2] + 0.02); sp.scale.set(0.46, 0.46, 1);
  const pool = mesh(g, new T.PlaneGeometry(1.2, 1.0), basic('#ffac48', { map: soft, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.16 }), -0.2, 0.017, -0.05); pool.rotation.x = -PI / 2;
  const light = new T.PointLight('#ffb45a', 0.7, 3, 1.6); light.position.set(L[0] + 0.05, 0.45, L[2] + 0.1); g.add(light);
  // dip pen: origin = nib tip, the holder rises up and to the right
  const pen = group(g), stick = group(pen); pen.scale.setScalar(0.86);
  cyl(stick, 0.001, 0.014, 0.055, 0, 0.0275, 0, lam('#d9b35a', 0.45), 8); cyl(stick, 0.017, 0.017, 0.045, 0, 0.076, 0, brass, 12); cyl(stick, 0.019, 0.016, 0.1, 0, 0.148, 0, lam('#141214', 0.3), 12);
  cyl(stick, 0.01, 0.019, 0.3, 0, 0.348, 0, lam('#8a2c22', 0.34), 12); cyl(stick, 0.012, 0.012, 0.018, 0, 0.505, 0, brass, 10);
  stick.rotation.set(-0.35, 0, -0.75, 'YXZ');
  const shade = mesh(g, new T.PlaneGeometry(0.2, 0.05), basic('#1a0d05', { map: soft, transparent: true, depthWrite: false, opacity: 0.6 }), 0, 0.019, 0); shade.renderOrder = 3; shade.rotation.x = -PI / 2;
  return { obj: g, signAt: SIGN, set(q = {}) {
    place(g, q); const { f = 0, hover = 1 } = q, fl = 1 + 0.06 * Math.sin(f * 0.41) + 0.035 * Math.sin(f * 1.07);
    const y = 0.016 + 0.19 * clamp(hover) + 0.008 * Math.sin(f * 0.13) * clamp(hover), x = SIGN[0] + 0.05 + 0.012 * Math.sin(f * 0.09);
    pen.position.set(x, y, SIGN[2] - 0.005); shade.position.set(x + 0.05, 0.019, SIGN[2] + 0.005); shade.scale.setScalar(1 + clamp(hover) * 0.5); shade.material.opacity = 0.9 - 0.45 * clamp(hover);
    flame.scale.y = 1.8 * fl; sp.material.opacity = 0.4 * fl; light.intensity = 0.7 * fl; return this;
  } };
}

// ==== word boards ========================================================================================================================
const FONT = (px, wt = 900) => `${wt} ${px}px Arial`;
/** fit lines into w x h canvas px; returns the font size */
function fitSize(x, lines, w, h, wt) { let fs = (h / lines.length) * 0.82; x.font = FONT(fs, wt); const mw = Math.max(1, ...lines.map((l) => x.measureText(l).width)); if (mw > w) fs *= w / mw; return fs; }
function board(Q, parent, w, h, map, back) {
  const { T, basic, mesh, box, lam } = Q;
  box(parent, w, h, 0.028, 0, 0, -0.016, lam(back, 0.35));
  for (const [bw, bh, x, y] of [[w + 0.03, 0.022, 0, h / 2], [w + 0.03, 0.022, 0, -h / 2], [0.022, h, -w / 2, 0], [0.022, h, w / 2, 0]]) box(parent, bw, bh, 0.045, x, y, -0.008, lam('#5a3a20', 0.3));
  return mesh(parent, new T.PlaneGeometry(w - 0.012, h - 0.012), basic('#e6e6e6', { map, toneMapped: false }), 0, 0, 0.0005);
}
export function plate(K, { text = 'TEXT', w = 0.7, h = 0.26, dark = true } = {}) {
  const Q = tools(K), { tex, group } = Q, g = group(), inner = group(g), cache = {}, bg = dark ? '#171019' : '#f6ecd2', ink = dark ? '#fff1cf' : '#1d120b', rim = dark ? '#e0a53a' : '#5a3a20';
  const PX = Math.min(1600 / w, 1600);
  const mk = (t) => cache[t] ?? (cache[t] = tex(w * PX, h * PX, (x, W, H) => {
    x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = rim; x.lineWidth = H * 0.035; x.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H * 0.86);
    const mw = W - H * 0.34, mh = H * 0.8; let lines = String(t).split('\n'), fs = fitSize(x, lines, mw, mh);
    const words = lines.length === 1 ? lines[0].split(' ') : [];
    for (let i = 1; i < words.length; i++) { const two = [words.slice(0, i).join(' '), words.slice(i).join(' ')], s = fitSize(x, two, mw, mh); if (s > fs * 1.08) { fs = s; lines = two; } }
    x.font = FONT(fs); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
    lines.forEach((l, i) => x.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * fs * 1.08 + fs * 0.05));
  }));
  const face = board(Q, inner, w, h, mk(text), bg);
  return { obj: g, set(q = {}) { place(g, q); if (q.text !== undefined) face.material.map = mk(q.text); return this; } };
}
export function verseBoard(K, { w = 0.9, h = 0.66 } = {}) {
  const Q = tools(K), { cv, texOf, group } = Q, g = group(), c = cv(1800, (1800 * h) / w), x = c.getContext('2d'), tex = texOf(c);
  const INK = [34, 20, 12], GOLD = [160, 90, 6], LINES = [[['\u201CWeeping may stay', 0]], [['for the night,', 0]], [['but ', 0], ['joy comes', 1]], [['in the morning.', 1], ['\u201D', 0]]];
  let key = null;
  const draw = (joy) => {
    const W = c.width, H = c.height, col = `rgb(${INK.map((v, i) => Math.round(lerp(v, GOLD[i], joy))).join()})`;
    x.fillStyle = '#f7ecd0'; x.fillRect(0, 0, W, H); x.strokeStyle = '#7a5530'; x.lineWidth = 10; x.strokeRect(44, 44, W - 88, H - 88);
    const plain = LINES.map((l) => l.map((s) => s[0]).join('')), fs = fitSize(x, plain, W - 170, H * 0.68), lh = fs * 1.14, rs = fs * 0.78, top = (H - (LINES.length * lh + rs * 1.5)) / 2 + lh / 2;
    x.font = FONT(fs); x.textBaseline = 'middle'; x.textAlign = 'left';
    LINES.forEach((parts, i) => { let X = W / 2 - x.measureText(plain[i]).width / 2; const Y = top + i * lh;
      for (const [s, gold] of parts) { const tw = x.measureText(s).width;
        if (gold && joy > 0.01) { x.fillStyle = `rgba(255,196,60,${0.34 * joy})`; x.fillRect(X - 8, Y - fs * 0.5, tw + 16, fs * 1.04); }
        x.fillStyle = gold ? col : `rgb(${INK.join()})`; x.fillText(s, X, Y); X += tw; } });
    x.textAlign = 'center'; x.font = FONT(rs, 700); x.fillStyle = '#5a3816'; x.fillText('Psalm 30:5', W / 2, top + (LINES.length - 0.5) * lh + rs * 0.85);
    tex.needsUpdate = true;
  };
  draw(0); key = '0.000'; board(Q, g, w, h, tex, '#efe2c0');
  return { obj: g, set(q = {}) { place(g, q); const j = clamp(q.joy ?? 0), id = j.toFixed(3); if (id !== key) { key = id; draw(j); } return this; } };
}

// ==== hats ===============================================================================================================================
export function hats(K, { n = 14, size = 0.22 } = {}) {
  const Q = tools(K), { T, mesh, box, cyl, group } = Q, lam = (c, e = 0.8, o) => Q.lam(c, e, o), all = group(), list = [];
  for (let i = 0; i < n; i++) {
    const g = group(all), type = ['top', 'cap', 'bonnet'][i % 3], R = size / 2;
    if (type === 'top') { const c = lam(['#453a48', '#5a4636', '#4a4e68'][i % 2 + (i % 5 === 0)]); cyl(g, R, R, size * 0.07, 0, 0, 0, c, 20); cyl(g, R * 0.66, R * 0.58, size * 0.72, 0, size * 0.38, 0, c, 20); cyl(g, R * 0.62, R * 0.61, size * 0.13, 0, size * 0.12, 0, lam('#8a2c2c'), 20); }
    else if (type === 'cap') { const c = lam(['#6b5640', '#70788c', '#8a5634'][(i / 3 | 0) % 3]); cyl(g, R * 0.62, R * 0.6, size * 0.2, 0, size * 0.09, 0, c, 18); cyl(g, R * 0.86, R * 0.7, size * 0.13, 0, size * 0.24, -R * 0.06, c, 18); box(g, size * 0.52, size * 0.045, size * 0.3, 0, size * 0.01, R * 0.74, lam('#2c211b')); box(g, size * 0.6, size * 0.06, size * 0.05, 0, size * 0.05, R * 0.6, lam('#c9973f')); }
    else { const c = lam(['#8fa9d8', '#dcb982', '#c2788e', '#9db57f'][(i / 3 | 0) % 4]), cream = lam('#f4ead6', 0.8, { side: T.DoubleSide });
      mesh(g, new T.SphereGeometry(R * 0.66, 18, 10, 0, 2 * PI, 0, PI / 2), c, 0, size * 0.02, -R * 0.06);                       // crown
      cyl(g, R * 0.98, R * 0.98, size * 0.05, 0, 0, R * 0.06, c, 24);                                                             // round brim, a little to the front
      const frill = mesh(g, new T.TorusGeometry(R * 0.98, size * 0.045, 8, 28), cream, 0, 0, R * 0.06); frill.rotation.x = PI / 2;
      cyl(g, R * 0.68, R * 0.68, size * 0.09, 0, size * 0.07, -R * 0.06, lam('#b03a4a'), 20);                                     // ribbon band and two tails
      for (const s of [-1, 1]) { const r = box(g, size * 0.12, size * 0.46, size * 0.03, s * R * 0.72, -size * 0.22, -R * 0.2, lam('#b03a4a')); r.rotation.z = s * 0.3; } }
    g.visible = false; list.push(g);
  }
  return { obj: all, set({ f = 0, f0 = 0, from, show = true } = {}) {
    all.visible = show;
    list.forEach((g, i) => {
      const t = (f - f0) / 30 - 0.22 * hash(i * 3.7), p = from?.length ? from[i % from.length] : [(i / Math.max(1, n - 1) - 0.5) * 2.2, 0.2, -0.3 * hash(i * 9)];
      const vy = 2.5 + 1.1 * hash(i * 5.1), y = vy * t - 0.5 * 4.6 * t * t; g.visible = t >= 0 && y > -0.5; if (!g.visible) return;
      g.position.set(p[0] + (hash(i * 7.3) - 0.5) * 1.3 * t, p[1] + y, p[2] + (hash(i * 11.9) - 0.5) * 0.35 * t);
      const spin = (i % 2 ? -1 : 1) * (2.5 + 4 * hash(i * 2.3)) * t;
      g.rotation.set(0.25 + 0.5 * Math.sin(spin + i), spin * 0.7, (hash(i * 13) - 0.5) * 0.8 + spin);
    });
    return this;
  } };
}

// ==== light ==============================================================================================================================
export function glow(K) {
  const Q = tools(K), { T, group, radial, sprite } = Q, g = group(), map = radial(), outer = sprite(g, map, '#ffae2c'), inner = sprite(g, map, '#ffe39a');
  outer.scale.set(1.5, 1.8, 1); inner.scale.set(0.62, 0.8, 1); const light = new T.PointLight('#ffc45a', 0, 3.5, 1.5); light.position.z = 0.2; g.add(light);
  return { obj: g, set(q = {}) { place(g, q); const k = clamp(q.k ?? 1); outer.material.opacity = 0.62 * k; inner.material.opacity = 0.75 * k; light.intensity = 2.2 * k; return this; } };
}
export function lanternLight(K) {
  const Q = tools(K), { T, lam, basic, mesh, box, group, radial, sprite } = Q, g = group(), iron = lam('#3a2c22', 0.3);
  box(g, 0.11, 0.022, 0.11, 0, -0.075, 0, iron); box(g, 0.12, 0.028, 0.12, 0, 0.075, 0, iron); box(g, 0.06, 0.025, 0.06, 0, 0.1, 0, iron);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.012, 0.14, 0.012, sx * 0.045, 0, sz * 0.045, iron);
  const ring = mesh(g, new T.TorusGeometry(0.035, 0.007, 6, 16), iron, 0, 0.14, 0);
  const flame = mesh(g, new T.SphereGeometry(0.024, 10, 8), basic('#ffe8a0'), 0, -0.02, 0); flame.scale.y = 1.6;
  mesh(g, new T.BoxGeometry(0.085, 0.125, 0.085), basic('#ffcf6a', { transparent: true, opacity: 0.32, depthWrite: false }), 0, 0, 0);
  const sp = sprite(g, radial(), '#ffa838'), light = new T.PointLight('#ffb050', 0, 2.6, 1.6); sp.scale.set(0.6, 0.6, 1); light.position.z = 0.1; g.add(light); ring.castShadow = false;
  return { obj: g, set(q = {}) { place(g, q); const f = q.f ?? 0, on = q.f0 === undefined ? 1 : clamp((f - q.f0) / 8), k = clamp(q.k ?? 1) * on, fl = 1 + 0.07 * Math.sin(f * 0.47) + 0.04 * Math.sin(f * 1.21);
    flame.visible = k > 0.02; flame.scale.y = 1.6 * fl; sp.material.opacity = 0.7 * k * fl; light.intensity = 1.3 * k * fl; return this; } };
}

// ==== the doctor's mask ===================================================================================================================
export function mask(K) {
  const Q = tools(K), { T, tex, basic, mesh, group } = Q, g = group(), inner = group(g), W = 0.3, H = 0.17;
  const body = (x) => { x.beginPath(); x.moveTo(130, 82); x.quadraticCurveTo(320, 38, 510, 82); x.lineTo(502, 230); x.quadraticCurveTo(420, 320, 320, 326); x.quadraticCurveTo(220, 320, 138, 230); x.closePath(); };
  const map = tex(640, 364, (x) => {
    x.lineCap = x.lineJoin = 'round';
    for (const [w, col] of [[26, '#241008'], [11, '#f4f7fb']]) { x.strokeStyle = col; x.lineWidth = w; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(320 + s * 186, 96); x.bezierCurveTo(320 + s * 320, 60, 320 + s * 320, 260, 320 + s * 176, 226); x.stroke(); } }
    body(x); x.fillStyle = '#6fbfe8'; x.fill(); x.save(); body(x); x.clip();
    for (const y of [138, 190, 242]) { x.fillStyle = 'rgba(225,245,255,.5)'; x.fillRect(100, y - 26, 440, 18); x.strokeStyle = '#3f8fbc'; x.lineWidth = 9; x.beginPath(); x.moveTo(110, y); x.quadraticCurveTo(320, y - 24, 530, y); x.stroke(); }
    x.restore(); body(x); x.strokeStyle = '#241008'; x.lineWidth = 15; x.stroke();
  });
  const m = mesh(inner, new T.PlaneGeometry(W, H), basic('#f4f4f4', { map, transparent: true, depthWrite: false, toneMapped: false }), 0, 0, 0); m.renderOrder = 40;
  return { obj: g, set(q = {}) { place(g, q); const d = ss(0, 1, q.down ?? 0); inner.position.set(0, -0.09 * d, 0.004 * d); inner.scale.set(1 - 0.12 * d, 1 - 0.38 * d, 1); return this; } };
}

// ==== snow ===============================================================================================================================
export function snowPuff(K, { n = 46 } = {}) {
  const Q = tools(K), { T, lam, mesh, group, radial } = Q, g = group(), geo = new T.IcosahedronGeometry(0.6, 0), white = lam('#dbe6fb', 0.34, { flatShading: true });
  const bits = Array.from({ length: n }, () => mesh(g, geo, white)), cloud = new T.Sprite(new T.SpriteMaterial({ map: radial(), color: '#b9cbe8', transparent: true, depthWrite: false })); g.add(cloud);
  return { obj: g, set(q = {}) {
    place(g, q); const { f = 0, f0 = 0 } = q, a = f - f0, t = a / 30, on = a >= 0 && a < 22; if (!on) g.visible = false;
    bits.forEach((m, i) => { const an = hash(i * 1.9) * 2 * PI, v = 0.25 + 0.75 * hash(i * 7.7), vy = 0.6 + 1.3 * hash(i * 3.3);
      m.position.set(Math.cos(an) * v * t, Math.max(0.01, vy * t - 2.8 * t * t), Math.sin(an) * v * t * 0.6); m.rotation.set(an + t * 5, an * 2, t * 4); m.scale.setScalar((0.014 + 0.03 * hash(i * 5)) * (1 - 0.75 * clamp(a / 22))); });
    cloud.position.set(0, 0.07 + 0.2 * t, 0); cloud.scale.set(0.25 + 1.0 * t, 0.16 + 0.5 * t, 1); cloud.material.opacity = 0.55 * (1 - clamp(a / 18));
    return this;
  } };
}

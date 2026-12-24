// @reel rock-tested-bible
// props-qumran-pages.mjs: the Isaiah scroll opening, the two pages that match, the whisper, the year bar and the word plates (shots s14-s19). Proof: reels/_set_qumran_pages_proof.
// Every builder is name(K, options) -> { obj, set({...}) }. set() is a pure function of its arguments: pass every key you need on every frame. Units: stage metres, origin = the prop's centre, front = +z.
//   openRoll(K, { w, h, cols })  .set({ pos, ry, rx, s, open 0..1, glow 0..1, f, show })   leather roll on two rollers; they run apart and the ink columns stay where they are. halfAt(open) = roller x
//   newPage(K, { w })            .set({ pos, ry, rx, rz, s, show })                        cream page, same strokes as the leather one except SLIPS
//   oldPage(K, { w })            .set(same)                                                the leather page alone (a cut of the scroll: its first two columns)
//   matchPages(K, {})            .set({ pos, s, slide 0..1, wobble 0..1, lift 0..1, gold 0..1 (default: follows slide), f, show })
//        slide: old page left, new page right -> laid on each other. gold: the matching lines light up from the top down. wobble: the SLIPS light up orange and sway (never vanish, never fixed). lift: one slip is lifted out as COLOR / COLOUR
//   whisper(K, {})               .set({ pos, s, k 0..1 (0 = gone into an ear), dir 1|-1, wobble 0..1, f, show })
//   yearBar(K, { w, from })      .set({ pos, k 0..1, label 0..1, show })                   gold bar that grows from its `from` end ('L' | 'R'), plate 1,000 YEARS on its middle
//   plate(K, 'isaiah' | 'hebrew' | 'years' | 'spelling', { w })  .set({ pos, ry, rx, s, lit 0..1, show })
// The strokes are plain wavy bars from one seed, on purpose: never letters of any script.
const PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = clamp((x - a) / (b - a || 1e-9)); return k * k * (3 - 2 * k); };
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const outBack = (k) => { const t = clamp(k) - 1; return 1 + 2.4 * t * t * t + 1.4 * t * t; };
export const SEED = 47, ROWS = 8, PAGE = { w: 0.55, h: 0.5 };   // the cream page; the leather page is a little larger all round
export const INK = { old: '#26120a', line: '#140904' }, COL = { leather: '#a8733f', cream: '#ddd2b8', gold: '#ffc23c', slip: '#e8480c' };

// ==== the strokes (pure data) ============================================================================================================================
/** one column: rows of bars { x, w (share of the column width), amp, n (waves), ph } */
export function column(c, seed = SEED) {
  const out = [];
  for (let r = 0; r < ROWS; r++) {
    const row = []; let x = 0, i = 0; const end = r === ROWS - 1 && c % 2 ? 0.55 : 0.9 + 0.1 * hash(seed + c * 31 + r * 7.3);
    while (x < end - 0.12) { const q = seed + c * 57.1 + r * 13.7 + i * 3.9; let w = 0.17 + 0.27 * hash(q); if (end - x - w < 0.25) w = end - x; row.push({ x, w, amp: w > 0.36 ? 0.06 : 0.012, n: w > 0.36 ? Math.round(w * 7) : 1, ph: hash(q + 4) * 6.28 }); x += w + 0.08; i++; }
    out.push(row);
  }
  return out;
}
/** the five places where the two pages differ: [column, row, bar, how the new page has it] */
export const SLIPS = [[0, 1, 1, { w: 0.55, amp: 0.012, n: 1 }], [0, 3, 0, { w: 1.3, amp: 0.012, n: 1 }], [1, 4, 1, { w: 1.6, amp: 0.012, n: 1 }], [0, 6, 1, { w: 0.5, amp: 0.012, n: 1 }], [1, 1, 0, { w: 1.12, amp: 0.012, n: 1 }]];
const isSlip = (c, r, i) => SLIPS.findIndex((s) => s[0] === c && s[1] === r && s[2] === i);
/** layout on the cream page, in shares of its width / height */
const LAY = { x: [0.085, 0.545], cw: 0.37, y0: 0.115, dy: 0.11, th: 0.026 };
const barAt = (c, r, b) => ({ x: LAY.x[c] + b.x * LAY.cw, y: LAY.y0 + r * LAY.dy, w: b.w * LAY.cw });
function bar(x, X, Y, W, H, b, color, th, lw = 1) {   // X, Y = left end, W = length, H = row pitch (px)
  x.strokeStyle = color; x.lineWidth = th * lw; x.lineCap = x.lineJoin = 'round'; x.beginPath(); const N = 26, a = th * 0.5;
  for (let i = 0; i <= N; i++) { const u = i / N, px = X + a + (W - 2 * a) * u, py = Y + b.amp * H * 1.5 * Math.sin(u * b.n * 2 * PI + b.ph); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
}

// ==== browser tools ======================================================================================================================================
function tools(K) {
  const T = K.T, tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); draw(c.getContext('2d'), c.width, c.height); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; return t; };
  const basic = (c, o = {}) => new T.MeshBasicMaterial({ color: c, fog: false, ...o }), lam = (c, e = 0.3, o = {}) => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e, fog: false, ...o });
  const mesh = (par, g, m, x = 0, y = 0, z = 0, ro = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.renderOrder = ro; par.add(o); return o; };
  const group = (par = K.stage) => { const g = new T.Group(); par.add(g); return g; };
  const soft = tex(256, 256, (x) => { const r = x.createRadialGradient(128, 128, 0, 128, 128, 128); for (const [p, c] of [[0, 1], [0.25, 0.55], [0.6, 0.13], [1, 0]]) r.addColorStop(p, `rgba(255,255,255,${c})`); x.fillStyle = r; x.fillRect(0, 0, 256, 256); });
  const glow = (par, w, h, c, x, y, z, ro = 2, map = soft) => mesh(par, new T.PlaneGeometry(w, h), basic(c, { map, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }), x, y, z, ro);
  return { T, tex, basic, lam, mesh, group, soft, glow, G: (w, h) => new T.PlaneGeometry(w, h) };
}
const place = (g, { pos, s = 1, rx = 0, ry = 0, rz = 0, show = true }) => { g.visible = show && s > 0.004; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(Math.max(0.001, s)); };

// ==== surfaces ===========================================================================================================================================
function hide(x, w, h, u, seed) {   // brown leather: worn patches, grain, darker rim. u = px per metre
  x.fillStyle = COL.leather; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) { const X = hash(i * 3.1 + seed) * w, Y = hash(i * 5.3 + seed) * h, r = (0.04 + 0.09 * hash(i * 2.2)) * u, g = x.createRadialGradient(X, Y, 0, X, Y, r); const c = i % 2 ? '78,40,14' : '226,172,104'; g.addColorStop(0, `rgba(${c},.2)`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); }
  for (let i = 0; i < (w * h) / 2600; i++) { x.fillStyle = hash(i * 3.7) > 0.5 ? 'rgba(70,34,10,.12)' : 'rgba(255,220,165,.12)'; x.fillRect(hash(i) * w, hash(i * 5.9) * h, 0.004 * u + 0.016 * u * hash(i * 2.9), 0.002 * u); }
}
/** worn outline of a hide, as a path: straight sides, uneven nibbled edge */
function wornPath(x, w, h, m, step, seed, sides = true) {
  const j = (i) => m * (0.15 + 0.75 * hash(i * 1.7 + seed)); x.beginPath(); let n = 0; const P = [];
  for (let X = sides ? m : 0; X < w - (sides ? m : 0); X += step) P.push([X, j(n++)]); if (sides) for (let Y = m; Y < h - m; Y += step) P.push([w - j(n++), Y]); else P.push([w, j(n++)], [w, h - j(n++)]);
  for (let X = w - (sides ? m : 0); X > (sides ? m : 0); X -= step) P.push([X, h - j(n++)]); if (sides) for (let Y = h - m; Y > m; Y -= step) P.push([j(n++), Y]); else P.push([0, h - j(n++)]);
  P.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath();
}
const OLD = { w: 0.645, h: 0.585 };   // leather page: the cream page's strokes sit at the same metres from its centre
function drawOld(x, w, h, slips = false) {
  const u = w / OLD.w; x.clearRect(0, 0, w, h); x.save(); wornPath(x, w, h, 0.014 * u, 0.03 * u, 3); x.clip(); hide(x, w, h, u, 2);
  x.restore(); wornPath(x, w, h, 0.014 * u, 0.03 * u, 3); x.strokeStyle = INK.line; x.lineWidth = 0.007 * u; x.lineJoin = 'round'; x.stroke(); strokesOn(x, w / 2 - (PAGE.w / 2) * u, h / 2 - (PAGE.h / 2) * u, u, INK.old, slips);
}
function strokesOn(x, X0, Y0, u, ink, slips) { const W = PAGE.w * u, H = PAGE.h * u; for (let c = 0; c < 2; c++) column(c).forEach((row, r) => row.forEach((b, i) => { if (!slips && isSlip(c, r, i) >= 0) return; const p = barAt(c, r, b); bar(x, X0 + p.x * W, Y0 + p.y * H, p.w * W, LAY.dy * H, b, ink, LAY.th * H); })); }
function drawNew(x, w, h, ink = true) {
  const u = w / PAGE.w; x.fillStyle = COL.cream; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.8); g.addColorStop(0, 'rgba(255,250,235,.35)'); g.addColorStop(1, 'rgba(150,120,70,.25)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = INK.line; x.lineWidth = 0.009 * u; x.strokeRect(0, 0, w, h); if (ink) strokesOn(x, 0, 0, u, INK.old, false);
}
const PX = 2300;   // canvas px per metre for the pages

/** shared page layers: the paper, and one small plane per slip */
function pageOf(Q, par, kind, ro) {
  const { tex, basic, mesh, G } = Q, old = kind === 'old', D = old ? OLD : PAGE, g = Q.group(par), m = mesh(g, G(D.w, D.h), basic(old ? '#d8d0c8' : '#e2ddd2', { map: tex(D.w * PX, D.h * PX, (x, w, h) => (old ? drawOld(x, w, h) : drawNew(x, w, h))), transparent: true }), 0, 0, 0, ro);
  const slips = SLIPS.map(([c, r, i, v], n) => { const b = column(c)[r][i], q = old ? b : { ...b, w: b.w * v.w, amp: v.amp, n: v.n }, p = barAt(c, r, q), w = p.w * PAGE.w + 0.03, h = LAY.dy * PAGE.h * 1.5;
    const map = tex(w * PX, h * PX, (x, W, H) => bar(x, 0.015 * PX, H / 2, p.w * PAGE.w * PX, LAY.dy * PAGE.h * PX, q, '#ffffff', LAY.th * PAGE.h * PX));
    const o = mesh(g, G(w, h), basic(INK.old, { map, transparent: true, depthWrite: false }), (p.x - 0.5) * PAGE.w + w / 2 - 0.015, (0.5 - p.y) * PAGE.h, 0.001, ro + 1); o.userData.at = [o.position.x, o.position.y, n]; return o; });
  return { g, m, slips };
}
export function newPage(K) { const Q = tools(K), g = Q.group(); pageOf(Q, g, 'new', 1); return { obj: g, set(o = {}) { place(g, o); return this; } }; }
export function oldPage(K) { const Q = tools(K), g = Q.group(); pageOf(Q, g, 'old', 1); return { obj: g, set(o = {}) { place(g, o); return this; } }; }

// ==== plates =============================================================================================================================================
const PLATES = {
  isaiah: { w: 0.46, h: 0.15, bg: '#1b0f0a', ink: '#ffe9b8', edge: '#e0a53a', text: 'ISAIAH' },
  hebrew: { w: 0.34, h: 0.075, bg: '#e4d9bf', ink: '#1b0f0a', edge: '#1b0f0a', text: 'HEBREW COPY' },
  years: { w: 0.34, h: 0.085, bg: '#1b0f0a', ink: '#ffcf57', edge: '#e0a53a', text: '1,000 YEARS' },
  spelling: { w: 0.5, h: 0.125 },
};
function drawPlate(x, w, h, kind) {
  const P = PLATES[kind], fit = (t, cx, mw, color, parts) => { let fs = h * 0.66; x.font = `900 ${fs}px Arial`; const m = x.measureText(t).width; if (m > mw) fs *= mw / m; x.font = `900 ${fs}px Arial`; x.textBaseline = 'middle'; x.textAlign = 'left'; let X = cx - x.measureText(t).width / 2; for (const [s, c] of parts ?? [[t, color]]) { x.fillStyle = c; x.fillText(s, X, h / 2 + fs * 0.04); X += x.measureText(s).width; } };
  if (kind === 'spelling') {   // left half = the leather page's word, right half = the cream page's word, one letter more
    x.fillStyle = '#6b3f1e'; x.fillRect(0, 0, w / 2, h); x.fillStyle = '#efe5cc'; x.fillRect(w / 2, 0, w / 2, h); fit('COLOR', w * 0.255, w * 0.41, '#fff3d8'); fit('COLOUR', w * 0.745, w * 0.43, null, [['COLO', '#1b0f0a'], ['U', COL.slip], ['R', '#1b0f0a']]);
    x.fillStyle = '#1b0f0a'; x.fillRect(w / 2 - h * 0.03, 0, h * 0.06, h); x.strokeStyle = COL.slip; x.lineWidth = h * 0.13; x.strokeRect(0, 0, w, h); return;
  }
  x.fillStyle = P.bg; x.fillRect(0, 0, w, h); x.strokeStyle = P.edge; x.lineWidth = h * 0.06; x.strokeRect(h * 0.07, h * 0.07, w - h * 0.14, h * 0.86); fit(P.text, w / 2, w * 0.84, P.ink);
}
function plateIn(Q, par, kind, { w } = {}, ro = 20) {
  const P = PLATES[kind], g = Q.group(par), { mesh, basic, tex, G } = Q, b = 0.007; const halo = Q.glow(g, P.w * 1.9, P.h * 4.2, COL.gold, 0, 0, -0.004, ro);
  mesh(g, G(P.w + 2 * b, P.h + 2 * b), basic(INK.line, { transparent: true }), 0, 0, -0.002, ro + 1); const m = mesh(g, G(P.w, P.h), basic('#e6e2da', { map: tex(1400, (1400 * P.h) / P.w, (x, a, c) => drawPlate(x, a, c, kind)), transparent: true }), 0, 0, 0, ro + 2), k = (w ?? P.w) / P.w;
  return { g, k, set(o = {}) { place(g, { ...o, s: (o.s ?? 1) * k }); const l = clamp(o.lit ?? 1); m.material.color.setScalar(lerp(0.34, 0.86, l)); halo.material.opacity = 0.34 * l * (o.halo ?? 1); return this; } };
}
export function plate(K, kind, o = {}) { const p = plateIn(tools(K), K.stage, kind, o); return { obj: p.g, set: p.set }; }

// ==== s18: the two pages =================================================================================================================================
const APART = 0.33, LIFTED = 4;   // SLIPS[LIFTED] is the one that is lifted out
export function matchPages(K) {
  const Q = tools(K), { mesh, basic, glow } = Q, g = Q.group(), A = pageOf(Q, g, 'old', 2), B = pageOf(Q, g, 'new', 8), W = PAGE.w, H = PAGE.h;
  // matching lines: a gold band behind each line of each column, in front of the papers and behind the ink of the cream page
  const bandT = Q.tex(512, 96, (x, w, h) => { x.filter = 'blur(9px)'; x.strokeStyle = '#fff'; x.lineWidth = 15; x.beginPath(); x.roundRect(24, 24, w - 48, h - 48, 22); x.stroke(); x.globalAlpha = 0.42; x.fillStyle = '#fff'; x.fill(); }), bands = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < 2; c++) bands.push(Object.assign(mesh(g, Q.G(LAY.cw * W + 0.026, LAY.dy * H * 1.12), basic(COL.gold, { map: bandT, transparent: true, opacity: 0, depthWrite: false }), (LAY.x[c] + LAY.cw / 2 - 0.5) * W, (0.5 - LAY.y0 - r * LAY.dy) * H, 0.013, 10), { userData: { r, c } }));
  const inkTop = mesh(g, Q.G(W, H), basic(INK.old, { map: Q.tex(W * PX, H * PX, (x) => strokesOn(x, 0, 0, PX, '#ffffff', false)), transparent: true, depthWrite: false, opacity: 0 }), 0, 0, 0.0165, 12);
  const ghosts = A.slips.map((s) => mesh(g, s.geometry, basic(INK.old, { map: s.material.map, transparent: true, opacity: 0, depthWrite: false }), s.position.x, s.position.y, 0.018, 13));   // the leather page's version of each slip stays readable under the new one
  const halos = SLIPS.map((_, i) => { const [x, y] = B.slips[i].userData.at; return glow(g, 0.24, 0.13, '#ff7a1e', x, y, 0.015, 11); });
  for (const s of B.slips) s.renderOrder = 14;
  const pl = plateIn(Q, g, 'spelling', {}, 24), stem = [0, 1].map(() => mesh(g, Q.G(1, 1), basic(COL.slip, { transparent: true }), 0, 0, 0.03, 23)), GUT = (LAY.x[1] - 0.026 - 0.5) * W,   // the pointer runs down the gap between the two columns, then across to the slip: it crosses no other stroke
    hot = new Q.T.Color(COL.slip), cold = new Q.T.Color(INK.old);
  return { obj: g, slips: B.slips.map((s) => s.userData.at), set(o = {}) {
    place(g, o); const k = clamp(o.slide ?? 1), w = clamp(o.wobble ?? 0), l = clamp(o.lift ?? 0), f = o.f ?? 0, off = APART * (1 - k), gd = clamp(o.gold ?? ss(0.96, 1, k));
    A.g.position.set(-off, 0.006 * (1 - k), 0); A.g.rotation.z = 0.05 * (1 - k); B.g.position.set(off, -0.006 * (1 - k), 0.012); B.g.rotation.z = -0.045 * (1 - k);
    B.m.material.opacity = lerp(1, 0.66, ss(0.55, 1, k)); const done = ss(0.985, 1, k); inkTop.material.opacity = done; inkTop.visible = done > 0.01;
    for (const b of bands) { const q = ss(0, 1, gd * (ROWS + 3) - b.userData.r - 0.5 * b.userData.c); b.material.opacity = 0.95 * q * done; b.visible = q * done > 0.01; }
    B.slips.forEach((s, i) => { const [x, y] = s.userData.at, sw = w * (0.6 + 0.4 * Math.sin(f * 0.42 + i * 2.1)); s.position.set(x + 0.006 * w * Math.sin(f * 0.5 + i * 1.7), y + 0.016 * w * ss(0.6, 1, k) + 0.004 * w * Math.sin(f * 0.63 + i), 0.009); s.rotation.z = 0.13 * w * Math.sin(f * 0.55 + i * 2.3); s.scale.set(1 + 0.16 * w, 1 + 0.7 * w, 1); s.material.color.lerpColors(cold, hot, ss(0, 0.5, w)); halos[i].material.opacity = 0.6 * sw; });
    ghosts.forEach((m) => { m.material.opacity = 0.9 * done; m.visible = done > 0.01; });
    const [sx, sy] = B.slips[LIFTED].userData.at, px = 0, py = 0.302,   // over the top edge of the page, so it covers neither a line nor a slip
      kk = outBack(l), X = lerp(sx, px, l), Y = lerp(sy, py, l); pl.set({ pos: [X, Y, 0.04], s: l > 0.02 ? Math.max(0.02, kk) * 0.9 : 0, lit: 1, halo: 0 });
    { const yS = sy + 0.014, top = Y - 0.04 * kk, grow = ss(0.55, 1, l), xe = sx - 0.5 * B.slips[LIFTED].geometry.parameters.width + 0.02, t = 0.008, yb = lerp(top, yS, Math.min(1, grow * 1.4)), xr = lerp(GUT, xe, clamp(grow * 3.5 - 2.5)); for (const m of stem) m.visible = grow > 0.02; stem[0].position.set(GUT, (top + yb) / 2, 0.03); stem[0].scale.set(t, Math.max(0.001, top - yb), 1); stem[1].position.set((GUT - t / 2 + xr) / 2, yS, 0.03); stem[1].scale.set(Math.max(0.001, xr - GUT + t / 2), t, 1); stem[1].visible = xr > GUT + 0.001; }
    return this; } };
}

// ==== the roll ===========================================================================================================================================
export function openRoll(K, { w = 1.9, h = 0.46, cols = 8, r = 0.052 } = {}) {
  const Q = tools(K), { T, tex, mesh, basic, lam, glow } = Q, g = Q.group(), U = 1500, cw = w / cols;
  const map = tex(w * U, h * U, (x, W, H) => {
    x.save(); wornPath(x, W, H, 0.012 * U, 0.032 * U, 9, false); x.clip(); hide(x, W, H, U, 5);
    for (let c = 0; c < cols; c++) { const X = c * cw * U, iw = cw * 0.8 * U; column(c - cols / 2).forEach((row, i) => row.forEach((b) => bar(x, X + cw * 0.1 * U + b.x * iw, H * (0.13 + i * 0.106), b.w * iw, 0.106 * H, b, INK.old, 0.026 * H))); if (c % 3 === 2) { x.strokeStyle = 'rgba(60,28,8,.75)'; x.lineWidth = 0.003 * U; x.beginPath(); x.moveTo(X, 0); x.lineTo(X, H); x.stroke(); x.strokeStyle = '#e8cf9c'; x.lineWidth = 0.004 * U; for (let y = 0.02 * U; y < H; y += 0.028 * U) { x.beginPath(); x.moveTo(X - 0.008 * U, y); x.lineTo(X + 0.008 * U, y + 0.008 * U); x.stroke(); } } }
    x.restore(); wornPath(x, W, H, 0.012 * U, 0.032 * U, 9, false); x.strokeStyle = INK.line; x.lineWidth = 0.007 * U; x.stroke();
  });
  const geo = new T.PlaneGeometry(1, h), sheet = mesh(g, geo, basic('#d8d0c8', { map, transparent: true, side: T.DoubleSide }), 0, 0, 0, 2), uv = geo.attributes.uv;
  const warm = glow(g, 1, h * 2.1, '#ffb43a', 0, 0, 0.004, 3), slit = glow(g, 0.14, h * 1.25, '#ffd98a', 0, 0, r + 0.03, 7), back = glow(g, 1, h * 2.9, '#ff9a2a', 0, 0, -0.07, 1);
  // rollers: wound leather, lighter on the side of the open sheet
  const skin = tex(256, 512, (x, a, b) => { hide(x, a, b, 900, 8); x.fillStyle = 'rgba(40,18,6,.45)'; for (let i = 0; i < 4; i++) x.fillRect(a * (0.12 + i * 0.25), 0, a * 0.018, b); });
  const end = tex(256, 256, (x) => { x.fillStyle = '#7a4c24'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#2a1408'; x.lineWidth = 9; x.beginPath(); for (let i = 0; i < 120; i++) { const a = i * 0.21, q = 8 + i * 0.95; x.lineTo(128 + q * Math.cos(a), 128 + q * Math.sin(a)); } x.stroke(); });
  const side = () => lam('#e0d2c0', 0.42, { map: skin, emissiveMap: skin }), cap = lam('#e0d2c0', 0.45, { map: end, emissiveMap: end }), inkM = basic(INK.line, { side: T.BackSide }), cyl = new T.CylinderGeometry(r, r, h + 0.016, 28), hull = new T.CylinderGeometry(r + 0.007, r + 0.007, h + 0.03, 28);
  const R = [-1, 1].map((s) => { const q = Q.group(g), m = mesh(q, cyl, [side(), cap, cap], 0, 0, 0, 5); m.castShadow = true; mesh(q, hull, inkM, 0, 0, 0, 4); const sh = mesh(q, Q.G(0.07, h * 0.97), basic('#1c0c04', { map: tex(64, 8, (x) => { const e = x.createLinearGradient(s < 0 ? 0 : 64, 0, s < 0 ? 64 : 0, 0); e.addColorStop(0, 'rgba(255,255,255,.75)'); e.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = e; x.fillRect(0, 0, 64, 8); }), transparent: true, depthWrite: false }), -s * (r + 0.03), 0, -r * 0.4, 3); return { q, s, m, sh }; });
  const half = (o) => lerp(r + 0.004, w / 2, clamp(o));
  return { obj: g, halfAt: half, r, h, set(o = {}) {
    place(g, o); const k = clamp(o.open ?? 1), gl = clamp(o.glow ?? 0), f = o.f ?? 0, hw = half(k), fl = 1 + 0.05 * Math.sin(f * 0.37) + 0.03 * Math.sin(f * 0.91);
    sheet.scale.x = 2 * hw; const a = 0.5 - hw / w, b = 0.5 + hw / w; uv.setX(0, a); uv.setX(1, b); uv.setX(2, a); uv.setX(3, b); uv.needsUpdate = true; sheet.visible = k > 0.001;
    for (const q of R) { q.q.position.set(q.s * hw, 0, 0.01); q.m.rotation.y = -q.s * (hw / r); q.sh.material.opacity = ss(0, 0.06, k); }
    warm.scale.x = Math.max(0.2, 2.1 * hw); warm.material.opacity = 0.17 * gl * ss(0.02, 0.2, k) * fl * (1 - 0.35 * k); slit.material.opacity = gl * (1 - ss(0.03, 0.25, k)) * fl; back.scale.x = 0.4 + 2.2 * hw; back.material.opacity = 0.5 * gl * fl;
    return this; } };
}

// ==== the whisper ========================================================================================================================================
function drawCurl(x, w, h) {   // a puff of breath blown to the right: narrow tail at the mouth, round head, one wind curl on top
  const u = w / 100; x.lineJoin = x.lineCap = 'round';
  const body = () => { x.beginPath(); x.moveTo(5 * u, 43 * u); x.bezierCurveTo(16 * u, 41 * u, 20 * u, 25 * u, 37 * u, 22 * u); x.bezierCurveTo(46 * u, 9 * u, 70 * u, 9 * u, 77 * u, 21 * u); x.bezierCurveTo(95 * u, 22 * u, 99 * u, 45 * u, 84 * u, 53 * u); x.bezierCurveTo(74 * u, 65 * u, 52 * u, 64 * u, 45 * u, 57 * u); x.bezierCurveTo(30 * u, 60 * u, 20 * u, 51 * u, 5 * u, 43 * u); x.closePath(); };
  body(); x.fillStyle = '#fff3d2'; x.fill(); x.strokeStyle = INK.line; x.lineWidth = 3.4 * u; x.stroke();
  x.strokeStyle = 'rgba(214,160,70,.9)'; x.lineWidth = 2 * u; x.beginPath(); x.moveTo(17 * u, 43 * u); x.quadraticCurveTo(25 * u, 43 * u, 30 * u, 37 * u); x.stroke();
  x.beginPath(); x.moveTo(73 * u, 55 * u); x.bezierCurveTo(86 * u, 52 * u, 90 * u, 39 * u, 81 * u, 33 * u); x.stroke();
}
export function whisper(K, { w = 0.34 } = {}) {
  const Q = tools(K), { mesh, basic, tex, G } = Q, g = Q.group(), h = w * 0.7, halo = Q.glow(g, w * 2.3, h * 2.6, '#ffb845', 0, 0, -0.002, 29), b = mesh(g, G(w, h), basic('#ece6da', { map: tex(1000, 700, drawCurl), transparent: true, depthWrite: false, side: Q.T.DoubleSide }), 0, 0, 0, 30);
  const S = [{ w: 0.36, amp: 0.02, n: 1, ph: 0 }, { w: 0.42, amp: 0.2, n: 2, ph: 0.4 }, { w: 0.25, amp: 0.02, n: 1, ph: 2 }].map((s, i) => { const L = s.w * w, m = mesh(g, G(L + 0.02, 0.06), basic(INK.old, { map: tex((L + 0.02) * 2600, 0.06 * 2600, (x, W, H) => bar(x, 0.01 * 2600, H / 2, L * 2600, 0.035 * 2600, s, '#ffffff', 0.0145 * 2600)), transparent: true, depthWrite: false }), 0, 0, 0.002, 31); return { m, L, y: 0.034 - i * 0.034 }; });
  return { obj: g, set(o = {}) { const k = clamp(o.k ?? 1), d = o.dir ?? 1, wb = clamp(o.wobble ?? 0), f = o.f ?? 0; place(g, { ...o, s: (o.s ?? 1) * k, show: (o.show ?? true) && k > 0.02 }); b.scale.x = d; b.rotation.z = 0.05 * Math.sin(f * 0.4); halo.material.opacity = 0.5;
    S.forEach((s, i) => { s.m.position.set(d * (0.098 * w + s.L / 2 - 0.19 * w) + 0.012 * wb * Math.sin(f * 1.1 + i * 2), s.y + 0.011 + 0.01 * wb * Math.sin(f * 0.9 + i * 2.6), 0.002); s.m.rotation.z = (0.04 + 0.42 * wb) * Math.sin(f * 0.8 + i * 2.2); }); return this; } };
}

// ==== the year bar =======================================================================================================================================
export function yearBar(K, { w = 0.6, from = 'R' } = {}) {
  const Q = tools(K), { mesh, basic, G } = Q, g = Q.group(), T = 0.028, d = from === 'R' ? -1 : 1, part = (a, b, c, z, ro) => mesh(g, G(a, b), basic(c), 0, 0, z, ro);
  const ink = part(1, T + 0.014, INK.line, 0, 14), gold = part(1, T, '#f0ae2c', 0.001, 15), hi = part(1, T * 0.28, '#ffe08a', 0.002, 16), ends = [0, 1].map(() => [part(0.026 + 0.014, 0.112 + 0.014, INK.line, 0.002, 17), part(0.026, 0.112, '#f0ae2c', 0.003, 18)]), halo = Q.glow(g, 1, 0.26, COL.gold, 0, 0, -0.002, 13), pl = plateIn(Q, g, 'years', { w: 0.44 }, 20);
  return { obj: g, set(o = {}) { const k = clamp(o.k ?? 1); place(g, { ...o, show: (o.show ?? true) && k > 0.01 }); const L = Math.max(0.001, w * k), x0 = (-d * w) / 2, c = x0 + (d * L) / 2; ink.scale.x = L + 0.014; gold.scale.x = hi.scale.x = L; for (const m of [ink, gold, hi]) m.position.x = c; hi.position.y = T * 0.24; halo.scale.x = L * 1.2; halo.position.x = c; halo.material.opacity = 0.4 * ss(0, 0.2, k);
    ends.forEach((e, i) => e.forEach((m) => { m.position.x = i ? x0 + d * L : x0; m.visible = k > 0.01; })); pl.set({ pos: [0, 0, 0.006], s: outBack(clamp(o.label ?? ss(0.55, 0.9, k))), lit: 1, halo: 0.5 }); return this; } };
}

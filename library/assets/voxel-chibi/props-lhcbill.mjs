// @reel letter-he-carried
// props-lhcbill.mjs: the long paper bill of `letter-he-carried`. Lead's file.
//   bill(K, { light })     a paper ribbon that follows any line of points: down his back, over the ground, up a table, round a wrist.
//     set({ pts: [[x,y,z], ...], w: 0.24, back: [x,z] (horizontal direction his back faces), head: 1 | 0, show })      pts[0] = the glued top edge
//   billTag(K, { light })  the head of the bill as a flat card, "OWED BY:" + a name strip that turns over.   set({ pos, s, rx, ry, rz, turn: 0..1 (ONESIMUS -> PAUL), show })
//   backTrail(p, cam, { x, top, hem, toward, trail: [[x,z],...], out }) -> { pts, back }: the line for a figure p: glue point on the card, hang, curl, then along the ground points
// set() is a pure function of its arguments. Chibi metres, ground y -0.8.
const G = -0.8, D = Math.PI / 180;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const EDGE = '#17100a', PAPER = '#fbf4e2', INK = '#241a14', RED = '#b1231a';
const N = 220, HEAD = 0.3, TILE = 0.62, DS = 0.02;      // segments, head length for w 0.24, body texture tile (m), sample step
export const HEAD_ASPECT = HEAD / 0.24;
const tex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; return t; };
const rims = (c, w, h) => { c.fillStyle = EDGE; c.fillRect(0, 0, w * 0.035, h); c.fillRect(w * 0.965, 0, w * 0.035, h); };
const fit = (c, s, max, px, f = '900') => { c.font = `${f} ${px}px Arial`; const m = c.measureText(s).width; if (m > max) c.font = `${f} ${(px * max) / m}px Arial`; };
/** rows of tally strokes (four and a slash), never digits */
function tally(c, w, y0, y1, n, seed) {
  c.strokeStyle = INK; c.lineCap = 'round'; const dy = (y1 - y0) / n;
  for (let r = 0; r < n; r++) { const y = y0 + dy * (r + 0.5), a = dy * 0.3; c.lineWidth = w * 0.017; let x = w * 0.13; c.globalAlpha = 1;
    const groups = 2 + Math.floor(hash(seed + r) * 2.4); for (let g = 0; g < groups; g++) { for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + i * w * 0.038, y - a); c.lineTo(x + i * w * 0.038 + (hash(r * 7 + i + g) - 0.5) * 6, y + a); c.stroke(); } c.beginPath(); c.moveTo(x - w * 0.02, y + a * 0.6); c.lineTo(x + w * 0.135, y - a * 0.6); c.stroke(); x += w * 0.2; }
    c.lineWidth = w * 0.006; c.globalAlpha = 0.35; c.beginPath(); c.moveTo(w * 0.09, y + dy * 0.5); c.lineTo(w * 0.91, y + dy * 0.5); c.stroke(); c.globalAlpha = 1; }
}
function headArt(c, w, h, name) {
  c.fillStyle = PAPER; c.fillRect(0, 0, w, h); rims(c, w, h); c.fillStyle = EDGE; c.fillRect(0, 0, w, h * 0.022);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; fit(c, 'OWED BY:', w * 0.72, h * 0.16); c.fillText('OWED BY:', w / 2, h * 0.17);
  if (name) { fit(c, name, w * 0.86, h * 0.24); c.fillStyle = RED; c.fillText(name, w / 2, h * 0.4); }
  c.fillStyle = INK; c.fillRect(w * 0.09, h * 0.54, w * 0.82, h * 0.016); tally(c, w, h * 0.57, h * 0.99, 3, 3);
}
export function bill(K, { light = null, name = 'ONESIMUS' } = {}) {
  const T = K.T, g = new T.Group(); K.stage.add(g);
  const mat = (map) => { const m = new T.MeshBasicMaterial({ map, side: T.DoubleSide, fog: false }); if (light) m.color = light; else m.color.setScalar(0.86); return m; };
  const mBody = mat(tex(T, 480, 1240, (c, w, h) => { c.fillStyle = PAPER; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(120,90,50,.10)'; c.fillRect(0, h * 0.5 - 6, w, 12); rims(c, w, h); tally(c, w, 0, h, 10, 11); })), mHead = mat(tex(T, 480, 600, (c, w, h) => headArt(c, w, h, name)));
  mBody.map.wrapT = T.RepeatWrapping; mBody.map.needsUpdate = true;
  const strip = (m, ro) => { const geo = new T.BufferGeometry(), P = new Float32Array((N + 1) * 6), UV = new Float32Array((N + 1) * 4), I = []; for (let i = 0; i < N; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('uv', new T.BufferAttribute(UV, 2)); geo.setIndex(I); const o = new T.Mesh(geo, m); o.frustumCulled = false; o.renderOrder = ro; g.add(o); return { o, geo, P, UV }; };
  const shade = strip(new T.MeshBasicMaterial({ color: '#120a05', transparent: true, opacity: 0.32, depthWrite: false, fog: false, side: T.DoubleSide }), 1), body = strip(mBody, 2), head = strip(mHead, 2);
  // end edge: a dark torn line
  const end = new T.Mesh(new T.BoxGeometry(1, 0.006, 0.009), new T.MeshBasicMaterial({ color: EDGE, fog: false })); g.add(end);
  const wr = (S, R, i0, i1, v) => { const n = R.length - 1; for (let i = 0; i <= N; i++) { const u = lerp(i0, i1, i / N), a = Math.min(n, Math.floor(u)), b = Math.min(n, a + 1), k = u - a, A = R[a], B = R[b]; for (let q = 0; q < 3; q++) { S.P[i * 6 + q] = lerp(A.l[q], B.l[q], k); S.P[i * 6 + 3 + q] = lerp(A.r[q], B.r[q], k); } const vv = v(lerp(A.s, B.s, k)); S.UV.set([1, vv, 0, vv], i * 4); } S.geo.attributes.position.needsUpdate = S.geo.attributes.uv.needsUpdate = true; };
  return { obj: g, set({ pts, w = 0.24, back = [0, 1], head: hd = 1, show = true, lift = 0.012 } = {}) {
    g.visible = show && !!pts && pts.length > 1; if (!g.visible) return this;
    // even samples along the line, then a gentle smoothing so corners curl like paper
    let L = [[...pts[0]]]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(d / DS)); for (let q = 1; q <= n; q++) L.push(a.map((v, j) => lerp(v, b[j], q / n))); }
    for (let r = 0; r < 5; r++) L = L.map((p, i) => (i && i < L.length - 1 ? p.map((v, j) => (L[i - 1][j] + 2 * v + L[i + 1][j]) / 4) : p));
    let s = 0; const R = L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)]; if (i) s += Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1], p[2] - L[i - 1][2]);
      let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const m = Math.hypot(...t) || 1; t = t.map((v) => v / m); const k = clamp(Math.abs(t[1]) * 1.6 - 0.3), n = [back[0] * k, 1 - k, back[1] * k];
      let x = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]]; const q = Math.hypot(...x) || 1; x = x.map((v) => (v / q) * w / 2);
      const wave = k < 0.5 ? 0.007 * Math.sin(s * 9) + 0.004 * Math.sin(s * 23 + 1) : 0, y = p[1] + lift + Math.max(0, wave + 0.008) * (1 - k); return { l: [p[0] - x[0], y - x[1], p[2] - x[2]], r: [p[0] + x[0], y + x[1], p[2] + x[2]], s }; });
    const hl = hd ? HEAD * (w / 0.24) : 0, sc = w / 0.24; let ih = 0; while (ih < R.length - 1 && R[ih].s < hl) ih++;
    head.o.visible = !!hd; if (hd) wr(head, R, 0, ih, (q) => 1 - clamp(q / hl)); wr(body, R, ih, R.length - 1, (q) => -(q - hl) / (TILE * sc));
    const F = R.map((o) => { const c = o.l.map((v, j) => (v + o.r[j]) / 2), flat = 1; return { s: o.s, l: o.l.map((v, j) => (j === 1 ? Math.min(v, c[1]) - 0.008 : c[j] + (v - c[j]) * 1.12 * flat)), r: o.r.map((v, j) => (j === 1 ? Math.min(v, c[1]) - 0.008 : c[j] + (v - c[j]) * 1.12 * flat)) }; }); wr(shade, F, 0, F.length - 1, () => 0);
    const e = R[R.length - 1]; end.position.set((e.l[0] + e.r[0]) / 2, (e.l[1] + e.r[1]) / 2, (e.l[2] + e.r[2]) / 2); end.scale.set(w, 1, 1); end.rotation.y = Math.atan2(-(e.r[2] - e.l[2]), e.r[0] - e.l[0]);
    return this; } };
}
/** where the bill sits on a figure. x = metres to screen right of the feet (0 from behind, about -0.13 from the side), top / hem = heights at size 1, toward = metres to the lens (+ in front of the card) */
export function backTrail(p, cam, { x = 0, top = 0.47, hem = 0.2, toward = 0.05, trail = [], out = 0.1, back, y0 = G } = {}) {
  const s = p.size ?? 1, az = Math.atan2(cam.pos[0] - p.pos[0], cam.pos[2] - p.pos[2]), Y = p.pos[1] + (p.y ?? 0) - 0.00144 * s * ((p.crouch ?? 0) - (p.rise ?? 0));
  const at = (h, o) => [p.pos[0] + x * s * Math.cos(az) + toward * Math.sin(az) + b[0] * o, Y + h * s, p.pos[2] - x * s * Math.sin(az) + toward * Math.cos(az) + b[1] * o];
  const hd = ((p.heading ?? 180) + 180) * D, b = back ?? [Math.sin(hd), Math.cos(hd)], a = at(0, out), pts = [at(top, 0), at(hem, 0.015), [a[0], y0 + 0.05, a[2]], [a[0] + b[0] * 0.09, y0, a[2] + b[1] * 0.09]];
  return { pts: [...pts, ...trail.map((q) => (q.length === 3 ? q : [q[0], y0, q[1]]))], back: b };
}
export function billTag(K, { light = null, from = 'ONESIMUS', to = 'PAUL', w = 0.3 } = {}) {
  const T = K.T, g = new T.Group(), h = w * 0.86; K.stage.add(g);
  const mat = (map) => { const m = new T.MeshBasicMaterial({ map, fog: false, side: T.DoubleSide }); if (light) m.color = light; return m; };
  const plane = (W, H, m, y, z, par = g) => { const o = new T.Mesh(new T.PlaneGeometry(W, H), m); o.position.set(0, y, z); par.add(o); return o; };
  plane(w, h, mat(tex(T, 900, 774, (c, W, H) => { c.fillStyle = PAPER; c.fillRect(0, 0, W, H); c.strokeStyle = EDGE; c.lineWidth = 34; c.strokeRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; fit(c, 'OWED BY:', W * 0.74, H * 0.24); c.fillText('OWED BY:', W / 2, H * 0.21); tally(c, W, H * 0.74, H * 0.96, 1, 5); })), 0, 0);
  const strip = new T.Group(), sh = h * 0.36, sw = w * 0.92; strip.position.set(0, -h * 0.05, 0.012); g.add(strip);
  const face = (s, bg, ink) => mat(tex(T, 1000, Math.round((1000 * sh) / sw), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = EDGE; c.lineWidth = 26; c.strokeRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = ink; fit(c, s, W * 0.86, H * 0.78); c.fillText(s, W / 2, H * 0.53); }));
  const a = plane(sw, sh, face(from, '#f7e3bd', RED), 0, 0.002, strip), b = plane(sw, sh, face(to, '#ffd75a', INK), 0, -0.002, strip); b.rotation.x = Math.PI; a.material.side = b.material.side = T.FrontSide;
  return { obj: g, set({ pos, s = 1, rx = 0, ry = 0, rz = 0, turn = 0, show = true } = {}) { g.visible = show; if (pos) g.position.set(...pos); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.setScalar(s); strip.rotation.x = -Math.PI * turn; strip.position.z = 0.012 + sh * 0.5 * Math.sin(Math.PI * turn); return this; } };
}

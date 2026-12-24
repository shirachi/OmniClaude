// Transition library. Each fn(out, A, B, p, opt, env) composites shot canvases A (outgoing) and B (incoming)
// into `out` (device pixels, identity transform). p ∈ (0,1); the swap / hit is at p = 0.5.
// opt = timeline shot.in (type, carrier, frames, anchor:[x,y] design px, dir, color, zoom).
import { ease, clamp, lerp, hash, rgba } from './math.mjs';

const at = (opt, env) => [(opt.anchor?.[0] ?? 540) * env.scale, (opt.anchor?.[1] ?? 960) * env.scale];
function drawScaled(out, img, cx, cy, k, alpha = 1, env) {
  out.save(); out.globalAlpha = alpha;
  out.translate(cx, cy); out.scale(k, k); out.translate(-cx, -cy);
  out.drawImage(img, 0, 0, env.W, env.H);
  out.restore();
}
function flash(out, a, color, env) {
  if (a <= 0.001) return;
  out.save(); out.globalCompositeOperation = 'lighter'; out.globalAlpha = clamp(a);
  out.fillStyle = color; out.fillRect(0, 0, env.W, env.H); out.restore();
}
// Triangle 0 → peak → 0 across `frames` frames centered on the swap.
function spike(p, env, frames = 3) {
  const fr = (p - 0.5) * env.N; // frames from swap
  return clamp(1 - Math.abs(fr) / Math.max(1, frames / 2 + 0.5));
}
// --- remocn ports (2026-11-28, skill remocn-transition-port; technique reference: remocn ink-bloom, MIT) ---
// Normalised exponential settle (remocn `sat`): 0 → 1 exactly on t ∈ [0,1], fast start, slow finish. tau in t units.
const satN = (t, tau) => (1 - Math.exp(-clamp(t) / tau)) / (1 - Math.exp(-1 / tau));
const farCorner = (x, y, env) => Math.max(Math.hypot(x, y), Math.hypot(env.W - x, y), Math.hypot(x, env.H - y), Math.hypot(env.W - x, env.H - y));
// Organic ink-blot outline: slowly boiling low-frequency lobes (shared by every layer of one blot) + per-layer fibre bleed,
// optional bleed fingers (outward only). Radius factor never drops below 0.845, so R/0.845 is a guaranteed cover radius.
function blotPath(c, x, y, R, key, layer, t, fingers, env) {
  const n = clamp(Math.round((2 * Math.PI * R) / (12 * env.scale)), 20, 180);
  const p0 = hash(key, 'p0') * 6.283, p1 = hash(key, 'p1') * 6.283, p2 = hash(key, 'p2') * 6.283;
  const h0 = hash(key, layer, 'h0') * 6.283, h1 = hash(key, layer, 'h1') * 6.283, h2 = hash(key, layer, 'h2') * 6.283;
  c.beginPath();
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 2 * Math.PI;
    let f = 1 + 0.06 * Math.sin(3 * a + p0 + 0.8 * t) + 0.045 * Math.sin(5 * a + p1 - 1.1 * t) + 0.025 * Math.sin(9 * a + p2 + 1.7 * t)
      + 0.015 * Math.sin(17 * a + h0) + 0.01 * Math.sin(31 * a + h1);
    if (fingers) f += 0.07 * Math.max(0, Math.sin(7 * a + h2)) ** 8;
    const px = x + Math.cos(a) * R * f, py = y + Math.sin(a) * R * f;
    if (k) c.lineTo(px, py); else c.moveTo(px, py);
  }
  c.closePath();
}

export const transition = {
  // Short moving dissolve (voxel-chibi story shorts, measured on the reference study: 3–6 f, both shots keep moving).
  // A plain cross-fade; opt.curve 'linear' (default) or 'smooth'.
  dissolve(out, A, B, p, opt, env) {
    const t = opt.curve === 'smooth' ? p * p * (3 - 2 * p) : p;
    out.drawImage(A, 0, 0, env.W, env.H); out.save(); out.globalAlpha = clamp(t); out.drawImage(B, 0, 0, env.W, env.H); out.restore();
  },
  // Zoom into the carrier until it becomes the next scene; bloom flash masks the swap.
  match_zoom(out, A, B, p, opt, env) {
    const [cx, cy] = at(opt, env), Z = opt.zoom ?? 7;
    if (p < 0.5) drawScaled(out, A, cx, cy, Math.exp(Math.log(Z) * ease.inExpo(p * 2)), 1, env);
    else {
      // B continues the push: it starts slightly oversized (fills the frame, no border) and settles to 1,
      // over A frozen at full zoom so the carrier texture bridges the swap.
      const t = ease.outExpo((p - 0.5) * 2);
      drawScaled(out, A, cx, cy, Z, 1, env);
      drawScaled(out, B, cx, cy, lerp(1.35, 1, t), clamp(t * 3), env);
    }
    flash(out, (opt.flash_alpha ?? 0.6) * spike(p, env, opt.flash_frames ?? 2), opt.color ?? env.palette?.glow ?? '#FFFFFF', env);
  },
  // Cross-shape morph is authored in scene code (api.shapes.morph); engine blends with scale continuity.
  morph_carry(out, A, B, p, opt, env) {
    const [cx, cy] = at(opt, env), t = ease.inOutCubic(p);
    drawScaled(out, A, cx, cy, lerp(1, 1.06, t), 1, env);
    drawScaled(out, B, cx, cy, lerp(0.94, 1, t), t, env);
  },
  bloom_flash(out, A, B, p, opt, env) {
    out.drawImage(p < 0.5 ? A : B, 0, 0, env.W, env.H);
    flash(out, (opt.flash_alpha ?? 0.65) * spike(p, env, opt.flash_frames ?? 3), opt.color ?? env.palette?.glow ?? '#FFFFFF', env);
  },
  // Pan with directional smear; B enters from the same direction A leaves toward.
  whip_pan(out, A, B, p, opt, env) {
    const d = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[opt.dir ?? 'left'];
    const t = ease.inOutCubic(p), W = env.W, H = env.H;
    const off = t * (d[0] ? W : H);
    const vel = Math.sin(Math.PI * p); // smear strength
    const taps = 6;
    for (let i = 0; i < taps; i++) {
      const o = off - (i / taps) * vel * 0.22 * (d[0] ? W : H);
      const a = i === 0 ? 1 : 0.35 * (1 - i / taps) * vel;
      out.save(); out.globalAlpha = a;
      out.drawImage(A, d[0] * o, d[1] * o, W, H);
      out.drawImage(B, d[0] * (o - (d[0] ? W : H)), d[1] * (o - (d[0] ? W : H)), W, H);
      out.restore();
    }
  },
  // Persistent-world glide: both shots drift 12% in one direction while B crossfades in. Each image is zoomed
  // just enough (1 + 2·|offset|/L) that no frame edge is ever revealed, starting and ending at exactly 1 (no pop).
  continuous_camera(out, A, B, p, opt, env) {
    // dir 'none' (2026-11-27, watercolor push/pull seams): no glide, a plain soft crossfade of one persistent world.
    if (opt.dir === 'none') { out.drawImage(A, 0, 0, env.W, env.H); out.save(); out.globalAlpha = ease.inOutSine(clamp(p)); out.drawImage(B, 0, 0, env.W, env.H); out.restore(); return; }
    const d = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[opt.dir ?? 'up'];
    const t = ease.inOutCubic(clamp(p)), L = d[0] ? env.W : env.H, drift = 0.12 * L;
    const draw = (img, o, alpha) => {
      const k = 1 + (2 * Math.abs(o)) / L + 0.002;
      out.save(); out.globalAlpha = alpha;
      out.translate(env.W / 2 + d[0] * o, env.H / 2 + d[1] * o); out.scale(k, k);
      out.drawImage(img, -env.W / 2, -env.H / 2, env.W, env.H);
      out.restore();
    };
    draw(A, t * drift, 1);
    draw(B, (t - 1) * drift, ease.inOutSine(clamp((p - 0.1) / 0.8)));
  },
  // A shatters into tiles flying out (closed form) revealing B; flash at the threshold.
  counter_break(out, A, B, p, opt, env) {
    out.drawImage(B, 0, 0, env.W, env.H);
    if (p < 0.5) { out.drawImage(A, 0, 0, env.W, env.H); }
    else {
      const t = (p - 0.5) * 2, cols = 9, rows = 16, tw = env.W / cols, th = env.H / rows;
      const [cx, cy] = at(opt, env);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const x = i * tw, y = j * th, dx = x + tw / 2 - cx, dy = y + th / 2 - cy, dist = Math.hypot(dx, dy) + 1;
        const sp = (0.6 + hash('cb', i, j)) * env.W * 0.9 * ease.inCubic(t);
        const r = (hash('cbr', i, j) - 0.5) * 6 * t;
        out.save(); out.globalAlpha = 1 - ease.inQuad(t);
        out.translate(x + tw / 2 + (dx / dist) * sp, y + th / 2 + (dy / dist) * sp + 0.5 * env.H * t * t);
        out.rotate(r); out.scale(1 - 0.5 * t, 1 - 0.5 * t);
        out.drawImage(A, x, y, tw, th, -tw / 2, -th / 2, tw, th);
        out.restore();
      }
    }
    flash(out, 0.85 * spike(p, env, 3), opt.color ?? env.palette?.accent ?? '#FFFFFF', env);
  },
  // Soft diagonal mask reveal of B.
  mask_wipe(out, A, B, p, opt, env) {
    // 2026-12-09 (Director): finish by p=0.85 with an in-out ease. The old outCubic crawled through the last corner (top-right),
    // so a piece of A (a head, hair) floated there for ~5 f (love-needs-choice f1873, why-pray f1788).
    const t = ease.inOutCubic(clamp(p / 0.85)), W = env.W, H = env.H, soft = 0.08;
    if (t >= 1) { out.drawImage(B, 0, 0, W, H); return; }
    out.drawImage(A, 0, 0, W, H);
    const g = out.createLinearGradient(0, H, W, 0);
    const pos = lerp(-soft, 1 + soft, t);
    env.tmpx.clearRect(0, 0, W, H);
    env.tmpx.globalCompositeOperation = 'source-over';
    env.tmpx.drawImage(B, 0, 0, W, H);
    env.tmpx.globalCompositeOperation = 'destination-in';
    g.addColorStop(clamp(pos - soft), 'rgba(0,0,0,1)'); g.addColorStop(clamp(pos + soft), 'rgba(0,0,0,0)');
    env.tmpx.fillStyle = g; env.tmpx.fillRect(0, 0, W, H);
    env.tmpx.globalCompositeOperation = 'source-over';
    out.drawImage(env.tmp, 0, 0);
  },
  // Push through layers: A scales up and fades, B settles from slightly larger.
  parallax_push(out, A, B, p, opt, env) {
    const [cx, cy] = at(opt, env), t = ease.inOutCubic(p);
    drawScaled(out, A, cx, cy, lerp(1, 1.35, t), 1, env);
    drawScaled(out, B, cx, cy, lerp(1.18, 1, ease.outCubic(p)), clamp((p - 0.15) / 0.6), env);
  },
  // --- style-watercolor (skill style-watercolor): no flash, no blur, smooth easing only ---
  // A loaded brush sweeps B over A: wavy, slightly slanted front with dry-bristle fingers, led by a translucent wet front.
  // opt.dir = direction the brush travels (default 'right'). The front crosses the frame centre at p = 0.5.
  brush_wipe(out, A, B, p, opt, env) {
    const { W, H } = env, dir = opt.dir ?? 'right', horiz = dir === 'left' || dir === 'right', fwd = dir === 'right' || dir === 'down';
    const L = horiz ? W : H, X = horiz ? H : W, amp = 0.06 * L, lead = 0.12 * L, tilt = 0.1 * L, wet = 0.035 * L;
    const row = Math.max(3, Math.round(7 * env.scale)), rows = Math.ceil(X / row);
    const pos = lerp(-(amp + lead + tilt / 2 + wet), L + amp + tilt / 2, ease.inOutSine(clamp(p)));
    const vn = (tag, x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(tag, i), hash(tag, i + 1), u); };
    const front = (tag, shift) => {
      out.beginPath(); const pt = (u, v) => { const uu = fwd ? u : L - u; horiz ? out.lineTo(uu, v) : out.lineTo(v, uu); };
      pt(-2, 0);
      for (let i = 0; i < rows; i++) {
        const v = i * row, u = pos + shift + tilt * (v / X - 0.5) + amp * (2 * vn(tag, v / X * 4.5) - 1) + lead * hash(tag, 'f', i) ** 3;
        pt(u, v); pt(u, v + row);
      }
      pt(-2, X); out.closePath();
    };
    out.drawImage(A, 0, 0, W, H);
    out.save(); front('bw2', wet); out.clip(); out.globalAlpha = 0.42; out.drawImage(B, 0, 0, W, H); out.restore();
    out.save(); front('bw1', 0); out.clip(); out.drawImage(B, 0, 0, W, H); out.restore();
  },
  // Paper-coloured mist rises over A until the frame is blank paper (p = 0.5), keeps rising and leaves B behind it.
  // opt.color = paper colour (default palette.paper / palette.bg).
  mist_wash(out, A, B, p, opt, env) {
    const { W, H } = env, col = opt.color ?? env.palette?.paper ?? env.palette?.bg ?? '#f1e9da';
    const first = p < 0.5, soft = 0.24 * H, R = 0.17 * H;
    const y = lerp(H + R, -soft - R, ease.inOutSine(clamp(first ? p * 2 : (p - 0.5) * 2))); // top of the soft edge
    out.drawImage(first ? A : B, 0, 0, W, H);
    out.save();
    const g = out.createLinearGradient(0, y, 0, y + soft);
    g.addColorStop(0, rgba(col, first ? 0 : 1)); g.addColorStop(1, rgba(col, first ? 1 : 0));
    out.fillStyle = g;
    if (first) out.fillRect(0, y, W, H - y + 1); else out.fillRect(0, 0, W, y + soft);
    for (let i = 0; i < 9; i++) { // billows riding the edge
      const bx = W * ((i + hash('mw', i)) / 9) + Math.sin(p * Math.PI * 2 + i * 1.9) * W * 0.035;
      const by = y + soft * (first ? 0.3 : 0.7) + (hash('mwy', i) - 0.5) * soft * 0.5, r = R * (0.7 + 0.7 * hash('mwr', i));
      const b = out.createRadialGradient(bx, by, 0, bx, by, r);
      b.addColorStop(0, rgba(col, 0.6)); b.addColorStop(0.5, rgba(col, 0.3)); b.addColorStop(1, rgba(col, 0));
      out.fillStyle = b; out.fillRect(bx - r, by - r, 2 * r, 2 * r);
    }
    out.restore();
  },
  // A new sheet slides over the old one. opt.dir = direction the new sheet travels (default 'left': it enters from the right).
  // Its leading edge crosses the frame centre at p = 0.5 and casts a soft gradient shadow on the sheet below.
  page_turn(out, A, B, p, opt, env) {
    const { W, H } = env, dir = opt.dir ?? 'left', d = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[dir];
    const L = d[0] ? W : H, t = ease.inOutCubic(clamp(p)), off = (1 - t) * L, k = Math.sin(Math.PI * clamp(p)) ** 0.6;
    out.drawImage(A, d[0] * 0.04 * L * t, d[1] * 0.04 * L * t, W, H); // the old sheet is nudged along, under the new one
    out.save();
    out.fillStyle = rgba('#2b2520', 0.1 * t); out.fillRect(0, 0, W, H);
    const sgn = dir === 'left' || dir === 'up' ? -1 : 1, e = sgn < 0 ? off : L - off, sw = 0.07 * L * k;
    if (sw > 0.5) {
      const g = d[0] ? out.createLinearGradient(e, 0, e + sgn * sw, 0) : out.createLinearGradient(0, e, 0, e + sgn * sw);
      g.addColorStop(0, rgba('#2b2520', 0.28 * k)); g.addColorStop(0.35, rgba('#2b2520', 0.1 * k)); g.addColorStop(1, rgba('#2b2520', 0));
      out.fillStyle = g; const s0 = Math.min(e, e + sgn * sw);
      d[0] ? out.fillRect(s0, 0, sw, H) : out.fillRect(0, s0, W, sw);
    }
    out.drawImage(B, -d[0] * off, -d[1] * off, W, H);
    const lw = Math.max(1, 2 * env.scale), le = sgn < 0 ? e : e - lw; // lit deckle on the new sheet's leading edge
    out.fillStyle = `rgba(255,252,244,${(0.45 * k).toFixed(3)})`; d[0] ? out.fillRect(le, 0, lw, H) : out.fillRect(0, le, W, lw);
    out.restore();
  },
  // Ink drop lands at (opt.x, opt.y) (design px; default anchor / frame centre) and blooms: a feathered, fibre-edged ink
  // blot (opt.color, default palette.ink) spreads ahead of B, which opens inside it; opt.blots satellite blots (default 6)
  // bloom off it and merge, with a few splatter flecks. No flash. Pure A at the window start, pure B from p ≈ 0.9.
  ink_bloom(out, A, B, p, opt, env) {
    const { W, H } = env, s = env.scale, P = clamp(p);
    const x = (opt.x ?? opt.anchor?.[0] ?? 540) * s, y = (opt.y ?? opt.anchor?.[1] ?? 960) * s;
    const ink = opt.color ?? env.palette?.ink ?? '#16131C', n = Math.max(0, Math.round(opt.blots ?? 6)), seed = opt.seed ?? env.seed ?? 'ink';
    const Rmax = (farCorner(x, y, env) / (0.845 * 0.95)) * 1.02; // inner feather layer of B reaches every corner at t = 1
    const grow = (t) => 0.18 * satN(t, 0.15) + 0.82 * t ** 2.2; // quick bloom off the impact, then a steady spread to the corners
    const tI = clamp((P - 0.02) / 0.84), tB = clamp((P - 0.07) / 0.83); // ink leads, B follows and covers at p = 0.9
    const band = 0.04 * H * satN(clamp((P - 0.02) / 0.14), 0.35);
    const blots = [{ x, y, rI: Rmax * grow(tI) + band, rB: Rmax * grow(tB), key: `${seed}m` }];
    for (let i = 0; i < n; i++) {
      const h = (k) => hash(seed, 'ib', i, k), a = (2 * Math.PI * (i + h(0))) / n, d = (0.2 + 0.26 * h(1)) * H, r = (0.07 + 0.08 * h(2)) * H, t0 = 0.08 + 0.3 * h(3);
      const g = (t) => satN(clamp((P - t) / 0.32), 0.3);
      blots.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.85, rI: (r + 0.35 * band) * g(t0), rB: 0.9 * r * g(t0 + 0.06), key: `${seed}s${i}` });
    }
    out.drawImage(A, 0, 0, W, H);
    out.save(); out.fillStyle = ink;
    for (const b of blots) {
      if (b.rI < 0.5) continue;
      for (const [k, al] of [[1, 0.3], [0.97, 0.45], [0.94, 0.9]]) { out.globalAlpha = al; blotPath(out, b.x, b.y, b.rI * k, b.key, `i${k}`, P, true, env); out.fill(); }
    }
    for (let i = 0; i < 2 * n; i++) { // splatter flecks thrown off the impact (secondary action); B swallows them later
      const h = (k) => hash(seed, 'sp', i, k), pop = ease.outBack(clamp((P - 0.02 - 0.06 * h(0)) / 0.08));
      if (pop <= 0) continue;
      const a = h(1) * 2 * Math.PI, d = (0.06 + 0.17 * h(2)) * H * (0.6 + 0.4 * pop), r = (5 + 13 * h(3) ** 2) * s * pop;
      out.globalAlpha = 0.9; out.beginPath(); out.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, r, r * (0.75 + 0.25 * h(4)), a, 0, 2 * Math.PI); out.fill();
    }
    out.restore();
    const tx = env.tmpx; // B through the blots: stepped-feather mask, then source-in
    tx.save(); tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, W, H); tx.fillStyle = '#000';
    for (const b of blots) {
      if (b.rB < 0.5) continue;
      for (const [k, al] of [[1, 0.35], [0.975, 0.5], [0.95, 1]]) { tx.globalAlpha = al; blotPath(tx, b.x, b.y, b.rB * k, b.key, `b${k}`, P, false, env); tx.fill(); }
    }
    tx.globalAlpha = 1; tx.globalCompositeOperation = 'source-in'; tx.drawImage(B, 0, 0, W, H);
    tx.restore(); tx.globalCompositeOperation = 'source-over';
    out.drawImage(env.tmp, 0, 0);
  },
  cut(out, A, B, p, opt, env) { out.drawImage(p < 0.5 ? A : B, 0, 0, env.W, env.H); },
};
export const TRANSITION_TYPES = Object.keys(transition).filter((k) => k !== 'cut');
export { rgba };

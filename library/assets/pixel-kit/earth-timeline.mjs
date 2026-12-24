// Shared helpers for sc01 (earthly life line). Pure, no state beyond static caches built from constants.
export const S = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const ih = (a, b = 0, c = 0) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// speed profile (world px per frame) and walk phase, integrated once into tables
export function vel(F) {
  if (F < 1) return 0;
  let v = 0.12 + 0.0042 * F;
  v *= 1 - 0.88 * (S(F, 198, 210) - S(F, 282, 300));
  v += 2.4 * S(F, 408, 440) * (1 - S(F, 448, 486));
  v *= 1 - 0.85 * S(F, 484, 524);
  v *= 1 - S(F, 556, 576);
  return v;
}
export const X = new Float32Array(800), PH = new Float32Array(800);
for (let F = 1; F < 800; F++) { const v = vel(Math.min(F, 760)); X[F] = X[F - 1] + v; PH[F] = PH[F - 1] + Math.min(1.7, 0.5 + v * 0.8); }
export const Xat = (F) => X[Math.max(0, Math.min(799, Math.round(F)))];
export const AGES = [[0, 0], [48, 1], [132, 3], [174, 6], [198, 10], [312, 18], [336, 25], [372, 30], [402, 40], [426, 50], [456, 60], [474, 70], [546, 80]];
export function ageAt(F) { let a = AGES[0]; for (const e of AGES) if (F >= e[0]) a = e; return a; }
const G = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001010010', 8: '111101111101111', 9: '111101111001111', A: '010101111101101', G: '111100101101111', E: '111100110100111', ':': '000010000010000', '?': '111001011000010' };
export function text35(p, str, x, y, color, s = 1) {
  p.fillStyle = color;
  for (let k = 0; k < str.length; k++) { const g = G[str[k]]; if (!g) continue; for (let i = 0; i < 15; i++) if (g[i] === '1') p.fillRect(x + k * 4 * s + (i % 3) * s, y + Math.floor(i / 3) * s, s, s); }
}
export const textW = (str, s = 1) => (str.length * 4 - 1) * s;
// stretchable sprite: sx/sy scale about bottom-centre, flash, alpha, palette override
const muteCache = new Map();
function mute(c) {
  if (!c || c[0] !== '#' || c.length !== 7) return c; let m = muteCache.get(c); if (m) return m;
  const n = parseInt(c.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255, l = 0.3 * r + 0.59 * g + 0.11 * b, k = 0.3, d = 0.82;
  const f = (v) => Math.round((l + (v - l) * k) * d + 6); m = `rgb(${f(r)},${f(g)},${f(b) + 4})`; muteCache.set(c, m); return m;
}
export function drawSpr(p, def, fi, cx, bottom, o = {}) {
  const { sx = 1, sy = 1, flash = null, alpha = 1, pal = def.palette, flip = false } = o;
  const n = def.frames.length, fr = def.frames[((fi % n) + n) % n], H = fr.length, W = fr[0].length;
  p.save(); p.globalAlpha *= alpha;
  for (let j = 0; j < H; j++) {
    const y0 = bottom + 1 - Math.round((H - j) * sy), y1 = bottom + 1 - Math.round((H - j - 1) * sy); if (y1 <= y0) continue;
    const row = fr[j];
    for (let i = 0; i < W; i++) {
      const ch = row[flip ? W - 1 - i : i]; if (ch === '.') continue;
      const col = flash ?? mute(pal[ch]); if (!col) continue;
      const x0 = cx + Math.round((i - W / 2) * sx), x1 = cx + Math.round((i + 1 - W / 2) * sx); if (x1 <= x0) continue;
      p.fillStyle = col; p.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
  }
  p.restore();
}
const grayCache = new Map();
export function grayed(def, key, level) {
  const q = Math.round(level * 8), k = key + q; let d = grayCache.get(k); if (d) return d;
  d = { ...def, frames: def.frames.map((fr) => fr.map((r, y) => r.split('').map((c, x) => (c === 'h' && ih(x, y, 5) < q / 8 ? 'g' : c)).join(''))) };
  grayCache.set(k, d); return d;
}
// outline-only sprite: keep just the 'o' ring, recolour it
export function outlineDef(def) {
  return { ...def, frames: def.frames.map((fr) => fr.map((r) => r.replace(/[^o.]/g, '.'))), palette: { ...def.palette, o: '#6D7889' } };
}

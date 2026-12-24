// Offline synth primitives: oscillators, filters, envelopes, reverb, saturation, WAV IO, loudness, limiter.
import fs from 'node:fs';

export const SR = 48000;
export const db2g = (d) => 10 ** (d / 20);
export const g2db = (g) => 20 * Math.log10(Math.max(g, 1e-12));
export const nsamp = (sec) => Math.max(1, Math.round(sec * SR));
export const zeros = (n) => new Float32Array(n);

export function whiteNoise(n, rand) {
  const o = new Float32Array(n);
  for (let i = 0; i < n; i++) o[i] = rand() * 2 - 1;
  return o;
}

// ---- oscillators (polyBLEP saw/square). freq: Hz or fn(tSec) → Hz.
const polyblep = (t, dt) => {
  if (t < dt) { t /= dt; return t + t - t * t - 1; }
  if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; }
  return 0;
};
export function osc(type, freq, n, phase = 0) {
  const out = new Float32Array(n), fn = typeof freq === 'function';
  let ph = phase;
  for (let i = 0; i < n; i++) {
    const f = fn ? freq(i / SR) : freq, dt = f / SR;
    let v;
    if (type === 'saw') v = 2 * ph - 1 - polyblep(ph, dt);
    else if (type === 'square') v = (ph < 0.5 ? 1 : -1) + polyblep(ph, dt) - polyblep((ph + 0.5) % 1, dt);
    else if (type === 'tri') v = 4 * Math.abs(ph - 0.5) - 1;
    else v = Math.sin(2 * Math.PI * ph);
    out[i] = v;
    ph += dt; if (ph >= 1) ph -= 1;
  }
  return out;
}
export const expSweep = (f0, f1, dur) => (t) => f0 * (f1 / f0) ** Math.min(1, Math.max(0, t / dur));

// ---- RBJ biquad. fc: Hz or fn(tSec) → Hz (coefficients refreshed every 16 samples).
export function biquad(x, type, fc, q = 0.707) {
  const n = x.length, y = new Float32Array(n), fn = typeof fc === 'function';
  let z1 = 0, z2 = 0, b0, b1, b2, a1, a2;
  const set = (f) => {
    f = Math.min(Math.max(f, 10), SR * 0.45);
    const w = (2 * Math.PI * f) / SR, cw = Math.cos(w), al = Math.sin(w) / (2 * q);
    if (type === 'lowpass') { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = b0; }
    else if (type === 'highpass') { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = b0; }
    else if (type === 'bandpass') { b0 = al; b1 = 0; b2 = -al; }
    else { b0 = 1; b1 = -2 * cw; b2 = 1; } // notch
    const a0 = 1 + al;
    a1 = (-2 * cw) / a0; a2 = (1 - al) / a0; b0 /= a0; b1 /= a0; b2 /= a0;
  };
  if (!fn) set(fc);
  for (let i = 0; i < n; i++) {
    if (fn && (i & 15) === 0) set(fc(i / SR));
    const xi = x[i], yi = b0 * xi + z1;
    z1 = b1 * xi - a1 * yi + z2; z2 = b2 * xi - a2 * yi; y[i] = yi;
  }
  return y;
}
// Generic IIR with explicit coefficients (a0 = 1).
export function iir(x, b, a) {
  const y = new Float32Array(x.length);
  let z1 = 0, z2 = 0;
  for (let i = 0; i < x.length; i++) {
    const xi = x[i], yi = b[0] * xi + z1;
    z1 = b[1] * xi - a[1] * yi + z2; z2 = b[2] * xi - a[2] * yi; y[i] = yi;
  }
  return y;
}

// ---- envelopes and buffer helpers
export function envExp(n, tau, attack = 0.001) {
  const o = new Float32Array(n), a = Math.max(1, Math.round(attack * SR));
  for (let i = 0; i < n; i++) o[i] = (i < a ? i / a : 1) * Math.exp(-i / SR / tau);
  return o;
}
export function mul(x, e) { for (let i = 0; i < x.length; i++) x[i] *= e[i] ?? 0; return x; }
export function scale(x, g) { for (let i = 0; i < x.length; i++) x[i] *= g; return x; }
export function add(dst, src, at = 0, g = 1) {
  for (let i = 0; i < src.length; i++) { const j = at + i; if (j >= dst.length) break; if (j >= 0) dst[j] += src[i] * g; }
}
export function mix(...parts) { // [[buf, gain], ...] → new buffer of max length
  const n = Math.max(...parts.map(([b]) => b.length)), o = new Float32Array(n);
  for (const [b, g] of parts) add(o, b, 0, g);
  return o;
}
export function peak(x) { let p = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > p) p = a; } return p; }
export function normalize(x, target = 1) { const p = peak(x); if (p > 0) scale(x, target / p); return x; }
export function fade(x, inSec = 0, outSec = 0.003) {
  const a = Math.round(inSec * SR), b = Math.round(outSec * SR), n = x.length;
  for (let i = 0; i < Math.min(a, n); i++) x[i] *= i / a;
  for (let i = 0; i < Math.min(b, n); i++) x[n - 1 - i] *= i / b;
  return x;
}
export function saturate(x, drive = 1) { const k = Math.tanh(drive); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * drive) / k; return x; }
export function boxSmooth(x, w) { // centered moving average via prefix sums
  const n = x.length, ps = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) ps[i + 1] = ps[i] + x[i];
  const o = new Float32Array(n), h = Math.floor(w / 2);
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - h), b = Math.min(n, i + h + 1); o[i] = (ps[b] - ps[a]) / (b - a); }
  return o;
}

// ---- Schroeder reverb (4 damped combs + 2 allpass). Returns longer buffer: dry + wet·reverb.
export function reverb(x, { decay = 0.7, wet = 0.25, tail = 0.8, size = 1, damp = 0.35 } = {}) {
  const n = x.length + nsamp(tail), inp = new Float32Array(n);
  inp.set(x);
  const rev = new Float32Array(n);
  for (const d0 of [1557, 1617, 1491, 1422]) {
    const d = Math.round((d0 * size * SR) / 44100), fb = 10 ** ((-3 * d) / (SR * decay)), buf = new Float32Array(d);
    let idx = 0, lp = 0;
    for (let i = 0; i < n; i++) {
      const y = buf[idx];
      lp = y * (1 - damp) + lp * damp;
      buf[idx] = inp[i] + lp * fb;
      if (++idx >= d) idx = 0;
      rev[i] += y * 0.25;
    }
  }
  let sig = rev;
  for (const [d0, g] of [[225, 0.5], [556, 0.5]]) {
    const d = Math.round((d0 * SR) / 44100), buf = new Float32Array(d), o = new Float32Array(n);
    let idx = 0;
    for (let i = 0; i < n; i++) { const bo = buf[idx], v = sig[i] + bo * g; buf[idx] = v; o[i] = bo - v * g; if (++idx >= d) idx = 0; }
    sig = o;
  }
  const out = new Float32Array(n);
  out.set(x);
  for (let i = 0; i < n; i++) out[i] += sig[i] * wet * 2;
  return out;
}

// ---- theory
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const SCALES = { 'minor pentatonic': [0, 3, 5, 7, 10], 'major pentatonic': [0, 2, 4, 7, 9], minor: [0, 2, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11] };
export function parseKey(str = 'A minor pentatonic') {
  const m = /^([A-Ga-g])([#b]?)\s*(.*)$/.exec(String(str).trim()) ?? ['', 'A', '', 'minor pentatonic'];
  let root = NOTE[m[1].toUpperCase()];
  if (m[2] === '#') root++; if (m[2] === 'b') root--;
  const mode = (m[3] || 'minor pentatonic').toLowerCase();
  return { root: (root + 12) % 12, scale: SCALES[mode] ?? SCALES['minor pentatonic'], mode, minor: /minor/.test(mode) };
}
export const midiHz = (m) => 440 * 2 ** ((m - 69) / 12);
export const rootMidi = (key, octave) => 12 * (octave + 1) + key.root;
export function noteHz(key, degree, octave) {
  const s = key.scale, d = Math.round(degree);
  const semis = s[((d % s.length) + s.length) % s.length] + 12 * Math.floor(d / s.length);
  return midiHz(rootMidi(key, octave) + semis) * (key.tune ?? 1); // key.tune: score.tune_cents (supplied tracks that are not at A440)
}

// ---- WAV (32-bit float stereo)
export function writeWav(path, L, R, sr = SR) {
  const n = L.length, buf = Buffer.alloc(44 + n * 8);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 8, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(3, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 8, 28); buf.writeUInt16LE(8, 32); buf.writeUInt16LE(32, 34); buf.write('data', 36); buf.writeUInt32LE(n * 8, 40);
  let o = 44;
  for (let i = 0; i < n; i++) { buf.writeFloatLE(L[i], o); buf.writeFloatLE(R[i], o + 4); o += 8; }
  fs.writeFileSync(path, buf);
}

// ---- ITU-R BS.1770 integrated loudness (48 kHz K-weighting, two-stage gating).
const KB1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], KA1 = [1, -1.69065929318241, 0.73248077421585];
const KB2 = [1, -2, 1], KA2 = [1, -1.99004745483398, 0.99007225036621];
export function integratedLUFS(L, R) {
  const ch = [L, R].map((x) => iir(iir(x, KB1, KA1), KB2, KA2));
  const blk = Math.round(0.4 * SR), hop = Math.round(0.1 * SR), n = L.length;
  const ms = [];
  for (let s = 0; s + blk <= n; s += hop) {
    let sum = 0;
    for (const y of ch) { let a = 0; for (let i = s; i < s + blk; i++) a += y[i] * y[i]; sum += a / blk; }
    ms.push(sum);
  }
  if (!ms.length) return -70;
  const lk = (m) => -0.691 + 10 * Math.log10(m);
  const abs = ms.filter((m) => lk(m) > -70);
  if (!abs.length) return -70;
  const rel = lk(abs.reduce((a, b) => a + b, 0) / abs.length) - 10;
  const kept = abs.filter((m) => lk(m) > rel);
  return kept.length ? lk(kept.reduce((a, b) => a + b, 0) / kept.length) : -70;
}

// ---- look-ahead brickwall limiter (sample-peak ceiling in dBFS).
export function limit(L, R, ceilDb = -2, lookMs = 6) {
  const n = L.length, W = Math.max(2, Math.round((lookMs / 1000) * SR)), ceil = db2g(ceilDb);
  const g = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = Math.max(Math.abs(L[i]), Math.abs(R[i])); g[i] = p > ceil ? ceil / p : 1; }
  const gmin = new Float32Array(n), dq = new Int32Array(n);
  let h = 0, t = 0;
  for (let i = n - 1; i >= 0; i--) {
    while (t > h && g[dq[t - 1]] >= g[i]) t--;
    dq[t++] = i;
    while (dq[h] > i + W - 1) h++;
    gmin[i] = g[dq[h]];
  }
  const ps = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) ps[i + 1] = ps[i] + gmin[i];
  for (let i = 0; i < n; i++) {
    const a = i - W + 1; // average gmin over [i-W+1, i]; indices < 0 reuse gmin[0]
    const pad = a < 0 ? -a : 0, sum = ps[i + 1] - ps[Math.max(0, a)] + pad * gmin[0];
    const gg = sum / W;
    L[i] *= gg; R[i] *= gg;
  }
}
export function samplePeakDb(L, R) { return g2db(Math.max(peak(L), peak(R))); }

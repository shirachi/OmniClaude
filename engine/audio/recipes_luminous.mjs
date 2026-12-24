// LUMINOUS PALETTE (added for word-and-light; additive: registers new recipes, existing recipes untouched).
// sparkle: granular glints (tiny FM pings, key pentatonic, seeded); variant run = ascending run.
// glow: slow-attack warm pad + breathy air (variant bright adds sparkle). thread: silky rising zip ending in a soft ping.
// burst: soft deep impact + shimmer tail. flesh: warm sub swell + choir-like pad + sparkle bloom. chord: full pentatonic chime chord.
import { SR, nsamp, osc, expSweep, biquad, envExp, whiteNoise, mix, normalize, fade, saturate, reverb, noteHz, mul } from './synth.mjs';
import { recipes, SUSTAIN_RECIPES, DEFAULT_GAIN_DB } from './recipes.mjs';

const _grain = (out, c, at, f, amp, tau) => {
  const n = nsamp(tau * 6), s = nsamp(at), idx0 = 1.5 + c.rand() * 1.5;
  let p = 0, pm = 0;
  for (let i = 0; i < n && s + i < out.length; i++) {
    const t = i / SR;
    out[s + i] += amp * Math.sin(2 * Math.PI * p + idx0 * Math.exp(-t / (tau * 0.4)) * Math.sin(2 * Math.PI * pm)) * Math.exp(-t / tau) * Math.min(1, t / 0.0015);
    p += f / SR; pm += (f * 2.01) / SR;
  }
};
const _sparkleBuf = (c, dur, count, run = false, oct0 = 6) => {
  const out = new Float32Array(nsamp(dur + 0.45)), r = c.rand;
  for (let k = 0; k < count; k++) {
    const at = run ? (k / count) * dur * 0.9 + r() * 0.02 : Math.pow(r(), 1.4) * dur;
    const deg = run ? (k % 5) + 5 * Math.floor(k / 5) : Math.floor(r() * 10);
    const f = noteHz(c.key, deg, oct0) * (c.pitchMul ?? 1) * (1 + (r() - 0.5) * 0.004);
    _grain(out, c, at, f, (0.35 + r() * 0.65) * (run ? 1 : 1 - at / (dur * 1.4)), 0.03 + r() * 0.09);
  }
  return out;
};
const _pad = (c, n, dur, degs, oct, lpFrom, lpTo, atkPow = 1.6, rel = 0.35) => {
  const vs = degs.flatMap((d) => { const f = noteHz(c.key, d, oct) * (c.pitchMul ?? 1); return [osc('saw', f * 0.997, n), osc('saw', f * 1.003, n), osc('sine', f, n)]; });
  let x = mix(...vs.map((v, i) => [v, i % 3 === 2 ? 0.5 : 0.18]));
  x = biquad(x, 'lowpass', expSweep(lpFrom, lpTo, dur), 0.7);
  const env = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / SR; env[i] = t < dur * 0.55 ? (t / (dur * 0.55)) ** atkPow : Math.exp(-(t - dur * 0.55) / rel); }
  return mul(x, env);
};
Object.assign(recipes, {
  sparkle(c) {
    const dur = c.durS ?? 0.55, run = c.variant === 'run', cnt = Math.round(14 + 22 * Math.min(1.2, dur) + (c.intensity ?? 0.5) * 8);
    const x = _sparkleBuf(c, dur, cnt, run);
    return fade(normalize(reverb(biquad(x, 'highpass', 900, 0.7), { decay: 0.9, wet: 0.28, tail: 0.7 })), 0, 0.05);
  },
  glow(c) {
    const dur = c.durS ?? 1.2, n = nsamp(dur + 0.6);
    const pad = _pad(c, n, dur, [0, 2, 4], 3, 250, 2600, 1.8, 0.3);
    const e = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / SR; e[i] = (t < dur * 0.6 ? (t / (dur * 0.6)) ** 1.5 : Math.exp(-(t - dur * 0.6) / 0.3)) * 0.35; }
    const air = mul(biquad(biquad(whiteNoise(n, c.rand), 'bandpass', expSweep(2200, 5200, dur), 0.8), 'lowpass', 7000, 0.7), e);
    const parts = [[normalize(pad), 1], [air, 0.5]];
    if (c.variant === 'bright') parts.push([_sparkleBuf(c, Math.min(dur, 1), 22), 0.55]);
    return fade(normalize(reverb(mix(...parts), { decay: 1.2, wet: 0.3, tail: 1.0 })), 0.01, 0.15);
  },
  thread(c) {
    const dur = c.durS ?? 0.6, tail = 0.35, n = nsamp(dur + tail), pm = c.pitchMul ?? 1, cf = expSweep(900 * pm, 9000 * pm, dur);
    const x = biquad(biquad(whiteNoise(n, c.rand), 'bandpass', cf, 3), 'bandpass', cf, 3);
    const f0 = noteHz(c.key, 0, 6) * pm;
    const zip = osc('sine', (t) => f0 * 2 ** (Math.min(t, dur) / dur), n);
    const env = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / SR; env[i] = t < dur ? (t / dur) ** 2.2 : Math.exp(-(t - dur) / 0.07); }
    const body = mix([normalize(x), 1], [zip, 0.18]);
    const ping = new Float32Array(n); _grain(ping, c, dur, noteHz(c.key, 4, 7) * pm, 0.5, 0.12);
    return fade(normalize(reverb(mix([mul(body, env), 1], [ping, 0.35]), { decay: 0.8, wet: 0.2, tail: 0.5 })), 0.004, 0.05);
  },
  burst(c) {
    const n = nsamp(2.0), root = noteHz(c.key, 0, 1);
    const body = mul(osc('sine', (t) => (t < 0.35 ? expSweep(root * 2, root, 0.35)(t) : root), n), envExp(n, 0.42, 0.006));
    const soft = mul(biquad(whiteNoise(nsamp(0.4), c.rand), 'lowpass', 2500, 0.7), envExp(nsamp(0.4), 0.09, 0.004));
    const air = mul(biquad(whiteNoise(nsamp(1.6), c.rand), 'bandpass', 4000, 0.6), envExp(nsamp(1.6), 0.5, 0.01));
    const sh = new Float32Array(n); sh.set(_sparkleBuf(c, 1.2, 46).subarray(0, n));
    const parts = [[saturate(body, 1.3), 1], [soft, 0.35], [air, 0.12], [sh, 0.5]];
    if (c.sub) parts.push([mul(osc('sine', expSweep(48, 32, 0.6), n), envExp(n, 0.5, 0.004)), 0.7]);
    return fade(normalize(reverb(mix(...parts), { decay: 1.3, wet: 0.25, tail: 1.2 })), 0, 0.2);
  },
  flesh(c) {
    const n = nsamp(4.2), root = noteHz(c.key, 0, 1), dur = 2.2;
    const e = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / SR; e[i] = Math.min(1, t / 0.9) ** 1.5 * Math.exp(-Math.max(0, t - 1.4) / 1.0); }
    const sub = mul(osc('sine', expSweep(root, root * 1.5, dur), n), e);
    const pad = _pad(c, n, dur, [0, 2, 4, 5], 3, 300, 3000, 1.3, 0.9);
    const choir = mix([biquad(pad, 'bandpass', 800, 3), 1], [biquad(pad, 'bandpass', 1250, 4), 0.7], [biquad(pad, 'bandpass', 2600, 5), 0.3]);
    const bloom = new Float32Array(n); bloom.set(_sparkleBuf(c, 1.8, 60, false, 6).subarray(0, n));
    return fade(normalize(reverb(mix([normalize(sub), 0.9], [normalize(choir), 0.8], [bloom, 0.45]), { decay: 1.6, wet: 0.35, tail: 1.8 })), 0.002, 0.4);
  },
  chord(c) {
    const n = nsamp(3.0), out = new Float32Array(n), degs = [0, 2, 4, 5, 7, 9];
    degs.forEach((d, k) => _grain(out, c, k * 0.035, noteHz(c.key, d, 5) * (c.pitchMul ?? 1), 1 - k * 0.08, 0.5));
    _grain(out, c, 0, noteHz(c.key, 0, 4) * (c.pitchMul ?? 1), 0.8, 0.9);
    const sp = _sparkleBuf(c, 0.9, 20, false, 7);
    return fade(normalize(reverb(mix([out, 1], [sp, 0.25]), { decay: 1.6, wet: 0.35, tail: 1.8 })), 0, 0.4);
  },
});
['glow', 'thread'].forEach((k) => SUSTAIN_RECIPES.add(k));
Object.assign(DEFAULT_GAIN_DB, { sparkle: -14, glow: -16, thread: -14, burst: -8, flesh: -9, chord: -11 });

// glint: fast glassy ping (1 ms attack) on pentatonic degrees in octaves 6-7 + highpassed click; energy at 2-6 kHz so it sits above the voice.
Object.assign(recipes, {
  glint(c) {
    const n = nsamp(0.9), out = new Float32Array(n), d = c.degree ?? 0;
    [[d, 6, 1], [d + 2, 7, 0.6], [d + 4, 7, 0.45]].forEach(([dg, oc, a], k) => _grain(out, c, k * 0.045, noteHz(c.key, dg, oc) * (c.pitchMul ?? 1), a, 0.22 - k * 0.04));
    const click = mul(biquad(whiteNoise(nsamp(0.012), c.rand), 'highpass', 3500, 0.7), envExp(nsamp(0.012), 0.003, 0.0002));
    const sp = _sparkleBuf(c, 0.35, 10, false, 7);
    return fade(normalize(reverb(mix([out, 1], [click, 0.3], [sp, 0.3]), { decay: 0.9, wet: 0.25, tail: 0.6 })), 0, 0.08);
  },
});
Object.assign(DEFAULT_GAIN_DB, { glint: -14 });

// ambience variant airpad: soft airy shimmer + in-key drone pad (score.ambience type "airpad"); other variants fall through.
const _amb0 = recipes.ambience;
recipes.ambience = (c) => {
  if (c.variant !== 'airpad') return _amb0(c);
  const dur = c.durS ?? 4, n = nsamp(dur), r = c.rand;
  const tones = [[0, 3, 0.5], [4, 3, 0.35], [7, 3, 0.3], [2, 4, 0.2]].map(([d, o, a]) => mul(osc('sine', noteHz(c.key, d, o), n), (() => { const e = new Float32Array(n), ph = r() * 6, rt = 0.05 + r() * 0.08; for (let i = 0; i < n; i++) e[i] = a * (0.65 + 0.35 * Math.sin(2 * Math.PI * rt * i / SR + ph)); return e; })()));
  const air = (() => { const x = biquad(biquad(whiteNoise(n, r), 'bandpass', 4200, 0.7), 'highpass', 2500, 0.7), e = new Float32Array(n); for (let i = 0; i < n; i++) e[i] = 0.12 * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.11 * i / SR)); return mul(x, e); })();
  return normalize(fade(mix(...tones.map((t) => [t, 1]), [air, 1]), Math.min(1.2, dur / 3), Math.min(1.5, dur / 3)));
};

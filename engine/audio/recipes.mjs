// SFX recipes from library/dna/audio.md. Each recipe(c) returns a mono Float32Array peak-normalised to 1.0
// (the mixer applies gain_db). c = {rand, key, degree|null, pitchMul, durS, sub, intensity}.
import { SR, nsamp, osc, expSweep, biquad, envExp, whiteNoise, mix, scale, normalize, fade, saturate, reverb, noteHz, mul } from './synth.mjs';

const hz = (c, oct, fallbackDeg = 0) => noteHz(c.key, c.degree ?? fallbackDeg, oct) * (c.pitchMul ?? 1);
const clickNoise = (c, ms, hp = 2000) => biquad(whiteNoise(nsamp(ms / 1000), c.rand), 'highpass', hp, 0.7);

export const recipes = {
  // sine 90→45 Hz drop (tuned to the key root when pitch is given) + noise click + low-passed tail (+ optional sub).
  impact(c) {
    const f0 = (c.degree != null ? noteHz(c.key, c.degree, 2) : 90) * (c.pitchMul ?? 1), f1 = f0 / 2, n = nsamp(0.95);
    const body = mul(osc('sine', (t) => (t < 0.25 ? expSweep(f0, f1, 0.25)(t) : f1), n), envExp(n, 0.13, 0.0005));
    const click = mul(clickNoise(c, 8), envExp(nsamp(0.008), 0.002, 0.0002));
    const tailN = nsamp(0.6);
    const tail = mul(biquad(whiteNoise(tailN, c.rand), 'lowpass', 600, 0.7), envExp(tailN, 0.22, 0.003));
    const parts = [[body, 1], [click, 0.6], [tail, 0.45]];
    if (c.sub) {
      const sn = nsamp(0.8);
      parts.push([saturate(mul(osc('sine', expSweep(55, 35, 0.4), sn), envExp(sn, 0.3, 0.002)), 1.8), 0.9]);
    }
    return fade(normalize(saturate(mix(...parts), 1.4)), 0, 0.004);
  },
  // band-passed noise sweep 250→4000 Hz, swelling to a peak near the end of durS, short tail.
  whoosh(c) {
    const dur = c.durS ?? 0.5, tail = 0.15, n = nsamp(dur + tail), pm = c.pitchMul ?? 1;
    const cf = expSweep(250 * pm, 4000 * pm, dur);
    let x = biquad(whiteNoise(n, c.rand), 'bandpass', cf, 1.5);
    x = biquad(x, 'bandpass', cf, 1.5);
    const tp = dur * 0.8, env = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / SR; env[i] = t < tp ? (t / tp) ** 2 : Math.exp(-(t - tp) / 0.1); }
    return fade(normalize(mul(x, env)), 0, 0.005);
  },
  // saw + noise, cutoff 300→8000 Hz, pitch +7 semitones; ends abruptly into the hit.
  riser(c) {
    const dur = c.durS ?? 1.0, n = nsamp(dur), f0 = noteHz(c.key, 0, 3) * (c.pitchMul ?? 1), f1 = f0 * 2 ** (7 / 12);
    const cut = expSweep(300, 8000, dur);
    const saw = biquad(osc('saw', expSweep(f0, f1, dur), n), 'lowpass', cut, 1.2);
    const nz = biquad(biquad(whiteNoise(n, c.rand), 'highpass', 1500, 0.7), 'bandpass', cut, 0.9);
    const env = new Float32Array(n);
    for (let i = 0; i < n; i++) env[i] = ((i / n) ** 2.2) * 0.95 + 0.05 * (i / n);
    return fade(normalize(mul(mix([saw, 0.7], [nz, 0.55]), env)), 0.004, 0.003);
  },
  // key-tuned sine/triangle blip, 25-40 ms, tiny pitch drop + click.
  pop(c) {
    const f = hz(c, 5), n = nsamp(0.15);
    const body = mul(osc('sine', (t) => f * (1 + 0.12 * Math.exp(-t / 0.006)), n), envExp(n, 0.02, 0.001));
    const harm = mul(osc('tri', f * 2, n), envExp(n, 0.012, 0.001));
    const click = mul(clickNoise(c, 2, 3000), envExp(nsamp(0.002), 0.001, 0.0001));
    return fade(normalize(mix([body, 1], [harm, 0.15], [click, 0.25])), 0, 0.003);
  },
  tick(c) {
    const f = hz(c, 6), n = nsamp(0.08);
    const body = mul(osc('tri', f, n), envExp(n, 0.009, 0.0005));
    const click = mul(clickNoise(c, 1.5, 4000), envExp(nsamp(0.0015), 0.0008, 0.0001));
    return fade(normalize(mix([body, 1], [click, 0.3])), 0, 0.002);
  },
  // 2-operator FM bell (ratio 3.5, decaying index) + a quiet fifth, light reverb.
  chime(c) {
    const f = hz(c, 5), n = nsamp(1.0), out = new Float32Array(n);
    let pc = 0, pm = 0, p5 = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR, idx = 4 * Math.exp(-t / 0.12);
      out[i] = Math.sin(2 * Math.PI * pc + idx * Math.sin(2 * Math.PI * pm)) * Math.exp(-t / 0.28) * Math.min(1, t / 0.002)
        + 0.3 * Math.sin(2 * Math.PI * p5) * Math.exp(-t / 0.2);
      pc += f / SR; pm += (f * 3.5) / SR; p5 += (f * 1.5) / SR;
    }
    return fade(normalize(reverb(out, { decay: 0.9, wet: 0.3, tail: 0.6 })), 0, 0.01);
  },
  // pad chord fade-in with the low-pass opening (root, fifth, octave).
  swell(c) {
    const dur = c.durS ?? 0.9, n = nsamp(dur + 0.3), base = noteHz(c.key, 0, 3) * (c.pitchMul ?? 1);
    const voices = [1, 2 ** (7 / 12), 2].flatMap((m) => [osc('saw', base * m * 0.996, n), osc('saw', base * m * 1.004, n)]);
    let x = mix(...voices.map((v) => [v, 0.3]));
    x = biquad(x, 'lowpass', expSweep(300, 4000, dur), 0.9);
    const env = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / SR; env[i] = t < dur ? (t / dur) ** 1.5 : Math.exp(-(t - dur) / 0.1); }
    return fade(normalize(mul(x, env)), 0.003, 0.01);
  },
  // sub sine 55→35 Hz with soft saturation.
  drop(c) {
    const n = nsamp(0.8), pm = c.pitchMul ?? 1;
    return fade(normalize(saturate(mul(osc('sine', expSweep(55 * pm, 35 * pm, 0.4), n), envExp(n, 0.35, 0.002)), 2)), 0, 0.01);
  },

  // ---- emotional sound (library/dna/audio.md, section emotion). c.variant picks the flavour. ----
  // breath: band-passed noise with a formant-like peak. in | out | sigh | gasp | shaky (trembling exhale: fear, crying).
  breath(c) {
    const v = c.variant ?? 'out', pm = c.pitchMul ?? 1;
    const spec = { in: [0.7, 1300, 1700, 'rise'], out: [0.9, 1000, 750, 'fall'], sigh: [1.5, 1200, 650, 'sigh'], gasp: [0.22, 1700, 2100, 'rise'], shaky: [1.3, 950, 700, 'fall'] }[v] ?? [0.9, 1000, 750, 'fall'];
    const [dur, f0, f1, shape] = spec, n = nsamp(dur);
    let x = biquad(whiteNoise(n, c.rand), 'bandpass', expSweep(f0 * pm, f1 * pm, dur), 1.1);
    x = mix([x, 1], [biquad(whiteNoise(n, c.rand), 'lowpass', 500, 0.7), 0.35]);
    const env = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / n;
      let e = shape === 'rise' ? Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.8 * (0.4 + 0.6 * t)
        : shape === 'sigh' ? (t < 0.3 ? Math.sin((Math.PI / 2) * (t / 0.3)) * 0.6 : 0.6 + 0.4 * Math.sin(Math.PI * ((t - 0.3) / 0.7)) * (1 - (t - 0.3) / 0.7) ** 0.5)
        : Math.min(1, t / 0.08) * (1 - t) ** 1.6;
      if (v === 'shaky') e *= 0.6 + 0.4 * Math.abs(Math.sin(2 * Math.PI * 4.5 * t * dur + c.rand() * 0.2));
      if (v === 'gasp') e *= Math.min(1, t / 0.04);
      env[i] = Math.max(0, e);
    }
    return fade(normalize(mul(x, env)), 0.004, 0.02);
  },
  // heartbeat: low lub-dub (dub softer, 0.26 s later). variant single = lub only. Use one event per beat.
  heartbeat(c) {
    const n = nsamp(0.7), pm = c.pitchMul ?? 1;
    const thump = (f, at, g) => {
      const m = nsamp(0.18), b = mul(osc('sine', expSweep(f * 1.6, f, 0.03), m), envExp(m, 0.05, 0.004));
      const out = new Float32Array(n), s = nsamp(at);
      for (let i = 0; i < m && s + i < n; i++) out[s + i] = b[i] * g;
      return out;
    };
    const parts = [[thump(52 * pm, 0, 1), 1]];
    if (c.variant !== 'single') parts.push([thump(46 * pm, 0.26, 0.6), 1]);
    return fade(normalize(saturate(biquad(mix(...parts), 'lowpass', 180, 0.7), 1.3)), 0, 0.02);
  },
  // foley: small physical sounds you can see. step | cloth | paper | wood | stone | drip.
  foley(c) {
    const v = c.variant ?? 'step', pm = c.pitchMul ?? 1;
    if (v === 'cloth') {
      const n = nsamp(0.3), x = biquad(biquad(whiteNoise(n, c.rand), 'bandpass', 2600 * pm, 0.8), 'lowpass', 5000, 0.7), env = new Float32Array(n);
      for (let i = 0; i < n; i++) { const t = i / n; env[i] = Math.sin(Math.PI * t) ** 1.5; }
      return fade(normalize(mul(x, env)), 0.003, 0.02);
    }
    if (v === 'paper') {
      const n = nsamp(0.35), x = new Float32Array(n), r = c.rand;
      for (let k = 0; k < 26; k++) { const s = Math.floor(r() * (n - 400)), g = 0.3 + r() * 0.7, len = 80 + Math.floor(r() * 300); for (let i = 0; i < len; i++) x[s + i] += (r() * 2 - 1) * g * Math.exp(-i / (len / 4)); }
      return fade(normalize(biquad(x, 'highpass', 1800, 0.7)), 0, 0.01);
    }
    if (v === 'wood') {
      const n = nsamp(0.18), ex = mul(whiteNoise(n, c.rand), envExp(n, 0.004, 0.0002));
      const x = mix([biquad(ex, 'bandpass', 420 * pm, 12), 1], [biquad(ex, 'bandpass', 980 * pm, 10), 0.6]);
      return fade(normalize(mul(x, envExp(n, 0.06, 0.0005))), 0, 0.01);
    }
    if (v === 'stone') {
      const n = nsamp(0.45), x = biquad(whiteNoise(n, c.rand), 'lowpass', 1400 * pm, 0.8), env = new Float32Array(n);
      for (let i = 0; i < n; i++) { const t = i / n; env[i] = Math.min(1, t / 0.05) * (1 - t) * (0.6 + 0.4 * Math.abs(Math.sin(t * 60 + c.rand()))); }
      return fade(normalize(mul(x, env)), 0.003, 0.02);
    }
    if (v === 'drip') {
      const n = nsamp(0.12), f = 1100 * pm;
      return fade(normalize(reverb(mul(osc('sine', expSweep(f, f * 2.2, 0.03), n), envExp(n, 0.025, 0.001)), { decay: 0.6, wet: 0.35, tail: 0.4 })), 0, 0.01);
    }
    // step: soft low thud + gritty contact
    const n = nsamp(0.16);
    const thud = mul(osc('sine', expSweep(140 * pm, 70 * pm, 0.05), n), envExp(n, 0.035, 0.002));
    const grit = mul(biquad(whiteNoise(n, c.rand), 'lowpass', 2200, 0.7), envExp(n, 0.025, 0.001));
    return fade(normalize(mix([thud, 1], [grit, 0.5])), 0, 0.01);
  },
  // ambience bed for score.json `ambience` spans (the mixer calls it; not a timeline event).
  // wind | room | night | rain | cave | drone (low beating tension tone on the key root). c.durS = span length.
  ambience(c) {
    const v = c.variant ?? 'room', dur = c.durS ?? 4, n = nsamp(dur), r = c.rand;
    const brown = () => { const w = whiteNoise(n, r), o = new Float32Array(n); let y = 0; for (let i = 0; i < n; i++) { y = (y + 0.02 * w[i]) * 0.998; o[i] = y; } return normalize(o); };
    const lfo = (rate, ph = 0) => (i) => 0.5 + 0.5 * Math.sin(2 * Math.PI * rate * (i / SR) + ph);
    let x;
    if (v === 'wind') {
      const w = whiteNoise(n, r), g = lfo(0.09, r() * 6), g2 = lfo(0.23, r() * 6);
      x = biquad(biquad(w, 'lowpass', 900, 0.6), 'highpass', 120, 0.7);
      for (let i = 0; i < n; i++) x[i] *= 0.35 + 0.65 * g(i) * (0.6 + 0.4 * g2(i));
    } else if (v === 'night') {
      x = scale(biquad(brown(), 'lowpass', 500, 0.7), 0.5);
      for (let t = r() * 0.8; t < dur - 0.2; t += 0.6 + r() * 1.4) {
        const s = nsamp(t), pulses = 2 + Math.floor(r() * 3);
        for (let p = 0; p < pulses; p++) for (let i = 0; i < nsamp(0.03); i++) { const j = s + p * nsamp(0.05) + i; if (j < n) x[j] += 0.22 * Math.sin(2 * Math.PI * 4600 * (i / SR)) * Math.sin(Math.PI * (i / nsamp(0.03))); }
      }
    } else if (v === 'rain') {
      x = scale(biquad(biquad(whiteNoise(n, r), 'highpass', 900, 0.7), 'lowpass', 7000, 0.7), 0.6);
      for (let k = 0; k < dur * 40; k++) { const s = Math.floor(r() * (n - 300)); for (let i = 0; i < 240; i++) x[s + i] += (r() * 2 - 1) * 0.5 * Math.exp(-i / 40); }
    } else if (v === 'cave') {
      x = scale(biquad(brown(), 'lowpass', 300, 0.7), 0.7);
      for (let t = 0.5 + r(); t < dur - 0.3; t += 1.2 + r() * 2.5) { const d = recipes.foley({ ...c, variant: 'drip', pitchMul: 0.8 + r() * 0.5 }), s = nsamp(t); for (let i = 0; i < d.length && s + i < n; i++) x[s + i] += d[i] * 0.25; }
    } else if (v === 'drone') {
      const f = noteHz(c.key, 0, 2), g = lfo(0.07);
      x = mix([osc('sine', f, n), 0.6], [osc('sine', f * 1.0595, n), 0.35], [osc('tri', f / 2, n), 0.4]);
      x = biquad(x, 'lowpass', 400, 0.7);
      for (let i = 0; i < n; i++) x[i] *= 0.6 + 0.4 * g(i);
    } else {
      x = biquad(biquad(brown(), 'lowpass', 380, 0.7), 'highpass', 40, 0.7); // room tone
    }
    return normalize(fade(x, Math.min(0.5, dur / 4), Math.min(0.5, dur / 4)));
  },
};
export const SUSTAIN_RECIPES = new Set(['riser', 'whoosh', 'swell', 'ambience']);
export const NO_DUCK_RECIPES = new Set(['breath', 'foley', 'ambience']); // quiet detail sounds never duck the music
export const DEFAULT_GAIN_DB = { impact: -7, whoosh: -11, riser: -12, pop: -11, tick: -13, chime: -10, swell: -13, drop: -8, breath: -15, heartbeat: -9, foley: -14, ambience: -27, sample: -10 }; // sample: file playback (mix.mjs), e.g. library/sfx/meme

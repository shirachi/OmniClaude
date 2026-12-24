// Generative bed from score.json, quantised to the beat grid. Layers: pad, kick, clap, hat, bass, arp.
// Section layer gating follows score.sections (frames). Returns stereo {L, R}, peak-normalised to 1.
import { rng } from '../lib/math.mjs';
import { SR, nsamp, osc, expSweep, biquad, envExp, whiteNoise, mix, mul, scale, normalize, saturate, boxSmooth, parseKey, midiHz, rootMidi, peak } from './synth.mjs';

const PROG_MINOR = [[0, 'm'], [8, 'M'], [3, 'M'], [10, 'M']];
const PROG_MAJOR = [[0, 'M'], [7, 'M'], [9, 'm'], [5, 'M']];
const TRIAD = { M: [0, 4, 7], m: [0, 3, 7] };

export function renderMusic(score, tl, seed = 'music') {
  const key = parseKey(score.key), bpm = score.bpm ?? tl.bpm ?? 120, fps = tl.fps ?? 30;
  const total = Math.round((tl.frames * SR) / fps), beat = (SR * 60) / bpm, spf = SR / fps;
  const prog = key.minor ? PROG_MINOR : PROG_MAJOR;
  const names = ['pad', 'kick', 'clap', 'hat', 'bass', 'arp'];
  const lay = Object.fromEntries(names.map((n) => [n, { L: new Float32Array(total), R: new Float32Array(total) }]));
  const rand = rng(seed + score.key + bpm);
  const place = (name, at, buf, g = 1, pan = 0) => {
    const { L, R } = lay[name], a = ((pan + 1) * Math.PI) / 4, gl = Math.cos(a) * g, gr = Math.sin(a) * g;
    for (let i = 0; i < buf.length; i++) { const j = at + i; if (j >= total) break; if (j >= 0) { L[j] += buf[i] * gl; R[j] += buf[i] * gr; } }
  };
  const cache = new Map();
  const memo = (k, fn) => { if (!cache.has(k)) cache.set(k, fn()); return cache.get(k); };
  const chordAt = (bar) => { const [off, q] = prog[bar % prog.length]; return { off, tones: TRIAD[q] }; };
  const beats = Math.ceil(total / beat) + 1;
  const barLen = beat * 4;

  // pad: detuned saws per chord tone, one chord per bar.
  for (let bar = 0; bar * barLen < total; bar++) {
    const { off, tones } = chordAt(bar), start = Math.round(bar * barLen), len = Math.round(barLen);
    [...tones, 12].forEach((iv, k) => {
      const f = midiHz(rootMidi(key, 3) + off + iv);
      const note = memo(`pad|${f}|${len}`, () => {
        const n = len + nsamp(0.35);
        const v = mix([osc('saw', f * 0.996, n), 1], [osc('saw', f * 1.004, n), 1]);
        const lp = biquad(v, 'lowpass', 1100, 0.8), env = new Float32Array(n);
        for (let i = 0; i < n; i++) { const t = i / SR, tb = len / SR; env[i] = Math.min(1, t / 0.25) * (t < tb ? 1 : Math.exp(-(t - tb) / 0.12)); }
        return mul(lp, env);
      });
      place('pad', start, note, k === 3 ? 0.1 : 0.2, [-0.4, 0.4, -0.2, 0.2][k]);
    });
  }
  // kick every beat; clap on 2 and 4; hat on every 8th.
  const kick = memo('kick', () => {
    const n = nsamp(0.32), b = mul(osc('sine', (t) => 45 + 90 * Math.exp(-t / 0.035), n), envExp(n, 0.1, 0.0008));
    const click = mul(biquad(whiteNoise(nsamp(0.004), rand), 'highpass', 2500), envExp(nsamp(0.004), 0.0015, 0.0001));
    return saturate(mix([b, 1], [click, 0.25]), 1.3);
  });
  const clap = memo('clap', () => {
    const n = nsamp(0.28), x = biquad(whiteNoise(n, rand), 'bandpass', 1400, 1.0), e = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / SR; e[i] = [0, 0.009, 0.019].reduce((s, o) => s + (t >= o ? Math.exp(-(t - o) / 0.006) : 0), 0) * 0.5 + (t >= 0.019 ? Math.exp(-(t - 0.019) / 0.09) : 0); }
    return mul(x, e);
  });
  const hat = (open) => memo(`hat${open}`, () => mul(biquad(whiteNoise(nsamp(open ? 0.14 : 0.06), rand), 'highpass', 7000, 0.7), envExp(nsamp(open ? 0.14 : 0.06), open ? 0.05 : 0.015, 0.0005)));
  for (let b = 0; b < beats; b++) {
    const at = Math.round(b * beat);
    place('kick', at, kick, 0.9, 0);
    if (b % 4 === 1 || b % 4 === 3) place('clap', at, clap, 0.5, 0.1);
    place('hat', at, hat(false), 0.3, -0.2);
    place('hat', Math.round(at + beat / 2), hat(b % 4 === 3), 0.5, 0.2);
  }
  // bass on beats 1 and 3 of each bar (root of chord), arp on every 8th through chord tones.
  for (let b = 0; b < beats; b++) {
    const bar = Math.floor(b / 4), { off, tones } = chordAt(bar), at = Math.round(b * beat);
    if (b % 4 === 0 || b % 4 === 2) {
      const f = midiHz(rootMidi(key, 1) + off), len = Math.round(beat * 1.8);
      place('bass', at, memo(`bass|${f}|${len}`, () => {
        const n = len + nsamp(0.05), x = biquad(mix([osc('sine', f, n), 1], [osc('saw', f, n), 0.4]), 'lowpass', 220, 0.8);
        const e = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; e[i] = Math.min(1, t / 0.006) * Math.exp(-t / 0.55) * (i > len ? Math.max(0, 1 - (i - len) / (n - len)) : 1); }
        return mul(x, e);
      }), 0.8, 0);
    }
    for (let h = 0; h < 2; h++) {
      const idx = b * 2 + h, seq = [0, 1, 2, 3, 2, 1], iv = [tones[0], tones[1], tones[2], 12][seq[idx % 6]];
      const f = midiHz(rootMidi(key, 4) + off + iv);
      place('arp', Math.round(at + (h * beat) / 2), memo(`arp|${f}`, () => {
        const n = nsamp(0.4); return mul(mix([osc('tri', f, n), 1], [osc('sine', f * 2, n), 0.3]), envExp(n, 0.13, 0.002));
      }), (h === 0 ? 0.42 : 0.3), idx % 2 ? 0.25 : -0.25);
    }
  }
  // section gating per layer, smoothed over ~6 frames.
  const secs = score.sections?.length ? score.sections : [{ from: 0, to: tl.frames, layers: ['pad', 'kick'], energy: 0.5 }];
  const L = new Float32Array(total), R = new Float32Array(total);
  for (const name of names) {
    const g = new Float32Array(total);
    for (const s of secs) {
      if (!s.layers?.includes(name)) continue;
      const a = Math.round(s.from * spf), b = Math.min(total, Math.round(s.to * spf)), amp = 0.45 + 0.55 * (s.energy ?? 0.5);
      for (let i = Math.max(0, a); i < b; i++) g[i] = amp;
    }
    const gs = boxSmooth(g, Math.round(spf * 6));
    for (let i = 0; i < total; i++) { L[i] += lay[name].L[i] * gs[i]; R[i] += lay[name].R[i] * gs[i]; }
  }
  const p = Math.max(peak(L), peak(R)) || 1;
  scale(L, 1 / p); scale(R, 1 / p);
  return { L, R };
}

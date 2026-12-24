#!/usr/bin/env node
// node engine/audio/mix.mjs <slug>
// Places every timeline event's sound at frame/30 s (sync by construction), builds the music bed, ducks it,
// applies vacuum dips, loudness-normalises to −14 LUFS, limits, writes audio/master.wav + events_rendered.json.
import fs from 'node:fs';
import { ROOT, reelDir, readJSON, writeJSON, ensureDir, parseArgs, ff } from '../lib/paths.mjs';
import { rng } from '../lib/math.mjs';
import { normalizeTimeline, rewindSource } from '../lib/timeline.mjs';
import { SR, db2g, g2db, nsamp, biquad, scale, peak, writeWav, integratedLUFS, limit, samplePeakDb, parseKey, fade } from './synth.mjs';
import { recipes, SUSTAIN_RECIPES, NO_DUCK_RECIPES, DEFAULT_GAIN_DB } from './recipes.mjs';
import './recipes_luminous.mjs';
import { renderMusic } from './music.mjs';

// Decode any audio file to 48 kHz float (stereo, or mono when ch=1) with ffmpeg. len: pad/cut to N samples (null = natural).
export function decodeStereo(file, len, ch = 2, startS = 0) {
  if (!fs.existsSync(file)) throw new Error(`missing audio: ${file}`);
  const r = ff(['-loglevel', 'error', ...(startS ? ['-ss', String(startS)] : []), '-i', file, '-f', 'f32le', '-ac', String(ch), '-ar', String(SR), '-'], { encoding: 'buffer' });
  const f = new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.byteLength - (r.stdout.byteLength % 4)));
  const n = len ?? Math.floor(f.length / ch), L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n && i * ch < f.length; i++) { L[i] = f[i * ch]; R[i] = ch === 2 ? f[i * ch + 1] : f[i * ch]; }
  return { L, R };
}

export function mixReel(slug, { log = () => {} } = {}) {
  const dir = reelDir(slug), tl = normalizeTimeline(readJSON(`${dir}/timeline.json`));
  const sfxMap = readJSON(`${dir}/audio/sfx_map.json`, {}), score = readJSON(`${dir}/audio/score.json`, null);
  const fps = tl.fps, total = Math.round((tl.frames * SR) / fps), key = parseKey(score?.key); if (score?.tune_cents) key.tune = 2 ** (score.tune_cents / 1200);
  const hit = { L: new Float32Array(total), R: new Float32Array(total) };
  const sus = { L: new Float32Array(total), R: new Float32Array(total) };
  const rendered = {}, vacuums = [], warnings = [], ducks = [], info0 = {};
  const lastByRecipe = {}, sampleCache = {};
  const evs = [...tl.events].sort((a, b) => a.frame - b.frame);

  for (const ev of evs) {
    const entry = sfxMap[ev.id], auto = !entry;
    const recipe = entry?.recipe ?? ev.kind;
    if (auto) warnings.push(`event ${ev.id} (${ev.kind}) has no sfx_map entry; used default recipe "${recipe}"`);
    const sample = Math.round((ev.frame * SR) / fps);
    if (recipe === 'vacuum') {
      const fr = entry?.frames ?? ev.frames ?? 3;
      vacuums.push({ id: ev.id, from: sample, to: Math.round(((ev.frame + fr) * SR) / fps), db: entry?.db ?? -12 });
      rendered[ev.id] = { frame: ev.frame, frame_exact: (sample * fps) / SR, sample, kind: ev.kind, recipe, frames: fr, auto };
      continue;
    }
    if (recipe === 'sample') {
      // file playback (e.g. library/sfx/meme): plays exactly as recorded — no pitch/gain humanising, no dur trimming.
      // entry: { file (repo-relative or absolute), gain_db, pan, trim_s?, fade_out_s?, align? }; hit bus, so VO ducking applies.
      // align: 'onset' starts the file early by its leading silence so the audible onset lands on the event frame (default: file start).
      if (!entry?.file) { warnings.push(`event ${ev.id}: sample entry has no "file"`); rendered[ev.id] = { frame: null, kind: ev.kind, recipe, error: 'no file' }; continue; }
      const fpath = /^([a-zA-Z]:)?[\\/]/.test(entry.file) ? entry.file : `${ROOT}/${entry.file}`;
      let buf;
      try { buf = sampleCache[fpath] ??= decodeStereo(fpath, null, 1).L; }
      catch (e) { warnings.push(`event ${ev.id}: ${e.message}`); rendered[ev.id] = { frame: null, kind: ev.kind, recipe, file: entry.file, error: 'missing file' }; continue; }
      const n = entry.trim_s ? Math.min(buf.length, Math.round(entry.trim_s * SR)) : buf.length;
      const fo = Math.min(n, Math.round((entry.fade_out_s ?? (entry.trim_s && n < buf.length ? 0.01 : 0)) * SR)); // trimmed: 10 ms default fade, no click
      let lead = 0; if (entry.align === 'onset') while (lead < n && Math.abs(buf[lead]) < 0.0045) lead++; // ≈ −50 dBFS on the source (mono decode is +3 dB)
      const start = sample - lead;
      const gainDb = (entry.gain_db ?? DEFAULT_GAIN_DB.sample ?? -10) + ((ev.intensity ?? 1) - 1) * 6;
      const g = db2g(gainDb), pan = entry.pan ?? ev.pan ?? 0;
      const [p0, p1] = Array.isArray(pan) ? pan : [pan, pan];
      for (let i = Math.max(0, -start); i < n; i++) {
        const j = start + i;
        if (j >= total) break;
        const pp = p0 + (p1 - p0) * (i / Math.max(1, n - 1)), a = ((pp + 1) * Math.PI) / 4, f = i >= n - fo ? (n - i) / fo : 1;
        hit.L[j] += buf[i] * g * f * Math.cos(a); hit.R[j] += buf[i] * g * f * Math.sin(a);
      }
      rendered[ev.id] = { frame: Math.round((sample * fps) / SR), frame_exact: (sample * fps) / SR, sample, kind: ev.kind, recipe, file: entry.file, start_sample: start, lead_s: +(lead / SR).toFixed(4), dur_s: +(n / SR).toFixed(4), gain_db: +gainDb.toFixed(2), auto };
      continue;
    }
    if (!recipes[recipe]) { warnings.push(`event ${ev.id}: unknown recipe "${recipe}"`); rendered[ev.id] = { frame: null, kind: ev.kind, recipe, error: 'unknown recipe' }; continue; }
    const rand = rng(`${slug}|${ev.id}`);
    // humanise: ±3% pitch, ±1.5 dB, round-robin offset so consecutive repeats of a recipe never match
    const rr = (lastByRecipe[recipe] = (lastByRecipe[recipe] ?? -1) + 1);
    const pv = score?.tune_cents != null ? 0.1 : 1; // tuned to a supplied track: keep SFX pitch variation tiny
    const pitchMul = 1 + ((rand() * 2 - 1) * 0.03 + ((rr % 3) - 1) * 0.008) * pv;
    const jitterDb = (rand() * 2 - 1) * 1.5;
    const degree = entry?.pitch === 'root' || entry?.pitch == null ? (entry?.pitch === 'root' || recipe === 'impact' ? 0 : null) : Number(entry.pitch);
    const durS = entry?.dur_frames ? entry.dur_frames / fps : entry?.dur;
    const buf = recipes[recipe]({ rand, key, degree: degree ?? undefined, pitchMul, durS, sub: !!entry?.sub, intensity: ev.intensity ?? 1, variant: entry?.variant ?? ev.variant });
    const gainDb = (entry?.gain_db ?? DEFAULT_GAIN_DB[recipe] ?? -10) + ((ev.intensity ?? 1) - 1) * 6 + jitterDb;
    const g = db2g(gainDb), pan = entry?.pan ?? ev.pan ?? 0;
    const [p0, p1] = Array.isArray(pan) ? pan : [pan, pan];
    const bus = SUSTAIN_RECIPES.has(recipe) ? sus : hit;
    const n = buf.length;
    for (let i = 0; i < n; i++) {
      const j = sample + i;
      if (j >= total) break;
      const pp = p0 + (p1 - p0) * (i / Math.max(1, n - 1)), a = ((pp + 1) * Math.PI) / 4;
      bus.L[j] += buf[i] * g * Math.cos(a); bus.R[j] += buf[i] * g * Math.sin(a);
    }
    rendered[ev.id] = { frame: Math.round((sample * fps) / SR), frame_exact: (sample * fps) / SR, sample, kind: ev.kind, recipe, gain_db: +gainDb.toFixed(2), pitch_mul: +pitchMul.toFixed(4), auto };
  }
  // ambience beds (score.ambience: [{type, from, to, db, pan}], frames): sustained bus, so vacuums and VO ducking apply
  const ambLog = [];
  for (const [k, a] of (score?.ambience ?? []).entries()) {
    const from = Math.max(0, a.from ?? 0), to = Math.min(tl.frames, a.to ?? tl.frames);
    if (to <= from) { warnings.push(`ambience ${k}: empty span ${from}-${to}`); continue; }
    const buf = recipes.ambience({ rand: rng(`${slug}|amb|${k}`), key, variant: a.type ?? 'room', durS: (to - from) / fps });
    const g = db2g(a.db ?? DEFAULT_GAIN_DB.ambience), ang = (((a.pan ?? 0) + 1) * Math.PI) / 4, s0 = Math.round((from * SR) / fps);
    for (let i = 0; i < buf.length && s0 + i < total; i++) { sus.L[s0 + i] += buf[i] * g * Math.cos(ang); sus.R[s0 + i] += buf[i] * g * Math.sin(ang); }
    ambLog.push({ type: a.type ?? 'room', from, to, db: a.db ?? DEFAULT_GAIN_DB.ambience });
  }

  // music bed: supplied file (score.source, placed at 0, never trimmed/stretched) or generative
  let music, musicDb;
  if (score?.source) {
    // source_start_s: where in the song the reel begins (user-chosen); fade_out: {from_frame, frames}; tiny 10 ms fade-in avoids a click
    music = decodeStereo(`${dir}/audio/${score.source}`, total, 2, score.source_start_s ?? 0);
    const fi = score.seamless_loop ? 0 : Math.round(0.01 * SR);
    for (let i = 0; i < fi; i++) { music.L[i] *= i / fi; music.R[i] *= i / fi; }
    if (score.fade_out) {
      const a = Math.round((score.fade_out.from_frame * SR) / fps), b = Math.min(total, a + Math.round((score.fade_out.frames * SR) / fps));
      for (let i = a; i < total; i++) { const k = i >= b ? 0 : Math.cos(((i - a) / (b - a)) * Math.PI / 2) ** 2; music.L[i] *= k; music.R[i] *= k; }
    }
    const ml = integratedLUFS(music.L, music.R);
    musicDb = (score.music_lufs ?? -20) - ml;
    info0.music_source = { file: score.source, measured_lufs: +ml.toFixed(2), gain_db: +musicDb.toFixed(2) };
  } else {
    music = score ? renderMusic(score, tl, slug) : { L: new Float32Array(total), R: new Float32Array(total) };
    musicDb = score?.music_db ?? -15;
  }
  scale(music.L, db2g(musicDb)); scale(music.R, db2g(musicDb));
  // voice bus (audio/vo_map.json): each line loudness-matched, centred; builds a speech envelope for ducking
  const vo = new Float32Array(total), voLog = {};
  const voMap = readJSON(`${dir}/audio/vo_map.json`, null);
  if (voMap) {
    for (const ln of voMap.lines) {
      const m = decodeStereo(`${dir}/audio/${ln.file}`, null, 1).L;
      const lu = integratedLUFS(m, m) - 3.01; // mono measured as dual-mono, correct to mono loudness
      const g = db2g((voMap.vo_lufs ?? -16) - (lu > -69 ? lu : -30) + (ln.gain_db ?? 0));
      const at = Math.round((ln.frame * SR) / fps);
      for (let i = 0; i < m.length; i++) { const j = at + i; if (j >= total) { warnings.push(`vo ${ln.id} runs past the end`); break; } if (j >= 0) vo[j] += m[i] * g; }
      voLog[ln.id] = { frame: ln.frame, end_frame: +(ln.frame + (m.length / SR) * fps).toFixed(1), seconds: +(m.length / SR).toFixed(3) };
    }
  }
  const speechEnv = (duckDb) => {
    const out = new Float32Array(total).fill(1);
    if (!voMap) return out;
    const win = Math.round(0.01 * SR), nW = Math.ceil(total / win), tgt = new Float32Array(nW), dg = db2g(duckDb);
    for (let w = 0; w < nW; w++) { let s = 0; const a = w * win, b = Math.min(total, a + win); for (let i = a; i < b; i++) s += vo[i] * vo[i]; tgt[w] = Math.sqrt(s / Math.max(1, b - a)) > db2g(-45) ? dg : 1; }
    const look = 6, held = new Float32Array(nW); // 60 ms look-ahead
    for (let w = 0; w < nW; w++) { let m = 1; for (let k = w; k < Math.min(nW, w + look + 1); k++) m = Math.min(m, tgt[k]); held[w] = m; }
    let y = 1; const att = 1 - Math.exp(-1 / 3), rel = 1 - Math.exp(-1 / 25); // 30 ms attack, 250 ms release (in 10 ms steps)
    const sm = new Float32Array(nW);
    for (let w = 0; w < nW; w++) { y += (held[w] - y) * (held[w] < y ? att : rel); sm[w] = y; }
    for (let i = 0; i < total; i++) { const p = i / win, w = Math.min(nW - 1, Math.floor(p)), w2 = Math.min(nW - 1, w + 1); out[i] = sm[w] + (sm[w2] - sm[w]) * (p - w); }
    return out;
  };
  const voDuckMusic = speechEnv(voMap?.music_duck_db ?? -7), voDuckSfx = speechEnv(voMap?.sfx_duck_db ?? -4);
  // sidechain-style ducking driven by events (look-ahead 80 ms attack, 300 ms release)
  const duckBase = score?.duck_db ?? -4, env = new Float32Array(total).fill(1);
  const full = new Set(['impact', 'drop', 'whoosh', 'riser', 'swell']);
  const atk = Math.round(0.08 * SR), rel = Math.round(0.3 * SR);
  for (const ev of (score?.no_duck ? [] : evs)) { // score.no_duck: leave a supplied song untouched (user rule: don't edit the audio)
    const r = rendered[ev.id];
    if (!r || r.recipe === 'vacuum' || r.frame == null || NO_DUCK_RECIPES.has(r.recipe)) continue;
    const depth = db2g(Math.max(-6, Math.min(-3, duckBase * (0.5 + 0.5 * (ev.intensity ?? 1)))) * (full.has(r.recipe) ? 1 : 0.5));
    ducks.push({ id: ev.id, db: +g2db(depth).toFixed(2) });
    const t0 = r.sample;
    for (let i = Math.max(0, t0 - atk); i < Math.min(total, t0 + rel * 4); i++) {
      const d = i < t0 ? i - (t0 - atk) : i - t0;
      const k = i < t0 ? d / atk : Math.exp(-d / rel * 3);
      const gg = 1 - (1 - depth) * (i < t0 ? k : k);
      if (gg < env[i]) env[i] = gg;
    }
  }
  // optional short music dip around every SFX hit (score.sfx_duck: {db, ms}); combined with the VO duck by min (the deeper wins)
  const sfxEnv = new Float32Array(total).fill(1);
  if (score?.sfx_duck) {
    const sd = db2g(score.sfx_duck.db ?? -3.5), hold = Math.round(((score.sfx_duck.ms ?? 120) / 1000) * SR), a10 = Math.round(0.01 * SR), r150 = Math.round(0.15 * SR);
    for (const ev of evs) {
      const r = rendered[ev.id]; if (!r || r.recipe === 'vacuum' || r.frame == null || NO_DUCK_RECIPES.has(r.recipe)) continue;
      const t0 = r.sample - Math.round(hold / 2);
      for (let i = Math.max(0, t0 - a10); i < Math.min(total, t0 + hold + r150); i++) {
        const k = i < t0 ? (i - (t0 - a10)) / a10 : i < t0 + hold ? 1 : Math.max(0, 1 - (i - t0 - hold) / r150);
        const gg = 1 - (1 - sd) * k; if (gg < sfxEnv[i]) sfxEnv[i] = gg;
      }
    }
  }
  // vacuum: music and sustained ambience −12 dB for 2–4 frames (2 ms ramps)
  const vac = new Float32Array(total).fill(1), ramp = nsamp(0.002);
  for (const v of vacuums) for (let i = Math.max(0, v.from - ramp); i < Math.min(total, v.to + ramp); i++) {
    const inside = i >= v.from && i < v.to ? 1 : i < v.from ? 1 - (v.from - i) / ramp : 1 - (i - v.to) / ramp;
    vac[i] = Math.min(vac[i], 1 - (1 - db2g(v.db)) * Math.max(0, inside));
  }
  const L = new Float32Array(total), R = new Float32Array(total), mL = new Float32Array(total), mR = new Float32Array(total), sL = new Float32Array(total), sR = new Float32Array(total);
  const voC = Math.SQRT1_2; // centre pan, equal power
  for (let i = 0; i < total; i++) {
    const md = env[i] * vac[i] * Math.min(voDuckMusic[i], sfxEnv[i]);
    mL[i] = music.L[i] * md; mR[i] = music.R[i] * md;
    sL[i] = (hit.L[i] + sus.L[i] * vac[i]) * voDuckSfx[i]; sR[i] = (hit.R[i] + sus.R[i] * vac[i]) * voDuckSfx[i];
    L[i] = mL[i] + sL[i] + vo[i] * voC; R[i] = mR[i] + sR[i] + vo[i] * voC;
  }
  // rewind ending (timeline.rewind): replace the tail with the mix scrubbed backwards along the same frame curve as the picture
  if (tl.rewind) {
    const a0 = Math.round((tl.rewind.from * SR) / fps), srcL = L.slice(0, a0), srcR = R.slice(0, a0), spf = SR / fps;
    for (let i = a0; i < total; i++) {
      const g = rewindSource(tl, i / spf) ?? 0, x = Math.min(a0 - 2, Math.max(0, g * spf)), j = Math.floor(x), fr = x - j, env = 0.55;
      L[i] = (srcL[j] + (srcL[j + 1] - srcL[j]) * fr) * env; R[i] = (srcR[j] + (srcR[j + 1] - srcR[j]) * fr) * env;
      mL[i] = mR[i] = sL[i] = sR[i] = 0;
    }
    const lpL = biquad(L.subarray(a0), 'lowpass', 3200, 0.707), lpR = biquad(R.subarray(a0), 'lowpass', 3200, 0.707); L.set(lpL, a0); R.set(lpR, a0);
  }
  // 30 Hz high-pass, loudness to −14 LUFS, limiter at −2 dBFS (leaves true-peak headroom), fade last 20 ms
  // score.seamless_loop: hard-cut loop of an unedited song: no master high-pass, no head/tail fades (static gain + limiter only)
  const seamless = !!score?.seamless_loop;
  const hpL = seamless ? Float32Array.from(L) : biquad(L, 'highpass', 30, 0.707), hpR = seamless ? Float32Array.from(R) : biquad(R, 'highpass', 30, 0.707);
  const TARGET = -14;
  let gain = 1, lufs = integratedLUFS(hpL, hpR), outL, outR;
  if (lufs > -69) gain = db2g(TARGET - lufs);
  for (let it = 0; it < 4; it++) {
    outL = Float32Array.from(hpL, (v) => v * gain); outR = Float32Array.from(hpR, (v) => v * gain);
    limit(outL, outR, score?.limit_dbfs ?? -2, 6); // score.limit_dbfs: lower it when inter-sample peaks (e.g. MP3 sources) push true peak over −1 dBTP
    lufs = integratedLUFS(outL, outR);
    if (lufs <= -69 || Math.abs(lufs - TARGET) < 0.15) break;
    gain *= db2g(TARGET - lufs);
  }
  if (!seamless) { fade(outL, 0, 0.02); fade(outR, 0, 0.02); }
  ensureDir(`${dir}/audio`);
  writeWav(`${dir}/audio/master.wav`, outL, outR);
  const stem = (a, b, name) => writeWav(`${dir}/audio/${name}.wav`, Float32Array.from(a, (v) => v * gain), Float32Array.from(b, (v) => v * gain));
  stem(mL, mR, 'stem_music'); stem(sL, sR, 'stem_sfx');
  if (voMap) {
    const vL = Float32Array.from(vo, (v) => v * voC), mx = (a, b) => Float32Array.from(a, (v, i) => v + b[i]);
    stem(vL, vL, 'stem_vo'); stem(mx(mL, sL), mx(mR, sR), 'stem_music_sfx');
  }
  const info = { ...info0, ambience: ambLog, vo: voLog, fps, sample_rate: SR, samples: total, loudness_lufs_est: +lufs.toFixed(2), sample_peak_dbfs: +samplePeakDb(outL, outR).toFixed(2),
    music_db: musicDb, duck_db: duckBase, ducks, vacuums: vacuums.map((v) => ({ id: v.id, frame: Math.round((v.from * fps) / SR), frames: Math.round(((v.to - v.from) * fps) / SR), db: v.db })),
    warnings, events: rendered };
  writeJSON(`${dir}/audio/events_rendered.json`, info);
  return info;
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('audio/mix.mjs')) {
  const slug = parseArgs(process.argv.slice(2))._[0];
  if (!slug) { console.error('usage: node engine/audio/mix.mjs <slug>'); process.exit(1); }
  try {
    const t0 = performance.now(), i = mixReel(slug);
    console.log(JSON.stringify({ slug, seconds: +((performance.now() - t0) / 1000).toFixed(1), lufs_est: i.loudness_lufs_est, peak_dbfs: i.sample_peak_dbfs, events: Object.keys(i.events).length, warnings: i.warnings }));
  } catch (e) { console.error(e.stack || e.message); process.exit(1); }
}

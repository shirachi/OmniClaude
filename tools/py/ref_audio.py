#!/usr/bin/env python
"""python tools/py/ref_audio.py <video|audio> <outdir> [--stems <dir with drums.wav/vocals.wav/other.wav/bass.wav>] [--no-vo]

Reference audio forensics (signal analysis, not visual estimates):
  * tempo from the beat tracker + the 3 strongest tempogram candidates (half/double-time check)
  * beats, onsets (full mix and percussive: Demucs drums stem if given, else librosa HPSS)
  * RMS energy per 0.5 s, near-silence gaps (>=0.25 s, 30 dB under the median), energy jumps (risers/drops)
  * VO transcript with word times (faster-whisper, CPU), using the vocals stem when given
  * if <outdir>/forensics.json exists (tools/ref-forensics.mjs): every cut's distance to the nearest beat,
    percussive onset and VO line start
Writes <outdir>/audio.json and prints a short summary.
"""
import json, os, argparse, subprocess
import numpy as np, librosa

ap = argparse.ArgumentParser()
ap.add_argument('file'); ap.add_argument('outdir'); ap.add_argument('--stems'); ap.add_argument('--no-vo', action='store_true')
a = ap.parse_args()
os.makedirs(a.outdir, exist_ok=True)
SR, HOP = 22050, 256
y, _ = librosa.load(a.file, sr=SR, mono=True)
dur = len(y) / SR
stem = lambda n: os.path.join(a.stems, n + '.wav') if a.stems and os.path.exists(os.path.join(a.stems, n + '.wav')) else None

# beats/tempo from the music only: Demucs drums+bass+other when stems exist (VO onsets fool the tracker)
if stem('drums') and stem('other'):
    ym = sum(librosa.load(stem(n), sr=SR, mono=True)[0] for n in ['drums', 'bass', 'other'] if stem(n)); beat_src = 'demucs music (no vocals)'
else:
    ym = librosa.effects.harmonic(y) + librosa.effects.percussive(y); beat_src = 'full mix'
env = librosa.onset.onset_strength(y=ym, sr=SR, hop_length=HOP)
tempo, beats = librosa.beat.beat_track(onset_envelope=env, sr=SR, hop_length=HOP)
tempo = float(np.atleast_1d(tempo)[0])
bt = librosa.frames_to_time(beats, sr=SR, hop_length=HOP)
tg = librosa.feature.tempogram(onset_envelope=env, sr=SR, hop_length=HOP)
bpms = librosa.tempo_frequencies(tg.shape[0], sr=SR, hop_length=HOP)
prof = tg.mean(axis=1); ok = (bpms > 60) & (bpms < 180)
cand = sorted([(float(bpms[i]), float(prof[i])) for i in np.where(ok)[0]], key=lambda p: -p[1])
picked = []
for b, s in cand:
    if all(abs(b - p[0]) > 4 for p in picked): picked.append((b, s))
    if len(picked) == 3: break

if stem('drums'):
    yp, _ = librosa.load(stem('drums'), sr=SR, mono=True); perc_src = 'demucs drums'
else:
    yp = librosa.effects.percussive(y, margin=3.0); perc_src = 'librosa HPSS'
penv = librosa.onset.onset_strength(y=yp, sr=SR, hop_length=HOP)
pon = librosa.onset.onset_detect(onset_envelope=penv, sr=SR, hop_length=HOP, backtrack=True)
pt = librosa.frames_to_time(pon, sr=SR, hop_length=HOP); ps = penv[pon] if len(pon) else np.array([])
strong = [round(float(t), 3) for t, s in zip(pt, ps) if s > np.percentile(ps, 90)] if len(ps) else []

rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=HOP)[0]
db = 20 * np.log10(rms + 1e-9); med = np.median(db); rt = librosa.frames_to_time(np.arange(len(db)), sr=SR, hop_length=HOP)
quiet = db < med - 30; gaps = []; i = 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]: j += 1
        if rt[min(j, len(rt) - 1)] - rt[i] >= 0.25: gaps.append([round(float(rt[i]), 2), round(float(rt[min(j, len(rt) - 1)]), 2)])
        i = j
    else: i += 1
step = int(0.5 * SR / HOP); blocks = [float(np.mean(db[k:k + step])) for k in range(0, len(db), step)]
energy = [round(float(b - med), 1) for b in blocks]
jumps = [{'t': round(k * 0.5, 1), 'delta_db': round(float(energy[k] - energy[k - 1]), 1)} for k in range(1, len(energy)) if abs(energy[k] - energy[k - 1]) >= 6]

vo = []; voc = os.path.join(a.outdir, 'vo_cache.json')
if not a.no_vo and os.path.exists(voc): vo = json.load(open(voc, encoding='utf-8'))
elif not a.no_vo:
    from faster_whisper import WhisperModel
    yv, _ = librosa.load(stem('vocals') or a.file, sr=16000, mono=True)
    m = WhisperModel('small', device='cpu', compute_type='int8')
    segs, _ = m.transcribe(yv.astype(np.float32), word_timestamps=True, vad_filter=True)
    for s in segs:
        vo.append({'start': round(s.start, 2), 'end': round(s.end, 2), 'text': s.text.strip(), 'words': [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for w in (s.words or [])]})
    json.dump(vo, open(voc, 'w', encoding='utf-8'), indent=1)

res = {'file': os.path.basename(a.file), 'duration_s': round(dur, 2), 'tempo_bpm': round(tempo, 2), 'beat_source': beat_src,
       'tempogram_candidates': [{'bpm': round(b, 1), 'weight': round(s, 3)} for b, s in picked],
       'beats': [round(float(t), 3) for t in bt], 'percussive_source': perc_src,
       'perc_onsets': [round(float(t), 3) for t in pt], 'strong_perc_onsets': strong,
       'silence_gaps': gaps, 'energy_db_per_0.5s': energy, 'energy_jumps': jumps, 'vo': vo}

fj = os.path.join(a.outdir, 'forensics.json')
if os.path.exists(fj):
    cuts = json.load(open(fj, encoding='utf-8'))['cuts']
    near = lambda t, arr: round(float(min(arr, key=lambda x: abs(x - t)) - t), 3) if len(arr) else None
    starts = [v['start'] for v in vo]
    words = [w[1] for v in vo for w in v['words']]
    rows = [{'cut': c, 'beat_d': near(c, bt), 'perc_d': near(c, pt), 'vo_line_d': near(c, starts), 'word_d': near(c, words)} for c in cuts]
    res['cut_sync'] = rows
    f = lambda k, w: round(100 * np.mean([abs(r[k]) <= w for r in rows if r[k] is not None]), 0) if rows else None
    res['cut_sync_summary'] = {'cuts': len(rows), 'pct_within_2f_of_beat': f('beat_d', 0.067), 'pct_within_2f_of_perc_onset': f('perc_d', 0.067),
                               'pct_within_0.3s_of_vo_line_start': f('vo_line_d', 0.3), 'pct_within_2f_of_word_start': f('word_d', 0.067)}
json.dump(res, open(os.path.join(a.outdir, 'audio.json'), 'w', encoding='utf-8'), indent=1, default=float)
print(json.dumps({k: res[k] for k in ['file', 'tempo_bpm', 'tempogram_candidates', 'percussive_source', 'silence_gaps']}, default=float))
print('energy jumps:', res['energy_jumps'][:8]); print('cut sync:', res.get('cut_sync_summary'))
print('VO lines:', len(vo), '|', ' / '.join(v['text'] for v in vo[:3]))

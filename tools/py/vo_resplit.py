#!/usr/bin/env python
"""python tools/py/vo_resplit.py <slug> B2[,B5]  — re-cut a TTS batch into per-line WAVs by whisper word times
(use when tts-batch split at the wrong pauses, e.g. a line that is a comma list). Cuts at the midpoint of the
silence between the last word of a line and the first word of the next. Updates audio/vo/durations.json."""
import sys, json, re, numpy as np, soundfile as sf, soxr
from faster_whisper import WhisperModel
slug, ids = sys.argv[1], sys.argv[2].split(',')
d = f'reels/{slug}/audio'
lines = {l['id']: l for l in json.load(open(f'{d}/vo_lines.json', encoding='utf8'))}
batches = {b['id']: b for b in json.load(open(f'{d}/vo_batches.json', encoding='utf8'))}
durs = json.load(open(f'{d}/vo/durations.json'))
m = WhisperModel('base.en', device='cpu', compute_type='int8')
nw = lambda t: len(re.findall(r"[A-Za-z0-9']+", t))
for b in ids:
    a, sr = sf.read(f'{d}/vo/batch_{b}.wav', dtype='float32')
    if a.ndim > 1: a = a.mean(1)
    segs, _ = m.transcribe(soxr.resample(a, sr, 16000), word_timestamps=True)
    words = [w for s in segs for w in s.words]
    # merge numeric tokens: whisper writes "2026" as one word; count script words loosely by matching totals
    want = [nw(lines[i]['text']) for i in batches[b]['lines']]
    print(b, 'heard', len(words), 'script', sum(want))
    env = np.abs(a); win = int(sr * 0.02)
    def quiet(t0, t1):  # quietest 20 ms window between t0 and t1
        i0, i1 = int(t0 * sr), max(int(t0 * sr) + win + 1, int(t1 * sr))
        c = np.convolve(env[i0:i1], np.ones(win) / win, 'valid'); return (i0 + int(np.argmin(c)) + win // 2) / sr
    cuts, k = [0.0], 0
    for n in want[:-1]:
        k += n; k = min(k, len(words) - 1)
        # snap to the largest gap within ±2 words of the expected boundary (number words differ in count)
        best = max(range(max(1, k - 2), min(len(words), k + 3)), key=lambda j: words[j].start - words[j - 1].end)
        cuts.append(quiet(words[best - 1].end, words[best].start + 0.02)); k = best
    cuts.append(len(a) / sr)
    for i, lid in enumerate(batches[b]['lines']):
        seg = a[int(cuts[i] * sr):int(cuts[i + 1] * sr)]
        # edges per tools/vo-edges.mjs (2026-12-13): soft gate, 120 ms / 200 ms pads, 8 ms fades, so no word start or end is cut
        nz = np.where(np.abs(seg) > 0.004)[0]
        if len(nz): seg = seg[max(0, nz[0] - int(0.12 * sr)):nz[-1] + int(0.2 * sr)].copy()
        f = min(int(0.008 * sr), len(seg) // 2)
        if f: g = 0.5 - 0.5 * np.cos(np.pi * np.arange(f) / f); seg[:f] *= g; seg[-f:] *= g[::-1]
        sf.write(f'{d}/vo/{lid}.wav', seg, sr, subtype='PCM_16'); durs[lid] = {**(durs[lid] if isinstance(durs.get(lid), dict) else {}), 'seconds': round(len(seg) / sr, 3), 'batch': b, 'sr': sr, 'faded': False}  # dict format (run vo-trim after)
        print(' ', lid, durs[lid], 's')
json.dump(durs, open(f'{d}/vo/durations.json', 'w'), indent=1)
# a re-cut take is not sped yet (tools/vo-speed.mjs, user rule 2026-12-14): clear its speed marks
import os
sp = f'{d}/vo/_speed.json'
if os.path.exists(sp):
    m = json.load(open(sp)); [m.pop(lid, None) for lid in batches[b]['lines']]; json.dump(m, open(sp, 'w'), indent=1)
for lid in batches[b]['lines']:  # vo_deess reads its backup: drop the stale one of a re-cut take
    if os.path.exists(f'{d}/vo/pre_deess/{lid}.wav'): os.remove(f'{d}/vo/pre_deess/{lid}.wav')

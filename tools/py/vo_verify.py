#!/usr/bin/env python
"""python tools/py/vo_verify.py <slug> [--model base.en] [--only n01,n02] [--max-wer 0.15]

Zero-token voice check with faster-whisper (local CPU, no API):
  * transcribes every audio/vo/<id>.wav listed in audio/vo_lines.json, with word timestamps
  * word error rate against the script text -> catches TTS misreads, skipped words and stage directions read aloud
  * writes audio/vo_words.json {id: {heard, wer, extra, missing, words:[{w, s, e}]}} (s/e in seconds inside the file)
    which tools/vo-place.mjs uses to time caption chunks to the real spoken words
Exit 1 if any line exceeds --max-wer. The first run downloads the model (~145 MB for base.en) to the HF cache.
"""
import json, os, re, sys, argparse

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ap = argparse.ArgumentParser()
ap.add_argument('slug'); ap.add_argument('--model', default='base.en'); ap.add_argument('--only', default='')
ap.add_argument('--max-wer', type=float, default=0.15)
a = ap.parse_args()
d = os.path.join(ROOT, 'reels', a.slug, 'audio')
lines = json.load(open(os.path.join(d, 'vo_lines.json'), encoding='utf-8'))
only = set(filter(None, a.only.split(',')))

SPELL = {'vapour': 'vapor', 'colour': 'color', 'honour': 'honor', 'saviour': 'savior', 'favour': 'favor'}
NUM = {'0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten', '25': 'twentyfive'}
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
def num_words(n):
    if n < 20: return [ONES[n]]
    if n < 100: return [TENS[n // 10]] + ([ONES[n % 10]] if n % 10 else [])
    if n < 1000: return [ONES[n // 100], 'hundred'] + (num_words(n % 100) if n % 100 else [])
    return num_words(n // 1000) + ['thousand'] + (num_words(n % 1000) if n % 1000 else [])
HOMO = {'past': 'passed', 'too': 'to', 'two': 'to', 'there': 'their', 'rein': 'reign', 'rain': 'reign', 'profit': 'prophet', 'alter': 'altar', 'write': 'right'}
def norm(t):
    t = t.lower().replace('-', ' ').replace('twenty five', 'twentyfive')
    out = []
    for w in re.findall(r"[a-z0-9']+", t):
        if w.isdigit() and int(w) < 1000000: out += num_words(int(w))
        else: out.append(w)
    return [HOMO.get(SPELL.get(w, w), SPELL.get(w, w)) for w in ' '.join(out).replace('twentyfive', 'twenty five').split()]

def align(ref, hyp):
    """Levenshtein on words -> (errors, missing ref words, extra hyp words)."""
    n, m = len(ref), len(hyp)
    D = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1): D[i][0] = i
    for j in range(m + 1): D[0][j] = j
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            D[i][j] = min(D[i-1][j] + 1, D[i][j-1] + 1, D[i-1][j-1] + (ref[i-1] != hyp[j-1]))
    i, j, miss, extra = n, m, [], []
    while i > 0 or j > 0:
        if i > 0 and j > 0 and D[i][j] == D[i-1][j-1] + (ref[i-1] != hyp[j-1]):
            if ref[i-1] != hyp[j-1]: miss.append(ref[i-1]); extra.append(hyp[j-1])
            i, j = i - 1, j - 1
        elif i > 0 and D[i][j] == D[i-1][j] + 1: miss.append(ref[i-1]); i -= 1
        else: extra.append(hyp[j-1]); j -= 1
    return D[n][m], miss[::-1], extra[::-1]

from faster_whisper import WhisperModel
import numpy as np, soundfile as sf, soxr
def load16k(p):
    # decode ourselves: faster-whisper's PyAV path breaks with av>=19 (metadata_errors kwarg)
    x, sr = sf.read(p, dtype='float32', always_2d=True)
    x = x.mean(axis=1)
    return soxr.resample(x, sr, 16000).astype(np.float32) if sr != 16000 else x
model = WhisperModel(a.model, device='cpu', compute_type='int8')
out_p = os.path.join(d, 'vo_words.json')
out = json.load(open(out_p, encoding='utf-8')) if os.path.exists(out_p) else {}
bad = []
for L in lines:
    if only and L['id'] not in only: continue
    wav = os.path.join(d, 'vo', L['id'] + '.wav')
    if not os.path.exists(wav): print(f"SKIP {L['id']}: no wav"); continue
    segs, _ = model.transcribe(load16k(wav), language='en', word_timestamps=True, beam_size=5, vad_filter=False)  # no initial_prompt: it would bias toward the script and hide misreads
    words = [{'w': w.word.strip(), 's': round(w.start, 3), 'e': round(w.end, 3)} for s in segs for w in (s.words or [])]
    heard = ' '.join(w['w'] for w in words)
    ref, hyp = norm(L.get('say') or L['text']), norm(heard)
    err, miss, extra = align(ref, hyp)
    wer = round(err / max(1, len(ref)), 3)
    prev = out.get(L['id'], {})
    acc = bool(L.get('accepted')) or (bool(prev.get('accepted')) and prev.get('text') == L['text'])  # a listened-and-accepted line survives re-runs while its script text is unchanged
    out[L['id']] = {'text': L['text'], 'heard': heard, 'wer': wer, 'missing': miss, 'extra': extra, 'words': words, **({'accepted': True} if acc else {})}
    flag = wer > a.max_wer and not acc
    if flag: bad.append(L['id'])
    print(f"{'FAIL' if flag else 'ok  '} {L['id']} wer {wer:.2f}  heard: {heard}" + (f"  | missing {miss} extra {extra}" if (miss or extra) else ''))
json.dump(out, open(out_p, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print(f"wrote reels/{a.slug}/audio/vo_words.json; {len(bad)} line(s) over WER {a.max_wer}: {','.join(bad) or 'none'}")
sys.exit(1 if bad else 0)

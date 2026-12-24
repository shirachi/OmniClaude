#!/usr/bin/env python
"""python tools/py/beats.py <audio file> [--slug <slug>] [--start 2.86] [--seconds 90] [--fps 30]

librosa beat tracking as a second opinion to tools/music-analyze.mjs (which stays the zero-dependency default):
  * tempo + every beat time (dynamic-programming tracker), downbeat guess (strongest of the 4 bar phases)
  * onset times (spectral flux, backtracked to the true attack) and the 8 strongest onsets
  * all times also as reel frames, relative to --start (where the reel begins in the song)
With --slug, merges the result into reels/<slug>/audio/music_analysis.json under the key "librosa".
"""
import json, os, argparse
import numpy as np, librosa

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ap = argparse.ArgumentParser()
ap.add_argument('file'); ap.add_argument('--slug'); ap.add_argument('--start', type=float, default=0.0)
ap.add_argument('--seconds', type=float, default=None); ap.add_argument('--fps', type=int, default=30)
a = ap.parse_args()
y, sr = librosa.load(a.file, sr=22050, mono=True, offset=a.start, duration=a.seconds)
hop = 256
env = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
tempo, beats = librosa.beat.beat_track(onset_envelope=env, sr=sr, hop_length=hop, units='frames')
tempo = float(np.atleast_1d(tempo)[0])
bt = librosa.frames_to_time(beats, sr=sr, hop_length=hop)
strength = env[beats] if len(beats) else np.array([])
phase = int(np.argmax([strength[p::4].mean() if len(strength[p::4]) else 0 for p in range(4)])) if len(strength) >= 4 else 0
on = librosa.onset.onset_detect(onset_envelope=env, sr=sr, hop_length=hop, backtrack=True, units='frames')
ot = librosa.frames_to_time(on, sr=sr, hop_length=hop)
os_ = env[on] if len(on) else np.array([])
top = sorted(zip(ot.tolist(), os_.tolist()), key=lambda p: -p[1])[:8]
F = lambda t: int(round(t * a.fps))
res = {
    'tempo_bpm': round(tempo, 2), 'beat_frames': round(60 * a.fps / tempo, 3) if tempo else None, 'start_s': a.start,
    'beats': [{'t': round(t, 3), 'frame': F(t), 'downbeat': (i - phase) % 4 == 0} for i, t in enumerate(bt.tolist())],
    'onsets_frames': [F(t) for t in ot.tolist()],
    'strongest_onsets': [{'t': round(t, 3), 'frame': F(t), 'strength': round(s, 2)} for t, s in sorted(top)],
}
if a.slug:
    p = os.path.join(ROOT, 'reels', a.slug, 'audio', 'music_analysis.json')
    cur = json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}
    cur['librosa'] = res
    json.dump(cur, open(p, 'w', encoding='utf-8'), indent=1)
    print(f'merged into reels/{a.slug}/audio/music_analysis.json (key "librosa")')
print(json.dumps({k: v for k, v in res.items() if k not in ('beats', 'onsets_frames')}, indent=1))
print(f"{len(res['beats'])} beats, first downbeats at frames {[b['frame'] for b in res['beats'] if b['downbeat']][:6]}")

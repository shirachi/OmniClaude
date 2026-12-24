#!/usr/bin/env python
"""python tools/py/ref_timeline.py <refdir> [--title "Reel 1"]

Per-shot reference timeline (Markdown) from zero-token data:
  <refdir>/forensics.json  (tools/ref-forensics.mjs; shots)       -> start, duration
  <refdir>/audio.json      (tools/py/ref_audio.py; vo words)       -> VO spoken during the shot, cut offset to the nearest phrase start
  <refdir>/shot_notes.json (written by a human/agent from the motion sheets) -> {"<n>": "setting | action | framing/angle | move | light"}
Shots without a note are marked "not inspected" (never guessed). Writes <refdir>/timeline.md.
"""
import json, os, argparse

ap = argparse.ArgumentParser(); ap.add_argument('refdir'); ap.add_argument('--title', default=None)
a = ap.parse_args(); d = a.refdir
fo = json.load(open(os.path.join(d, 'forensics.json'), encoding='utf-8'))
au = json.load(open(os.path.join(d, 'audio.json'), encoding='utf-8')) if os.path.exists(os.path.join(d, 'audio.json')) else {}
notes = json.load(open(os.path.join(d, 'shot_notes.json'), encoding='utf-8')) if os.path.exists(os.path.join(d, 'shot_notes.json')) else {}
fps = fo['stats']['fps']
words = [w for v in au.get('vo', []) for w in v['words']]
phr = ([words[0][1]] + [words[i][1] for i in range(1, len(words)) if words[i][1] - words[i - 1][2] >= 0.2]) if words else []

rows = []
for s in fo['shots']:
    vo = ' '.join(w[0] for w in words if s['start'] <= w[1] < s['end'])
    off = ''
    if phr and s['n'] > 1:
        p = min(phr, key=lambda x: abs(x - s['start'])); dt = p - s['start']
        off = f"{round(dt * fps):+d}" if abs(dt) <= 0.4 else '—'
    n = notes.get(str(s['n']))
    cols = [c.strip() for c in n.split('|')] if n else ['not inspected'] + [''] * 4
    cols = (cols + [''] * 5)[:5]
    rows.append(f"| {s['n']} | {s['start']:.2f} | {s['dur']:.2f} | {vo[:90] + ('…' if len(vo) > 90 else '')} | {off} | " + ' | '.join(cols) + ' |')

st = fo['stats']; title = a.title or st['file']
out = [f"# {title}: shot timeline",
       f"{st['w']}×{st['h']} @ {st['fps']} fps, {st['duration_s']} s, {len(fo['shots'])} shots. Cut detection: {fo.get('cut_detection', 'ffmpeg scene>0.3')}.",
       "Columns: VO = words spoken during the shot (faster-whisper, ±0.1 s). Cut→phrase = frames from the cut to the nearest VO phrase start (+ = the phrase starts after the cut; — = none within 0.4 s).",
       "Visual columns come from the motion sheets (start/mid/end frame per shot). Brand marks seen in the reference are noted only so they are NOT copied (rule 13).", "",
       "| # | start s | dur s | VO | cut→phrase f | setting | subject / action | framing / angle | camera move | light |",
       "|---|---|---|---|---|---|---|---|---|---|"] + rows
open(os.path.join(d, 'timeline.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print(f"{d}/timeline.md: {len(rows)} shots, {sum(1 for s in fo['shots'] if str(s['n']) in notes)} with notes")

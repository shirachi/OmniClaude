"""Ground-truth self-test for tools/py/audio_analysis.py.

python tools/py/audio_selftest.py [--out cache/audio_selftest] [--keep]

Synthesises four tracks whose beat positions are known exactly, runs the analyser on each
(--stems never) and checks the result against the truth:
  electronic_128   4/4 kick/snare/hat + bass, 128 BPM          -> BPM +-1 %, beat F >= 0.9, 4 beats/bar, steady
  orchestral_waltz 3/4 strings + timpani/pizzicato, 90 BPM, D major -> BPM +-1 % (or flagged octave), F >= 0.9, key D major
  ramp_100_120     click track accelerating 100 -> 120 BPM     -> not steady, tempo change or spread reported
  ambient_pad      slow swelling pads, no pulse                 -> flagged: needs_human_check or low confidence
Writes <out>/selftest_report.md and exits 1 if any check fails.
"""
import argparse, csv, json, os, subprocess, sys
import numpy as np
import soundfile as sf

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(7)


def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-t / d)


def add(buf, t0, x):
    i = int(round(t0 * SR))
    if i >= len(buf): return
    x = x[: len(buf) - i]; buf[i:i + len(x)] += x


def kick(dur=0.35):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t / 0.04)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.12)


def noise_hit(dur, d, hp=True):
    n = int(dur * SR); x = rng.standard_normal(n)
    if hp: x = np.diff(np.concatenate([[0], x]))
    return x * env(n, 0.0005, d)


def tone(freqs, dur, a=0.01, d=1.0, saw=False):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f in freqs:
        if saw: x += sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 7))
        else: x += np.sin(2 * np.pi * f * t)
    return x / max(1, len(freqs)) * env(n, a, d)


def norm(y, peak=0.8): return (y / (np.abs(y).max() + 1e-9) * peak).astype(np.float32)


def electronic(bpm=128, bars=24):
    p = 60 / bpm; n = int((bars * 4 * p + 2) * SR); y = np.zeros(n); beats = []
    for b in range(bars * 4):
        t = 0.5 + b * p; beats.append(t)
        add(y, t, 0.9 * kick())
        if b % 4 in (1, 3): add(y, t, 0.5 * noise_hit(0.25, 0.08, hp=False))
        for h in (0, 0.5): add(y, t + h * p, 0.12 * noise_hit(0.06, 0.015))
        add(y, t + 0.5 * p, 0.25 * tone([55 * (1.5 if (b // 8) % 2 else 1)], 0.4 * p * 2, 0.005, 0.15, saw=True))
    return norm(y), beats, 4


def waltz(bpm=90, bars=20):
    p = 60 / bpm; n = int((bars * 3 * p + 3) * SR); y = np.zeros(n); beats = []
    D, A, G = [146.83, 185.0, 220.0, 293.66], [110.0, 138.59, 164.81, 220.0], [98.0, 123.47, 146.83, 196.0]
    prog = [D, D, A, A, G, G, A, D]
    for bar in range(bars):
        ch = prog[bar % len(prog)]; t0 = 0.5 + bar * 3 * p
        add(y, t0, 0.35 * tone(ch, 3 * p + 0.3, 0.08, 1.6, saw=True))            # sustained strings
        add(y, t0, 0.8 * tone([ch[0] / 2], 0.6, 0.002, 0.25))                     # timpani / bass on 1
        for k in range(3):
            beats.append(t0 + k * p)
            if k: add(y, t0 + k * p, 0.35 * tone(ch[1:3], 0.25, 0.002, 0.08))     # pizzicato on 2, 3
    return norm(y), beats, 3


def ramp(b0=100, b1=120, dur=40):
    beats, t = [], 0.5
    while t < dur:
        beats.append(t); bpm = b0 + (b1 - b0) * t / dur; t += 60 / bpm
    y = np.zeros(int((dur + 1) * SR))
    for i, t in enumerate(beats): add(y, t, (0.9 if i % 4 == 0 else 0.5) * tone([1000 if i % 4 == 0 else 800], 0.05, 0.0005, 0.01))
    return norm(y), beats, 4


def ambient(dur=45):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    chords = [[130.81, 196.0, 329.63], [110.0, 164.81, 261.63], [87.31, 174.61, 220.0], [98.0, 146.83, 246.94]]
    for i, ch in enumerate(chords):                                                  # overlapping 14 s swells
        s, L = i * 11.0, 14.0; m = (t >= s) & (t < s + L); tt = t[m] - s
        sw = np.sin(np.pi * tt / L) ** 2
        for f in ch:
            for det in (-0.6, 0.6): y[m] += sw * np.sin(2 * np.pi * (f + det) * tt + rng.uniform(0, 6))
    nz = rng.standard_normal(n); k = 400; nz = np.convolve(nz, np.ones(k) / k, 'same')
    y += 0.5 * nz * (0.6 + 0.4 * np.sin(2 * np.pi * t / 17))
    return norm(y, 0.5), [], None


def fmeasure(est, ref, tol=0.07):
    est, ref = np.asarray(est), np.asarray(ref)
    if not len(est) or not len(ref): return 0.0
    used, hit = set(), 0
    for r in ref:
        j = int(np.argmin(np.abs(est - r)))
        if abs(est[j] - r) <= tol and j not in used: used.add(j); hit += 1
    P, R = hit / len(est), hit / len(ref)
    return 0.0 if hit == 0 else 2 * P * R / (P + R)


def run(wav, out):
    r = subprocess.run([sys.executable, os.path.join(HERE, 'audio_analysis.py'), wav, '--out', out, '--stems', 'never', '--quiet'],
                       capture_output=True, text=True)
    if r.returncode: raise RuntimeError(r.stderr[-1500:])
    d = json.load(open(os.path.join(out, 'audio_analysis.json'), encoding='utf-8'))
    with open(os.path.join(out, 'beat_timestamps.csv'), newline='') as f: beats = [float(row['time_s']) for row in csv.DictReader(f)]
    return d, beats


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', default='cache/audio_selftest'); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    cases = {'electronic_128': (electronic, 128), 'orchestral_waltz': (waltz, 90), 'ramp_100_120': (ramp, None), 'ambient_pad': (ambient, None)}
    rows, fails = [], 0
    for name, (gen, bpm) in cases.items():
        y, truth, bpb = gen(); wav = os.path.join(a.out, f'{name}.wav'); sf.write(wav, y, SR)
        d, est = run(wav, os.path.join(a.out, name))
        tp, cv = d['tempo'], d['cross_validation']; sel = tp.get('selected_bpm')
        checks = []
        if bpm:
            err = abs(sel - bpm) / bpm if sel else 1
            octave = sel and min(abs(sel / bpm - r) for r in (0.5, 2, 1.5, 2 / 3)) < 0.01
            checks.append(('BPM within 1 %', err <= 0.01 or (octave and cv['needs_human_check']), f'{sel} vs {bpm} ({100 * err:.2f} %)' + (' octave, flagged' if octave and err > 0.01 else '')))
            F = fmeasure(est, truth); Fh = fmeasure(est, truth[::2]); Fd = fmeasure(est, sorted(truth + [(x + y_) / 2 for x, y_ in zip(truth, truth[1:])]))
            checks.append(('beat F >= 0.9 (+-70 ms)', F >= 0.9 or (max(Fh, Fd) >= 0.9 and cv['needs_human_check']), f'F {F:.3f} (half {Fh:.3f}, double {Fd:.3f})'))
            ts = d['time_signature']
            checks.append((f'{bpb} beats per bar', ts.get('beats_per_bar') == bpb, f"{ts.get('beats_per_bar')} ({ts.get('status')}, share {ts.get('share_of_bars')})"))
            if name == 'electronic_128': checks.append(('steady tempo', tp.get('steady') is True, f"spread {tp.get('local_bpm_p10_p90_spread')}"))
            if name == 'orchestral_waltz': checks.append(('key D major', d['key'].get('key') == 'D major', f"{d['key'].get('key')} ({d['key'].get('status')})"))
        elif name.startswith('ramp'):
            ok = tp.get('steady') is False and (bool(tp.get('changes')) or (tp.get('local_bpm_p10_p90_spread') or 0) >= 0.04)
            checks.append(('tempo drift reported (not steady)', ok, f"steady {tp.get('steady')}, spread {tp.get('local_bpm_p10_p90_spread')}, changes {len(tp.get('changes') or [])}"))
            loc = []
            with open(os.path.join(a.out, name, 'tempo_timeline.csv'), newline='') as f:
                for row in csv.DictReader(f):
                    try: loc.append((float(row['time_s']), float(row['bpm_folded_to_selected'])))
                    except (ValueError, TypeError): pass
            early = np.median([b for t, b in loc if 3 < t < 10]) if loc else 0; late = np.median([b for t, b in loc if 32 < t < 39]) if loc else 0
            exp_e, exp_l = 100 + 20 * 6.5 / 40, 100 + 20 * 35.5 / 40
            ok2 = abs(early - exp_e) / exp_e < 0.03 and abs(late - exp_l) / exp_l < 0.03
            checks.append(('local BPM follows ramp (+-3 %)', bool(ok2), f'early {early:.1f} (exp {exp_e:.1f}), late {late:.1f} (exp {exp_l:.1f})'))
            F = fmeasure(est, truth); checks.append(('beat F >= 0.9', F >= 0.9, f'F {F:.3f}'))
        else:
            flagged = cv['needs_human_check'] and cv['status'] == 'no_reliable_pulse'
            checks.append(('no-pulse track flagged no_reliable_pulse', bool(flagged), f"status {cv['status']}, confidence {cv.get('beat_confidence')}, needs_human_check {cv['needs_human_check']}, pulse_clarity {d['spectral'].get('pulse_clarity_librosa')}"))
        for c, ok, ev in checks:
            fails += not ok; rows.append(f'| {name} | {c} | {"PASS" if ok else "FAIL"} | {ev} |')
        print(name, 'status', cv['status'], 'bpm', sel, '|', '; '.join(f'{c}: {"PASS" if ok else "FAIL"} ({ev})' for c, ok, ev in checks))
    rep = ['# audio_analysis self-test (synthetic ground truth)', '', f'Run: `python tools/py/audio_selftest.py --out {a.out}`', '',
           '| Track | Check | Result | Evidence |', '|---|---|---|---|', *rows, '', f'**{"ALL PASS" if not fails else f"{fails} FAIL"}**']
    open(os.path.join(a.out, 'selftest_report.md'), 'w', encoding='utf-8').write('\n'.join(rep) + '\n')
    print('ALL PASS' if not fails else f'{fails} FAIL'); sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()

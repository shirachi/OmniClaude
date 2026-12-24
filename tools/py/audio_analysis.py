#!/usr/bin/env python
"""OmniClaude audio analysis module (skill: audio-analysis). Measures; never guesses.

  python tools/py/audio_analysis.py <audio or video file> --slug <slug>     -> reels/<slug>/audio/analysis/
  python tools/py/audio_analysis.py <file> --out <dir>                       -> <dir>/
  options: --start S   where the reel starts inside the song (frames are counted from here; default 0)
           --fps 30    frame rate for the frame columns
           --stems auto|always|never   Demucs drum stem as an extra opinion (auto = only when the methods disagree)
           --clicks    also write beat_clicks.wav (song + clicks on the selected beats) for checking by ear / Sonic Visualiser
           --no-neural skip beat_this (CPU-only, ~10-40 s per song)

Independent beat/tempo methods (any that are installed run; missing ones are reported as unavailable):
  beat_this  (CPJKU, neural beat + downbeat tracker, MIT)      -> beats, downbeats, time signature
  librosa    (onset envelope + dynamic-programming tracker, ISC) -> beats, pulse clarity, tempogram, onsets, key, features
  aubio      (spectral-flux tempo tracker, GPL-3)                -> beats, aubio confidence
  Essentia is the reference library in the brief but has no Windows build; see the skill for the WSL route.
Outputs: audio_analysis.json, beat_timestamps.csv, tempo_timeline.csv, energy_timeline.csv,
         waveform.png, spectrogram.png, beat_grid.png, analysis_report.md
"""
import argparse, csv, json, math, os, re, shutil, subprocess, sys, time
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
VERSION = '1.0'
TOL = 0.07          # beat match tolerance (s), the MIREX convention
REL_TOL = 0.04      # tempo ratio tolerance for "same / half / double"
PREF = ['beat_this@mix', 'beat_this@drums', 'librosa@mix', 'aubio@mix', 'librosa@drums', 'aubio@drums']


# ------------------------------------------------------------------ io
def tool(name):
    p = os.environ.get(name.upper()) or shutil.which(name)
    if p: return p
    w = os.path.expandvars(r'%LOCALAPPDATA%\Microsoft\WinGet\Links\%s.exe' % name)
    if os.path.exists(w): return w
    sys.exit(f'{name} not found (install ffmpeg: winget install Gyan.FFmpeg)')


def probe(path):
    r = subprocess.run([tool('ffprobe'), '-v', 'error', '-select_streams', 'a:0', '-show_entries',
                        'stream=sample_rate,channels,codec_name,bit_rate:format=duration,format_name', '-of', 'json', path],
                       capture_output=True, text=True)
    j = json.loads(r.stdout or '{}')
    s = (j.get('streams') or [{}])[0]; f = j.get('format', {})
    if not s: sys.exit(f'no audio stream in {path}')
    return {'sample_rate_hz': int(s.get('sample_rate', 0)), 'channels': int(s.get('channels', 0)), 'codec': s.get('codec_name'),
            'container': f.get('format_name'), 'duration_s': round(float(f.get('duration', 0)), 3)}


def decode(path, sr):
    r = subprocess.run([tool('ffmpeg'), '-v', 'error', '-i', path, '-map', '0:a:0', '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'],
                       capture_output=True)
    if r.returncode: sys.exit(r.stderr.decode(errors='ignore')[-500:])
    return np.frombuffer(r.stdout, dtype=np.float32).copy()


def ebur128(path):
    """Loudness per 100 ms from FFmpeg's EBU R128 meter: momentary (400 ms), short-term (3 s), integrated, LRA, true peak."""
    r = subprocess.run([tool('ffmpeg'), '-nostats', '-hide_banner', '-i', path, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True, errors='ignore')
    e = r.stderr; rows = []
    for m in re.finditer(r't:\s*([\d.]+)\s+TARGET:.*?M:\s*(-?[\d.]+|-?inf)\s+S:\s*(-?[\d.]+|-?inf)', e):
        f = lambda v: max(-70.0, float(v)) if 'inf' not in v else -70.0
        rows.append((float(m.group(1)), f(m.group(2)), f(m.group(3))))
    last = lambda pat: (lambda mm: float(mm[-1]) if mm else None)(re.findall(pat, e))
    return {'integrated_lufs': last(r'I:\s+(-?[\d.]+) LUFS'), 'lra_lu': last(r'LRA:\s+([\d.]+) LU'),
            'true_peak_dbfs': last(r'Peak:\s+(-?[\d.]+) dBFS')}, np.array(rows) if rows else np.zeros((0, 3))


# ------------------------------------------------------------------ helpers
def bpm_from_beats(b):
    b = np.asarray(b, float)
    if len(b) < 4: return None, None
    ibi = np.diff(b); med = float(np.median(ibi))
    k = ibi[np.abs(ibi / med - 1) < 0.25]          # drop skipped/doubled beats, then MEAN: trackers quantise beats to their frame grid
    k = k if len(k) >= 3 else ibi                   # (beat_this 20 ms), so a median interval snaps to 60/0.44 = 136.36 etc.
    return 60.0 / float(np.mean(k)), float(np.std(k) / np.mean(k))


def relation(a, b):
    if not a or not b: return None
    r = a / b
    for name, v in [('same', 1), ('double', 2), ('half', 0.5), ('3:2', 1.5), ('2:3', 2 / 3), ('triple', 3), ('third', 1 / 3)]:
        if abs(r / v - 1) < REL_TOL: return name
    return 'unrelated'


def fmeasure(ref, est, tol=TOL):
    ref = np.sort(np.asarray(ref, float)); est = np.sort(np.asarray(est, float))
    if not len(ref) or not len(est): return 0.0
    used = np.zeros(len(ref), bool); hit = 0
    for t in est:
        i = np.searchsorted(ref, t)
        for j in (i - 1, i, i + 1):
            if 0 <= j < len(ref) and not used[j] and abs(ref[j] - t) <= tol: used[j] = True; hit += 1; break
    p, r = hit / len(est), hit / len(ref)
    return 0.0 if p + r == 0 else 2 * p * r / (p + r)


def nearest(arr, t):
    if arr is None or not len(arr): return None
    i = int(np.clip(np.searchsorted(arr, t), 1, len(arr) - 1))
    return float(arr[i - 1] if abs(arr[i - 1] - t) <= abs(arr[i] - t) else arr[i])


def r3(x): return None if x is None else round(float(x), 3)


# ------------------------------------------------------------------ beat / tempo methods
def m_librosa(y22, sr=22050, hop=256):
    import librosa
    env = librosa.onset.onset_strength(y=y22, sr=sr, hop_length=hop, aggregate=np.median)
    tempo, beats = librosa.beat.beat_track(onset_envelope=env, sr=sr, hop_length=hop, units='time', tightness=100)
    tg = librosa.feature.tempogram(onset_envelope=env, sr=sr, hop_length=hop)
    prof = tg[1:].mean(axis=1)  # lag 0 is always 1
    return {'beats': np.asarray(beats, float), 'tracker_bpm': float(np.atleast_1d(tempo)[0]),
            'pulse_clarity': round(float(prof.max()), 3), 'env': env}


def m_aubio(y44, sr=44100, win=1024, hop=256):
    import aubio
    o = aubio.tempo('default', win, hop, sr); beats = []
    y = y44.astype(np.float32)
    for i in range(0, len(y) - hop, hop):
        if o(y[i:i + hop])[0]: beats.append(float(o.get_last_s()))
    return {'beats': np.asarray(beats, float), 'tracker_bpm': float(o.get_bpm()), 'aubio_confidence': round(float(o.get_confidence()), 3)}


_A2B = {}
def m_beat_this(y44, sr=44100):
    from beat_this.inference import Audio2Beats
    if 'm' not in _A2B: _A2B['m'] = Audio2Beats(checkpoint_path='final0', device='cpu', dbn=False)
    a, b = _A2B['m'](y44, sr)
    a, b = np.asarray(a, float), np.asarray(b, float)
    beats, down = (a, b) if len(a) >= len(b) else (b, a)
    return {'beats': beats, 'downbeats': down}


def run_methods(y44, y22, tag, neural, log):
    out = {}
    for name, fn in [('beat_this', lambda: m_beat_this(y44)), ('librosa', lambda: m_librosa(y22)), ('aubio', lambda: m_aubio(y44))]:
        key = f'{name}@{tag}'
        if name == 'beat_this' and not neural: out[key] = {'status': 'skipped (--no-neural)'}; continue
        t0 = time.time()
        try:
            r = fn(); bpm, cv = bpm_from_beats(r['beats'])
            r.update({'status': 'ok', 'bpm': None if bpm is None else round(bpm, 2), 'ibi_cv': None if cv is None else round(cv, 3),
                      'n_beats': int(len(r['beats'])), 'seconds': round(time.time() - t0, 1)})
        except ImportError as e: r = {'status': f'unavailable ({e.name or e})'}
        except Exception as e: r = {'status': f'failed ({type(e).__name__}: {str(e)[:120]})'}
        out[key] = r; log(f'  {key}: {r.get("status")} bpm={r.get("bpm")} beats={r.get("n_beats")}')
    return out


def consensus(methods):
    ok = {k: v for k, v in methods.items() if v.get('status') == 'ok' and v.get('bpm')}
    keys = sorted(ok, key=lambda k: PREF.index(k) if k in PREF else 99)
    pairs = []
    for i, a in enumerate(keys):
        for b in keys[i + 1:]:
            pairs.append({'a': a, 'b': b, 'bpm_a': ok[a]['bpm'], 'bpm_b': ok[b]['bpm'], 'relation': relation(ok[a]['bpm'], ok[b]['bpm']),
                          'beat_f_measure': round(fmeasure(ok[a]['beats'], ok[b]['beats']), 3)})
    if not keys: return {'status': 'unavailable', 'selected_source': None, 'pairs': pairs, 'needs_human_check': True, 'reason': 'no method produced beats'}
    groups = []
    for k in keys:
        for g in groups:
            if relation(ok[g[0]]['bpm'], ok[k]['bpm']) == 'same': g.append(k); break
        else: groups.append([k])
    groups.sort(key=lambda g: (-len(g), min(PREF.index(x) if x in PREF else 99 for x in g)))
    best = groups[0]
    def pf(x, y): return next(p['beat_f_measure'] for p in pairs if {p['a'], p['b']} == {x, y})
    # medoid: the member whose beats agree best with the other members (ties -> preference order)
    def fold_err(k):  # how well k's BPM fits every other method once octave / 3:2 factors are removed
        errs = []
        for o in keys:
            if o == k: continue
            r = ok[k]['bpm'] / ok[o]['bpm']; n = min((1, 2, 0.5, 1.5, 2 / 3, 3, 1 / 3), key=lambda f: abs(r / f - 1)); errs.append(abs(r / n - 1))
        return float(np.mean(errs)) if errs else 0.0
    meanf = {k: (float(np.mean([pf(k, o) for o in best if o != k])) if len(best) > 1 else 0.0) for k in best}
    if len(best) > 1 and max(meanf.values()) >= 0.5:   # beats line up: the medoid is meaningful
        sel = max(best, key=lambda k: (round(meanf[k], 3), -(PREF.index(k) if k in PREF else 99))); rule_used = 'medoid'
    else:                                             # beats do not line up: prefer the tempo that every method supports best
        sel = min(best, key=lambda k: (round(fold_err(k), 4), PREF.index(k) if k in PREF else 99)); rule_used = 'tempo support'
    rels = {p['relation'] for p in pairs}
    if len(keys) == 1: status = 'single_method'
    elif len(best) == len(keys): status = 'agree'
    elif len(best) >= 2 and len(best) * 2 > len(keys): status = 'majority'
    elif rels <= {'same', 'double', 'half', '3:2', '2:3', 'triple', 'third'}: status = 'octave_ambiguity'
    else: status = 'disagree'
    maxf = max((p['beat_f_measure'] for p in pairs), default=0)
    # no reliable pulse: no two methods put beats in the same places, or they agree neither on tempo nor on beat positions
    if len(keys) >= 2 and (maxf < 0.3 or (status in ('disagree', 'octave_ambiguity') and maxf < 0.4)): status = 'no_reliable_pulse'
    fs = [p['beat_f_measure'] for p in pairs if sel in (p['a'], p['b']) and p['relation'] == 'same']
    phase_ok = (float(np.mean(fs)) >= 0.8) if fs else False
    need = status not in ('agree', 'majority') or not phase_ok
    reason = {'agree': 'all methods give the same tempo', 'majority': f'{len(best)} of {len(keys)} methods give the same tempo',
              'octave_ambiguity': 'methods differ by a half/double (or 3:2) factor: the felt pulse is ambiguous',
              'disagree': 'methods give unrelated tempi', 'single_method': 'only one method available',
              'no_reliable_pulse': f'no reliable pulse: the best agreement between any two methods is F={maxf:.2f} (<0.3, or <0.4 when their tempi also differ); treat BPM and beats as unusable and sync to loudness/sections instead'}[status]
    if status in ('agree', 'majority') and not phase_ok: reason += '; but the beat positions do not line up (phase/offbeat disagreement)'
    alt = [f"{p['b'] if p['a'] == sel else p['a']} hears {p['bpm_b'] if p['a'] == sel else p['bpm_a']} BPM ({p['relation'] if p['b'] == sel else {'half': 'double', 'double': 'half', '3:2': '2:3', '2:3': '3:2', 'triple': 'third', 'third': 'triple'}.get(p['relation'], p['relation'])} of the selected)"
           for p in pairs if sel in (p['a'], p['b']) and p['relation'] != 'same']
    if alt and status != 'agree': reason += '; other readings: ' + ', '.join(alt)
    return {'status': status, 'groups': groups, 'selected_source': sel, 'selection_rule': 'largest group of methods with the same tempo (ratio within 4%); inside it the member whose beats agree best with the others (mean F-measure); if no member reaches F 0.5, the member whose BPM best fits all methods after removing octave and 3:2 factors; ties by ' + ' > '.join(PREF), 'selection_rule_used': rule_used,
            'selected_bpm': ok[sel]['bpm'], 'beat_confidence': round(float(np.mean(fs)), 3) if fs else None,
            'needs_human_check': bool(need), 'reason': reason, 'pairs': pairs}


def demucs_drums(path, outdir, log):
    stem_dir = os.path.join(outdir, 'stems'); name = os.path.splitext(os.path.basename(path))[0]
    drums = os.path.join(stem_dir, 'htdemucs', name, 'drums.wav')
    if os.path.exists(drums): return drums
    log('  demucs: separating drums (CPU, about 0.3-1x song length)...')
    r = subprocess.run([sys.executable, '-m', 'demucs', '-n', 'htdemucs', '--two-stems', 'drums', '-o', stem_dir, path], capture_output=True, text=True)
    if r.returncode or not os.path.exists(drums): log('  demucs failed: ' + (r.stderr or '')[-300:]); return None
    return drums


# ------------------------------------------------------------------ musical descriptors
KK_MAJ = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
KK_MIN = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']


def key_of(chroma_vec):
    c = np.asarray(chroma_vec, float)
    if c.std() < 1e-9: return None
    sc = []
    for k in range(12):
        sc.append((float(np.corrcoef(c, np.roll(KK_MAJ, k))[0, 1]), f'{NOTES[k]} major'))
        sc.append((float(np.corrcoef(c, np.roll(KK_MIN, k))[0, 1]), f'{NOTES[k]} minor'))
    sc.sort(reverse=True)
    r1, r2 = sc[0][0], sc[1][0]
    status = 'reliable' if r1 >= 0.7 and r1 - r2 >= 0.05 else 'uncertain' if r1 >= 0.5 else 'unreliable'
    return {'key': sc[0][1], 'correlation': round(r1, 3), 'margin_to_next': round(r1 - r2, 3), 'status': status,
            'alternatives': [{'key': k, 'correlation': round(r, 3)} for r, k in sc[1:4]], 'method': 'Krumhansl-Kessler profiles on mean CQT chroma of the harmonic part'}


def sections(feat, grid_t, dur, cell_s, energy_fn, downbeats):
    """Checkerboard novelty on a self-similarity matrix of beat/cell-synchronous features (Foote 2000)."""
    import librosa
    X = (feat - feat.mean(1, keepdims=True)) / (feat.std(1, keepdims=True) + 1e-9)
    Xn = X / (np.linalg.norm(X, axis=0, keepdims=True) + 1e-9)
    S = Xn.T @ Xn; n = S.shape[0]
    L = max(4, int(round(6.0 / cell_s)))
    g = np.exp(-0.5 * (np.linspace(-2, 2, 2 * L) ** 2)); K = np.outer(g, g) * np.outer(np.r_[-np.ones(L), np.ones(L)], np.r_[-np.ones(L), np.ones(L)])
    Sp = np.pad(S, L, mode='edge'); nov = np.array([np.sum(K * Sp[i:i + 2 * L, i:i + 2 * L]) for i in range(n)])
    nov = np.maximum(nov, 0); nov = nov / (nov.max() + 1e-9)
    pk = librosa.util.peak_pick(nov, pre_max=L, post_max=L, pre_avg=L, post_avg=L, delta=0.05, wait=L)
    min_len = 8.0; bounds = [0.0]
    for i in sorted(pk, key=lambda i: grid_t[i]):
        t = float(grid_t[i])
        if downbeats is not None and len(downbeats):
            d = nearest(downbeats, t)
            if d is not None and abs(d - t) <= 0.75 * cell_s * 2: t = d
        if t - bounds[-1] >= min_len and dur - t >= min_len: bounds.append(t)
    bounds.append(dur)
    strength = {round(float(grid_t[i]), 2): float(nov[i]) for i in pk}
    secs = []
    for a, b in zip(bounds[:-1], bounds[1:]):
        m = (grid_t >= a) & (grid_t < b)
        v = feat[:, m].mean(1) if m.any() else feat.mean(1)
        e = energy_fn(a, b)
        secs.append({'start': round(a, 3), 'end': round(b, 3), 'dur': round(b - a, 2), 'energy_lufs': None if e[0] is None else round(e[0], 1),
                     'energy_slope_db_per_s': None if e[1] is None else round(e[1], 3), '_v': v,
                     'boundary_strength': round(max([s for t, s in strength.items() if abs(t - a) < 1.5] or [0]), 2)})
    # letters by similarity, labels by energy
    letters, protos = [], []
    for s in secs:
        sims = [float(np.dot(s['_v'], p) / (np.linalg.norm(s['_v']) * np.linalg.norm(p) + 1e-9)) for p in protos]
        if sims and max(sims) > 0.92: s['letter'] = chr(65 + int(np.argmax(sims)))
        else: protos.append(s['_v']); s['letter'] = chr(64 + len(protos))
    E = [s['energy_lufs'] for s in secs if s['energy_lufs'] is not None]
    med = float(np.median(E)) if E else None
    for s in secs: s['label'] = 'body'
    if med is not None and len(secs) >= 2:
        ci = int(np.argmax([s['energy_lufs'] if s['energy_lufs'] is not None else -99 for s in secs]))
        if secs[ci]['energy_lufs'] >= med + 2: secs[ci]['label'] = 'climax'
        if secs[0]['label'] != 'climax' and secs[0]['energy_lufs'] is not None and secs[0]['energy_lufs'] <= med - 1: secs[0]['label'] = 'intro'
        if secs[-1]['label'] != 'climax' and secs[-1]['energy_lufs'] is not None and (secs[-1]['energy_lufs'] <= med - 1 or (secs[-1]['energy_slope_db_per_s'] or 0) < -0.15): secs[-1]['label'] = 'outro'
        if secs[ci]['label'] == 'climax':
            j = ci - 1
            while j >= 0 and secs[j]['label'] == 'body' and ((secs[j]['energy_slope_db_per_s'] or 0) > 0.1 or (j == ci - 1 and secs[j]['energy_lufs'] < secs[ci]['energy_lufs'] - 1)):
                secs[j]['label'] = 'build'; j -= 1
                if j < ci - 2: break
    for s in secs: s.pop('_v')
    return secs, nov


# ------------------------------------------------------------------ drawing (Pillow only)
def font(sz=13):
    from PIL import ImageFont
    for f in ('consola.ttf', 'C:/Windows/Fonts/consola.ttf', 'DejaVuSansMono.ttf'):
        try: return ImageFont.truetype(f, sz)
        except Exception: pass
    return ImageFont.load_default()


def cmap(v):
    a = np.array([[0, 0, 4], [40, 11, 84], [101, 21, 110], [159, 42, 99], [212, 72, 66], [245, 125, 21], [250, 193, 39], [252, 255, 164]], float)
    x = np.clip(v, 0, 1) * (len(a) - 1); i = np.minimum(x.astype(int), len(a) - 2); f = (x - i)[..., None]
    return (a[i] * (1 - f) + a[i + 1] * f).astype(np.uint8)


SEC_COL = {'intro': (70, 110, 160), 'build': (190, 150, 40), 'climax': (200, 60, 60), 'outro': (90, 90, 130), 'body': (60, 120, 80)}


def time_axis(d, x0, x1, y, dur, step=None, col=(170, 170, 170)):
    step = step or (5 if dur <= 60 else 10 if dur <= 180 else 20)
    f = font(11)
    for t in np.arange(0, dur + 1e-6, step):
        x = x0 + (x1 - x0) * t / dur; d.line([(x, y), (x, y + 4)], fill=col)
        d.text((x + 2, y + 2), f'{int(t // 60)}:{int(t % 60):02d}', fill=col, font=f)


def draw_waveform(path, y, sr, dur, secs, rms_t, rms_db, title):
    from PIL import Image, ImageDraw
    W, H, top, bot, x0, x1 = 2000, 520, 40, 440, 50, 1990
    im = Image.new('RGB', (W, H), (16, 16, 20)); d = ImageDraw.Draw(im)
    for s in secs:
        a, b = x0 + (x1 - x0) * s['start'] / dur, x0 + (x1 - x0) * s['end'] / dur
        c = SEC_COL.get(s['label'], (60, 120, 80)); d.rectangle([a, top, b, bot], fill=tuple(int(v * 0.35) for v in c))
        d.text((a + 4, top + 4), f"{s['letter']} {s['label']}", fill=c, font=font(12))
    n = x1 - x0; mid = (top + bot) / 2; amp = (bot - top) / 2 * 0.95
    edges = np.linspace(0, len(y), n + 1).astype(int)
    for i in range(n):
        seg = y[edges[i]:edges[i + 1]]
        if len(seg): d.line([(x0 + i, mid - amp * seg.max()), (x0 + i, mid - amp * seg.min())], fill=(120, 170, 220))
    pts = [(x0 + (x1 - x0) * t / dur, bot - (bot - top) * (v + 60) / 60) for t, v in zip(rms_t, np.clip(rms_db, -60, 0))]
    if len(pts) > 1: d.line(pts, fill=(255, 210, 90), width=2)
    time_axis(d, x0, x1, bot + 4, dur)
    d.text((x0, 10), title + '   blue = waveform (peak), yellow = RMS dBFS (0 top / -60 bottom), bands = sections', fill=(230, 230, 230), font=font(13))
    im.save(path)


def draw_spectrogram(path, y22, sr, dur, secs, title):
    import librosa
    from PIL import Image, ImageDraw
    M = librosa.power_to_db(librosa.feature.melspectrogram(y=y22, sr=sr, n_fft=2048, hop_length=512, n_mels=160, fmax=11000), ref=np.max)
    v = (M + 80) / 80
    W, H, x0, x1, top, bot = 2000, 560, 50, 1990, 40, 480
    img = Image.fromarray(cmap(v[::-1])).resize((x1 - x0, bot - top), Image.BILINEAR)
    im = Image.new('RGB', (W, H), (16, 16, 20)); im.paste(img, (x0, top)); d = ImageDraw.Draw(im)
    mel = librosa.mel_frequencies(n_mels=160, fmax=11000)
    for hz in (100, 250, 500, 1000, 2000, 4000, 8000):
        i = int(np.argmin(np.abs(mel - hz))); yy = bot - (bot - top) * i / 159
        d.line([(x0 - 5, yy), (x0, yy)], fill=(200, 200, 200)); d.text((2, yy - 7), f'{hz if hz < 1000 else str(hz // 1000) + "k"}', fill=(200, 200, 200), font=font(11))
    for s in secs[1:]:
        x = x0 + (x1 - x0) * s['start'] / dur; d.line([(x, top), (x, bot)], fill=(90, 255, 140), width=1)
    time_axis(d, x0, x1, bot + 4, dur)
    d.text((x0, 10), title + '   mel spectrogram, 0 to -80 dB; green lines = section boundaries', fill=(230, 230, 230), font=font(13))
    im.save(path)


def draw_beat_grid(path, env, env_sr_hop, dur, methods, sel_beats, down, accents, secs, title, row_s=15.0):
    from PIL import Image, ImageDraw
    lanes = [k for k in PREF if methods.get(k, {}).get('status') == 'ok']
    rows = int(math.ceil(dur / row_s)); RH = 46 + 12 * len(lanes) + 14
    W, x0, x1 = 2000, 130, 1990
    im = Image.new('RGB', (W, 40 + rows * RH), (16, 16, 20)); d = ImageDraw.Draw(im); f = font(11)
    colors = {'beat_this': (80, 220, 255), 'librosa': (255, 220, 80), 'aubio': (240, 110, 240)}
    et = np.arange(len(env)) * env_sr_hop; en = env / (np.percentile(env, 99) + 1e-9)
    d.text((10, 10), title + '   grey = onset strength; white = SELECTED beats (red = downbeat); lanes = each method; orange = strong accents; green = section start', fill=(230, 230, 230), font=font(13))
    for r in range(rows):
        t0, t1 = r * row_s, min(dur, (r + 1) * row_s); yb = 40 + r * RH
        X = lambda t: x0 + (x1 - x0) * (t - t0) / row_s
        d.text((6, yb + 2), f'{int(t0 // 60)}:{t0 % 60:04.1f}', fill=(170, 170, 170), font=f)
        m = (et >= t0) & (et < t1)
        for t, v in zip(et[m][::2], en[m][::2]): d.line([(X(t), yb + 40), (X(t), yb + 40 - 34 * min(1, v))], fill=(90, 90, 100))
        for t in sel_beats[(sel_beats >= t0) & (sel_beats < t1)]: d.line([(X(t), yb + 2), (X(t), yb + 42)], fill=(235, 235, 235))
        for t in (down if down is not None else [])[(down >= t0) & (down < t1)] if down is not None else []: d.line([(X(t), yb), (X(t), yb + 44)], fill=(255, 60, 60), width=3)
        for a in accents:
            if t0 <= a['t'] < t1: d.ellipse([X(a['t']) - 4, yb + 2, X(a['t']) + 4, yb + 10], fill=(255, 150, 40))
        for s in secs:
            if t0 <= s['start'] < t1 and s['start'] > 0: d.line([(X(s['start']), yb), (X(s['start']), yb + RH - 6)], fill=(90, 255, 140), width=2)
        for li, k in enumerate(lanes):
            yy = yb + 48 + 12 * li; c = colors[k.split('@')[0]]
            d.text((50, yy - 3), k, fill=c, font=font(10))
            for t in methods[k]['beats'][(methods[k]['beats'] >= t0) & (methods[k]['beats'] < t1)]: d.line([(X(t), yy), (X(t), yy + 8)], fill=c, width=2)
        for s in np.arange(math.ceil(t0), t1, 1.0): d.line([(X(s), yb + 42), (X(s), yb + 45)], fill=(120, 120, 120))
    im.save(path)


# ------------------------------------------------------------------ main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('file'); ap.add_argument('--slug'); ap.add_argument('--out'); ap.add_argument('--start', type=float, default=0.0)
    ap.add_argument('--fps', type=float, default=30); ap.add_argument('--stems', choices=['auto', 'always', 'never'], default='auto')
    ap.add_argument('--clicks', action='store_true'); ap.add_argument('--no-neural', action='store_true'); ap.add_argument('--quiet', action='store_true')
    a = ap.parse_args()
    import librosa
    src = os.path.abspath(a.file)
    if not os.path.exists(src): sys.exit(f'not found: {src}')
    out = os.path.abspath(a.out) if a.out else os.path.join(ROOT, 'reels', a.slug, 'audio', 'analysis') if a.slug else None
    if not out: sys.exit('give --slug <slug> or --out <dir>')
    os.makedirs(out, exist_ok=True)
    log = (lambda *x: None) if a.quiet else (lambda *x: print(*x, flush=True))
    T0 = time.time(); info = probe(src); log(f'analysing {os.path.basename(src)}  {info["duration_s"]} s  {info["sample_rate_hz"]} Hz x{info["channels"]}')
    y44 = decode(src, 44100); y22 = librosa.resample(y44, orig_sr=44100, target_sr=22050)
    dur = len(y44) / 44100.0
    F = lambda t: int(round((t - a.start) * a.fps))
    warnings, unavailable = [], []

    # 1. beats and tempo, cross-validated
    methods = run_methods(y44, y22, 'mix', not a.no_neural, log)
    cons = consensus(methods)
    rms_all = float(20 * np.log10(np.sqrt(np.mean(y44 ** 2)) + 1e-12))
    drum_note = 'not run'
    if a.stems == 'always' or (a.stems == 'auto' and cons['status'] not in ('agree',)):
        try:
            import demucs  # noqa
            dp = demucs_drums(src, out, log)
            if dp:
                yd = decode(dp, 44100); drum_db = float(20 * np.log10(np.sqrt(np.mean(yd ** 2)) + 1e-12))
                if drum_db < rms_all - 25: drum_note = f'drum stem nearly silent ({drum_db:.1f} dBFS vs mix {rms_all:.1f}): no drum pulse to check'
                else:
                    methods.update(run_methods(yd, librosa.resample(yd, orig_sr=44100, target_sr=22050), 'drums', not a.no_neural, log))
                    cons = consensus(methods); drum_note = f'drum stem analysed ({drum_db:.1f} dBFS)'
        except ImportError: drum_note = 'demucs not installed'
    if cons['needs_human_check']: warnings.append('BEATS NEED A HUMAN CHECK: ' + cons['reason'])
    sel = cons['selected_source']
    sel_beats = methods[sel]['beats'] if sel else np.array([])
    lib = methods.get('librosa@mix', {}); env = lib.get('env')
    if env is None:
        env = librosa.onset.onset_strength(y=y22, sr=22050, hop_length=256, aggregate=np.median)
    env_dt = 256 / 22050

    # downbeats / time signature (beat_this only)
    bt_key = sel if sel and sel.startswith('beat_this') else 'beat_this@mix'
    bt = methods.get(bt_key, {}); down = None; ts = {'status': 'unavailable', 'reason': 'needs beat_this downbeats'}
    bt_rel = relation(bt['bpm'], cons['selected_bpm']) if bt.get('status') == 'ok' and bt.get('bpm') and cons.get('selected_bpm') else None
    if bt_rel and bt_rel != 'same':
        ts = {'status': 'unavailable', 'reason': f'{bt_key} tracks a different metrical level ({bt_rel} of the selected tempo), so its downbeats cannot define bars on the selected beats'}
    elif bt.get('status') == 'ok' and len(bt.get('downbeats', [])) >= 4 and len(sel_beats):
        idx = []
        for db in bt['downbeats']:
            i = int(np.argmin(np.abs(sel_beats - db)))
            if abs(sel_beats[i] - db) <= TOL: idx.append(i)
        idx = sorted(set(idx))
        if len(idx) >= 4:
            down = sel_beats[idx]; bars = np.diff(idx); vals, cnt = np.unique(bars, return_counts=True)
            mode = int(vals[np.argmax(cnt)]); share = float(cnt.max() / cnt.sum())
            ts = {'beats_per_bar': mode, 'share_of_bars': round(share, 3), 'bars': int(len(bars)), 'status': 'reliable' if share >= 0.8 and len(bars) >= 8 else 'uncertain',
                  'source': f"downbeats of {sel if sel and sel.startswith('beat_this') else 'beat_this@mix'} mapped onto the selected beats", 'note': 'beats per bar only; x/4 vs x/8 notation is not measurable'}
        else: ts = {'status': 'uncertain', 'reason': 'beat_this downbeats do not line up with the selected beats'}
    if ts['status'] != 'reliable': unavailable.append('time signature: ' + ts['status'])

    # tempo timeline + changes
    tempo_rows, changes, switches, steady, level, spread = [], [], [], None, None, None
    if len(sel_beats) >= 10:
        ibi = np.diff(sel_beats); loc = 60 / ibi; selb = cons['selected_bpm'] or float(np.median(loc))
        from scipy.ndimage import median_filter
        sm = median_filter(loc, size=9, mode='nearest')
        # metrical level: a tracker may count half-time (or double) for a stretch; that is not a tempo change
        level = 2.0 ** np.round(np.log2(sm / selb)); fold = sm / level
        tg_bpm = librosa.feature.tempo(onset_envelope=env, sr=22050, hop_length=256, aggregate=None, start_bpm=selb, std_bpm=0.5)
        for i in range(len(loc)):
            t = float(sel_beats[i + 1]); j = min(len(tg_bpm) - 1, int(t / env_dt))
            tempo_rows.append([r3(t), F(t), round(float(loc[i]), 2), round(float(sm[i]), 2), round(float(fold[i]), 2), level[i], round(float(tg_bpm[j]), 2)])
        steady = float(np.std(fold) / np.mean(fold)); spread = float((np.percentile(fold, 90) - np.percentile(fold, 10)) / np.median(fold))
        for i in range(1, len(level)):
            if level[i] != level[i - 1] and (i + 4 > len(level) or np.all(level[i:i + 4] == level[i])):
                switches.append({'t': r3(sel_beats[i + 1]), 'frame': F(sel_beats[i + 1]), 'level': float(level[i]),
                                 'meaning': {0.5: 'tracker counts half-time from here', 1.0: 'back to the selected tempo', 2.0: 'tracker counts double-time from here'}.get(float(level[i]), f'x{level[i]}')})
        ref = float(np.median(fold[:8])); i = 8
        while i + 8 <= len(fold):
            w = fold[i:i + 8]
            if np.all(np.abs(w / ref - 1) > 0.03):
                new = float(np.median(w)); changes.append({'t': r3(sel_beats[i + 1]), 'frame': F(sel_beats[i + 1]), 'from_bpm': round(ref, 1), 'to_bpm': round(new, 1)})
                ref = new; i += 8
            else: i += 1
        if switches: warnings.append(f'{len(switches)} metrical-level switch(es) in the selected beats (half/double-time stretches): see tempo.metrical_level_switches; the CSV marks them in column metrical_level')
    gaps = []
    if len(sel_beats) > 2 and cons['selected_bpm']:
        per = 60 / cons['selected_bpm']; ib = np.diff(sel_beats)
        gaps = [{'from_t': r3(sel_beats[i]), 'to_t': r3(sel_beats[i + 1]), 'from_frame': F(sel_beats[i]), 'seconds': r3(ib[i])} for i in np.where(ib > 2.5 * per)[0]]
    tempo = {'selected_bpm': cons['selected_bpm'], 'half_time_bpm': r3(cons['selected_bpm'] / 2) if cons['selected_bpm'] else None,
             'double_time_bpm': r3(cons['selected_bpm'] * 2) if cons['selected_bpm'] else None,
             'beat_period_s': r3(60 / cons['selected_bpm']) if cons['selected_bpm'] else None,
             'beat_period_frames': round(60 * a.fps / cons['selected_bpm'], 3) if cons['selected_bpm'] else None,
             'local_bpm_cv': None if steady is None else round(steady, 4), 'local_bpm_p10_p90_spread': None if spread is None else round(spread, 4), 'steady': None if spread is None else bool(spread < 0.04 and not changes), 'changes': changes,
             'metrical_level_switches': switches, 'local_bpm_cv_note': 'computed on beat intervals folded to the selected tempo (half/double-time stretches removed)'}
    tempo['usable'] = cons['status'] != 'no_reliable_pulse'
    if not tempo['usable']:   # void: keep the raw reading for inspection, but publish no tempo and no beat grid
        tempo.update(void_reading_bpm=tempo['selected_bpm'], selected_bpm=None, half_time_bpm=None, double_time_bpm=None, beat_period_s=None, beat_period_frames=None, steady=None)
        warnings.append('NO RELIABLE PULSE: tempo and beat grid are void; sync to sections, loudness hits/vacuums and VO')
        ts = {'status': 'unavailable', 'reason': 'no reliable pulse, so no bars'}; down = None
    if changes and cons['status'] in ('disagree', 'octave_ambiguity'):
        note = 'the selected beats show tempo changes, so one global BPM per method cannot agree; compare tempo per section (tempo_timeline.csv)'
        cons['reason'] += '; ' + note; warnings.append('TEMPO CHANGES: ' + note)

    # 2. loudness, energy and spectrum
    loud, lrows = ebur128(src)
    import librosa as L
    S = np.abs(L.stft(y22, n_fft=2048, hop_length=256)); freqs = L.fft_frequencies(sr=22050, n_fft=2048)
    cen = L.feature.spectral_centroid(S=S, sr=22050)[0]; flat = L.feature.spectral_flatness(S=S)[0]
    bw = L.feature.spectral_bandwidth(S=S, sr=22050)[0]; roll = L.feature.spectral_rolloff(S=S, sr=22050)[0]
    P = S ** 2; bands = [('sub_lt60', 0, 60), ('bass_60_250', 60, 250), ('lowmid_250_2k', 250, 2000), ('highmid_2k_6k', 2000, 6000), ('air_gt6k', 6000, 11025)]
    BE = np.array([P[(freqs >= lo) & (freqs < hi)].sum(0) for _, lo, hi in bands])
    st = np.arange(S.shape[1]) * 256 / 22050
    blk = 0.1; nb = int(math.ceil(dur / blk)); bi = np.minimum((st / blk).astype(int), nb - 1)
    def bmean(x): s = np.bincount(bi, weights=x, minlength=nb); c = np.bincount(bi, minlength=nb); return s / np.maximum(c, 1)
    rms_db = np.array([20 * np.log10(np.sqrt(np.mean(y44[int(k * 4410):int((k + 1) * 4410)] ** 2)) + 1e-12) if int(k * 4410) < len(y44) else -120 for k in range(nb)])
    cen_b, flat_b = bmean(cen), bmean(flat); BEb = np.array([10 * np.log10(bmean(b) + 1e-12) for b in BE])
    lt = lrows[:, 0] if len(lrows) else np.array([]); M = lrows[:, 1] if len(lrows) else np.array([]); Sst = lrows[:, 2] if len(lrows) else np.array([])
    def lufs_at(t, arr):
        if not len(lt): return None
        return float(arr[min(len(arr) - 1, max(0, int(np.searchsorted(lt, t))))])
    energy_rows = [[round(k * blk, 2), F(k * blk), round(float(rms_db[k]), 2), r3(lufs_at(k * blk + 0.2, M)), r3(lufs_at(k * blk + 1.5, Sst)),
                    round(float(cen_b[k]), 1), round(float(flat_b[k]), 4)] + [round(float(BEb[j][k]), 2) for j in range(len(bands))] for k in range(nb)]
    tot = BE.sum(); spectral = {'centroid_hz_median': round(float(np.median(cen)), 1), 'bandwidth_hz_median': round(float(np.median(bw)), 1),
                                'rolloff85_hz_median': round(float(np.median(roll)), 1), 'flatness_median': round(float(np.median(flat)), 4),
                                'band_energy_share': {n: round(float(BE[j].sum() / tot), 4) for j, (n, _, _) in enumerate(bands)}}
    yh, yp = L.effects.hpss(y22)
    spectral['percussive_energy_share'] = round(float(np.sum(yp ** 2) / (np.sum(yh ** 2) + np.sum(yp ** 2) + 1e-12)), 3)

    # 3. onsets and accents
    peaks = L.onset.onset_detect(onset_envelope=env, sr=22050, hop_length=256, units='frames')
    bk = L.onset.onset_backtrack(peaks, env) if len(peaks) else peaks
    on_t = bk * env_dt; on_s = env[peaks] if len(peaks) else np.array([])
    spectral['onsets_per_second'] = round(len(peaks) / dur, 2)
    spectral['pulse_clarity_librosa'] = lib.get('pulse_clarity')
    onsets = [{'t': r3(t), 'frame': F(t), 'strength': round(float(s), 2)} for t, s in zip(on_t, on_s)]
    acc = []
    if len(on_s):
        p90, p98 = np.percentile(on_s, 90), np.percentile(on_s, 98)
        for t, s in zip(on_t, on_s):
            if s >= p90:
                nb_ = nearest(sel_beats, t) if len(sel_beats) else None
                acc.append({'t': r3(t), 'frame': F(t), 'strength': round(float(s), 2), 'tier': 'strong' if s >= p98 else 'accent',
                            'nearest_beat_t': r3(nb_), 'offset_ms': None if nb_ is None else int(round((t - nb_) * 1000)),
                            'on_beat': None if nb_ is None else bool(abs(t - nb_) <= 0.05)})

    # 4. key (whole song + per section later)
    chroma = L.feature.chroma_cqt(y=yh, sr=22050, hop_length=512)
    key = key_of(chroma.mean(1)) or {'status': 'unavailable'}
    if spectral['percussive_energy_share'] > 0.6 and key.get('status') == 'reliable': key['status'] = 'uncertain'; key['note'] = 'mostly percussive audio: tonal centre is weakly defined'
    if key.get('status') != 'reliable': unavailable.append(f"key: {key.get('status')}")

    # 5. structure
    use_beats = len(sel_beats) >= 32 and not cons['needs_human_check']
    mf = L.feature.mfcc(S=L.power_to_db(L.feature.melspectrogram(S=P, sr=22050)), n_mfcc=13)
    chs = L.feature.chroma_stft(S=P, sr=22050); rmsf = L.feature.rms(S=S)
    feat = np.vstack([mf, chs, L.amplitude_to_db(rmsf)])
    if use_beats:
        bfr = np.unique(np.clip((sel_beats / (256 / 22050)).astype(int), 0, feat.shape[1] - 1))
        fs = L.util.sync(feat, bfr, aggregate=np.median); grid = np.r_[0, bfr * 256 / 22050][:fs.shape[1]]
        cell = float(np.median(np.diff(sel_beats)))
    else:
        step = int(round(0.5 / (256 / 22050))); bfr = np.arange(0, feat.shape[1], step)
        fs = L.util.sync(feat, bfr, aggregate=np.median); grid = np.r_[0, bfr * 256 / 22050][:fs.shape[1]]; cell = 0.5
    def energy_fn(t0, t1):
        if not len(lt): return (None, None)
        m = (lt >= t0) & (lt < t1)
        if m.sum() < 5: return (None, None)
        v = Sst[m]; slope = float(np.polyfit(lt[m], v, 1)[0]) if m.sum() > 10 else None
        return (float(np.mean(v)), slope)
    secs, nov = sections(fs, grid, dur, cell, energy_fn, down if use_beats else None)
    for s in secs:
        m0, m1 = int(s['start'] / (512 / 22050)), int(s['end'] / (512 / 22050))
        k = key_of(chroma[:, m0:max(m1, m0 + 1)].mean(1))
        s['key'] = k['key'] if k and k['status'] != 'unreliable' else None
        s['frame_start'] = F(s['start'])

    # 6. sync points (beats are NOT listed here: they live in beat_timestamps.csv)
    sp = []
    for s in secs[1:]:
        sp.append({'t': s['start'], 'frame': F(s['start']), 'tier': 'transition', 'strength': s['boundary_strength'], 'reason': f"section boundary into {s['letter']} ({s['label']})"})
    if len(lt) > 30:
        from scipy.ndimage import uniform_filter1d
        Ms = uniform_filter1d(M, 5); step = 1
        jumps = []
        for i in range(15, len(lt) - 10):
            before, after = Ms[max(0, i - 15):i - 5].mean(), Ms[i:i + 10].mean(); dd = after - before
            if abs(dd) >= 6: jumps.append((lt[i], dd))
        last = -9
        for t, dd in sorted(jumps, key=lambda x: -abs(x[1])):
            if all(abs(t - u['t']) > 2 for u in sp if u['tier'] in ('hit', 'vacuum')):
                sp.append({'t': r3(t), 'frame': F(t), 'tier': 'hit' if dd > 0 else 'vacuum', 'strength': round(float(abs(dd)), 1),
                           'reason': f"loudness {'rises' if dd > 0 else 'falls'} {abs(dd):.1f} dB within ~1 s"})
        I = loud['integrated_lufs']
        if I is not None:
            quiet = M < I - 20; i = 0
            while i < len(quiet):
                if quiet[i]:
                    j = i
                    while j < len(quiet) and quiet[j]: j += 1
                    if (j - i) * 0.1 >= 0.3 and lt[i] > 1.0 and lt[min(j, len(lt) - 1)] < dur - 1.0:
                        sp.append({'t': r3(lt[i]), 'frame': F(lt[i]), 'tier': 'vacuum', 'strength': round((j - i) * 0.1, 1), 'reason': f'near-silence {(j - i) * 0.1:.1f} s (>20 dB under integrated)'})
                    i = j
                else: i += 1
    clim = [s for s in secs if s['label'] == 'climax']
    if clim:
        c = clim[0]; sp.append({'t': c['start'], 'frame': F(c['start']), 'tier': 'climax', 'strength': None, 'reason': 'start of the loudest section'})
        ca = [x for x in acc if c['start'] <= x['t'] < c['end']]
        if ca: x = max(ca, key=lambda z: z['strength']); sp.append({'t': x['t'], 'frame': x['frame'], 'tier': 'climax', 'strength': x['strength'], 'reason': 'strongest accent inside the climax section'})
    for p, s in zip(secs[:-1], secs[1:]):
        why = []
        if p['energy_lufs'] is not None and s['energy_lufs'] is not None and abs(s['energy_lufs'] - p['energy_lufs']) >= 4: why.append(f"energy {s['energy_lufs'] - p['energy_lufs']:+.1f} LU")
        if p.get('key') and s.get('key') and p['key'] != s['key']: why.append(f"tonal centre {p['key']} -> {s['key']}")
        if why: sp.append({'t': s['start'], 'frame': F(s['start']), 'tier': 'emotional_shift', 'strength': None, 'reason': '; '.join(why) + ' (heuristic)'})
    for x in acc:
        if x['tier'] == 'strong': sp.append({'t': x['t'], 'frame': x['frame'], 'tier': 'accent', 'strength': x['strength'], 'reason': 'strong transient (top 2% onset strength)' + ('' if x['on_beat'] else ', off the beat')})
    for p in sp:
        nb_ = nearest(sel_beats, p['t']) if len(sel_beats) else None
        p['nearest_beat_t'] = r3(nb_); p['on_beat'] = None if nb_ is None else bool(abs(p['t'] - nb_) <= 0.05)
    sp.sort(key=lambda p: p['t'])

    # ------------------------------------------------------------------ write
    name = os.path.basename(src)
    bar_of = {}
    if down is not None:
        di = [int(np.argmin(np.abs(sel_beats - d))) for d in down]
        for i in range(len(sel_beats)):
            k = int(np.searchsorted(di, i, side='right'))
            bar_of[i] = (k, i - di[k - 1] + 1 if k > 0 else None)
    with open(os.path.join(out, 'beat_timestamps.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f); w.writerow(['time_s', 'label', 'index', 'frame', 'bar', 'beat_in_bar', 'is_downbeat', 'onset_strength', 'metrical_level', 'source'])
        for i, t in enumerate(sel_beats if tempo['usable'] else []):
            bar, bib = bar_of.get(i, (None, None))
            w.writerow([f'{t:.3f}', f'{bar}.{bib}' if bib else str(i + 1), i + 1, F(t), bar, bib, int(bib == 1) if bib else '', round(float(env[min(len(env) - 1, int(t / env_dt))]), 3), (level[i - 1] if level is not None and i >= 1 else level[0] if level is not None else ''), sel])
    with open(os.path.join(out, 'tempo_timeline.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f); w.writerow(['time_s', 'frame', 'bpm_local', 'bpm_smoothed_9beats', 'bpm_folded_to_selected', 'metrical_level', 'bpm_tempogram']); w.writerows(tempo_rows)
    with open(os.path.join(out, 'energy_timeline.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f); w.writerow(['time_s', 'frame', 'rms_dbfs', 'lufs_momentary', 'lufs_short_term', 'centroid_hz', 'flatness'] + [f'band_{n}_db' for n, _, _ in bands]); w.writerows(energy_rows)
    title = f'{name}  {cons["selected_bpm"]} BPM ({cons["status"]})'
    draw_waveform(os.path.join(out, 'waveform.png'), y44, 44100, dur, secs, [r[0] for r in energy_rows], [r[2] for r in energy_rows], title)
    draw_spectrogram(os.path.join(out, 'spectrogram.png'), y22, 22050, dur, secs, title)
    draw_beat_grid(os.path.join(out, 'beat_grid.png'), env, env_dt, dur, methods, sel_beats, down, [x for x in acc if x['tier'] == 'strong'], secs, title)
    if a.clicks and len(sel_beats) and tempo['usable']:
        import soundfile as sf
        mix = y44 * 0.5; clk = np.sin(2 * np.pi * 1500 * np.arange(int(0.03 * 44100)) / 44100) * np.exp(-np.arange(int(0.03 * 44100)) / 300)
        dset = set(np.round(down, 3)) if down is not None else set()
        for t in sel_beats:
            i = int(t * 44100); c = clk * (0.6 if round(t, 3) in dset else 0.35)
            if i + len(c) < len(mix): mix[i:i + len(c)] += c
        sf.write(os.path.join(out, 'beat_clicks.wav'), np.clip(mix, -1, 1), 44100, subtype='PCM_16')

    meth_out = {k: {kk: (vv.tolist() if isinstance(vv, np.ndarray) and kk != 'env' else vv) for kk, vv in v.items() if kk != 'env'} for k, v in methods.items()}
    for v in meth_out.values():
        for kk in ('beats', 'downbeats'):
            if kk in v: v[kk] = [round(x, 3) for x in v[kk]]
    J = {'module': 'omniclaude-audio-analysis', 'version': VERSION, 'analysed_at': time.strftime('%Y-%m-%dT%H:%M:%S'), 'file': src, 'reel_start_s': a.start, 'fps': a.fps,
         'audio': {**info, 'analysis_sr_hz': 44100, 'decoded_duration_s': round(dur, 3)},
         'tempo': tempo, 'cross_validation': {**{k: v for k, v in cons.items()}, 'drum_stem': drum_note},
         'beats': {'count': int(len(sel_beats)) if tempo['usable'] else 0, 'void': not tempo['usable'], 'source': sel, 'csv': 'beat_timestamps.csv', 'confidence': cons.get('beat_confidence'),
                   'downbeats': None if down is None else [r3(x) for x in down], 'gaps': gaps,
                   'gaps_note': 'stretches longer than 2.5 beat periods with no tracked beat (drums out, breakdown, rubato); do not extrapolate the grid across them without a listen'},
         'time_signature': ts, 'key': key, 'loudness': loud, 'spectral': spectral,
         'sections': secs, 'sync_points': sp, 'accents': acc, 'onsets': onsets, 'methods': meth_out,
         'uncertain_or_unavailable': unavailable + (['beats: ' + cons['reason']] if cons['needs_human_check'] else []), 'warnings': warnings,
         'tools': tool_versions(), 'runtime_s': round(time.time() - T0, 1)}
    with open(os.path.join(out, 'audio_analysis.json'), 'w', encoding='utf-8') as f: json.dump(J, f, indent=1)
    write_report(os.path.join(out, 'analysis_report.md'), J)
    log(f'done in {J["runtime_s"]} s -> {out}')
    log(f'  BPM {tempo["selected_bpm"]} ({cons["status"]}, source {sel}, beat confidence {cons.get("beat_confidence")}), key {key.get("key")} [{key.get("status")}], '
        f'time sig {ts.get("beats_per_bar")} [{ts["status"]}], sections {len(secs)}, sync points {len(sp)}')
    return J


def tool_versions():
    v = {}
    import importlib.metadata as md
    for p in ('librosa', 'aubio', 'beat-this', 'demucs', 'torch', 'numpy'):
        try: v[p] = md.version(p)
        except Exception: v[p] = None
    v['essentia'] = 'not installable on Windows (no wheels); see skill audio-analysis'
    try: v['ffmpeg'] = subprocess.run([tool('ffmpeg'), '-version'], capture_output=True, text=True).stdout.split('\n')[0][:60]
    except Exception: v['ffmpeg'] = None
    return v


def write_report(path, J):
    t, cv, ts, k, lo, sp = J['tempo'], J['cross_validation'], J['time_signature'], J['key'], J['loudness'], J['spectral']
    L = [f"# Audio analysis: {os.path.basename(J['file'])}", '',
         f"Module {J['module']} v{J['version']}, {J['analysed_at']}. Every value is measured; uncertain values are marked. Reel start offset {J['reel_start_s']} s, frames at {J['fps']} fps.", '',
         '## Summary', '| Item | Value | Status |', '|---|---|---|',
         f"| Duration / sample rate | {J['audio']['duration_s']} s, {J['audio']['sample_rate_hz']} Hz, {J['audio']['channels']} ch ({J['audio']['codec']}) | measured |",
         (f"| Tempo | **NO RELIABLE PULSE**: tempo and beat grid void (raw reading {t.get('void_reading_bpm')} BPM, not usable) | {cv['status']} — NEEDS HUMAN CHECK |" if not t.get('usable', True) else
          f"| Tempo | **{t['selected_bpm']} BPM** (half {t['half_time_bpm']}, double {t['double_time_bpm']}); beat = {t['beat_period_s']} s = {t['beat_period_frames']} frames | {cv['status']}{' — NEEDS HUMAN CHECK' if cv['needs_human_check'] else ''} |"),
         f"| Beat confidence | {J['beats']['confidence']} (F-measure of the selected beats against agreeing methods, ±70 ms) | measured |",
         f"| Tempo stability | local BPM p10-p90 spread {t.get('local_bpm_p10_p90_spread')} (steady if < 0.04), CV {t['local_bpm_cv']}; {len(t['changes'])} tempo change(s) | {'steady' if t['steady'] else 'not steady' if t['steady'] is not None else 'unavailable'} |",
         f"| Time signature | {ts.get('beats_per_bar', '—')} beats per bar ({ts.get('share_of_bars', '—')} of {ts.get('bars', '—')} bars) | {ts['status']} |",
         f"| Key | {k.get('key', '—')} (r = {k.get('correlation', '—')}, margin {k.get('margin_to_next', '—')}) | {k.get('status')} |",
         f"| Loudness | {lo['integrated_lufs']} LUFS integrated, LRA {lo['lra_lu']} LU, true peak {lo['true_peak_dbfs']} dBFS | measured (FFmpeg EBU R128) |",
         f"| Spectrum | centroid {sp['centroid_hz_median']} Hz, flatness {sp['flatness_median']}, percussive share {sp['percussive_energy_share']}, {sp['onsets_per_second']} onsets/s, pulse clarity {sp['pulse_clarity_librosa']} | measured |", '']
    L += ['## Cross-validation (BPM and beats)', f"Rule: {cv.get('selection_rule')}. Result: **{cv['status']}**: {cv['reason']}. Selected source: `{cv['selected_source']}`. Drum stem: {cv['drum_stem']}.", '',
          '| Method | Status | BPM (trimmed mean beat interval) | Tracker BPM | Beats | IBI CV | Extra |', '|---|---|---|---|---|---|---|']
    for name, m in J['methods'].items():
        extra = ', '.join(f'{x} {m[x]}' for x in ('pulse_clarity', 'aubio_confidence') if x in m)
        if 'downbeats' in m: extra += f"{', ' if extra else ''}{len(m['downbeats'])} downbeats"
        L.append(f"| {name} | {m.get('status')} | {m.get('bpm', '—')} | {round(m['tracker_bpm'], 2) if m.get('tracker_bpm') else '—'} | {m.get('n_beats', '—')} | {m.get('ibi_cv', '—')} | {extra} |")
    L += ['', '| Pair | BPM a / b | Relation | Beat F-measure (±70 ms) |', '|---|---|---|---|']
    for p in cv['pairs']: L.append(f"| {p['a']} vs {p['b']} | {p['bpm_a']} / {p['bpm_b']} | {p['relation']} | {p['beat_f_measure']} |")
    if t.get('metrical_level_switches'):
        L += ['', '## Metrical-level switches (not tempo changes)', 'The selected tracker counts a different pulse level here; the music keeps its tempo. Use the folded BPM.', '| Time | Frame | Meaning |', '|---|---|---|'] + [f"| {c['t']} | {c['frame']} | {c['meaning']} |" for c in t['metrical_level_switches']]
    if t['changes']:
        L += ['', '## Tempo changes', '| Time | Frame | From → to BPM |', '|---|---|---|'] + [f"| {c['t']} | {c['frame']} | {c['from_bpm']} → {c['to_bpm']} |" for c in t['changes']]
    if J['beats'].get('gaps'):
        L += ['', '## Beat gaps (no tracked beat; do not extrapolate the grid blindly)', '| From | To | Frame | Seconds |', '|---|---|---|---|'] + [f"| {g['from_t']} | {g['to_t']} | {g['from_frame']} | {g['seconds']} |" for g in J['beats']['gaps']]
    L += ['', '## Sections (heuristic labels from energy and self-similarity)', '| # | Start | End | Frame | Label | Energy (LUFS-S) | Slope dB/s | Key |', '|---|---|---|---|---|---|---|---|']
    for s in J['sections']: L.append(f"| {s['letter']} | {s['start']} | {s['end']} | {s['frame_start']} | {s['label']} | {s['energy_lufs']} | {s['energy_slope_db_per_s']} | {s.get('key') or '—'} |")
    L += ['', '## Sync points for picture (beats are NOT cuts)',
          'Tiers, from weakest to strongest: every beat (beat_timestamps.csv; for motion and loops, not cuts) → `accent` (strong transient) → `hit`/`vacuum` (loudness jump or hole) → `transition` (section boundary) → `emotional_shift` → `climax`. Choose cuts from the story first, then snap them to the nearest suitable tier.', '',
          '| Time | Frame | Tier | Strength | On beat | Reason |', '|---|---|---|---|---|---|']
    for p in J['sync_points']: L.append(f"| {p['t']} | {p['frame']} | {p['tier']} | {p['strength'] if p['strength'] is not None else '—'} | {p['on_beat']} | {p['reason']} |")
    L += ['', '## Uncertain or unavailable'] + ([f'- {x}' for x in J['uncertain_or_unavailable']] or ['- none']) + ['', '## Files',
          '- `audio_analysis.json` (everything, machine-readable) · `beat_timestamps.csv` (selected beats; time first, so Sonic Visualiser can import it as a time-instants layer) · `tempo_timeline.csv` · `energy_timeline.csv` (10 Hz) · `waveform.png` · `spectrogram.png` · `beat_grid.png`' + (' · `beat_clicks.wav`' if os.path.exists(os.path.join(os.path.dirname(path), 'beat_clicks.wav')) else ''),
          f"- Tools: {', '.join(f'{a} {b}' for a, b in J['tools'].items() if b)}", '']
    with open(path, 'w', encoding='utf-8') as f: f.write('\n'.join(L))


if __name__ == '__main__':
    main()

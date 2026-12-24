"""Measure Lyria takes and fit one to a reel (2026-12-20, from win-no-ending).
  python tools/py/lyria_bed.py measure <out.png> --bpm 89 [--marks 12.1,35.1] <take.wav> ...
  python tools/py/lyria_bed.py fit <bed.json>
measure: tempo, key, per-bar table (bar, start s, loudness, percussion, brightness) and a spectrogram sheet.
fit: bed.json (paths relative to the file)
  {"take": "take_2.wav", "out": "bed_lyria.wav", "frames": 1620, "bars": 20, "bpm": 89, "t0": null,
   "plan": [[0, 13], [14, 21]],             source bars in play order (half-open, fractions allowed); must add up to "bars"
   "hit": {"bar": 13, "frame": 1053},       optional: rotate the loop so that bar of the result lands on that frame
   "soft": [[30.1, 31.3]],                  optional: seconds in the result where peaks are held 5 dB lower
   "lift": [[33.1, 39.5]],                  optional: seconds where the music nearly stops between notes; fast gain keeps it within ~8 dB
   "accent": [[35.1, 4]],                   optional: make the hit at that second stand out by N dB (0.35 s, then back to level)
   "keep_dips": [[30.1, 31.3, 3]]}          optional: seconds that may stay up to N dB under the steady level
Result: exactly `frames` long, seamless loop, one steady level (user rule), -20 LUFS, peaks near -6.5 dBFS."""
import sys, os, json, subprocess, numpy as np, soundfile as sf, librosa
from scipy.signal import lfilter
from scipy.ndimage import minimum_filter1d
SR = 48000
def lufs(a):                                  # BS.1770 K-weighting at 48 kHz, ungated
    a = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], a, axis=0)
    a = lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], a, axis=0)
    return -0.691 + 10 * np.log10((a ** 2).mean(0).sum() + 1e-12)
def grid(m, bpm):
    """steady beat grid: (first downbeat candidate s, beat length s, jitter ms)"""
    on = librosa.onset.onset_strength(y=m, sr=SR, hop_length=480, n_fft=2048)
    _, b = librosa.beat.beat_track(onset_envelope=on, sr=SR, hop_length=480, start_bpm=bpm, tightness=400)
    t = b * 480 / SR; best = None
    for bp in np.arange(bpm * .97, bpm * 1.03, .01):  # the tempo and phase that collect the most onset energy
        L = 60 / bp; k = np.arange(int(len(m) / SR / L) - 1)
        for ph in np.arange(0, L, .01) if best is None or abs(bp - best[1]) < 1e9 else []:
            i = ((ph + k * L) * SR / 480).astype(int); e = on[i].sum() / len(i)
            if best is None or e > best[0]: best = (e, bp, ph)
    L = 60 / best[1]; ph = best[2]
    r = (t - ph + L / 2) % L - L / 2
    return ph if ph < L * .8 else ph - L, L, 1000 * np.median(np.abs(r))
def load(p):
    x, sr = sf.read(p, always_2d=True)
    if sr != SR: raise SystemExit(f'{p}: {sr} Hz, expected {SR}')
    return np.repeat(x, 2, 1) if x.shape[1] == 1 else x
def measure(out, bpm, marks, files):
    from PIL import Image, ImageDraw
    span = max(64, *(sf.info(p).duration for p in files)); W = 1600; img = Image.new('RGB', (W, 250 * len(files)), 'white'); dr = ImageDraw.Draw(img)
    for n, p in enumerate(files):
        x = load(p); m = x.mean(1); d = len(m) / SR; t0, L, j = grid(m, bpm); bar = 4 * L
        H, P = librosa.effects.hpss(librosa.resample(m, orig_sr=SR, target_sr=22050)); c = librosa.feature.chroma_cqt(y=H, sr=22050).mean(1)
        mj = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]; mn = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]
        nm = 'C C# D Eb E F F# G Ab A Bb B'.split(); k = max((np.corrcoef(np.roll(v, r), c)[0, 1], nm[r] + q) for r in range(12) for v, q in ((mj, ''), (mn, 'm')))
        print(f'{os.path.basename(p)}: {d:.2f} s, {60 / L:.2f} BPM, beat 0 at {t0:.3f}, jitter {j:.0f} ms, key {k[1]} ({k[0]:.2f})')
        cen = librosa.feature.spectral_centroid(y=m, sr=SR, hop_length=480)[0]; row = []
        for b in range(int((d - t0) / bar)):
            a, e = t0 + b * bar, t0 + (b + 1) * bar; s = m[max(0, int(a * SR)):int(e * SR)]; q = P[max(0, int(a * 22050)):int(e * 22050)]
            row.append(f'{b}@{a:.1f} {20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-6):.0f}/{20 * np.log10(np.sqrt((q ** 2).mean()) + 1e-6):.0f}/{cen[int(max(a, 0) * 100):int(e * 100)].mean():.0f}')
        print('   bar@s loud/perc/bright  ' + '  '.join(row))
        M = librosa.power_to_db(librosa.feature.melspectrogram(y=m, sr=SR, n_mels=96, hop_length=960, fmax=12000), ref=np.max)
        w = int(d / span * W); y0 = 250 * n; img.paste(Image.fromarray(np.clip((M[::-1] + 70) / 70 * 255, 0, 255).astype('uint8')).resize((w, 150)), (0, y0 + 14)); dr.text((3, y0 + 1), os.path.basename(p), fill='black')
        al = librosa.feature.rms(y=m, hop_length=960)[0]; dr.line([(v * 960 / SR / span * W, y0 + 246 - a / al.max() * 78) for v, a in enumerate(al)], fill='black')
        for b in range(int((d - t0) / bar) + 1): X = (t0 + b * bar) / span * W; dr.line([(X, y0 + 164), (X, y0 + 172)], fill='red'); dr.text((X + 1, y0 + 164), str(b), fill='red')
        for v in marks: dr.line([(v / span * W, y0 + 14), (v / span * W, y0 + 248)], fill='blue')
    img.save(out)
def fit(cfg):
    c = json.load(open(cfg)); os.chdir(os.path.dirname(os.path.abspath(cfg))); x = load(c['take']); Lf = round(c['frames'] / 30 * SR)
    t0, bl, j = grid(x.mean(1), c['bpm']); t0 = c['t0'] if c.get('t0') is not None else t0; bar = 4 * bl
    S = lambda t: int(round(t * SR)); F = S(.03); pre = .012
    plan = c.get('plan') or [[0, c['bars']]]; tot = sum(b - a for a, b in plan)
    if abs(tot - c['bars']) > 1e-6: raise SystemExit(f'plan is {tot} bars, expected {c["bars"]}')
    pad = np.zeros((SR, 2)); X = np.vstack([pad, x, pad]); cut = lambda a, b: X[S(1 + t0 + a * bar - pre):S(1 + t0 + b * bar - pre) + F].copy()
    r = np.linspace(0, np.pi / 2, F)[:, None]; out = cut(*plan[0])
    for a, b in plan[1:]: q = cut(a, b); out = np.vstack([out[:-F], out[-F:] * np.cos(r) + q[:F] * np.sin(r), q[F:]])
    n = len(out) - F; out[:F] = out[:F] * np.sin(r) + out[n:] * np.cos(r); out = out[:n]   # tail continues into the head
    rate = n / Lf; print(f'{60 / bl:.2f} BPM -> {c["bars"] * 240 / (c["frames"] / 30):.2f} BPM, stretch {(rate - 1) * 100:+.2f} %')
    if abs(rate - 1) > .04: print('WARN: stretch over 4 %: regenerate nearer the target tempo')
    sf.write('_l.wav', np.vstack([out] * 3), SR, subtype='FLOAT'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '_l.wav', '-af', f'atempo={rate:.8f}', '-c:a', 'pcm_f32le', '_f.wav'], check=True)
    y = sf.read('_f.wav')[0][Lf:2 * Lf]; [os.remove(f) for f in ('_l.wav', '_f.wav')]
    if c.get('hit'): y = np.roll(y, S(c['hit']['frame'] / 30) - S(c['hit']['bar'] * c['frames'] / 30 / c['bars'] + pre), axis=0)
    h = SR // 10; K = Lf // h; w = S(1.6); ker = np.hanning(17); ker /= ker.sum(); kt = np.arange(K) * h / SR
    def level(y, lim):
        yy = np.vstack([y] * 3); st = np.array([lufs(yy[Lf + k * h - w:Lf + k * h + w]) for k in range(K)]); want = np.full(K, np.median(st))
        for a, b, dip in c.get('keep_dips', []): z = (kt >= a) & (kt <= b); want[z] = np.maximum(want[z] - dip, np.minimum(st[z], want[z]))
        g = np.clip(want - st, -lim, lim); g = np.convolve(np.r_[g, g, g], ker, 'same')[K:2 * K]
        return y * 10 ** (np.interp(np.arange(Lf), np.arange(-1, K + 1) * h, np.r_[g[-1], g, g[0]]) / 20)[:, None], st
    for a, b in c.get('lift', []):            # upward compression with a 0.3 s window, at most +14 dB
        n3 = S(.15); e2 = np.cumsum(np.r_[0, (np.vstack([y[-n3:], y, y[:n3]]) ** 2).mean(1)]); e2 = 10 * np.log10((e2[2 * n3:] - e2[:-2 * n3])[:Lf] / (2 * n3) + 1e-12)
        T = np.arange(Lf) / SR; z = (T >= a) & (T <= b); ref = np.median(e2) - c.get('lift_floor', 8); g = np.clip(ref - e2, 0, 14) * np.interp(T, [a - .3, a, b, b + .1], [0, 1, 1, 0])
        kk = np.hanning(S(.12)); y = y * 10 ** (np.convolve(g, kk / kk.sum(), 'same') / 20)[:, None]
    y, st = level(y, 6); y *= 10 ** ((-20 - lufs(y)) / 20)
    tt = np.arange(Lf) / SR; soft = np.zeros(Lf)
    for a, b in c.get('soft', []): soft = np.maximum(soft, np.interp(tt, [a - .4, a, b, b + .2], [0, 1, 1, 0]))
    gr = np.log(np.minimum(1, 10 ** ((-7 - 5 * soft) / 20) / (np.abs(y).max(1) + 1e-9))); gr = minimum_filter1d(gr, 2 * S(.004) + 1, mode='wrap'); e = np.r_[gr, gr]; o = np.empty_like(e); cur = 0.; rel = np.exp(-1 / S(.16))
    for i, v in enumerate(e): cur = v if v < cur else cur * rel + v * (1 - rel); o[i] = cur
    z = S(.003); y *= np.exp(np.convolve(np.r_[o[Lf:]] .repeat(1), np.ones(z) / z, 'same'))[:, None]
    y, _ = level(y, 3); y *= 10 ** ((-20 - lufs(y)) / 20)
    for t, db in c.get('accent', []): y *= 10 ** (np.interp(tt, [t - .02, t - .005, t + .15, t + .5], [0, db, db, 0]) / 20)[:, None]
    pk = np.abs(y).max()
    if pk > .5: y *= .5 / pk
    sf.write(c['out'], y, SR, subtype='PCM_24'); yy = np.vstack([y] * 3); aft = [lufs(yy[Lf + S(t) - w:Lf + S(t) + w]) for t in range(0, int(Lf / SR), 3)]
    d = np.abs(np.diff(y.mean(1))); print('level before', np.round(st[::30], 1).tolist(), '\nlevel after ', np.round(aft, 1).tolist(), f'\nspread {max(aft) - min(aft):.1f} dB, peak {20 * np.log10(np.abs(y).max()):.1f} dBFS, loop step {abs(y[0].mean() - y[-1].mean()):.4f} (typical {np.percentile(d, 99):.4f}), {len(y) / SR * 30:.0f} frames')
if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] == 'fit': fit(a[1])
    elif a and a[0] == 'measure':
        o = dict(bpm='120', marks=''); f = []; i = 2
        while i < len(a):
            if a[i].startswith('--'): o[a[i][2:]] = a[i + 1]; i += 2
            else: f.append(a[i]); i += 1
        measure(a[1], float(o['bpm']), [float(v) for v in o['marks'].split(',') if v], f)
    else: print(__doc__)

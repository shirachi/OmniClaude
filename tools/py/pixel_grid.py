#!/usr/bin/env python
"""python tools/py/pixel_grid.py <img...> [--json out.json]

Measures a "pixelated" render filter from upscaled frames (works through video compression):
  * block period X/Y in output pixels (FFT of the column/row edge profile, plus an integer phase search)
    -> implied low-res buffer size (W/period x H/period)
  * colour depth: distinct colours in the block-centre image (quantised to 6 bits/channel), and the number of
    histogram peaks per channel (posterize levels)
  * dither: checkerboard energy in the low-res image (ordered/Bayer dither leaves a 2-px alternating pattern)
  * edge sharpness: share of edge energy on block boundaries (1.0 = perfect nearest-neighbour blocks)
Prints one line per image and a median summary.
"""
import sys, json, argparse
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser(); ap.add_argument('imgs', nargs='+'); ap.add_argument('--json')
a = ap.parse_args()

def period(profile, lo=2.0, hi=24.0):
    p = profile - profile.mean(); n = len(p)
    F = np.abs(np.fft.rfft(p * np.hanning(n))); f = np.fft.rfftfreq(n)
    ok = (f > 1 / hi) & (f < 1 / lo)
    if not ok.any(): return None, 0
    i = np.argmax(np.where(ok, F, 0)); k = i
    # parabolic refinement
    if 0 < k < len(F) - 1:
        y0, y1, y2 = F[k - 1], F[k], F[k + 1]; d = 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2 + 1e-12); fk = f[k] + d * (f[1] - f[0])
    else: fk = f[k]
    snr = F[i] / (np.median(F[ok]) + 1e-9)
    return 1 / fk, snr

def analyse(path):
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    H, W, _ = im.shape; g = im.mean(axis=2)
    dx = np.abs(np.diff(g, axis=1)).mean(axis=0); dy = np.abs(np.diff(g, axis=0)).mean(axis=1)
    px, sx = period(dx); py, sy = period(dy)
    r = {'img': path.replace('\\', '/').split('/')[-1], 'W': W, 'H': H, 'period_x': round(px, 2) if px else None, 'snr_x': round(float(sx), 1),
         'period_y': round(py, 2) if py else None, 'snr_y': round(float(sy), 1)}
    if not px or sx < 4:
        r['pixelated'] = False; return r
    r['pixelated'] = True
    P = (px + (py or px)) / 2
    r['lowres'] = [round(W / P), round(H / P)]
    # phase: offset where block boundaries sit
    best = max(range(int(round(P))), key=lambda ph: dx[[int(round(ph + k * P)) - 1 for k in range(1, int((W - ph) / P)) if 0 <= int(round(ph + k * P)) - 1 < len(dx)]].mean())
    bidx = [int(round(best + k * P)) - 1 for k in range(1, int((W - best) / P)) if 0 <= int(round(best + k * P)) - 1 < len(dx)]
    r['edge_on_grid'] = round(float(dx[bidx].sum() / dx.sum()), 2)
    r['edge_on_grid_ideal_if_random'] = round(len(bidx) / len(dx), 2)
    cx = np.clip((best + (np.arange(int(W / P)) + 0.5) * P).astype(int), 0, W - 1)
    cy = np.clip(((np.arange(int(H / P)) + 0.5) * P).astype(int), 0, H - 1)
    L = im[np.ix_(cy, cx)]
    q = (L // 4).astype(np.int32); codes = q[..., 0] * 4096 + q[..., 1] * 64 + q[..., 2]
    r['colours_6bit'] = int(len(np.unique(codes)))
    peaks = []
    for c in range(3):
        h, _ = np.histogram(L[..., c], bins=64, range=(0, 256)); h = np.convolve(h, [1, 2, 1], 'same')
        peaks.append(int(((h[1:-1] > h[:-2]) & (h[1:-1] > h[2:]) & (h[1:-1] > h.max() * 0.02)).sum()))
    r['hist_peaks_rgb'] = peaks
    lg = L.mean(axis=2)
    chk = np.abs(lg[1:-1, 1:-1] - 0.25 * (lg[:-2, 1:-1] + lg[2:, 1:-1] + lg[1:-1, :-2] + lg[1:-1, 2:]))
    sm = np.abs(lg[1:-1, 2:] - lg[1:-1, :-2]) / 2 + 1e-3
    r['checker_ratio'] = round(float(np.median(chk / sm)), 2)  # >1 suggests 1-px alternation (dither)
    return r

rows = []
for p in a.imgs:
    try: r = analyse(p)
    except Exception as e: r = {'img': p, 'error': str(e)}
    rows.append(r); print(json.dumps(r))
pix = [r for r in rows if r.get('pixelated')]
if pix:
    med = lambda k: float(np.median([r[k] for r in pix if r.get(k) is not None]))
    summ = {'n': len(rows), 'pixelated': len(pix), 'period_x': round(med('period_x'), 2), 'period_y': round(med('period_y'), 2),
            'lowres_w': round(med('period_x') and pix[0]['W'] / med('period_x')), 'colours_6bit_median': med('colours_6bit'), 'checker_ratio': med('checker_ratio'), 'edge_on_grid': med('edge_on_grid')}
    print('SUMMARY', json.dumps(summ))
    if a.json: json.dump({'summary': summ, 'rows': rows}, open(a.json, 'w'), indent=1)

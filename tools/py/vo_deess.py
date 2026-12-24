#!/usr/bin/env python
"""python tools/py/vo_deess.py reels/<slug>/audio/vo [ids] — split-band de-esser for Gemini TTS lines (>4.5 kHz, 6:1 above voiced-14 dB); backups in pre_deess/. Run after vo-trim, before vo-place."""
# deess.py <vo_dir> [ids] : split-band de-esser (>4.5 kHz), threshold relative to the line's voiced level; backups in pre_deess/
import sys, os, shutil, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
THR=float(os.environ.get("DEESS_DB","17")); d=sys.argv[1]; ids=sys.argv[2:] or sorted(f[:-4] for f in os.listdir(d) if f.endswith('.wav') and (f.startswith('v') or __import__('re').fullmatch(r'[a-z]\d+\.wav',f)))  # v* (legacy) or id-style n01.wav
os.makedirs(f'{d}/pre_deess',exist_ok=True)
def env(x,sr,att=0.002,rel=0.06):
    a=np.exp(-1/(att*sr)); r=np.exp(-1/(rel*sr)); e=np.zeros_like(x); v=0.0; ax=np.abs(x)
    for i in range(len(x)):
        c=a if ax[i]>v else r; v=c*v+(1-c)*ax[i]; e[i]=v
    return e
for i in ids:
    bk=f'{d}/pre_deess/{i}.wav'
    if not os.path.exists(bk): shutil.copy(f'{d}/{i}.wav',bk)
    x,sr=sf.read(bk,dtype='float64'); x=x.mean(1) if x.ndim>1 else x
    hi=sosfiltfilt(butter(4,float(os.environ.get('DEESS_HZ','4500')),'hp',fs=sr,output='sos'),x); lo=x-hi  # DEESS_HZ: crossover (default 4500)
    eh=env(hi,sr); el=env(lo,sr,0.005,0.08)
    voiced=np.percentile(20*np.log10(el+1e-9),90)        # loud voiced level of this line
    thr_abs=10**((voiced-THR)/20)                         # hi band may not exceed voiced-THR dB (default 17)
    rel=np.maximum(el*10**(-6/20),1e-9)                   # nor exceed lo band -6 dB at that moment
    thr=np.minimum(thr_abs,np.maximum(rel,thr_abs*0.25))
    over=np.maximum(eh/thr,1.0); g=over**(-(1-1/6))       # ratio 6:1 above threshold
    y=lo+hi*g
    pk=np.max(np.abs(y)); y=y*min(1.0,0.89/pk) if pk>0 else y
    sf.write(f'{d}/{i}.wav',y.astype('float32'),sr,subtype='PCM_16')
    gr=20*np.log10(g.min()+1e-9)
    print(f'{i} voiced {voiced:.1f} dB, max reduction {gr:.1f} dB')

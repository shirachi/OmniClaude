#!/usr/bin/env python
"""python tools/py/harsh_check.py <wav> [events_rendered.json] — finds 50 ms windows where the >3 kHz band jumps far above its running median (shrill spikes: TTS sibilance, bright SFX). Added 2026-11-16 after harsh spikes in breath-and-cain / word-and-light (cause: VO sibilance at -12 dBFS)."""
# harsh.py <wav> [events_rendered.json] : finds 50ms windows where the >3 kHz band jumps far above its running median
import sys, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
a,sr=sf.read(sys.argv[1],dtype='float32'); a=a.mean(1) if a.ndim>1 else a
hp=sosfilt(butter(4,3000,'hp',fs=sr,output='sos'),a)
w=int(sr*0.05); n=len(a)//w
hb=np.array([20*np.log10(np.sqrt(np.mean(hp[i*w:(i+1)*w]**2))+1e-9) for i in range(n)])
full=np.array([20*np.log10(np.sqrt(np.mean(a[i*w:(i+1)*w]**2))+1e-9) for i in range(n)])
med=np.array([np.median(hb[max(0,i-60):i+1]) for i in range(n)])
ev={}
if len(sys.argv)>2:
    try: ev=json.load(open(sys.argv[2])).get('events',{})
    except Exception: ev={}
print('hi-band p50 %.1f p99 %.1f max %.1f dBFS'%(np.median(hb),np.percentile(hb,99),hb.max()))
idx=np.argsort(hb-med)[::-1]; shown=[]
for i in idx:
    if any(abs(i-j)<10 for j in shown): continue
    shown.append(i)
    t=i*0.05; near=[k for k,v in ev.items() if isinstance(v,dict) and abs(v.get('frame',v.get('f',-99))/30-t)<0.2]
    print(f't={t:6.2f}s hi={hb[i]:6.1f} jump={hb[i]-med[i]:5.1f} full={full[i]:6.1f} {near[:3]}')
    if len(shown)>=8: break

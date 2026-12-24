#!/usr/bin/env python
"""python tools/py/vo_capgaps.py reels/<slug>/audio/vo <cap_s> --write [ids] — shortens internal TTS pauses to cap_s by cutting silence (never time-stretch); originals in orig/."""
# usage: capgaps.py <vo_dir> <cap_s> [--write] [ids...]  shortens internal silences to cap_s (cut, no stretch)
import sys, json, numpy as np, soundfile as sf, os, shutil
d, cap = sys.argv[1], float(sys.argv[2]); write='--write' in sys.argv
ids=[x for x in sys.argv[3:] if not x.startswith('--')] or sorted([f[:-4] for f in os.listdir(d) if f.startswith('v') and f.endswith('.wav')])
durs=json.load(open(f'{d}/durations.json'))
os.makedirs(f'{d}/orig',exist_ok=True)
tot0=tot1=0
for i in ids:
    src=f'{d}/orig/{i}.wav' if os.path.exists(f'{d}/orig/{i}.wav') else f'{d}/{i}.wav'
    a,sr=sf.read(src,dtype='float32'); mono=a if a.ndim==1 else a.mean(1)
    hop=int(sr*0.01); n=len(mono)//hop
    rms=np.array([np.sqrt(np.mean(mono[k*hop:(k+1)*hop]**2)+1e-12) for k in range(n)])
    thr=rms.max()*10**(-38/20); quiet=rms<thr
    segs=[];k=0
    while k<n:
        if quiet[k]:
            j=k
            while j<n and quiet[j]: j+=1
            if k>0 and j<n and (j-k)*0.01>cap: segs.append((k,j))
            k=j
        else: k+=1
    out=[];pos=0;fade=int(sr*0.015)
    for k,j in segs:
        keep=int(cap*sr/2); s=k*hop+keep; e=j*hop-keep
        out.append(a[pos:s]); pos=e
    out.append(a[pos:]); y=np.concatenate(out) if len(out)>1 else a
    tot0+=len(a)/sr; tot1+=len(y)/sr
    print(f'{i} {len(a)/sr:.2f} -> {len(y)/sr:.2f} ({len(segs)} gaps)')
    if write:
        if not os.path.exists(f'{d}/orig/{i}.wav'): shutil.copy(f'{d}/{i}.wav',f'{d}/orig/{i}.wav')
        sf.write(f'{d}/{i}.wav',y,sr,subtype='PCM_16'); durs[i]['seconds']=round(len(y)/sr,3)
print(f'total {tot0:.2f} -> {tot1:.2f}')
if write: json.dump(durs,open(f'{d}/durations.json','w'),indent=1)

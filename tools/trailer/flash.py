# counts bright flashes in any one second (the safe limit is three) and looks for single odd frames
import os,sys,numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor as P
D=sys.argv[1]; F=sorted(f for f in os.listdir(D) if f.endswith('.jpg'))
def g(f):
    i=Image.open(f'{D}/{f}'); i.draft('RGB',(135,240)); a=np.asarray(i.convert('RGB').resize((36,64)),float)/255; l=np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4); return l@[.2126,.7152,.0722], a
with P(4) as p: X=list(p.map(g,F,chunksize=40))
L=np.array([x[0] for x in X]); n=[int(f[:5]) for f in F]
# per block: opposing swings of 10% or more, darker side under .8
T,Hh,Ww=L.shape; ext=L[0].copy(); dirn=np.zeros((Hh,Ww)); ev=np.zeros((T,Hh,Ww),bool)
for t in range(1,T):
    d=L[t]-ext; up=(d>=.1)&(ext<.8); dn=(d<=-.1)&(L[t]<.8); 
    e=(up&(dirn<=0))|(dn&(dirn>=0)); ev[t]=e; dirn=np.where(up,1,np.where(dn,-1,dirn)); ext=np.where(up|dn,L[t],np.where(dirn>0,np.maximum(ext,L[t]),np.where(dirn<0,np.minimum(ext,L[t]),ext)))
# a flash only counts when a quarter of the screen swings the same way at the same time (within three frames)
U=np.zeros(T);Dn=np.zeros(T);ext=L[0].copy()
for t in range(1,T):
    d=L[t]-ext; up=(d>=.1)&(ext<.8); dn=(d<=-.1)&(L[t]<.8); U[t]=up.mean(); Dn[t]=dn.mean(); ext=np.where(up|dn,L[t],ext)
S=lambda v:np.convolve(v,np.ones(3),'full')[:T]; u,d=S(U)>=.25,S(Dn)>=.25; seq=[]; last=0
for t in range(T):
    s=1 if u[t] and not d[t] else -1 if d[t] and not u[t] else 0
    if s and s!=last: seq.append(t); last=s
seq=np.array(seq); cnt=[(((seq>=t)&(seq<t+60)).sum()/2,round(n[t]/24,1)) for t in seq]; cnt.sort(reverse=True); print('worst flashes in one second (limit 3), beat:',cnt[:6])
odd=[(n[i],round(n[i]/24,2)) for i in range(1,T-1) if n[i+1]-n[i-1]==2 and min(np.abs(L[i]-L[i-1]).mean(),np.abs(L[i]-L[i+1]).mean())>.05 and np.abs(L[i+1]-L[i-1]).mean()<.4*min(np.abs(L[i]-L[i-1]).mean(),np.abs(L[i]-L[i+1]).mean())]; print('odd single frames (frame, beat):',odd[:20]); print('nearly black frames:',[k for k,x in zip(n,L) if x.mean()<.02][:10], T,'frames')

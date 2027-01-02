import json,re,unicodedata
import numpy as np
from scipy.optimize import linprog
r=json.load(open('wordw.json')); rows=[];real=[];tag=[]
WIDE=set('mwMWÆŒœæОМЖШЩЮЫФжшщюыфмΩωΜΦЊЉњљ@'); NAR=set("iljtfrI1'’.,;:()ıíìîïіїłțţΙιίϊΐ")
cls=['lat','latUp','wide','nar','cyr','grk','ara','dev','geo','one']
def c(ch):
    o=ord(ch)
    if unicodedata.category(ch) in('Mn',): return None
    if 0x600<=o<0x700: return 'ara'
    if 0x900<=o<0x980: return 'dev'
    if 0x10a0<=o<0x1100: return 'geo'
    if ch in WIDE: return 'wide'
    if ch in NAR: return 'nar'
    if 0x400<=o<0x500: return 'cyr'
    if 0x370<=o<0x400: return 'grk'
    return 'latUp' if ch.isupper() else 'lat'
seen=set()
for l,t,ws in r:
    for w,x in ws:
        if w in seen: continue
        seen.add(w); v=[0]*len(cls)
        for ch in w:
            k=c(ch)
            if k: v[cls.index(k)]+=1
        v[-1]=1 if any(0x600<=ord(ch)<0x980 for ch in w) else 0
        rows.append(v);real.append(x);tag.append(w)
A=np.array(rows,float);b=np.array(real)
n=A.sum(1)
s=linprog(A[n>=3].sum(0),A_ub=-A[n>=3],b_ub=-b[n>=3],bounds=[(0.25,1.3)]*len(cls))
x=s.x;print({k:round(v,3) for k,v in zip(cls,x)})
e=A@x;q=b/e
for i in np.argsort(-n)[:12]: print(tag[i],b[i],round(e[i],2),round(q[i],2))
print('mean fill of words of 9 and more',q[n>=9].mean())

# The words, pictures and data of every page, 8c84d4a1c's Android export against b52827f4b's. The names of the code's parts are left out: they change with every build.
import os,re,sys,json,hashlib
A,B='/home/user/gate/out','/home/user/new/out'
def files(r,ends):
    s=set()
    for d,_,fs in os.walk(r):
        if '/_next' in d[len(r):]: continue
        for f in fs:
            if f.endswith(ends): s.add(os.path.relpath(os.path.join(d,f),r))
    return s
a,b=files(A,'.txt'),files(B,'.txt'); print('pages',len(a),len(b),'| only before',sorted(a-b)[:5],'| only now',sorted(b-a)[:5])
def norm(t):
    t=re.sub(r'/_next/static/[^"\\\s]+','X',t); t=re.sub(r'static/chunks/[^"\\\s]+','X',t)
    t=re.sub(r'\bI\[\d+,\[[^\]]*\]','I[N,[]',t); t=re.sub(r'"b":"[^"]*"','"b":"X"',t); t=re.sub(r'(,?"X")+',',"X"',t); return t
STR=re.compile(r'"((?:[^"\\]|\\.)*)"')
same=0; dif=[]
for p in sorted(a&b):
    x=open(os.path.join(A,p),encoding='utf8',errors='replace').read(); y=open(os.path.join(B,p),encoding='utf8',errors='replace').read()
    if norm(x)==norm(y): same+=1; continue
    sx,sy=STR.findall(norm(x)),STR.findall(norm(y)); from collections import Counter
    cx,cy=Counter(sx),Counter(sy); gone=[k for k in (cx-cy) if k!='X' and not re.fullmatch(r'\$?L?[0-9a-f]{1,3}',k)]; new=[k for k in (cy-cx) if k!='X' and not re.fullmatch(r'\$?L?[0-9a-f]{1,3}',k)]
    dif.append((p,gone,new))
print('the same',same,'; other',len(dif)); kinds={}
for p,g,n in dif: kinds.setdefault((tuple(g[:4]),tuple(n[:4])),[]).append(p)
for (g,n),ps in sorted(kinds.items(),key=lambda k:-len(k[1]))[:14]: print(len(ps),ps[:2],'| gone:',[s[:90] for s in g],'| new:',[s[:90] for s in n])
def h(p): return hashlib.md5(open(p,'rb').read()).hexdigest()
for ends in ('.json','.jpg','.webp','.avif','.png','.svg','.mp3','.woff2'):
    a,b=files(A,ends),files(B,ends); d=[p for p in sorted(a&b) if h(os.path.join(A,p))!=h(os.path.join(B,p))]; print(ends,len(a),len(b),'only before',sorted(a-b)[:4],'only now',sorted(b-a)[:4],'other inside',len(d),d[:4])

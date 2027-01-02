import os,zlib,collections,re,json,sys
R=sys.argv[1]
def z(b): c=zlib.compressobj(6,8,-15); return len(c.compress(b)+c.flush())
pages=[]
for d,_,fs in os.walk(R):
    if '/_next' in d: continue
    for f in fs:
        if f=='index.txt': pages.append(os.path.join(d,f))
data={p:open(p,'rb').read() for p in pages}
cnt=collections.Counter()
for b in data.values():
    for l in set(b.split(b'\n')): cnt[l]+=1
shared={l:i for i,l in enumerate(sorted([l for l,c in cnt.items() if c>=3 and len(l)>24],key=lambda l:-cnt[l]))}
tot=old=oz=nz=nb=0; by=collections.defaultdict(lambda:[0,0,0,0,0])
for p,b in data.items():
    out=b'\n'.join((b'\x01%d'%shared[l]) if l in shared else l for l in b.split(b'\n'))
    a,c=z(b),z(out); k=os.path.relpath(p,R).split('/')[0]; r=by[k]; r[0]+=1; r[1]+=len(b); r[2]+=a; r[3]+=len(out); r[4]+=c
T=b'\n'.join(shared); print(len(pages),'pages; table',len(shared),'lines',len(T),z(T))
for k,r in sorted(by.items(),key=lambda x:-x[1][2])[:14]: print(k,r[0],'disk %.1f -> %.1f  packed %.2f -> %.2f'%(r[1]/1048576,r[3]/1048576,r[2]/1048576,r[4]/1048576))
s=[sum(r[i] for r in by.values())/1048576 for i in range(5)]; print('ALL disk %.1f -> %.1f  packed %.2f -> %.2f'%(s[1],s[3],s[2],s[4]))

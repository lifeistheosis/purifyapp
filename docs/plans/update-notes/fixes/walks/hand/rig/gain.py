import sys,collections; sys.argv=['x','/dev/null','/dev/null']
src=open('/home/user/rig/compare.py').read().split("a=read(")[0]; exec(src)
p=read('/home/user/rig/s1-after.txt')
for L in ('1.15','1.3'):
    b=read(f'/home/user/rig/s{L}-after.txt'); o=read(f'/home/user/rig/s{L}-before.txt'); g=collections.Counter(); n=collections.Counter(); q=collections.Counter()
    for k in p:
        f='-'.join(k.split('-')[1:3]); n[f]+=1
        d={t:s for t,s,w in p[k]}
        if any(s>d.get(t,99)+.3 for t,s,w in b[k]): g[f]+=1
        if any(s>d.get(t,99)+.3 for t,s,w in o[k]): q[f]+=1
    print(L,'larger in',sum(g.values()),'of',sum(n.values()),'(before',sum(q.values()),')',{f:f'{g[f]}/{n[f]} was {q[f]}' for f in n})

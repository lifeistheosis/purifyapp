# Every file that a page or the code of the export names by an address of its own: is it in the export? named.py <out>
import os,re,sys,collections
R=sys.argv[1]; EXT=r'(?:jpg|jpeg|webp|avif|png|svg|gif|mp3|m4a|ogg|wav|webm|mp4|json|woff2|css|js|txt|vtt|glb|bin)'
pat=re.compile(r'(?<![A-Za-z0-9_.:/-])/(?!/)[A-Za-z0-9_@%().~/\-]+\.'+EXT+r'(?![A-Za-z0-9])')
miss=collections.defaultdict(set); seen=set(); n=0
for d,_,fs in os.walk(R):
    for f in fs:
        if not f.endswith(('.txt','.js','.css','.html','.json')): continue
        p=os.path.join(d,f); n+=1
        t=open(p,encoding='utf8',errors='replace').read().replace('\\/','/')
        for m in pat.finditer(t):
            u=m.group(0)
            if u in seen and u not in miss: continue
            seen.add(u)
            if not os.path.exists(os.path.join(R,u.lstrip('/'))): miss[u].add(os.path.relpath(p,R))
print(n,'files read,',len(seen),'addresses named,',len(miss),'not in the export')
g=collections.Counter('/'.join(u.split('/')[:3]) for u in miss)
for k,c in g.most_common(40):
    ex=[u for u in miss if '/'.join(u.split('/')[:3])==k][:2]; print(c,k,ex,sorted(miss[ex[0]])[:2])

# smaller.py <before> <after> [all | a face]: what one run of sizes.sh says smaller than another, or not at all
import sys,collections
def read(f):
    out={};cur=[]
    for l in open(f,encoding='utf8'):
        l=l.rstrip('\n').lstrip('.')
        if l.startswith('SIZE'):
            a=l[5:].split('\t'); cur.append((a[2],float(a[0]),a[1]))
        elif l.startswith('SHOT'): out[l.split()[1]]=cur; cur=[]
    return out
a=read(sys.argv[1]); b=read(sys.argv[2]); tell=len(sys.argv)>3 and sys.argv[3]
cnt=collections.Counter(); n=0; kinds=collections.defaultdict(list)
for k in a:
    A=a[k]; B=b[k]; bad=[]
    d={t:s for t,s,w in B}
    for t,s,w in A:
        if t not in d: bad.append(f'GONE {t[:30]} {s:.1f}')
        elif d[t]<s-0.3: bad.append(f'{"NUM" if t.strip().isdigit() else w} {t[:30]} {s:.1f}>{d[t]:.1f}')
    if bad:
        n+=1; face='-'.join(k.split('-')[1:3]); cnt[face]+=1
        kinds[face].append((k,bad))
print(len(a),'shots',n,'with something smaller'); print(cnt)
if tell:
    for f,v in kinds.items():
        if tell!='all' and not f.startswith(tell): continue
        for k,bad in v: print(k,bad)

# names.py <year.txt> [how many to tell]: from the repository. On which days, at which sizes, Today's two faces leave out the saint of a day they show
import sys,json,collections,re
t=json.load(open('public/widget-day-table.json'))['days']; K=sorted(t); at={k:i for i,k in enumerate(K)}
n=re.compile(r'[\s/]+'); norm=lambda s:n.sub(' ',s.replace(chr(0x200b),'')).strip()
gone=collections.defaultdict(list); shots=collections.Counter(); said=[]; probe=collections.Counter(); ex={}
for l in open(sys.argv[1],encoding='utf-8'):
    l=l.rstrip('\n')
    if l.startswith('SIZE '): said.append(norm(l.split('\t')[2]))
    elif l.startswith('PROBE '): p=l[:110]; probe[p[:60]]+=1; ex.setdefault(p[:60],[]).append(None)
    elif l.startswith('SHOT '):
        _,day,name=l.split(' ',2); shots[name]+=1
        w,h=map(int,name.split('-')[-1].split('x')); i=at[day]
        days=K[i:i+7] if name.startswith('today-week') and h>=250 and w>=240 else [day]
        for d in days:
            s=norm((t[d].get('new') or {}).get('saint') or '')
            if s and s not in said: gone[name].append((day,d,s))
        said=[]
for k in sorted(shots): print(k, shots[k], 'days,', len(gone[k]), 'names left out', '; '.join(f'{a} [{b}] {c}' for a,b,c in gone[k][:int(sys.argv[2]) if len(sys.argv)>2 else 2]))
for p,c in probe.most_common(12): print(c,p)

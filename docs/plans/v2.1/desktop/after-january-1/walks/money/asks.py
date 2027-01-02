# what each side asked the stores to do (turn off, give back), by story, where the two differ
import json,collections,re,sys
def load(p):
    d=json.load(open(p)); by={r['id']:r for r in d['readers']}; c=collections.defaultdict(set)
    for a in d['asked']:
        if a['what'] in ('list','google'): continue
        r=by[a['who']]; c[(r['i'],a['what'])].add(a['t'])
    return d,by,c
for A,B in ((sys.argv[1],sys.argv[2]),):
    da,ba,ca=load(A); db,bb,cb=load(B); ra={r['i']:r for r in da['readers']}
    print('acts asked: live',collections.Counter(k[1] for k in ca for _ in ca[k]),' new',collections.Counter(k[1] for k in cb for _ in cb[k]))
    fam=collections.defaultdict(lambda:[0,0,[]])
    for k in set(ca)|set(cb):
        x,y=len(ca.get(k,())),len(cb.get(k,()))
        if x!=y:
            r=ra[k[0]]; s=re.sub(r'grace \d+','grace N',r['story']); s=re.sub(r'(plus|trial|pro)/(play|apple|web)',r'\1/*',s); z=fam[(s,r['week'],k[1])]; z[0]+=x; z[1]+=y; z[2].append(k[0])
    for k,v in sorted(fam.items()): print(k,v[0],v[1],v[2][:4])
    la,lb=collections.Counter(l[1] for l in da['log']),collections.Counter(l[1] for l in db['log']); print('log live',dict(la)); print('log new ',dict(lb))
    sa=collections.Counter(k for k in (x for x in da['said'])); 
    for n,d in (('live',da),('new',db)):
        print(n,'said:'); [print('   ',v,k[:170]) for k,v in sorted(d['said'].items(),key=lambda kv:-kv[1]) if not k.startswith('info')][:12]

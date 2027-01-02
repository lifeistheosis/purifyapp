# groups.py A B : random lives by group: what each side did wrong, and where B is worse than A
import json,collections,re,sys
from read import *
a,b=sys.argv[1:3]; A,B,res,tot=main(a,b); na,nb=[x.split('/')[-1].replace('.json','') for x in (a,b)]
print(f"{'':60}{na:>9}{nb:>9}")
for g in 'ABCD':
    fam=collections.defaultdict(lambda:[0,0]); worse=collections.defaultdict(list)
    for i,(r,q,x,y) in res.items():
        if r['story'][0]!=g: continue
        for n,v in ((0,x),(1,y)):
            for w in ('less','more','pro_less','pro_more'):
                if v[w]>10*60000: fam[w+' members (over 10 min)'][n]+=1
                if v[w]>D: fam[w+' members (over a day)'][n]+=1
                fam[w+' days'][n]+=v[w]/D
            for w,_ in v['bad']: fam[re.sub(r'\d+','N',w)][n]+=1
        for w in ('less','more','pro_less','pro_more'):
            if y[w]>x[w]+60000: worse[w].append((round((y[w]-x[w])/D,2),r['i']))
        ca,cb=collections.Counter(re.sub(r'\d+','N',w) for w,_ in x['bad']),collections.Counter(re.sub(r'\d+','N',w) for w,_ in y['bad'])
        for w in cb:
            if cb[w]>ca[w]: worse[w].append((cb[w]-ca[w],r['i']))
    print('==',g,sum(1 for r in A['readers'] if r['story'][0]==g),'lives')
    for k,v in sorted(fam.items()):
        if v[0]>0.05 or v[1]>0.05: print(f"   {k:57}{v[0]:>9.0f}{v[1]:>9.0f}")
    for k,v in sorted(worse.items()): print('   worse on',nb+':',k,len(v),sorted(v,reverse=True)[:8])

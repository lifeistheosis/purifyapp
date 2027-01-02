# show.py <live.json> <next.json> [story regex] [n] : prints stories side by side
import sys,re
from read import *
A,B,res,tot=main(sys.argv[1],sys.argv[2]); rx=re.compile(sys.argv[3] if len(sys.argv)>3 else '.'); n=int(sys.argv[4]) if len(sys.argv)>4 else 3
def card(r,d,z,name):
    print(f"  ── {name}: less {z['less']/D:.2f} d, more {z['more']/D:.2f} d, pro less {z['pro_less']/D:.2f}, pro more {z['pro_more']/D:.2f}")
    L=sorted([(x['t'],'row',x) for x in r['rows']]+[(t,'mail',(k,st)) for t,k,key,st in d['S'][r['id']]],key=lambda x:(x[0],x[1]!='row'))
    for t,w,x in L:
        if w=='row':
            row=x['row'] or {}; g=lambda k: (f(ms(row[k])) if row.get(k) and ms(row[k])<4e12 else ('for good' if row.get(k) else '-'))
            print(f"     {f(t)}  {x['by'][:44]:44} plus {g('plus_until'):12} {str(row.get('plus_source')):8} pro {g('pro_until'):12} renews {str(row.get('auto_renew')):5} issue {g('billing_issue_at')}")
        else: print(f"     {f(t)}  ✉ {x[0]}{'' if x[1]=='sent' else ' ('+x[1]+')'}")
    for w,t in z['bad']: print(f"     !! {f(t)} {w}")
k=0
for i,(r,q,x,y) in res.items():
    if not (rx.search(f"{r['story']} | {r['order']} | {'week' if r['week'] else 'none'}") if not rx.pattern.startswith('#') else str(r['i']) in rx.pattern[1:].split(',')): continue
    k+=1
    if k>n: break
    print(f"\n{r['i']} {r['story']} | {r['order']} | {'a week waits' if r['week'] else 'no week'}"); print('   the store gives:', '; '.join(f"{s['plan']} {s['store']} "+', '.join(f"{f(a['from'])} to {f(a['to'])}" for a in s['access']) for s in q['subs']))
    card(r,A,x,'live'); card(q,B,y,'new')

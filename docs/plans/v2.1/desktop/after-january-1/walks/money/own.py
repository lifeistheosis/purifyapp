# own.py <live files, comma> <new files, comma> : each run judged by itself, then set side by side by the life's own name and order.
import sys,re,collections
from read import *
D=86400000
def fam(s):
    k=re.sub(r'grace \d+','grace N',s); k=re.sub(r'(plus|trial|pro)/(play|apple|web)',r'\1/*',k); return re.sub(r'\((play|apple|web)\)','(*)',k)
def side(files):
    out=collections.defaultdict(list)
    for p in files.split(','):
        d=load(f'out/{p}.json')
        for r in d['readers']: out[(r['story'],r['order'],r['week'])].append(judge(r,d))
    return out
A,B=side(sys.argv[1]),side(sys.argv[2])
print('lives',sum(map(len,A.values())),sum(map(len,B.values())),' names only in the first',len(set(A)-set(B)),' only in the second',len(set(B)-set(A)))
T=collections.defaultdict(lambda:[0,0,0,0.0,0.0])
tot=collections.Counter()
for k in set(A)&set(B):
    for n,S in ((1,A),(2,B)):
        for y in S[k]:
            l=max(y['less'],y['pro_less']); t=T[fam(k[0])]
            if n==2: t[0]+=1
            if l>D: t[n]+=1; t[n+2]+=l/D
            for w in ('less','more','pro_less','pro_more'):
                tot[(n,w,'days')]+=y[w]/D; tot[(n,w,'over a day')]+=y[w]>D
            for w,_ in y['bad']: tot[(n,re.sub(r'\d+','N',w),'')]+=1
for w in sorted({x[1:] for x in tot}): print(f"  {w[0]+' '+w[1]:60}{tot[(1,)+w]:>9.0f}{tot[(2,)+w]:>9.0f}")
print('  who still loses over a day in the second:')
for k,t in sorted(T.items(),key=lambda x:-x[1][4]):
    if t[2]: print(f"   {k[:112]:113}{t[0]:>4} lives: {t[1]:>4} > {t[2]:>4}   days {t[3]:>7.0f} > {t[4]:>7.0f}")

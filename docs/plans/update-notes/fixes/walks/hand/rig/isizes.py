import json,re
R='/home/user/rig/iphone/out/z'
L=lambda n:json.load(open(R+n+'-sizes.json'))
def words(v):
    d={}
    for t,s,b in v:
        for w in t.split(): d[w]=min(d.get(w,999),s)
    return d
def cmp(a,b):
    n=0;out=[]
    for k in a:
        A,B=words(a[k]),words(b[k]); bad=[(w,round(s,1),round(B.get(w,0),1)) for w,s in A.items() if B.get(w,0)<s-.01]
        if bad: n+=1; out.append((k,bad[:4]))
    return n,len(a),out
print('old 1 to 1.3',cmp(L('look-old1'),L('look-old1.3'))[:2]); r=cmp(L('look1'),L('look1.3')); print('new 1 to 1.3',r[0],r[1],r[2][:5]); r=cmp(L('look-old1'),L('look1')); print('ordinary old to new',r[0],r[1]); [print(x) for x in r[2]]

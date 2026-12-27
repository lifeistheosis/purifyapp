# Two exports side by side, with and without: python3 -I twoexports.py <with> <without>
import sys,os,re,collections
def walk(o):
    r={}
    for d,_,fs in os.walk(o):
        for f in fs: p=os.path.join(d,f); r[os.path.relpath(p,o)]=os.path.getsize(p)
    return r
a,b=sys.argv[1:]; A,B=walk(a),walk(b); kb=lambda n:round(n/1024)
print('with %.2f MB, without %.2f MB, added %d KB; files %d and %d'%(sum(A.values())/1048576,sum(B.values())/1048576,kb(sum(A.values())-sum(B.values())),len(A),len(B)))
def group(r):
    g=collections.Counter()
    for p,n in r.items():
        e=p.rsplit('.',1)[-1]; g[('scripts' if e=='js' else 'styles' if e=='css' else 'pages' if e in('html','txt') else 'pictures' if e in('avif','webp','jpg','png','svg') else 'else')]+=n
    return g
ga,gb=group(A),group(B); print({k:'%d KB (%+d)'%(kb(ga[k]),kb(ga[k]-gb[k])) for k in ga})
def names(o):
    s=open(os.path.join(o,'index.html'),encoding='utf-8').read(); return s,sorted(set(re.findall(r'/_next/static/chunks/([\w.~-]+\.(?:js|css))',s)))
for o,r in((a,A),(b,B)):
    s,l=names(o); js=[x for x in l if x.endswith('.js')]; cs=[x for x in l if x.endswith('.css')]; g=lambda x:os.path.getsize(os.path.join(o,'_next/static/chunks',x)); print(os.path.basename(o),'first page %d KB, names %d scripts %d KB, %d styles %d KB'%(kb(len(s.encode())),len(js),kb(sum(map(g,js))),len(cs),kb(sum(map(g,cs)))))
na,nb=set(names(a)[1]),set(names(b)[1]); print('only with:',[(x,kb(A['_next/static/chunks/'+x])) for x in na-nb]); print('only without:',[(x,kb(B['_next/static/chunks/'+x])) for x in nb-na])
print('pictures only with:',[(p,kb(n)) for p,n in A.items() if p not in B and p.rsplit('.',1)[-1] in('avif','webp','jpg','png')]); print('pictures only without:',[(p,kb(n)) for p,n in B.items() if p not in A and p.rsplit('.',1)[-1] in('avif','webp','jpg','png')])

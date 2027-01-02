import json,re,difflib,os,sys
N='/home/user/next/.next/server/app/'; W='/home/user/live/.next/server/app/'
o=json.load(open('other.json'))
for k in o:
    if k.startswith('_global'): continue
    a=open(N+k,encoding='utf8').read(); b=open(W+k,encoding='utf8').read()
    if k.endswith('.json.body'):
        x,y=json.loads(a),json.loads(b)
        out=[]
        def go(p,q,path):
            if type(p)!=type(q): out.append((path,p,q)); return
            if isinstance(p,dict):
                if list(p)!=list(q): out.append((path+'(keys)',sorted(set(p)-set(q)),sorted(set(q)-set(p))))
                for z in p:
                    if z in q: go(p[z],q[z],path+'.'+str(z))
            elif isinstance(p,list):
                if len(p)!=len(q): out.append((path+'(len)',len(p),len(q)))
                for i,(r,s) in enumerate(zip(p,q)): go(r,s,f'{path}[{i}]')
            elif p!=q: out.append((path,p,q))
        go(x,y,'')
        print('==',k,len(out),'differences')
        for d in out[:12]: print('   ',d)
    else:
        print('==',k)
        for l in difflib.unified_diff(b.splitlines(),a.splitlines(),lineterm='',n=0):
            print('   ',l[:420])

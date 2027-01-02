import json,sys,re,collections
def load(p,root):
    d=json.load(open(p)); out={}
    for r in d['testResults']:
        f=r['name'].replace(root+'/',''); out[f]=r
    return out,d
a,da=load('/home/user/chk/r15-c1.json','/home/user/w/c1'); b,db=load('/home/user/chk/r15-t122.json','/home/user/w/t122')
print('this commit:',da['numPassedTests'],'passed',da['numFailedTests'],'failed',da['numPendingTests'],'skipped; 122:',db['numPassedTests'],'passed',db['numFailedTests'],'failed')
for l in open('/home/user/chk/r15.list'):
    n,f=l.split()
    x=a.get(f);y=b.get(f)
    pa=sum(t['status']=='passed' for t in x['assertionResults']) if x else None; fa=sum(t['status']=='failed' for t in x['assertionResults']) if x else None
    pb=sum(t['status']=='passed' for t in y['assertionResults']) if y else None; fb=sum(t['status']=='failed' for t in y['assertionResults']) if y else None
    msg=(y.get('message') or '').strip().split('\n')[0][:170] if y else 'not run'
    print(f"{n:7} {f.split('/')[-1]:34} here {pa} ok {fa} no {x['status'] if x else ''} | on 122: {pb} ok {fb} no {y['status'] if y else ''} {msg}")
    if y and '-v' in sys.argv:
        for t in y['assertionResults']:
            if t['status']=='failed': print('        x',t['title'][:150],'::',re.sub(r'\x1b\[[0-9;]*m','',(t['failureMessages'] or [''])[0]).split('\n')[0][:160])

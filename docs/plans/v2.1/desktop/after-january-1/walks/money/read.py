# read.py <live.json> <next.json> : holds what each row gave, hour by hour, and each letter, against what the store truly gave.
import json, sys, re, collections
from datetime import datetime, timezone
D=86400000; H=3600000
ms=lambda s: None if s is None else datetime.fromisoformat(s.replace('Z','+00:00')).timestamp()*1000
f=lambda t: datetime.fromtimestamp(t/1000,timezone.utc).strftime('%b %d %H:%M' if t<1830297600000 else '%b %d %Y')
def union(iv):
    out=[]
    for a,b in sorted((a,b) for a,b in iv if b>a):
        if out and a<=out[-1][1]+5000: out[-1][1]=max(out[-1][1],b)
        else: out.append([a,b])
    return out
def minus(x,y):
    out=[]; y=union(y)
    for a,b in union(x):
        cur=a
        for c,d in y:
            if d<=cur or c>=b: continue
            if c>cur: out.append([cur,c])
            cur=max(cur,d)
        if cur<b: out.append([cur,b])
    return out
size=lambda iv,tol=60000: sum(b-a for a,b in iv if b-a>tol)
inside=lambda iv,t: any(a<=t<b for a,b in iv)
def load(path):
    d=json.load(open(path)); weeks=collections.defaultdict(list); sends=collections.defaultdict(list)
    for u,k,s,e,x in d['weeks']: weeks[u].append((k,ms(s),ms(e)))
    for u,k,key,st,c in d['sends']: sends[u].append((ms(c),k,key,st))
    d['W']=weeks; d['S']=sends; return d
def judge(r,d):
    end=d['end']; FAR=end
    store=union([(a['from'],min(a['to'],FAR)) for s in r['subs'] for a in s['access']])
    pro=union([(a['from'],min(a['to'],FAR)) for s in r['subs'] if s['plan']=='pro' for a in s['access']])
    given=[]; givenpro=[]
    for a in r['acts']:
        b=FAR if a['what'] in ('life','legacy') else a['at']+a['days']*D
        given.append((a['at'],min(b,FAR)))
        if a.get('tier')=='pro': givenpro.append((a['at'],min(b,FAR)))
    wk=[(s,e) for k,s,e in d['W'][r['id']] if k!='added' and s is not None]
    rows=r['rows']; act=[]; actp=[]; bysrc=[]
    for i,x in enumerate(rows):
        to=min(FAR,rows[i+1]['t'] if i+1<len(rows) else FAR); row=x['row']
        if not row: continue
        p=ms(row['plus_until']) or 0; q=ms(row['pro_until']) or 0
        act.append((x['t'],min(to,max(p,q)))); actp.append((x['t'],min(to,q)))
    act=union(act); actp=union(actp); gift=any(a['what']=='gift' for a in r['acts'])
    out={'less':size(minus(store+given,act)),'more':0 if gift else size(minus(act,store+given+wk)),'pro_less':size(minus(pro+givenpro,actp)),'pro_more':size(minus(actp,pro+givenpro)),'less_iv':minus(store+given,act),'more_iv':minus(act,store+given+wk)}
    truth=union(store+given+wk) if not gift else union(store+given+wk+act); L=d['S'][r['id']]; bad=[]
    firstpaid=min([a['from'] for s in r['subs'] for a in s['access']] or [FAR])
    ended=[t for t,k,key,st in L if k=='plus_ended' and st=='sent']
    for t in ended:
        if inside(truth,t): bad.append(('ENDED, while it runs',t))
        else:
            e=max([b for a,b in truth if b<=t+60000] or [0])
            if t-e>3.2*D: bad.append((f'ENDED, told {round((t-e)/D)} days after the end',t))
    for a,b in truth:
        if b>=FAR-5*D or b<firstpaid: continue
        # my story stops there: no word of its end was ever sent
        if any(abs(q['access'][-1]['to']-b)<60000 and not any(z['status']=='expired' for z in q['states'][-1:]) for q in r['subs'] if q['access']): continue
        nxt=min([x for x,_ in truth if x>b] or [FAR]); morning=(int((b-11*H)//D)+1)*D+11*H
        # the morning after it ended; a plan that came back before it is told nothing
        if nxt<=morning: continue
        n=[t for t in ended if b-60000<=t<=b+3.2*D]
        if not n and nxt>b+3.2*D: bad.append(('no word that it ended',b))
        elif not n: bad.append(('no word that it ended (it came back within 3 days)',b))
        elif len(n)>1: bad.append(('ENDED twice',b))
        elif n[0]>morning+5*60000: bad.append((f'ended, told {round((n[0]-morning)/D)} day(s) later',n[0]))
    for t,k,key,st in L:
        if k=='winback' and st=='sent':
            if inside(truth,t): bad.append(('COME BACK, while it runs',t))
            else:
                e=max([b for a,b in truth if b<=t] or [0]); dd=(t-e)/D
                if not 29.9<=dd<=33.1: bad.append((f'come back, {round(dd)} days after the end',t))
        if k=='plus_ending' and st=='sent':
            e=min([b for a,b in truth if b>t] or [0])
            if not (0<e-t<=3.01*D): bad.append(('ENDS SOON, and it does not',t))
    fails=[e for e in r['events'] if e['type']=='BILLING_ISSUE' and not e['void']]; pf=[t for t,k,key,st in L if k=='payment_failed' and st=='sent']
    life=any(a['what']=='life' for a in r['acts'])
    if len(pf)!=len({e['until'] for e in fails}): bad.append((f'payment failed: {len(pf)} letters for {len(fails)}',fails[0]['at'] if fails else 0))
    out['bad']=bad; out['letters']=collections.Counter(k for t,k,key,st in L if st=='sent'); return out
def main(a,b):
    A,B=load(a),load(b); RB={r['id']:r for r in B['readers']}; table=collections.defaultdict(lambda: collections.defaultdict(list)); tot=[collections.Counter(),collections.Counter()]
    res={}
    for r in A['readers']:
        if r['id'] not in RB: continue
        x,y=judge(r,A),judge(RB[r['id']],B); res[r['id']]=(r,RB[r['id']],x,y)
        for i,z in enumerate((x,y)):
            for k in ('less','more','pro_less','pro_more'):
                if z[k]>0: tot[i][k+' readers']+=1; tot[i][k+' days']+=z[k]/D
            for w,_ in z['bad']: tot[i][re.sub(r'\d+ (day|letters|days)',r'N \1',w)]+=1
            tot[i]['letters']+=sum(z['letters'].values())
    return A,B,res,tot
if __name__=='__main__':
    A,B,res,tot=main(sys.argv[1],sys.argv[2])
    print(f"{'':58}{'live':>9}{'new':>9}")
    for k in sorted(set(tot[0])|set(tot[1])): print(f"{k:58}{round(tot[0][k]):>9}{round(tot[1][k]):>9}")

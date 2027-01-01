"""daysame.py <old export> <new export> : two exports cut on two different days carry tables of days that begin a day later: every day that stands in both is held against the other (the verse, Prayers today, the widget), and the days that only one has are named."""
import json,sys,re,os
A,B=sys.argv[1:3]
def flat(o,p=''):
    if isinstance(o,dict):
        for k,v in o.items(): yield from flat(v,p+'/'+str(k))
    elif isinstance(o,list):
        for i,v in enumerate(o): yield from flat(v,p+'/'+str(i))
    else: yield p,o
def days(o):
    out={}
    def walk(x):
        if isinstance(x,dict):
            for k,v in x.items():
                if re.fullmatch(r'20\d\d-\d\d-\d\d',k): out.setdefault(k,[]).append(json.dumps(v,sort_keys=True,ensure_ascii=False))
                else: walk(v)
        elif isinstance(x,list):
            for v in x:
                if isinstance(v,dict) and re.fullmatch(r'20\d\d-\d\d-\d\d',str(v.get('date') or v.get('day') or v.get('iso') or '')): out.setdefault(v.get('date') or v.get('day') or v.get('iso'),[]).append(json.dumps(v,sort_keys=True,ensure_ascii=False))
                walk(v)
    walk(o); return out
def objs(t):
    """Every JSON object that starts at a date's key inside a page's text."""
    d=json.JSONDecoder(); out={}
    for m in re.finditer(r'"(20\d\d-\d\d-\d\d)":(?=[{\["])',t):
        try: v,_=d.raw_decode(t[m.end():])
        except ValueError: continue
        out.setdefault(m[1],[]).append(json.dumps(v,sort_keys=True,ensure_ascii=False))
    return out
for f in ['widget-day-table.json','index.txt','prayers/today/index.txt']:
    a,b=(open(os.path.join(r,f),encoding='utf-8').read() for r in (A,B)); x,y=(days(json.loads(a)),days(json.loads(b))) if f.endswith('.json') else (objs(a),objs(b))
    both=sorted(set(x)&set(y)); bad=[k for k in both if x[k]!=y[k]]
    print(f"{f}: {len(both)} days in both, {len(bad)} of them different {bad[:4]}; only before {sorted(set(x)-set(y))}, only now {sorted(set(y)-set(x))}")
    for k in bad[:2]: print('   ',k,x[k][0][:200],'|',y[k][0][:200])
    ra,rb=re.sub(r'"20\d\d-\d\d-\d\d":(\{[^{}]*(\{[^{}]*\}[^{}]*)*\}|"[^"]*"|\[[^\]]*\]),?','',a),re.sub(r'"20\d\d-\d\d-\d\d":(\{[^{}]*(\{[^{}]*\}[^{}]*)*\}|"[^"]*"|\[[^\]]*\]),?','',b)
    n=lambda t: sorted(re.findall(r'"[^"]{4,}"',re.sub(r'static/chunks/[^"\\]+','',t)))
    na,nb=n(ra),n(rb); from collections import Counter; ca,cb=Counter(na),Counter(nb)
    print('    outside the days: only before',list((ca-cb))[:6],'only now',list((cb-ca))[:6])

import json,sys,collections
d=json.load(open(sys.argv[1])); n=len(d); print(n,'pages read')
g=collections.defaultdict(list)
for p,r in d.items():
    if r.get('err'): g['did not come: '+r['err'][:80]].append(p)
    if r.get('said'): g['said: '+r['said'][0][:110]].append(p)
    if r.get('broken'): g['picture not there: '+r['broken'][0]].append(p)
    if r.get('bad'): g['words: '+', '.join(sorted(set(r['bad'])))].append(p)
    if r.get('wait'): g['a waiting box left'].append(p)
    if r.get('wide',0)>1: g['wider than the phone'].append(p)
    if 'words' in r and r['words']<25: g['nearly empty'].append((p,r['words']))
    if 'at' in r and r['at'].rstrip('/')!=p.rstrip('/'): g['led elsewhere'].append((p,r['at']))
for k,v in sorted(g.items(),key=lambda x:-len(x[1])): print(len(v),k,'|',v[:4])

import os,re,json,collections
R='/home/user/exports/s-now'; o=json.load(open('/home/user/fx/weigh/now.json'))
ext=('jpg','png','webp','avif','mp3','m4a','woff2','svg','jpeg','gif','ico')
media=[p for p in o if p.rsplit('.',1)[-1] in ext and not p.startswith('_next')]
text=[p for p in o if p.rsplit('.',1)[-1] in('js','css','txt','json','html','webmanifest')]
where=collections.defaultdict(list); stems={}
for p in media: stems.setdefault(os.path.basename(p).rsplit('.',1)[0],[]).append(p)
tok=re.compile(r'[A-Za-z0-9_@.\-]+')
for t in text:
    s=set(tok.findall(open(os.path.join(R,t),encoding='utf8',errors='ignore').read()))
    for st in stems:
        if st in s or any(st+'.'+e in s for e in('jpg','webp','avif','png','mp3','svg')): where[st].append(t)
un=[(o[p][1],p) for st,ps in stems.items() if st not in where for p in ps]; un.sort(reverse=True)
print('no text names them:',len(un),sum(x[0] for x in un)/1048576)
for x in un[:60]: print(x)

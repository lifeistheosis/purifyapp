import json,os,zlib,re,collections
def z(b): c=zlib.compressobj(6,8,-15); return len(c.compress(b)+c.flush())
D=lambda o: json.dumps(o,ensure_ascii=False,separators=(',',':')).encode()
R='/home/user/exports/s-now/'; same=diff=miss=0; ex=[]; old=new=dd=dn=0
dec=json.JSONDecoder()
for d,_,fs in os.walk(R+'bible-data/interlinear'):
    for f in fs:
        book=os.path.basename(d); ch=f[:-5]; b=open(os.path.join(d,f),'rb').read(); j=json.loads(b); old+=z(b); dd+=len(b)
        p=R+f'bible/{book}/{ch}/index.txt'; page={}
        if os.path.exists(p):
            t=open(p,encoding='utf8').read(); m=re.search(r'"verses":\[',t)
            if m:
                arr,_=dec.raw_decode(t[m.end()-1:]); page={str(v.get('n') or v.get('verse') or v.get('number')):v.get('text') or v.get('t') for v in arr if isinstance(v,dict)}
                if not ex and arr: ex.append(str(arr[0])[:200])
        en={}
        for v,t in (j.get('english') or {}).items():
            words=' '.join(x[0] for x in t); nums=' '.join(x[1] if len(x)>1 else '' for x in t).rstrip()
            pv=page.get(v)
            if pv is None: miss+=1; en[v]=[nums,words]
            elif ' '.join(pv.split())==words: same+=1; en[v]=nums
            else:
                diff+=1; en[v]=[nums,words]
                if len(ex)<6: ex.append((book,ch,v,pv[:150],words[:150]))
        T={}
        for v,t in j['tokens'].items():
            words=[x[0] for x in t]; src=j['text'].get(v,''); g=re.findall(r"[\w’'᾽ʼ]+|[^\w\s]",src)
            if len(g)==len(words): w={i:a for i,(a,c) in enumerate(zip(words,g)) if a!=c} or 0
            else: w=' '.join(words)
            T[v]=[w,' '.join(x[1] if len(x)>1 else '' for x in t),' '.join(x[2] if len(x)>2 else '' for x in t).rstrip()]
        o={**j,'tokens':T,'english':en}; n=D(o); new+=z(n); dn+=len(n)
M=1048576; print(ex); print('same',same,'diff',diff,'miss',miss); print('packed',old/M,'->',new/M,'disk',dd/M,'->',dn/M)

# quotes.py <tree> : every quotation in the saints' stories, held against the Bible and the works the app itself carries, word by word (an ellipsis parts a quotation; letters' case at its start is let be)
import json,glob,os,re,sys
T=sys.argv[1]; os.chdir(T); n=ok=0; bad=[]; un=[]
norm=lambda s: re.sub(r'\s+',' ',s.replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"').replace('\u00a0',' ')).strip()
def parts(q):
    out=[]
    for p in re.split(r'\s*(?:\.\.\.|…)\s*',q):
        p=norm(p).strip(' "\'').rstrip('.,;:?!')
        if p: out.append(p)
    return out
for f in sorted(glob.glob('lib/today/stories/told/*.json')):
    d=json.load(open(f))
    for i,c in enumerate(d['cards']):
        qs=re.findall(r'“([^”]+)”',c.get('text',''))
        cite=c.get('cite')
        if not cite:
            if qs: un.append((d['slug'],i+1,qs))
            continue
        if cite['kind']=='scripture':
            ch=json.load(open(f"data/bible/{cite['book']}/{cite['chapter']}.json")); a=cite['from']; b=cite.get('to',a); src=' '.join(v['text'] for v in ch['verses'] if a<=int(v['n'])<=b)
        else:
            p=f"data/saints/{cite['saint']}/{cite['work']}.json"
            if not os.path.exists(p): bad.append((d['slug'],i+1,'no such work '+p)); continue
            w=json.load(open(p)); s=[x for x in w['sections'] if str(x.get('n'))==str(cite['section'])]
            if not s: bad.append((d['slug'],i+1,'no such section')); continue
            para=s[0]['paragraphs'][cite['paragraph']] if 'paragraph' in cite else ' '.join(map(str,s[0]['paragraphs'])); src=para if isinstance(para,str) else json.dumps(para,ensure_ascii=False)
        S=norm(re.sub(r'<[^>]+>|\[\^?\d+\]|\{\d+\}','',src)); S=S.replace('"','').replace(' ,',',')
        for q in qs:
            for p in parts(q):
                n+=1
                if p.replace('"','').lower() in S.lower(): ok+=1
                else: bad.append((d['slug'],i+1,p,'| stands:',S[:260]))
print('pieces',n,'the same',ok); [print('NOT',*b) for b in bad]; [print('quoted with no source',*u) for u in un]

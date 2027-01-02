# Lay the published list on the OLD text myself and compare with the new: both directions, nothing of the tree's own program used.
import json, hashlib, re
N="/home/user/next/public/bibles/pt-almeida-1911/"; O="/home/user/live/public/bibles/pt-almeida-1911/"; m=json.load(open("/home/user/next/scripts/bibles/mends/pt-almeida-1911.json")); ni=json.load(open(N+"index.json"))
norm=lambda s: re.sub(r"\s+"," ",s).strip()
words={}; [words.setdefault((w[0],w[1]),[]).append(w) for w in m["words"]]
marks={}
for b,l in m["marks"].items():
    for e in l: cv,mk,pg=e.split(" ",2); marks[(b,cv)]=(mk,pg)
bad=0; used=set(); usedm=set(); n=0
for b in ni["books"]:
    a=json.load(open(O+b["book"]+".json")); c=json.load(open(N+b["book"]+".json"))
    for i,(x,y) in enumerate(zip(a["chapters"],c["chapters"])):
        for p,q in zip(x,y):
            k=(b["book"],f"{i+1}:{p[0]}"); s=p[1]
            for w in words.get(k,[]):
                if s.count(w[2])<1: bad+=1; print("the old text has no", k, w); continue
                if s.count(w[2])>1: print("  more than once in the verse:", k, repr(w[2]), "->", repr(w[3]), "x", s.count(w[2]))
                s=s.replace(w[2],w[3],1); used.add((k,w[2],w[3]))
            if k in marks: s=s.rstrip()+marks[k][0]; usedm.add(k)
            if s!=q[1]:
                n+=1
                if norm(s)!=norm(q[1]): bad+=1; print("NOT by the list:", k, "\n   mine:", s[-160:], "\n   tree:", q[1][-160:]) if bad<12 else None
    body=json.dumps(c["chapters"],ensure_ascii=False,separators=(",",":")); 
print("words used", len(used), "of", len(m["words"]), "marks used", len(usedm), "of", len(marks), "| verses that part from the list but in their spaces:", bad, "| that part in spaces alone:", n-bad)

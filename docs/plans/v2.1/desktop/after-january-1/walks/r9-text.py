import json, os, hashlib, re, difflib
N="/home/user/next/public/bibles/pt-almeida-1911/"; O="/home/user/live/public/bibles/pt-almeida-1911/"; m=json.load(open("/home/user/next/scripts/bibles/mends/pt-almeida-1911.json"))
ni=json.load(open(N+"index.json")); oi=json.load(open(O+"index.json")); print("books", len(oi["books"]), len(ni["books"]), "same order", [b["book"] for b in oi["books"]]==[b["book"] for b in ni["books"]], "version", oi["version"], "->", ni["version"], "bytes", oi["bytes"], "->", ni["bytes"], "other keys", {k:(oi[k],ni[k]) for k in ni if k not in("books","version","bytes") and oi.get(k)!=ni.get(k)})
chg=[]; shape=0; total=0
for b in ni["books"]:
    a=json.load(open(O+b["book"]+".json")); c=json.load(open(N+b["book"]+".json")); raw=open(N+b["book"]+".json","rb").read()
    ob=[x for x in oi["books"] if x["book"]==b["book"]][0]
    if [[v[0] for v in ch] for ch in a["chapters"]]!=[[v[0] for v in ch] for ch in c["chapters"]] or b["chapters"]!=len(c["chapters"]) or b["chapters"]!=ob["chapters"]: shape+=1; print("SHAPE", b["book"])
    if b["bytes"]!=len(raw): print("BYTES", b["book"], b["bytes"], len(raw))
    if c["hash"]!=b["hash"]: print("HASH name", b["book"])
    if set(a)!=set(c): print("KEYS", b["book"])
    for i,(x,y) in enumerate(zip(a["chapters"],c["chapters"])):
        for p,q in zip(x,y):
            total+=1
            if len(p)!=len(q) or p[2:]!=q[2:]: print("FIELDS", b["book"], i+1, p[0])
            if p[1]!=q[1]: chg.append((b["book"], i+1, p[0], p[1], q[1]))
print("verses", total, "changed", len(chg), "in", len({c[0] for c in chg}), "books; shape broken:", shape)
W=m["words"]; M=m["marks"]; print("the list: words", len(W), "marks", len(M), "open", len(m["open"]), "| marks' form:", json.dumps(M,ensure_ascii=False)[:300], "| note:", m["marks_note"][:400])
json.dump(chg, open("/home/user/checker/rig/out/r9-changed.json","w"), ensure_ascii=False)

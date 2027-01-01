import json, sys
m=json.load(open("/home/user/next/scripts/bibles/mends/pt-almeida-1911.json")); N="/home/user/next/public/bibles/pt-almeida-1911/"; cache={}
def verse(b,cv):
    if b not in cache: cache[b]=json.load(open(N+b+".json"))
    c,v=cv.split(":"); 
    for x in cache[b]["chapters"][int(c)-1]:
        if str(x[0])==v: return x[1]
a,z=int(sys.argv[1]),int(sys.argv[2])
for w in m["words"][a:z]:
    t=verse(w[0],w[1]) or ""; i=t.find(w[3]); s=t[max(0,i-34):i]+"["+w[3]+"]"+t[i+len(w[3]):i+len(w[3])+30] if i>=0 else "?? "+t[:90]
    print(f"{w[0][:9]} {w[1]} «{w[2]}» → {s}" + (" (slip)" if "slip" in w else ""))

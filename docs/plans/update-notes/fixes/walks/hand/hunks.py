#!/usr/bin/env python3
"""hunks.py <file> <regex>: stages only those hunks of a file whose changed lines match, so each note is a commit of its own"""
import re,subprocess,sys
f,rx=sys.argv[1:3]
d=subprocess.run(["git","diff","-U0","--",f],capture_output=True,text=True,check=True).stdout
head,*hs=re.split(r"(?m)^(?=@@ )",d)
take=[h for h in hs if re.search(rx,"\n".join(l for l in h.splitlines()[1:]))]
print(f"{len(take)} of {len(hs)} hunks")
for h in hs: print("  +" if h in take else "  .", (h.splitlines()[1:] or [""])[0][:110])
off=0; out=[]
for h in take:
    m=re.match(r"@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(.*)",h); o,ol,n,nl=int(m[1]),int(m[2] or 1),int(m[3]),int(m[4] or 1)
    start=o+off+(1 if ol==0 else 0)-(1 if nl==0 else 0); out.append(f"@@ -{o},{ol} +{start},{nl} @@{m[5]}"+h[m.end():]); off+=nl-ol
take=out
if take: subprocess.run(["git","apply","--cached","--unidiff-zero","-"],input=head+"".join(take),text=True,check=True)

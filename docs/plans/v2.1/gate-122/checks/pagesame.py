#!/usr/bin/env python3
"""pagesame.py <old export> <new export> : every page and every data file of two exports held against each other word for word, once a picture's version (.v2, .v3) and the names of the code's parts are taken out.
What is left is a changed word, address or number. gate-2-1-last/checks/pages2.py names the pictures themselves."""
import os, re, sys, json, hashlib
A, B = sys.argv[1:3]
def files(r, ends):
    s = set()
    for d, _, fs in os.walk(r):
        if "/_next" in d[len(r):]: continue
        for f in fs:
            if f.endswith(ends): s.add(os.path.relpath(os.path.join(d, f), r))
    return s
PIC = re.compile(r"\.v\d+(?=\.(?:jpg|jpeg|webp|avif|png))"); 
def norm(t):
    t = re.sub(r'/_next/static/[^"\\\s]+', "X", t); t = re.sub(r'static/chunks/[^"\\\s]+', "X", t)
    t = re.sub(r"\bI\[\d+,\[[^\]]*\]", "I[N,[]", t); t = re.sub(r'"b":"[^"]*"', '"b":"X"', t); t = re.sub(r'(,?"X")+', ',"X"', t)
    return PIC.sub("", t)
STR = re.compile(r'"((?:[^"\\]|\\.)*)"')
for ends in (".txt", ".json", ".html"):
    a, b = files(A, ends), files(B, ends); same, other = 0, []
    for p in sorted(a & b):
        x = norm(open(os.path.join(A, p), encoding="utf8", errors="replace").read()); y = norm(open(os.path.join(B, p), encoding="utf8", errors="replace").read())
        if x == y: same += 1; continue
        from collections import Counter
        cx, cy = Counter(STR.findall(x)), Counter(STR.findall(y)); short = lambda k: re.fullmatch(r"\$?L?[0-9a-f]{1,3}|X", k)
        other.append((p, [k[:100] for k in (cx - cy) if not short(k)][:5], [k[:100] for k in (cy - cx) if not short(k)][:5]))
    print(f"{ends}: {len(a)} and {len(b)}, {same} the same word for word, {len(other)} not; only before {sorted(a - b)[:5]}, only now {sorted(b - a)[:5]}")
    for p, g, n in other[:40]: print("   ", p, "| gone:", g, "| new:", n)

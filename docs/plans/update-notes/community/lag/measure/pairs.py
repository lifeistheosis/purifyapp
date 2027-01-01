# The middle of each figure pairs.sh took, before and after.   pairs.py <folder>
import json, sys, os
L = sys.argv[1]
def rows(k):
    p = f"{L}/{k}.jsonl"
    return [json.loads(l) for l in open(p)] if os.path.exists(p) else []
def mid(x):
    x = sorted(v for v in x if v is not None); n = len(x)
    return None if not n else round(x[n // 2] if n % 2 else (x[n // 2 - 1] + x[n // 2]) / 2)
def longest(r): return max([0, *r.get("long", [])])
for k in ("first", "again"):
    A, B = rows(f"{k}-before"), rows(f"{k}-after")
    if not A or not B: continue
    print(f"{k}: {len(A)} rounds before, {len(B)} after")
    for part in ("open", "fling", "like", "replies", "ask", "all", "begin", "letter"):
        a, b = [r[part] for r in A if r.get(part)], [r[part] for r in B if r.get(part)]
        if not a or not b: continue
        names = [n for n, v in a[0].items() if isinstance(v, (int, float))]
        print(f"  {part:8}", "  ".join(f"{n} {mid(x.get(n) for x in a)}->{mid(y.get(n) for y in b)}" for n in names), f" longest {mid(map(longest, a))}->{mid(map(longest, b))}")

"""The words to look at, from vote.json: doubtful words, first letters read both ways, a word
the archive reads as another real word, and closing single quotes (often a footnote's mark)."""
import json, sys
BEDE, WORDLIST = sys.argv[1], sys.argv[2]
WHOLE = {int(x) for x in sys.argv[3].split(",")} if len(sys.argv) > 3 else set()
src = open("bede-tools/vote.py").read().split("def tess(path):")[0]
src = src.replace("BEDE, WORDLIST, FIRST, LAST = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])", "")
exec(src)
P = json.load(open(f"{BEDE}/vote.json"))
items = []
def add(n, li, wi, w, kind):
    alts = " / ".join(dict.fromkeys(x for x in (w.get("t1"), w.get("a"), w.get("t2")) if x))
    items.append({"id": f"{n}:{li}:{wi}", "page": int(n), "box": w["box"], "label": f"[{kind}] {w['w']!r}  ({alts})", "kind": kind, "w": w["w"]})
for n, lines in P.items():
    if int(n) in WHOLE:
        continue
    for li, ln in enumerate(lines):
        if ln["zone"] != "body":
            continue
        for wi, w in enumerate(ln["words"]):
            why = w["why"]
            if why == "look":
                add(n, li, wi, w, "word")
            elif why == "case":
                add(n, li, wi, w, "case")
            elif why in ("agree", "marks", "word") and w.get("a"):
                ca = split_word(w["a"])[1]
                if ca and ca != w["core"] and known(ca) and len(ca) >= 2 and key(ca) != key(w["core"]):
                    add(n, li, wi, w, "other")
                    continue
            if "’" in w.get("trail", ""):
                add(n, li, wi, w, "quote")
json.dump(items, open(f"{BEDE}/items.json", "w"))
from collections import Counter
print(len(items), Counter(i["kind"] for i in items))

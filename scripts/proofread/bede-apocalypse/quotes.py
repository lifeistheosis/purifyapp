"""Where the quotes of a paragraph stop alternating, the words between are the suspects."""
import collections, json, os, re, sys
BEDE = sys.argv[1]
P = {int(k): v for k, v in json.load(open(f"{BEDE}/vote.json")).items()}
FX = json.load(open(f"{BEDE}/fixes.json"))
WHOLE = {int(f[:-4]) for f in os.listdir(f"{BEDE}/pages") if f.endswith(".txt")}
QL = re.compile(r'["“”‘’\']|\^\^|\*\*')
paras, cur = [], None
for n in sorted(P):
    if n in WHOLE:
        cur = None
        continue
    body = [ln for ln in P[n] if ln["zone"] == "body"]
    if not body:
        continue
    xs = collections.Counter(round(ln["x"] / 10) * 10 for ln in body)
    margin = max(xs.items(), key=lambda kv: (kv[1], -kv[0]))[0]
    for li, ln in enumerate(P[n]):
        if ln["zone"] != "body":
            continue
        toks = []
        for wi, w in enumerate(ln["words"]):
            k = f"{n}:{li}:{wi}"
            word = FX.get(k, w["w"]) if k in FX else w["w"]
            if word:
                toks.append((k, word, w))
        if not toks:
            continue
        text = " ".join(t[1] for t in toks)
        start = "CHAPTER" in text.upper() or ln["x"] < margin - 40 or ln["x"] > margin + 40 or cur is None
        if start:
            cur = []
            paras.append(cur)
        cur.extend(toks)
items = []
for para in paras:
    marks = []  # (index, kind)
    for i, (k, word, w) in enumerate(para):
        for ch in word:
            if ch in "“”":
                marks.append((i, ch))
    state, bad = None, []
    last = None
    for i, ch in marks:
        if ch == "“":
            if state == "open":
                bad.append((last, i))
            state, last = "open", i
        else:
            if state != "open":
                bad.append((last if last is not None else 0, i))
            state, last = "closed", i
    if state == "open":
        bad.append((last, len(para) - 1))
    for a, b in bad:
        for i in range(a, b + 1):
            k, word, w = para[i]
            raws = [x for x in (w.get("t1"), w.get("a"), w.get("t2")) if isinstance(x, str)]
            if any(QL.search(r) for r in raws) or re.search(r"[“”]", word):
                alts = " / ".join(dict.fromkeys(raws))
                items.append({"id": k, "page": int(k.split(":")[0]), "box": w["box"], "label": f"{word!r} ({alts})"})
seen, out = set(), []
for it in items:
    if it["id"] not in seen:
        seen.add(it["id"]); out.append(it)
json.dump(out, open(f"{BEDE}/qitems.json", "w"))
print(len(out), "suspects")

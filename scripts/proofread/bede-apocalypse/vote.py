"""Three readings of Bede's Explanation of the Apocalypse (1878), word by word.

Base: Tesseract on the page as scanned (T1), whose lines keep the print's
indents. Votes: the archive's reading (A, djvu.xml) and Tesseract on the page
with its specks taken off (T2). Each T1 word takes the letters two readings
agree on, and the marks two readings agree on, once footnote marks are taken
off; what no two agree on is marked for a look at the page.

Out: <bede>/vote.json: pages -> lines (zone, x, y, words: chosen, readings,
reason), and <bede>/looks.json: the words to look at.

Run: python3 -I vote.py <bede dir> <word list> <first> <last>
"""

import difflib
import json
import re
import statistics
import sys
import xml.etree.ElementTree as ET

BEDE, WORDLIST, FIRST, LAST = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
with open(WORDLIST) as f:
    FREQ = json.load(f)

QUOTES = {"‘": "‘", "’": "’", "“": "“", "”": "”", "'": "’", '"': "”", "`": "‘"}
# What a footnote's mark, or a speck, is read as.
JUNK = set("*^\\•■«»°†‡¶§™®©~|_<>{}¥$¢€£%#@+=▼►▲◄♦●○◦·¬")
LEAD_OK = set("“‘([")
TRAIL_OK = set(".,;:!?”’)]")


def split_word(w):
    """'“Whose' -> ('“', 'Whose', ''); quotes made curly by where they stand, footnote marks dropped."""
    w = w.replace("``", "\u201c").replace("''", '"').replace("\u2018\u2018", "\u201c").replace("\u2019\u2019", "\u201d").replace(",,", ",")
    if not re.search(r"[A-Za-z0-9]", w):
        # Marks standing alone: a closing cluster goes to the word before, an opening one to the word after.
        if re.search(r"[”’.,;:!?)\]]", w):
            t = w.replace('"', "\u201d").replace("'", "\u2019").replace("\u201c", "\u201d").replace("\u2018", "\u2019")
            return "", "", "".join(ch for ch in t if ch in TRAIL_OK)
        l = w.replace('"', "\u201c").replace("'", "\u2018").replace("`", "\u2018")
        return "".join(ch for ch in l if ch in LEAD_OK), "", ""
    m = re.match(r"^([^A-Za-z0-9]*)(.*?)([^A-Za-z0-9]*)$", w)
    lead, core, trail = m.group(1), m.group(2), m.group(3)
    lead = lead.replace('"', "\u201c").replace("'", "\u2018").replace("`", "\u2018").replace("\u201d", "\u201c")
    trail = trail.replace('"', "\u201d").replace("'", "\u2019").replace("\u201c", "\u201d")
    core = core.replace("'", "\u2019")
    lead = "".join(ch for ch in lead if ch in LEAD_OK)
    trail = "".join(ch for ch in trail if ch in TRAIL_OK)
    # A mark run into the word's end: "made*", "Father4" (a footnote's letter or number)
    core = re.sub(r"(?<=[a-z])[\^*\\•°®©™]+$", "", core)
    core = re.sub(r"(?<=[a-z]{2})\d+$", "", core)  # a footnote's number run in: "Samuel4"
    return lead, core, trail


def key(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def known(c):
    if not c:
        return True
    if c in FREQ or c.lower() in FREQ:
        return True
    if re.fullmatch(r"[ivxlcdm]+|[IVXLCDM]+|\d+", c):
        return True
    if "-" in c:
        return all(known(p) for p in c.split("-") if p)
    if "’" in c:
        return known(c.split("’")[0])
    return False


def tess(path):
    lines = {}
    with open(path) as f:
        next(f)
        for row in f:
            p = row.rstrip("\n").split("\t")
            if len(p) < 12 or p[0] != "5" or not p[11].strip():
                continue
            l, t, w, h = map(int, p[6:10])
            k = (int(p[2]), int(p[3]), int(p[4]))
            lines.setdefault(k, []).append({"t": p[11].strip(), "box": [l, t, l + w, t + h], "conf": float(p[10])})
    out = [ws for _, ws in sorted(lines.items(), key=lambda kv: (statistics.median(w["box"][1] for w in kv[1]), kv[0]))]
    return out


def archive():
    tree = ET.parse(f"{BEDE}/djvu.xml")
    pages = {}
    for obj in tree.iter("OBJECT"):
        n = int(re.search(r"_(\d{4})\.djvu", obj.get("usemap")).group(1))
        words = []
        for w in obj.iter("WORD"):
            l, b, r, t = map(int, w.get("coords").split(",")[:4])
            for part in (w.text or "").split():
                words.append({"t": part, "box": [l, t, r, b]})
        pages[n] = words
    return pages


REF = re.compile(r"\b(St\.?\s*(Matt|Mark|Luke|John)|Gen|Exod|Lev|Num|Deut|Josh|Judg|Ruth|Sam|Kings|Chron|Ezra|Neh|Esth|Job|Ps|Prov|Eccles?|Cant|Isa|Jer|Lam|Ezek|Dan|Hos|Joel|Amos|Obad|Jon|Mic|Nah|Hab|Zeph|Hag|Zech|Mal|Rom|Cor|Gal|Eph|Phil|Col|Thess|Tim|Tit|Philem|Heb|Jas|Pet|Jude|Rev|Wisd|Ecclus|Bar|Macc|Tob|Judith|Sept|Vulg|Aug|Greg|Hieron|Prim|Tich|Euseb|Hist|Bed|Ep|Hom|Cyp|Ambr|Isid|Plin|Ib|Ibid|Cf|See)\b[.,]?\s*[IVXLCivxlc1l]{1,6}[.,]", re.I)


# Pages whose footnotes the measures miss, by the first footnote line (checked by eye, 2026-12-01).
FOOT_FROM = {60: 30, 65: 27, 94: 30, 106: 29, 108: 24, 114: 19, 117: 31, 130: 28, 152: 31, 155: 25, 161: 26, 162: 23, 177: 27}


def zones(lines, page=None):
    """header / body / foot. The footnotes are set closer than the text (about 65px a line
    against 97), or, a single line of them, after a wider gap and citing."""
    tops = [statistics.median(w["box"][1] for w in ws) for ws in lines]
    text = [" ".join(w["t"] for w in ws) for ws in lines]
    n = len(lines)
    z = ["body"] * n
    if n and (tops[0] < 360 or re.match(r"^(CH|Ch|cm|CM|cH)\b[.,]?|^\d+\s+Explanation|Explanation of the Apocalypse", text[0])):
        z[0] = "header"
    start = None
    sig = {k for k in range(n) if tops[k] >= 3460}
    m = n
    while m > 0 and (m - 1) in sig:
        m -= 1
    i = m - 1
    while i > 0 and tops[i - 1] >= 2300 and (tops[i] - tops[i - 1] < 80 or (tops[i] - tops[i - 1] < 92 and REF.search(text[i - 1]))):
        i -= 1
    if i < m - 1:
        start = i  # close-set lines at the foot (one set closer, or one that cites)
    else:
        for k in range(max(1, m - 3), m):
            if tops[k] < 2300 or "CHAPTER" in text[k].upper() or "CHAPTER" in text[k - 1].upper():
                continue
            gap = tops[k] - tops[k - 1]
            cites = bool(REF.search(text[k]))
            marked = bool(re.match(r"^[^A-Za-z0-9“‘\"']{1,3}\s*[A-Z]", text[k]))
            if (gap >= 95 and cites) or (gap >= 115 and marked):
                start = k
                break
    if start is not None:
        for k in range(start, n):
            z[k] = "foot"
    for k in range(n):
        if tops[k] >= 3460:
            z[k] = "foot"  # the printer's signature
    if page in FOOT_FROM:
        for k in range(n):
            if z[k] != "header":
                z[k] = "foot" if k >= FOOT_FROM[page] else "body"
    return z


def align(base, other):
    sm = difflib.SequenceMatcher(None, [key(w["t"]) for w in base], [key(w["t"]) for w in other], autojunk=False)
    m = {}
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal" or (op == "replace" and i2 - i1 == j2 - j1):
            for k in range(i2 - i1):
                m[i1 + k] = other[j1 + k]["t"]
        elif op == "replace":
            m[i1] = " ".join(other[j]["t"] for j in range(j1, j2))
            for k in range(i1 + 1, i2):
                m[k] = ""
    return m


def main():
    A = archive()
    out, looks = {}, []
    stats = {}
    for n in range(FIRST, LAST + 1):
        L1 = tess(f"{BEDE}/tsv/explanationapoc00bedegoog_{n:04d}.tsv")
        L2 = tess(f"{BEDE}/tsv2/explanationapoc00bedegoog_{n:04d}.tsv")
        z = zones(L1, n)
        flat = [w for ws in L1 for w in ws]
        ma = align(flat, A.get(n, []))
        m2 = align(flat, [w for ws in L2 for w in ws])
        i = 0
        page_lines = []
        for li, ws in enumerate(L1):
            hs = [w["box"][3] - w["box"][1] for w in ws if re.search(r"[a-z]{3}", w["t"])]
            mh = statistics.median(hs) if hs else 60
            mt = statistics.median([w["box"][1] for w in ws])
            row = []
            for w in ws:
                ra, r2 = ma.get(i), m2.get(i)
                i += 1
                raw = w["t"]
                t1 = split_word(raw)
                item = {"t1": raw, "a": ra, "t2": r2, "box": w["box"], "hyph": bool(re.search(r"[A-Za-z][-—–]$", raw))}
                if re.fullmatch(r"[-\u2014\u2013~_=]+", raw):
                    # A dash standing alone: every one in this scan is a speck (checked by eye, 2026-12-01).
                    item.update(w="", why="dash", lead="", core="", trail="")
                    row.append(item)
                    continue
                raised = (w["box"][3] - w["box"][1]) < 0.75 * mh and w["box"][1] < mt - 5
                a_junk = ra is not None and ra != "" and not split_word(ra)[1]
                if not t1[1] or (re.fullmatch(r"[A-Za-z]|\d{1,2}", t1[1]) and (raised or a_junk) and row):
                    # A footnote's mark, or a mark standing apart: its marks go to the words beside it.
                    item.update(w="", why="mark", lead=t1[0], core="", trail=t1[2])
                    row.append(item)
                    continue
                cores = {"t1": t1[1]}
                parts = {"t1": t1}
                split = None
                for name, r in (("a", ra), ("t2", r2)):
                    if r and " " in r:
                        real = [p for p in r.split() if split_word(p)[1]]
                        if len(real) == 1:
                            r = real[0]  # "says '\\": the word and a mark beside it
                    if r is not None and r != "" and " " not in r:
                        parts[name] = split_word(r)
                        cores[name] = parts[name][1]
                    elif r and " " in r and key(r) == key(raw):
                        split = r if split is None or split == r else split
                vals = list(cores.values())
                agree = [c for c in set(vals) if vals.count(c) >= 2]
                if split and not known(t1[1]) and all(known(split_word(p)[1]) for p in split.split()):
                    core, why = " ".join(split_word(p)[1] for p in split.split()), "split"
                elif agree:
                    core, why = agree[0], "agree"
                    if not known(core):
                        others = [c for c in set(vals) if c != core and known(c) and len(c) >= 2]
                        if len(others) == 1:
                            core, why = others[0], "word"
                else:
                    ok = [c for c in set(vals) if known(c) and len(c) >= 2]
                    if len(ok) == 1:
                        core, why = ok[0], "word"
                    else:
                        core, why = t1[1], "look"
                if len({c.lower() for c in vals}) == 1 and len(set(vals)) > 1:
                    why = "case"
                if why == "agree" and not known(core) and not re.match(r"[A-Z]", core):
                    why = "look"  # all agree on what is not a word; a broken word is judged whole below
                def vote(side):
                    seen = [p[side] for p in parts.values()]
                    need = 2 if len(seen) >= 2 else 1
                    keep = [ch for ch in dict.fromkeys("".join(seen)) if sum(ch in s for s in seen) >= need]
                    order = max(seen, key=lambda s: sum(ch in s for ch in keep))
                    out = "".join(ch for ch in order if ch in keep)
                    out += "".join(ch for ch in keep if ch not in out)
                    return out, len(set(seen)) > 1
                lead, ldiff = vote(0)
                trail, tdiff = vote(2)
                # Quotes: specks read as quotes on the scanned page are gone from the cleaned one (T2), and
                # the archive mangles a double quote into "^^", "**" or "''". So a quote stands where the
                # cleaned page shows one and another reading does too; double if any shows a double.
                def qkind(raw, side):
                    if not isinstance(raw, str) or not raw:
                        return None
                    m = re.match(r"^([^A-Za-z0-9]*)", raw) if side == 0 else re.search(r"([^A-Za-z0-9]*)$", raw)
                    s = m.group(1) if m else ""
                    if not s and not re.search(r"[A-Za-z0-9]", raw):
                        s = raw
                    if re.search(r'["\u201c\u201d„]|\'\'|\^\^|\*\*|``|\u2018\u2018|\u2019\u2019', s):
                        return "d"
                    if re.search(r"['\u2018\u2019`]", s):
                        return "s"
                    return None
                def settle(side, marks):
                    k1, ka, k2 = qkind(w["t"], side), qkind(ra, side), qkind(r2, side)
                    marks = "".join(ch for ch in marks if ch not in "\u201c\u2018\u201d\u2019")
                    if k2 and (k1 or ka):
                        q = ("\u201c" if "d" in (k1, ka, k2) else "\u2018") if side == 0 else ("\u201d" if "d" in (k1, ka, k2) else "\u2019")
                        if side == 0:
                            return q + marks
                        # a closing quote follows the stop or comma the scan shows before it
                        order = (t1[2] if t1[2] else "")
                        i = order.find("\u201d" if q == "\u201d" else "\u2019")
                        before = "".join(ch for ch in order[:i] if ch in marks) if i >= 0 else marks
                        after = "".join(ch for ch in marks if ch not in before)
                        return before + q + after
                    return marks
                lead = settle(0, lead)
                trail = settle(2, trail)
                if (ldiff or tdiff) and why == "agree":
                    why = "marks"
                item.update(w=lead + core + trail, why=why, lead=lead, core=core, trail=trail)
                row.append(item)
            words_only = [it for it in row if it.get("why") not in ("mark",)]
            if len(words_only) >= 2 and words_only[-1].get("why") == "dash" and re.fullmatch(r"-+", words_only[-1]["t1"]):
                words_only[-2]["hyph"] = True
                words_only[-2]["dashhyph"] = True  # joined only if the whole is a word
            # Marks standing apart join their neighbours, unless the neighbour has them already.
            for k, it in enumerate(row):
                if it["why"] != "mark":
                    continue
                prev = next((row[j] for j in range(k - 1, -1, -1) if row[j]["why"] not in ("mark",)), None)
                nxt = next((row[j] for j in range(k + 1, len(row)) if row[j]["why"] not in ("mark",)), None)
                if it["trail"] and prev is not None:
                    add = "".join(ch for ch in it["trail"] if ch not in prev["trail"])
                    if add:
                        prev["trail"] += add
                        prev["w"] = prev["lead"] + prev["core"] + prev["trail"]
                        prev["joined"] = True
                if it["lead"] and nxt is not None:
                    add = "".join(ch for ch in it["lead"] if ch not in nxt["lead"])
                    if add:
                        nxt["lead"] = add + nxt["lead"]
                        nxt["w"] = nxt["lead"] + nxt["core"] + nxt["trail"]
                        nxt["joined"] = True
            firsts = [it["box"][0] for it in row if it.get("core") and it.get("why") not in ("mark", "dash")]
            x = firsts[0] if firsts else min(w["box"][0] for w in ws)
            page_lines.append({"zone": z[li], "x": x, "y": int(statistics.median(w["box"][1] for w in ws)), "words": row})
        out[n] = page_lines
    # A word broken at a line's end is judged whole.
    body = [(n, ln) for n in sorted(out) for ln in out[n] if ln["zone"] == "body"]
    for (n, ln), nxt in zip(body, body[1:] + [None]):
        words = [w for w in ln["words"] if w["why"] not in ("mark", "dash")]
        if not words or not words[-1]["hyph"] or nxt is None:
            continue
        first = next((w for w in nxt[1]["words"] if w["why"] not in ("mark", "dash")), None)
        if first is None:
            continue
        last = words[-1]
        joined = last["core"] + first["core"]
        hyphened = last["core"] + "-" + first["core"]
        solid = known(joined)
        compound = known(last["core"]) and known(first["core"]) and (hyphened in FREQ or hyphened.lower() in FREQ)
        last["joinwith"] = "solid" if solid and not compound else ("hyphen" if compound and not solid else "doubt")
        if last.get("dashhyph") and not solid:
            last["hyph"], last["joinwith"] = False, None  # a speck read as a hyphen: no word to join
        for w in (last, first):
            if w["why"] == "look" and len({c for c in (w["core"],)}) == 1:
                rd = [split_word(r)[1] for r in (w["t1"], w["a"], w["t2"]) if r]
                if len(set(rd)) == 1 and last["joinwith"] != "doubt":
                    w["why"] = "agree"
        if last["joinwith"] == "doubt":
            last["why"] = "look"
    for n in sorted(out):
        for li, ln in enumerate(out[n]):
            for w in ln["words"]:
                stats[w["why"]] = stats.get(w["why"], 0) + 1
                if ln["zone"] == "body" and w["why"] in ("look", "marks", "case"):
                    looks.append({"page": n, "line": li, "w": w["w"], "t1": w["t1"], "a": w["a"], "t2": w["t2"], "box": w["box"], "why": w["why"], "join": w.get("joinwith")})
    with open(f"{BEDE}/vote.json", "w") as f:
        json.dump(out, f)
    with open(f"{BEDE}/looks.json", "w") as f:
        json.dump(looks, f)
    by = {}
    for l in looks:
        by[l["why"]] = by.get(l["why"], 0) + 1
    print(json.dumps(stats), "looks", len(looks), json.dumps(by))


main()

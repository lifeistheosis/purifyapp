"""Bede's Explanation, from the voted words to chapters, verses and paragraphs.

Reads <bede>/vote.json (and <bede>/fixes.json, the words read off the page by
eye: {"page:line:index": "word"}, and <bede>/pages/<n>.txt, a page read whole
by eye, which replaces that page's body). Writes <bede>/text.json:
[{chapter, verse, paras: [..], pages: [..]}], and prints what does not add up.

Run: python3 -I assemble.py <bede dir> <word list>
"""

import collections
import statistics
import json
import os
import re
import sys

BEDE, WORDLIST = sys.argv[1], sys.argv[2]
with open(WORDLIST) as f:
    FREQ = json.load(f)
with open(f"{BEDE}/vote.json") as f:
    PAGES = {int(k): v for k, v in json.load(f).items()}
FIXES = {}
if os.path.exists(f"{BEDE}/fixes.json"):
    with open(f"{BEDE}/fixes.json") as f:
        FIXES = json.load(f)
elif os.path.exists(f"{BEDE}/fixes.tsv"):
    # The corrections as committed: "<page>:<line>:<word>", a tab, the word as printed.
    with open(f"{BEDE}/fixes.tsv", encoding="utf8") as f:
        for row in f.read().split("\n"):
            if row.strip() and not row.startswith("#"):
                k, _, v = row.partition("\t")
                FIXES[k.strip()] = v

ROMAN = {"I": 1, "V": 5, "X": 10, "L": 50}
# The scan lacks printed pages 28-29, 56-57 and 124-125: after scan pages 40, 66 and 132.
# A paragraph cut by a gap is left out whole; chapter IV begins inside the first.
GAPS = {40: {"chapter_after": 4}, 66: {"complete_before": True}, 102: {"damaged": True}, 132: {"complete_before": True}}
with open(f"{BEDE}/kjv-rev.json") as f:
    KJV = {int(c): {int(v): t for v, t in vs.items()} for c, vs in json.load(f).items()}
STOP = set("a an and are as at be but by for from he his him i in is it its of on or so that the this to was we were which who with ye you shall hath not all upon unto".split())
CONFUSE = {"3": "85", "8": "360", "1": "47", "4": "1", "0": "6895", "6": "580", "5": "630", "7": "1", "9": "083", "2": ""}


def stem(w):
    w = w.lower()
    for suf in ("eth", "est", "ed", "es", "s", "ing"):
        if w.endswith(suf) and len(w) - len(suf) >= 3:
            return w[: -len(suf)]
    return w


def lemma_score(lemma, chapter, verse):
    text = KJV.get(chapter, {}).get(verse)
    if not text:
        return -1
    have = {stem(w) for w in re.findall(r"[A-Za-z]+", text)}
    q = [stem(w) for w in re.findall(r"[A-Za-z]+", lemma) if w.lower() not in STOP]
    if not q:
        return 0
    return sum(1 for w in q if w in have) / len(q)


def best_verse(n, lemma, chapter, prev):
    s = str(n)
    options = {n}
    for i, ch in enumerate(s):
        for alt in CONFUSE.get(ch, ""):
            options.add(int(s[:i] + alt + s[i + 1 :]))
    if len(s) == 2:
        options.update({int(s[0]), int(s[1])})
    options = {v for v in options if v > prev and v in KJV.get(chapter, {})}
    if not options:
        return n, None
    scored = sorted(((lemma_score(lemma, chapter, v), -abs(v - prev - 1), v) for v in options), reverse=True)
    here = lemma_score(lemma, chapter, n) if n in options else -1
    top = scored[0]
    if n in options and (here >= top[0] or top[0] <= 0):
        return n, here  # its words agree, or no verse's words do: the printed number stands
    return top[2], top[0]


def known(c):
    return bool(c) and (c in FREQ or c.lower() in FREQ)


def lines():
    """Body lines in order: (page, index, x, kind, text, hyph)."""
    out = []
    for n in sorted(PAGES):
        whole = f"{BEDE}/pages/{n}.txt"
        if os.path.exists(whole):
            # A page read by eye: one line per printed line; ">" marks an indent, "<" an outdent, "#" a heading.
            with open(whole) as f:
                for i, raw in enumerate(f.read().splitlines()):
                    if not raw.strip():
                        continue
                    kind = {"#": "heading", ">": "indent", "<": "outdent"}.get(raw[0], "line")
                    text = raw[1:].strip() if kind != "line" else raw.strip()
                    out.append({"page": n, "i": i, "kind": kind, "text": text, "hyph": text.endswith("-")})
            continue
        body = [ln for ln in PAGES[n] if ln["zone"] == "body"]
        if not body:
            continue
        # The page may lie a little askew: the margin is a line through the starts of most lines,
        # fitted again without those far from it (the verse numbers out, the lemmas in).
        pts = [(ln["y"], ln["x"]) for ln in body]
        a0, b0 = statistics.median(x for _, x in pts), 0.0
        for _ in range(4):
            keep = [(y, x) for y, x in pts if abs(x - (a0 + b0 * y)) < 30] or pts
            if len(keep) >= 3:
                my = statistics.mean(y for y, _ in keep); mx = statistics.mean(x for _, x in keep)
                vy = sum((y - my) ** 2 for y, _ in keep)
                b0 = sum((y - my) * (x - mx) for y, x in keep) / vy if vy else 0.0
                a0 = mx - b0 * my
        margin_at = lambda y: a0 + b0 * y
        # The margin is the most common start; a page of mostly indents is rare, so take the most common
        # of the starts within 120px of the leftmost common one.
        for li, ln in enumerate(PAGES[n]):
            if ln["zone"] != "body":
                continue
            ws = []
            for wi, w in enumerate(ln["words"]):
                fixed = FIXES.get(f"{n}:{li}:{wi}")
                word = fixed if fixed is not None else w["w"]
                if word:
                    ws.append(word)
            text = " ".join(ws)
            if not text.strip():
                continue  # a line whose every word was a mark, or was taken off by eye
            up = text.upper()
            if re.match(r"^(ON )?CHAPTER\b|^BOOK THE\b", up.replace("  ", " ").strip(" .")):
                kind = "heading"
            elif ln["x"] < margin_at(ln["y"]) - 40:
                kind = "outdent"
            elif ln["x"] > margin_at(ln["y"]) + 40:
                kind = "indent"
            else:
                kind = "line"
            idx = [wi for wi, w in enumerate(ln["words"]) if (FIXES.get(f"{n}:{li}:{wi}") if f"{n}:{li}:{wi}" in FIXES else w["w"])]
            last_i = idx[-1] if idx else None
            last = ln["words"][last_i] if last_i is not None else None
            fixed = FIXES.get(f"{n}:{li}:{last_i}") if last_i is not None else None
            if fixed is not None:
                hyph, join = fixed.endswith("-"), None
                if hyph:
                    text = text[:-1]  # the stem, its hyphen judged at the join
                    text += "-"
            else:
                hyph, join = bool(last and last.get("hyph")), (last.get("joinwith") if last else None)
            out.append({"page": n, "i": li, "kind": kind, "text": text, "hyph": hyph, "join": join})
    return out


def paragraphs(ls):
    paras = []
    prev_page = None
    for ln in ls:
        if prev_page in GAPS and ln["page"] != prev_page:
            if paras and not GAPS[prev_page].get("complete_before"):
                paras[-1]["cut"] = True  # ran into the missing pages (its last line is full: it goes on)
            paras.append({"kind": "gap", "text": "", "pages": [prev_page], "hyph": False, "join": None, "after": GAPS[prev_page]})
            if ln["kind"] == "line":
                ln = dict(ln, kind="cutstart")  # runs out of the missing pages
        prev_page = ln["page"]
        start = ln["kind"] in ("heading", "outdent", "indent", "cutstart") or not paras or paras[-1]["kind"] in ("heading", "gap")
        if paras and paras[-1].get("hyph") and ln["kind"] != "heading" and paras[-1]["kind"] not in ("heading", "gap"):
            start = False
        if start:
            paras.append({"kind": ln["kind"], "text": ln["text"], "pages": [ln["page"]], "hyph": ln["hyph"], "join": ln.get("join")})
            continue
        p = paras[-1]
        if p["hyph"]:
            head, _, rest = ln["text"].partition(" ")
            stem = p["text"].rstrip("-—–")
            stem_word = re.findall(r"[A-Za-z’]+$", stem)
            first = re.match(r"^[A-Za-z’]+", head)
            joined = (stem_word[0] if stem_word else "") + (first.group(0) if first else "")
            how = p.get("join")
            if stem_word and "-" in re.findall(r"[A-Za-z’-]+$", stem)[0].rstrip("-"):
                how = "hyphen"  # hundred-and- / forty-fourth
            elif how is None or how == "doubt":
                hyphened = (stem_word[0] if stem_word else "") + "-" + (first.group(0) if first else "")
                how = "hyphen" if (hyphened in FREQ or hyphened.lower() in FREQ) and not known(joined) else "solid"
            p["text"] = (stem + head if how != "hyphen" else stem + "-" + head) + (" " + rest if rest else "")
        else:
            p["text"] += " " + ln["text"]
        p["hyph"], p["join"] = ln["hyph"], ln.get("join")
        if ln["page"] not in p["pages"]:
            p["pages"].append(ln["page"])
    return paras


def roman(s):
    s = s.upper().replace("L", "I") if False else s.upper()
    total, prev = 0, 0
    for ch in reversed(s):
        v = ROMAN.get(ch, 0)
        total = total - v if v < prev else total + v
        prev = max(prev, v)
    return total


def quotes(text):
    """The quotes of one paragraph, set by where they stand: the scan often reads an opening double
    quote as a single one, and a footnote's mark as a closing one. A single opening quote outside any
    double one opens a double; a single closing one closes what is open, or, closing nothing, is a
    footnote's mark (unless it ends a plural's possessive)."""
    out, dbl, sgl = [], False, False
    for word in text.split(" "):
        m = re.match(r"^([“‘(\[]*)(.*?)([”’.,;:!?)\]]*)$", word)
        lead, core, trail = m.group(1), m.group(2), m.group(3)
        lead = re.sub(r"[“‘]{2,}", "“", lead)
        if "‘" in lead:
            sgl = True
        if "“" in lead:
            dbl = True
        new_trail = ""
        for ch in trail:
            if ch == "’":
                if sgl:
                    sgl = False
                elif core.endswith("s"):
                    pass  # the Apostles’
                else:
                    ch = ""  # a footnote's mark
            elif ch == "”":
                if sgl and dbl:
                    sgl = False  # a single and a double closing together, the single lost
                    new_trail += "’"
                dbl = False
            new_trail += ch
        out.append(lead + core + new_trail)
    return " ".join(out)


def marks(text):
    """Specks and footnote marks the scan reads as stops: a footnote's mark read as "!" before a stop
    or a closing quote, or as "?" before a comma; two stops together (the first is the print's,
    checked by eye where it was not); a stop after "the", "of" and the like, before a small letter."""
    text = re.sub(r"(?<=[A-Za-z])!(?=[.,;:”’])", "", text)
    text = re.sub(r"(?<=[A-Za-z])\?(?=[,;])", "", text)
    text = re.sub(r"([.,;:])[.,;:]+", r"\1", text)
    text = re.sub(r"\b(a|an|the|of|to|and|in)\.(?=\s+[a-z])", r"\1", text)
    # A lemma (a word or two of the verse, small letters, then a stop) opens a paragraph of its own,
    # even where the scan did not show its indent.
    text = re.sub(r"([.?!][”’]?) ((?:[a-z][a-z’-]*)(?: [a-z][a-z’-]*){0,3}\. (?=[A-Z“]))", r"\1\n\n\2", text)
    return text


def main():
    paras = paragraphs(lines())
    for p in paras:
        p["text"] = marks(quotes(p["text"]))
    chapter, verse = 0, 0
    notes = []
    problems = []
    for p in paras:
        t = p["text"].strip()
        if p["kind"] == "gap":
            if p["after"].get("chapter_after"):
                chapter, verse = p["after"]["chapter_after"], 0
            gap_at = len(notes)
            problems.append(f"gap after scan page {p['pages'][0]}: notes before and after it are kept to their whole paragraphs")
            continue
        if p.get("cut") or p["kind"] == "cutstart":
            problems.append(f"cut by a gap, left out (p. {p['pages'][0]}): {t[:50]!r} ... {t[-40:]!r}")
            mv = re.match(r"^(?:[Vv]\.?\s*)?(\d{1,2})\s*[.,]\s+(.*)$", t)
            if p.get("cut") and mv and int(mv.group(1)) > verse:
                verse = int(mv.group(1))
                notes.append({"chapter": chapter, "verse": verse, "paras": [], "pages": list(p["pages"]), "partial": True})
                continue
            if p["kind"] == "cutstart" and notes:
                notes[-1]["partial"] = True
            elif notes:
                notes[-1]["partial"] = True
            if p.get("cut") and re.match(r"^(?:[Vv]\.?\s*)?\d{1,2}\s*\.\s", t):
                # The cut paragraph opened a verse: that verse's note has nothing whole.
                pass
            continue
        if p["kind"] == "heading":
            if "CHAPTER" in t.upper():
                chapter += 1
                verse = 0
                got = re.search(r"CHAPTER\s+([IVXLl1]+)", t.upper().replace("1", "I"))
                if not got or roman(got.group(1).replace("L", "I") if got.group(1).endswith("L") and chapter % 5 != 0 else got.group(1)) != chapter:
                    problems.append(f"heading {t!r} counted as chapter {chapter} (p. {p['pages'][0]})")
            continue
        if chapter == 0:
            continue
        m = re.match(r"^(?:[Vv]\.?\s*)?([0-9OIlS]{1,2})\s*[.,]\s+(.*)$", t) if p["kind"] == "outdent" or re.match(r"^[Vv]\.?\s*\d", t) else None
        if not m and verse == 0 and re.match(r"^[Vv]\.\s+[A-Z]", t):
            m = re.match(r"^[Vv]\.()\s+(.*)$", t)
        if m:
            digits = m.group(1).replace("O", "0").replace("I", "1").replace("l", "1").replace("S", "5") or "1"
            n = int(digits)
            lemma = m.group(2).split(".")[0]
            v, score = best_verse(n, lemma, chapter, verse)
            if v != n:
                problems.append(f"verse read {n}, placed {chapter}:{v} by its words ({lemma!r}, p. {p['pages'][0]})")
            elif v > verse + 6 or v <= verse:
                problems.append(f"{chapter}:{v} after {chapter}:{verse} (p. {p['pages'][0]}): {t[:60]!r}")
            verse = v
            notes.append({"chapter": chapter, "verse": verse, "paras": [m.group(2)], "pages": list(p["pages"]), "lemma": lemma, "score": score})
            continue
        if not notes or notes[-1]["chapter"] != chapter:
            problems.append(f"text before the first verse of chapter {chapter} (p. {p['pages'][0]}): {t[:60]!r}")
            continue
        notes[-1]["paras"].append(t)
        for pg in p["pages"]:
            if pg not in notes[-1]["pages"]:
                notes[-1]["pages"].append(pg)
    # A paragraph that ends without a stop goes on in the next one: the break was a line that only
    # looked indented (a quotation's opening mark, a line of verse).
    for n in notes:
        merged = []
        for para in n["paras"]:
            if merged and not re.search(r"[.?!][”’)]*$", merged[-1].strip()):
                merged[-1] = merged[-1].rstrip() + " " + para.lstrip()
            else:
                merged.append(para)
        n["paras"] = merged
    with open(f"{BEDE}/text.json", "w") as f:
        json.dump(notes, f, ensure_ascii=False, indent=0)
    print(f"chapters {chapter}, notes {len(notes)}")
    per = collections.Counter(n["chapter"] for n in notes)
    print(" ".join(f"{c}:{per[c]}" for c in sorted(per)))
    for pr in problems:
        print("  !", pr)


main()

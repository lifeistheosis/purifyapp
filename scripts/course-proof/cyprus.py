#!/usr/bin/env python3
# Reads the Church of Cyprus's yearly directives ("Τυπικαί Διατάξεις Ἱερῶν Ἀκολουθιῶν", the Holy Metropolis of Paphos,
# impaphou.org/typikai-diataxeis/, whose robots.txt allows it) as text, and prints what the Greek order of readings is
# proved against: labels and references only, never the book's own words.
#
#   weeks    for each week after a Sunday, the series its weekday readings are taken from, as the book's line
#            "Ἀναγνώσματα καθημερινῶν" names them ("ΙΔ΄ Ἑβδομάδος Ἐπιστολῶν" and "ΙΔ΄ Ἑβδομάδος Ματθαίου")
#   sundays  for each Sunday, its Apostle and its Gospel, each by the name the book gives it and its reference
#
# Usage: pdftotext -layout typiko-2023.pdf typiko-2023.txt, then
#        python3 -I scripts/course-proof/cyprus.py 2023:typiko-2023.txt [...] > data/calendar/course-proof-cyprus.json
import datetime
import json
import re
import sys
import unicodedata

WEEKDAY = {"ΔΕΥΤΕΡΑ": 0, "ΤΡΙΤΗ": 1, "ΤΕΤΑΡΤΗ": 2, "ΠΕΜΠΤΗ": 3, "ΠΑΡΑΣΚΕΥΗ": 4, "ΣΑΒΒΑΤΟΝ": 5, "ΚΥΡΙΑΚΗ": 6}
DAY_LINE = re.compile(r"^(\d{1,2})\.\s+(ΚΥΡΙΑΚΗ|ΔΕΥΤΕΡΑ|ΤΡΙΤΗ|ΤΕΤΑΡΤΗ|ΠΕΜΠΤΗ|ΠΑΡΑΣΚΕΥΗ|ΣΑΒΒΑΤΟΝ)\b")


def plain(s: str) -> str:
    """Upper case, no accents or breathings, the numeral sign as ', every space and hyphen gone."""
    s = s.replace("\u00ad", "")
    for mark in ("\u0374", "\u00b4", "\u02b9", "\u2019", "\u02bc", "\u0384", "'"):
        s = s.replace(mark, "'")
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = s.upper().replace("Ϛ", "ΣΤ")
    return re.sub(r"[\s\-‐–]+", "", s)


NUM = {"Α": 1, "Β": 2, "Γ": 3, "Δ": 4, "Ε": 5, "Ζ": 7, "Η": 8, "Θ": 9, "Ι": 10, "Κ": 20, "Λ": 30, "Μ": 40}


def numeral(s: str) -> int | None:
    """A Greek numeral, upper case without its sign: ΙΔ 14, ΚΣΤ 26, ΛΓ 33."""
    total, i = 0, 0
    while i < len(s):
        if s.startswith("ΣΤ", i):
            total += 6
            i += 2
        elif s[i] in NUM:
            total += NUM[s[i]]
            i += 1
        else:
            return None
    return total or None


def days_of(path: str, year: int):
    """Each day's entry with its date: the book runs through the year in order, a day by its number and weekday."""
    lines = open(path, encoding="utf-8", errors="ignore").read().split("\n")
    entries, current, date = [], None, datetime.date(year, 1, 1) - datetime.timedelta(days=1)
    for line in lines:
        m = DAY_LINE.match(line.replace("\u00ad", ""))
        if m:
            n, wd = int(m.group(1)), WEEKDAY[m.group(2)]
            # The next date with this day of the month and this weekday, within six weeks.
            probe = date + datetime.timedelta(days=1)
            for _ in range(45):
                if probe.day == n and probe.weekday() == wd:
                    break
                probe += datetime.timedelta(days=1)
            else:
                probe = None
            if probe is not None and probe.year == year:
                date = probe
                current = {"date": date.isoformat(), "weekday": wd, "text": [line]}
                entries.append(current)
                continue
        if current is not None:
            current["text"].append(line)
    return entries


SERIES = r"(ΕΠΙΣΤΟΛΩΝ|ΠΡΑΞΕΩΝ)"
BOOKS = r"(ΜΑΤΘΑΙΟΥ|ΛΟΥΚΑ|ΙΩΑΝΝΟΥ|ΜΑΡΚΟΥ)"
# A numeral stands right after one of these words, so "ΚΑΙΙ'" is "and 10th", never 41.
BEFORE = r"(?:ΣΕΙΡΑΣ|ΚΑΙ|ΑΠΟΣΤΟΛΟΙ|ΕΥΑΓΓΕΛΙΑ)"
WEEK = r"([ΑΒΓΔΕΖΗΘΙΚΛΜΣΤ]{1,4})'ΕΒΔ(?:ΟΜΑΔΟΣ)?\.?"


def week_line(flat: str):
    """The weekday series a Sunday's entry names for the week after it."""
    at = flat.find("ΑΝΑΓΝΩΣΜΑΤΑΚΑΘΗΜΕΡΙΝΩΝ:")
    if at < 0:
        return None
    s = flat[at + len("ΑΝΑΓΝΩΣΜΑΤΑΚΑΘΗΜΕΡΙΝΩΝ:"):][:160]
    out = {"raw": s}
    ap = re.search(BEFORE + WEEK + SERIES, s)
    ev = re.search(BEFORE + WEEK + BOOKS, s)
    if ap:
        out["apostoloi"] = f"{numeral(ap.group(1))} {ap.group(2)}"
    if ev:
        out["evangelia"] = f"{numeral(ev.group(1))} {ev.group(2)}"
    elif "ΑΠΟΚΡΕΩ" in s:
        out["evangelia"] = "ΑΠΟΚΡΕΩ"
    return out


def plain_spaced(s: str) -> str:
    """As plain(), but with the spaces and the dashes of a reference kept."""
    s = s.replace("\u00ad", "")
    for mark in ("\u0374", "\u00b4", "\u02b9", "\u2019", "\u02bc", "\u0384", "'"):
        s = s.replace(mark, "'")
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = s.upper().replace("Ϛ", "ΣΤ")
    s = re.sub(r"[‐–—]", "-", s)
    return re.sub(r"\s+", " ", s)


REF = re.compile(r"\(([^()]{2,90}?\d[^()]{0,60})\)")


def reading(text: str, key: str):
    """A Sunday's Apostle or Gospel: the name the book gives it, and its reference in brackets."""
    at = text.find(key)
    if at < 0:
        return None
    s = text[at + len(key):][:420]
    ref = REF.search(s)
    cut = min([i for i in (s.find("·"), s.find("\u0387"), s.find("«")) if i >= 0] or [60])
    return {"label": s[:cut].strip(" .:")[:80], "ref": ref.group(1).strip() if ref else None}


def main():
    weeks, sundays = [], []
    for arg in sys.argv[1:]:
        y, path = arg.split(":", 1)
        for e in days_of(path, int(y)):
            if e["weekday"] != 6:
                continue
            raw = "\n".join(e["text"])
            flat = plain(raw)
            w = week_line(flat)
            if w and ("apostoloi" in w or "evangelia" in w):
                monday = (datetime.date.fromisoformat(e["date"]) + datetime.timedelta(days=1)).isoformat()
                weeks.append({"monday": monday, **{k: v for k, v in w.items() if k != "raw"}})
            # Readings of the Liturgy: the label and the reference, without accents, as the book spells them.
            spaced = plain_spaced(raw)
            # The Liturgy's own, past the Matins Gospel the entry names first.
            liturgy = spaced.find("ΘΕΙΑ ΛΕΙΤΟΥΡΓΙΑ")
            if liturgy >= 0:
                spaced = spaced[liturgy:]
            ap = reading(spaced, "ΑΠΟΣΤΟΛΟΣ:")
            ev = reading(spaced, "ΕΥΑΓΓΕΛΙΟΝ:")
            if ap or ev:
                sundays.append({"date": e["date"], "apostolos": ap, "evangelion": ev})
    json.dump({"weeks": weeks, "sundays": sundays}, sys.stdout, ensure_ascii=False, indent=0)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()

"""
The Orthodox Church of the Czech Lands and Slovakia's yearly book (the "Velký pravoslavný kalendář", Old calendar),
read for the daily course: every reading each day prints, the day's own and its saints' alike, as references the
course can be checked against (lib/calendar/course.ts).

The book is a page a week, a row a day: the civil date ("20.") at the left with the weekday ("Po") and the Julian
date below it, and the day's readings in the right-hand column, printed just above the row's date line (or on it, or
just below it on a Saturday or Sunday). Its text layer spells the Czech letters in an old encoding (Ø for Ř, è for č),
and the 2027 edition puts each reading's section number in brackets ("Mat [16] 6,1–13"). A reading belongs to the row
whose date line is nearest to it on the page; the book begins on 14 January (1 January, Julian).

  python3 -I scripts/course-proof/czech.py <book.pdf> <year> <out.json>

Run it with -I on a downloaded book (untrusted input). References only, nothing of the book's words.
"""
import datetime as dt
import html
import json
import re
import subprocess
import sys

BOOKS = {
    "Mat": "Matthew", "Mar": "Mark", "Luk": "Luke", "Jan": "John", "Jn": "John", "Skut": "Acts",
    "Øím": "Romans", "Řím": "Romans", "1.Kor": "1 Corinthians", "1 Kor": "1 Corinthians", "2.Kor": "2 Corinthians",
    "2 Kor": "2 Corinthians", "Gal": "Galatians", "Galat": "Galatians", "Efez": "Ephesians", "Filip": "Philippians",
    "Kol": "Colossians", "1.Sol": "1 Thessalonians", "2.Sol": "2 Thessalonians", "1.Tim": "1 Timothy",
    "1 Tim": "1 Timothy", "2.Tim": "2 Timothy", "2 Tim": "2 Timothy", "Tit": "Titus", "Flm": "Philemon",
    # Hebrews is "Žid", whose Ž the text layer drops.
    "id": "Hebrews", "Žid": "Hebrews", "Jak": "James", "1.Petr": "1 Peter", "2.Petr": "2 Peter", "1.J": "1 John",
    "2.J": "2 John", "3.J": "3 John", "Jud": "Jude",
    "Gen": "Genesis", "Exod": "Exodus", "Pøísl": "Proverbs", "Přísl": "Proverbs", "Job": "Job", "Joel": "Joel",
    "Zach": "Zechariah", "Ezech": "Ezekiel",
}
NAMES = "|".join(sorted((re.escape(k) for k in BOOKS), key=len, reverse=True))
# Book, an optional section number, chapter,verse, and where it ends: a verse, or another chapter's verse.
REF = re.compile(r"(?<![A-Za-zÀ-ž.])(" + NAMES + r")\s*(?:\[[^\]]*\]\s*)?(\d+),\s*(\d+)(?:\s*[–-]\s*(\d+)(?:,\s*(\d+))?)?")
# A pericope in pieces goes on after a semicolon or "a" (and): "Mat 8,18–22; 28– 9,1", "Efez 5,5 a 8 –19",
# "1.Petr 1,1–2; 10–12; 2,6–10". A piece with a comma names its own chapter.
MORE = re.compile(r"\s*(?:;|\ba\b)\s*(?:\[[^\]]*\]\s*)?(\d+)(?:,\s*(\d+))?\s*[–-]\s*(\d+)(?:,\s*(\d+))?")
WEEKDAY = {"Po", "Út", "St", "Èt", "Čt", "Pá", "So", "Ne"}


def references(line, m):
    """The reference a match begins, and the further pieces of the same pericope after it."""
    book, chapter, verse, to, to_verse = m.group(1), m.group(2), m.group(3), m.group(4), m.group(5)
    end = f"-{to}:{to_verse}" if to_verse else (f"-{to}" if to else "")
    refs = [f"{BOOKS[book]} {int(chapter)}:{int(verse)}{end}"]
    at, current = m.end(), int(to) if to_verse else int(chapter)
    while (piece := MORE.match(line, at)) and not REF.match(line, at + len(piece.group(0)) - len(piece.group(0).lstrip())):
        a, b, c, e = piece.groups()
        first = (int(a), int(b)) if b else (current, int(a))
        last = f"-{int(c)}:{int(e)}" if e else f"-{int(c)}"
        refs.append(f"{BOOKS[book]} {first[0]}:{first[1]}{last}")
        current = int(c) if e else first[0]
        at = piece.end()
    return refs


def read(pdf, year):
    text = subprocess.run(["pdftotext", "-bbox", pdf, "-"], capture_output=True, text=True, check=True).stdout
    rows, found = [], []
    for page, body in enumerate(text.split("<page ")[1:], start=1):
        lines = {}
        for x, y, word in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="[\d.]+" yMax="[\d.]+">(.*?)</word>', body):
            lines.setdefault(round(float(y)), []).append((float(x), html.unescape(word)))
        weekday_lines = {y for y, words in lines.items() if any(x < 45 and w in WEEKDAY for x, w in words)}
        for y, words in lines.items():
            for x, w in words:
                if 80 < x < 100 and re.fullmatch(r"\d{1,2}\.", w) and any(abs(y - z) <= 4 for z in weekday_lines):
                    rows.append((page, y, int(w[:-1])))
            # "2. Kor 1,8–11" as "2.Kor 1,8–11".
            line = re.sub(r"\b([123])\. (?=[A-ZØŘŽ])", r"\1.", " ".join(w for _, w in sorted(words)))
            for m in REF.finditer(line):
                found.extend((page, y, ref) for ref in references(line, m))
    rows.sort()
    day, dated = dt.date(year, 1, 14), []
    for page, y, number in rows:
        while day.day != number:
            day += dt.timedelta(days=1)
        dated.append((page, y, day.isoformat()))
        day += dt.timedelta(days=1)
    days = {}
    for page, y, ref in found:
        near = [(abs(y - ry), d) for p, ry, d in dated if p == page]
        if near:
            days.setdefault(min(near)[1], []).append(ref)
    return days


if __name__ == "__main__":
    pdf, year, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    days = read(pdf, year)
    with open(out, "w", encoding="utf-8") as f:
        json.dump(days, f, ensure_ascii=False, indent=0)
    print(f"{len(days)} days, {min(days)} to {max(days)}")

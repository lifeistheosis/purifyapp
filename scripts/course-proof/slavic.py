"""
A Slavic Church's yearly book, read for the daily course: each day's own Epistle and Gospel, and the saints' apart.
The books print a reading as "Мк., 16 зач., ІV, 10 – 23." (the book, its section, the chapter in Roman numerals, the
verses), the day's own first or after "Літ. –", a saint's after its name and a colon, the Matins Gospel after
"Ран. –". This module turns those into references the course can be checked against (lib/calendar/course.ts).

  python3 -I scripts/course-proof/slavic.py <book.txt from pdftotext -layout> <first date YYYY-MM-DD> <out.json>

Run it with -I on text from a downloaded book (untrusted input). References only, nothing of the books' words.
"""
import json, re, sys, datetime as dt

BOOKS = {
    # Ukrainian, Russian and Serbian spellings of the New Testament's books.
    "Мф": "Matthew", "Мт": "Matthew", "Мк": "Mark", "Лк": "Luke", "Ін": "John", "Ин": "John", "Јн": "John",
    "Діян": "Acts", "Деян": "Acts", "Дап": "Acts", "Рим": "Romans", "1 Кор": "1 Corinthians", "2 Кор": "2 Corinthians",
    "Кор": None, "Гал": "Galatians", "Еф": "Ephesians", "Флп": "Philippians", "Кол": "Colossians",
    "1 Сол": "1 Thessalonians", "2 Сол": "2 Thessalonians", "1 Фес": "1 Thessalonians", "2 Фес": "2 Thessalonians",
    "1 Тим": "1 Timothy", "2 Тим": "2 Timothy", "Тит": "Titus", "Флм": "Philemon", "Євр": "Hebrews", "Евр": "Hebrews",
    "Як": "James", "Иак": "James", "1 Пет": "1 Peter", "2 Пет": "2 Peter", "1 Ін": "1 John", "2 Ін": "2 John",
    "3 Ін": "3 John", "Іуд": "Jude", "Иуд": "Jude",
}
ROMAN = {"I": 1, "V": 5, "X": 10, "L": 50}
WEEKDAYS = {"понеділок": 0, "вівторок": 1, "середа": 2, "четвер": 3, "п’ятниця": 4, "п'ятниця": 4, "субота": 5, "неділя": 6}

def roman(s):
    s = s.replace("І", "I").replace("Х", "X").replace("Ⅰ", "I").upper()
    total, prev = 0, 0
    for ch in reversed(s):
        v = ROMAN.get(ch)
        if v is None: return None
        total = total - v if v < prev else total + v
        prev = max(prev, v)
    return total or None

REF = re.compile(r"((?:[123] )?[А-ЯІЇЄҐ][а-яіїєґ’']{0,7})\.,\s*(\d+)\s*зач\.(?:\s*\([^)]*\))?,\s*([IVXLІХ]+)\s*,\s*(\d+)(?:\s*[–-]\s*(?:([IVXLІХ]+)\s*,\s*)?(\d+))?")
MARK = re.compile(r"(Ран\.\s*[–-]|Літ\.\s*[–-]|Веч\.\s*[–-]|(?<![А-ЯІЇЄҐа-яіїєґ])[А-ЯІЇЄҐ][а-яіїєґ’'\.]{1,24}(?:\s[а-яіїєґА-ЯІЇЄҐ’'\.]{1,24}){0,3}:)")

BOOK_AT = re.compile(r"^((?:[123] )?[А-ЯІЇЄҐ][а-яіїєґ’']{0,7})\.,\s*\d+\s*зач\.")
LABEL_AT = re.compile(r"^[А-ЯІЇЄҐ][^:]{1,40}:\s*(?:[123] )?[А-ЯІЇЄҐ][а-яіїєґ’']{0,7}\.,\s*\d+\s*зач\.")

def parse(ref_match):
    book = BOOKS.get(ref_match.group(1))
    ch = roman(ref_match.group(3)); v = int(ref_match.group(4))
    ch2 = roman(ref_match.group(5)) if ref_match.group(5) else ch
    v2 = int(ref_match.group(6)) if ref_match.group(6) else v
    if not book or not ch or not ch2: return None
    return f"{book} {ch}:{v}" + (f"-{ch2}:{v2}" if ch2 != ch else f"-{v2}" if v2 != v else "")

def refs_of(lines):
    """The day's own references and the saints', line by line: a line that starts with a book is the day's own, as is
    one after "Літ. –"; one that starts with a name and a colon is a saint's; the Matins Gospel ("Ран. –") is left."""
    own, saints = [], []
    for raw in lines:
        line = raw.strip()
        if "зач." not in line or line.startswith(("Ран.", "Веч.")): continue
        if line.startswith("Літ.") or BOOK_AT.match(line): into = own
        elif LABEL_AT.match(line): into = saints
        else: continue
        for m in REF.finditer(line):
            r = parse(m)
            if r: into.append(r)
    return own, saints

def days_of(text, first):
    lines = text.splitlines()
    heads = []
    for i, raw in enumerate(lines):
        # A day's number alone on its line, with its month after it ("1     СІЧНЯ,"), or at the head of the day's
        # first line of saints ("    1      ОБРІЗАННЯ ГОСПОДНЄ. ...").
        m = re.fullmatch(r"\s*(\d{1,2})(?:\s+[А-ЯІЇЄҐ’']{4,},?)?\s*", raw) or re.match(r"^\s{0,8}(\d{1,2})\s{2,}\S", raw)
        if not m: continue
        num = m.group(1)
        # The weekday stands alone on one of the next few lines, or at the start of one (the layout can push it a
        # line or two down, or set it in the margin beside the saints).
        for j in range(i, min(i + 4, len(lines))):
            w = lines[j].strip()
            token = w.split()[0] if w.split() else ""
            if j > i and w in WEEKDAYS:
                heads.append((i, int(num), WEEKDAYS[w]))
                break
            if j > i and token in WEEKDAYS and re.match(r"^\S", lines[j]):
                heads.append((i, int(num), WEEKDAYS[token]))
                break
    days = []
    d = first
    for n, (i, day, wd) in enumerate(heads):
        # The next date with this day and weekday, at most a few days on (a day the book leaves out); a head that is
        # not one (a page's number over a weekday, a table) is passed over and named.
        nxt = d
        for _ in range(4):
            if nxt.day == day and nxt.weekday() == wd: break
            nxt += dt.timedelta(1)
        else:
            print(f"passed over: head {n} at line {i} ({day}, weekday {wd}) after {d}", file=sys.stderr)
            continue
        d = nxt
        end = heads[n + 1][0] if n + 1 < len(heads) else len(lines)
        days.append((d, lines[i + 1:end]))
        d += dt.timedelta(1)
    return days

if __name__ == "__main__":
    text = open(sys.argv[1], encoding="utf-8").read()
    first = dt.date.fromisoformat(sys.argv[2])
    out = []
    for d, body in days_of(text, first):
        own, saints = refs_of(body)
        out.append({"date": d.isoformat(), "own": own, "saints": saints})
    json.dump(out, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print(len(out), "days", out[0]["date"], "to", out[-1]["date"], "with own readings:", sum(1 for o in out if o["own"]))

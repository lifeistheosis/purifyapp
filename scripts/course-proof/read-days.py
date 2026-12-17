"""
Turns a Church's gathered day lines (scripts/course-proof/collect-days.mjs) into references the daily course can be
checked against (lib/calendar/course.ts): Finland's (fi), Estonia's (ee), the Bulgarian Patriarchate's (bg), the
Georgian Church's as orthodoxy.ge gives it (ge), a Serbian publisher's (rs) and the Macedonian Church's Sundays (mk).
Each prints a reading its own way:

  fi  "Ef. 4:25–32;"  "Luuk. 3:19–22;"            ee  "Ef 1:22-2:3; Lk 3:19-22"
  bg  "ап. 2 Кор. 6:16-18, 7:1 (с. 185), лит. ев. Лк 6:31-36"
  ge  "ებრ. 7: 1-6 (დას. 315). ლკ. 20: 9-18 (დას. 100)."
  rs  "Друга Посланица Светог Апостола Павла Тимотеју, зачало 299 (4,9-22)"  "Јеванђеље Лука, зачало 99. (20,1-8)"
  mk  "Евангелие: Лука 5:1,5:11"  "Апостол: 2. Кор. 11:31,11:32;12:1,12:9" (each piece its first and last verse)

  python3 -I scripts/course-proof/read-days.py <fi|ee|bg|ge|rs|mk> <collected.jsonl> <out.json>

Run it with -I on gathered pages (untrusted input). References only.
"""
import json
import re
import sys

NT = ["Matthew", "Mark", "Luke", "John", "Acts", "Romans", "1 Corinthians", "2 Corinthians", "Galatians", "Ephesians",
      "Philippians", "Colossians", "1 Thessalonians", "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus", "Philemon",
      "Hebrews", "James", "1 Peter", "2 Peter", "1 John", "2 John", "3 John", "Jude"]

BOOKS = {
    "fi": dict(zip(["Matt.", "Mark.", "Luuk.", "Joh.", "Ap. t.", "Room.", "1. Kor.", "2. Kor.", "Gal.", "Ef.", "Fil.",
                    "Kol.", "1. Tess.", "2. Tess.", "1. Tim.", "2. Tim.", "Tiit.", "Filem.", "Hepr.", "Jaak.", "1. Piet.",
                    "2. Piet.", "1. Joh.", "2. Joh.", "3. Joh.", "Juud."], NT))
    | {"Apt.": "Acts", "Ap.t.": "Acts", "1. Moos.": "Genesis", "Sananl.": "Proverbs", "Jes.": "Isaiah",
       "Hes.": "Ezekiel", "Joel": "Joel", "Sak.": "Zechariah", "Sak": "Zechariah", "2. Moos.": "Exodus"}
    # Its pages print some books without the dot after the number or with a colon or comma for the dot, Titus short,
    # and Hebrews once as "Herp.".
    | {"1. Piet:": "1 Peter", "2. Piet:": "2 Peter", "Joh,": "John", "1 Kor.": "1 Corinthians", "2 Kor.": "2 Corinthians", "1 Tess.": "1 Thessalonians",
       "2 Tess.": "2 Thessalonians", "1 Tim.": "1 Timothy", "1 Tim": "1 Timothy", "2 Tim.": "2 Timothy",
       "1 Piet.": "1 Peter", "2 Piet.": "2 Peter", "1 Joh.": "1 John", "Tit.": "Titus", "Filemon": "Philemon",
       "Herp.": "Hebrews"},
    "ee": dict(zip(["Mt", "Mk", "Lk", "Jh", "Ap", "Rm", "1Kr", "2Kr", "Gl", "Ef", "Fl", "Kl", "1Ts", "2Ts", "1Tm",
                    "2Tm", "Tt", "Fm", "Hb", "Jk", "1Pt", "2Pt", "1Jh", "2Jh", "3Jh", "Jd"], NT))
    | {"1Ms": "Genesis", "Õp": "Proverbs", "Js": "Isaiah", "Hs": "Ezekiel", "Jl": "Joel", "Sk": "Zechariah",
       "2Ms": "Exodus", "Rom": "Romans", "Gal": "Galatians", "Kol": "Colossians", "Fil": "Philippians"},
    "bg": dict(zip(["Мт", "Мк", "Лк", "Ин", "Деян.", "Рим.", "1 Кор.", "2 Кор.", "Гал.", "Еф.", "Фил.", "Кол.", "1 Сол.",
                    "2 Сол.", "1 Тим.", "2 Тим.", "Тит.", "Филим.", "Евр.", "Як.", "1 Петр.", "2 Петр.", "1 Ин.",
                    "2 Ин.", "3 Ин.", "Иуд."], NT))
    | {"Мат.": "Matthew", "Мф": "Matthew", "Марк.": "Mark", "Лук.": "Luke", "Йн": "John", "Иоан.": "John",
       "Деян": "Acts", "Рим": "Romans", "1Кор.": "1 Corinthians", "2Кор.": "2 Corinthians", "Ефес.": "Ephesians",
       "Филип.": "Philippians", "Евр": "Hebrews", "Яков.": "James", "1 Пет.": "1 Peter", "2 Пет.": "2 Peter",
       "Битие": "Genesis", "Притч.": "Proverbs", "Ис.": "Isaiah", "1Кор.": "1 Corinthians", "1 Кор": "1 Corinthians",
       "2 Кор": "2 Corinthians", "2Тим.": "2 Timothy", "2 Тим": "2 Timothy", "1Тим.": "1 Timothy",
       "1 Тим": "1 Timothy", "Лк.": "Luke", "Ин.": "John", "1 Йоан.": "1 John", "Иак.": "James", "Тит": "Titus",
       "ЕВр.": "Hebrews", "Гал": "Galatians", "Мат": "Matthew"},
    "ge": dict(zip(["მთ.", "მკ.", "ლკ.", "ინ.", "საქ.", "რომ.", "1 კორ.", "2 კორ.", "გალ.", "ეფ.", "ფლპ.", "კოლ.",
                    "1 თეს.", "2 თეს.", "1 ტიმ.", "2 ტიმ.", "ტიტ.", "ფლმ.", "ებრ.", "იაკ.", "1 პეტ.", "2 პეტ.",
                    "1 ინ.", "2 ინ.", "3 ინ.", "იუდ."], NT))
    | {"საქმ.": "Acts", "დაბ.": "Genesis", "იგავ.": "Proverbs", "ეს.": "Isaiah", "ეზეკ.": "Ezekiel", "იოელ.": "Joel"},
}
# Serbian heads name the book in words: a Gospel by its writer, an epistle by its people or person.
SERBIAN = [
    (r"Јуде", "Jude"), (r"Јакова", "James"), (r"Прва.*Петра", "1 Peter"), (r"Друга.*Петра", "2 Peter"),
    (r"Прва.*Јована Богослова", "1 John"), (r"Друга.*Јована Богослова", "2 John"), (r"Трећа.*Јована Богослова", "3 John"),
    (r"Јеванђеље\s+Мат|од Матеја", "Matthew"), (r"Јеванђеље\s+Мар|од Марка", "Mark"),
    (r"Јеванђеље\s+Лук|од Луке", "Luke"), (r"Јеванђеље\s+Јов|од Јована", "John"), (r"Дела", "Acts"),
    (r"Римљан", "Romans"), (r"Прва.*Коринћан", "1 Corinthians"), (r"Друга.*Коринћан", "2 Corinthians"),
    (r"Галат", "Galatians"), (r"Ефес", "Ephesians"), (r"Филипља", "Philippians"), (r"Колошан", "Colossians"),
    (r"Прва.*Солуњан", "1 Thessalonians"), (r"Друга.*Солуњан", "2 Thessalonians"), (r"Прва.*Тимотеј", "1 Timothy"),
    (r"Друга.*Тимотеј", "2 Timothy"), (r"Титу", "Titus"), (r"Филимон", "Philemon"), (r"Јевреј", "Hebrews"),
]


ONE_CHAPTER = {"Philemon", "2 John", "3 John", "Jude"}


def pieces(book, text, sep=":"):
    """A reference's pieces after its book: "4:25–32", "6:16-18, 7:1", "1:22-2:3", "7: 1-6", or with a comma between
    chapter and verse (the Serbian heads' "(4,9-22)")."""
    refs, chapter = [], None
    for m in re.finditer(rf"(\d+)\s*{sep}\s*(\d+)(?:\s*[-–]\s*(\d+)(?:\s*{sep}\s*(\d+))?)?|(?<=,)\s*(\d+)\s*[-–]\s*(\d+)(?!\s*{sep})", text):
        if m.group(1):
            chapter = int(m.group(1))
            end = (f"-{int(m.group(3))}:{int(m.group(4))}" if m.group(4) else f"-{int(m.group(3))}") if m.group(3) else ""
            refs.append(f"{book} {chapter}:{int(m.group(2))}{end}")
            if m.group(4):
                chapter = int(m.group(3))
        elif chapter is not None:
            refs.append(f"{book} {chapter}:{int(m.group(5))}-{int(m.group(6))}")
    return refs


MACEDONIAN = dict(zip(["Мат.", "Марко", "Лука", "Јован", "Дела", "Рим.", "1. Кор.", "2. Кор.", "Гал.", "Ефес.",
                       "Филип.", "Кол.", "1. Сол.", "2. Сол.", "1. Тим.", "2. Тим.", "Тит.", "Евр.", "Јак.", "1. Пет.",
                       "2. Пет."], ["Matthew", "Mark", "Luke", "John", "Acts", "Romans", "1 Corinthians",
                                    "2 Corinthians", "Galatians", "Ephesians", "Philippians", "Colossians",
                                    "1 Thessalonians", "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus", "Hebrews",
                                    "James", "1 Peter", "2 Peter"]))


def references(site, line):
    if site == "mk":
        m = re.match(r"^(?:Евангелие|Апостол):\s*(.+?)\s*(\d+:\d+.*)$", line)
        if not m or m.group(1) not in MACEDONIAN:
            return []
        book, refs = MACEDONIAN[m.group(1)], []
        for piece in m.group(2).split(";"):
            p = re.match(r"\s*(\d+):(\d+)\s*,\s*(\d+):(\d+)", piece)
            if p:
                a, b, c, d = map(int, p.groups())
                refs.append(f"{book} {a}:{b}-" + (f"{d}" if a == c else f"{c}:{d}"))
        return refs
    if site == "rs":
        m = re.search(r"\((\d+\s*,\s*\d+[^)]*)\)", line)
        book = next((b for pattern, b in SERBIAN if re.search(pattern, line)), None)
        return pieces(book, m.group(1), ",") if book and m and "зачало" in line else []
    if site == "ee":
        # Its pages print a chapter's colon as a full stop now and then ("Hb 4.1-13").
        line = re.sub(r"(?<=\d)\.(?=\d)", ":", line)
    books = BOOKS[site]
    names = "|".join(sorted((re.escape(k) for k in books), key=len, reverse=True))
    found = list(re.finditer(r"(?<![\w.])(" + names + r")\s*(?=\d)", line))
    refs = []
    for i, m in enumerate(found):
        stop = found[i + 1].start() if i + 1 < len(found) else len(line)
        # A page number in brackets ("(с. 185)") or a section's ("(დას. 315)") is not a verse.
        text = re.sub(r"\([^)]*\)", " ", line[m.end():stop])
        # A book of one chapter is printed by its verses alone ("3. Joh. 1–15").
        if books[m.group(1)] in ONE_CHAPTER and not re.match(r"\s*\d+\s*" + re.escape(":"), text):
            text = "1:" + text.lstrip()
        refs.extend(pieces(books[m.group(1)], text.split(";")[0] if site in ("fi",) else text))
    return refs


if __name__ == "__main__":
    site, src, out = sys.argv[1], sys.argv[2], sys.argv[3]
    days = {}
    for raw in open(src, encoding="utf-8"):
        page = json.loads(raw)
        for day in page["days"]:
            refs = [r for line in day["refs"] for r in references(site, line)]
            if refs:
                days[day["date"]] = refs
    with open(out, "w", encoding="utf-8") as f:
        json.dump(dict(sorted(days.items())), f, ensure_ascii=False, indent=0)
    print(f"{len(days)} days" + (f", {min(days)} to {max(days)}" if days else ""))

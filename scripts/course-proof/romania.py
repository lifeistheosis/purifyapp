"""
The Romanian Orthodox Church's calendar (doxologia.ro, the Archdiocese of Iași; gathered by collect-days.mjs ro), read
for the daily course: every reading each day names, as references the course can be checked against
(lib/calendar/course.ts). It prints a day's Apostle and Gospel as "Ap. Coloseni 2, 8-12" and "Ev. Luca 2, 20-21;
40-52": the book in Romanian, the chapter, a comma, the verses, and further pieces after a semicolon (a piece with a
comma names its own chapter: "II Corinteni 2, 14-17; 3, 1-3"). The Old Testament lessons are "Par.".

  python3 -I scripts/course-proof/romania.py <collected.jsonl> <out.json>

Run it with -I on gathered pages (untrusted input). References only.
"""
import json
import re
import sys

BOOKS = {
    "Matei": "Matthew", "Marcu": "Mark", "Luca": "Luke", "Ioan": "John", "Fapte": "Acts",
    "Faptele Apostolilor": "Acts", "Romani": "Romans", "I Corinteni": "1 Corinthians", "II Corinteni": "2 Corinthians",
    "Galateni": "Galatians", "Efeseni": "Ephesians", "Filipeni": "Philippians", "Coloseni": "Colossians",
    "I Tesaloniceni": "1 Thessalonians", "II Tesaloniceni": "2 Thessalonians", "I Timotei": "1 Timothy",
    "II Timotei": "2 Timothy", "Tit": "Titus", "Filimon": "Philemon", "Evrei": "Hebrews", "Iacob": "James",
    "Iacov": "James", "I Petru": "1 Peter", "II Petru": "2 Peter", "I Ioan": "1 John", "II Ioan": "2 John",
    "III Ioan": "3 John", "Iuda": "Jude", "Facere": "Genesis", "Facerea": "Genesis", "Pilde": "Proverbs",
    "Proverbe": "Proverbs", "Isaia": "Isaiah", "Ieșire": "Exodus", "Iesire": "Exodus", "Iezechiel": "Ezekiel",
    "Ioil": "Joel", "Zaharia": "Zechariah", "Iov": "Job",
}
NAMES = "|".join(sorted((re.escape(k) for k in BOOKS), key=len, reverse=True))
LINE = re.compile(r"^(?:Ap|Ev|Par)\.\s+(" + NAMES + r")\s+(\d+),\s*(.+)$")


def references(line):
    """Each piece of a reading: within a semicolon's piece a comma after the first number names verses of that chapter
    ("Marcu 15, 20, 22, 25, 33-41", "Luca 14, 1, 12-15"); a piece without one goes on in the same chapter."""
    m = LINE.match(line.strip())
    if not m:
        return []
    book, chapter = BOOKS[m.group(1)], int(m.group(2))
    refs = []
    for i, part in enumerate(m.group(3).split(";")):
        numbers = [p.strip() for p in part.split(",")]
        if i > 0 and len(numbers) > 1 and re.fullmatch(r"\d+", numbers[0]):
            chapter, numbers = int(numbers[0]), numbers[1:]
        for piece in numbers:
            p = re.match(r"^(\d+)(?:\s*[-–]\s*(\d+))?", piece)
            if not p:
                return refs
            refs.append(f"{book} {chapter}:{int(p.group(1))}" + (f"-{int(p.group(2))}" if p.group(2) else ""))
    return refs


if __name__ == "__main__":
    src, out = sys.argv[1], sys.argv[2]
    days = {}
    for raw in open(src, encoding="utf-8"):
        page = json.loads(raw)
        for day in page["days"]:
            refs = [r for line in day["refs"] for r in references(line)]
            if refs:
                days[day["date"]] = refs
    with open(out, "w", encoding="utf-8") as f:
        json.dump(dict(sorted(days.items())), f, ensure_ascii=False, indent=0)
    print(f"{len(days)} days, {min(days)} to {max(days)}")

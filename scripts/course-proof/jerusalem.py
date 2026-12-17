"""
The Patriarchate of Jerusalem's yearly calendar (its 2025 edition, jerusalem-patriarchate.info), read for the daily
course: its Sunday table ("ΚΥΡΙΑΚΟΔΡΟΜΙΟΝ"), each row a Sunday by its Julian date with its Apostle and Gospel, as
civil dates (13 days later) and references (lib/calendar/course.ts). Its weekdays are not printed.

  python3 -I scripts/course-proof/jerusalem.py <calendar.txt from pdftotext -layout> <out.json>

Run it with -I on text from a downloaded calendar (untrusted input). References only.
"""
import re, sys, json, datetime
t = open(sys.argv[1], encoding='utf-8').read()
start = t.index('ΚΥΡΙΑΚΟΔΡΟΜΙΟΝ ΕΤΟΥΣ 2025')
seg = t[start:start + 20000]
G = {'Μτ.': 'Matthew', 'Μρ.': 'Mark', 'Μκ.': 'Mark', 'Λκ.': 'Luke', 'Ἰω.': 'John'}
A = {'Τίτ.': 'Titus', 'Ἐφ.': 'Ephesians', 'Β’ Κορ.': '2 Corinthians', 'Α’ Κορ.': '1 Corinthians', 'Ἑβρ.': 'Hebrews',
     'Β’ Τιμ.': '2 Timothy', 'Α’ Τιμ.': '1 Timothy', 'Ρωμ.': 'Romans', 'Γαλ.': 'Galatians', 'Φιλιπ.': 'Philippians',
     'Φιλ.': 'Philippians', 'Κολ.': 'Colossians', 'Α’ Θεσ.': '1 Thessalonians', 'Β’ Θεσ.': '2 Thessalonians',
     'Πράξ.': 'Acts', 'Ἰακ.': 'James', 'Α’ Πέτρ.': '1 Peter', 'Β’ Πέτρ.': '2 Peter'}
books = {**A, **G}
names = '|'.join(sorted(map(re.escape, books), key=len, reverse=True))
ref = re.compile(r'(' + names + r')\s*(\d+),\s*(\d+)(?:-(\d+))?')
day = datetime.date(2025, 1, 6)  # Julian 6 January, the first row
out = {}
first = True
for line in seg.splitlines():
    m = re.match(r'^\s*(\d{1,2})\s+\S', line)
    refs = [f"{books[r.group(1)]} {r.group(2)}:{r.group(3)}" + (f"-{r.group(4)}" if r.group(4) else "") for r in ref.finditer(line)]
    if not m or not refs:
        continue
    n = int(m.group(1))
    if not first:
        for k in range(1, 6):
            if (day + datetime.timedelta(days=7 * k)).day == n:
                day = day + datetime.timedelta(days=7 * k); break
        else:
            print('mismatch', day, n, line.strip()[:60], file=sys.stderr); continue
    first = False
    civil = day + datetime.timedelta(days=13)
    out[civil.isoformat()] = refs
json.dump({'days': out}, open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
print(len(out), min(out), max(out))

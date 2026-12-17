// Writes the daily course's proof files from what the two collectors gathered, references only:
//   data/calendar/course-proof-oca.json      the OCA's daily readings (the New calendar), by civil date
//   data/calendar/course-proof-russian.json  azbyka.ru's, the Russian Church's on the Old calendar, by civil date,
//                                            its books named in English and its verses as the Synodal Bible counts them
// lib/calendar/__tests__/courseProof.test.ts holds Purify's course to them (lib/calendar/course.ts).
// Usage: node scripts/course-proof/build.mjs <oca.jsonl> <azbyka.jsonl> [...more azbyka.jsonl]
import fs from "node:fs";
import path from "node:path";

const [ocaFile, ...azFiles] = process.argv.slice(2);
if (!ocaFile || azFiles.length === 0) throw new Error("usage: build.mjs <oca.jsonl> <azbyka.jsonl>...");
const OUT = path.join(process.cwd(), "data/calendar");
const lines = (f) => fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));

const oca = {};
for (const { date, status, refs } of lines(ocaFile)) if (status === 200 && refs.length > 0) oca[date] = refs;

// The Russian Bible's books as azbyka.ru shortens them.
const RU = {
  "Мф": "Matthew", "Мк": "Mark", "Лк": "Luke", "Ин": "John", "Деян": "Acts", "Иак": "James", "1Пет": "1 Peter", "2Пет": "2 Peter",
  "1Ин": "1 John", "2Ин": "2 John", "3Ин": "3 John", "Иуд": "Jude", "Рим": "Romans", "1Кор": "1 Corinthians", "2Кор": "2 Corinthians",
  "Гал": "Galatians", "Еф": "Ephesians", "Флп": "Philippians", "Кол": "Colossians", "1Сол": "1 Thessalonians", "2Сол": "2 Thessalonians",
  "1Фес": "1 Thessalonians", "2Фес": "2 Thessalonians", "1Тим": "1 Timothy", "2Тим": "2 Timothy", "Тит": "Titus", "Флм": "Philemon", "Евр": "Hebrews",
  "Быт": "Genesis", "Исх": "Exodus", "Лев": "Leviticus", "Чис": "Numbers", "Втор": "Deuteronomy", "Нав": "Joshua", "Суд": "Judges",
  "Иов": "Job", "Притч": "Proverbs", "Ис": "Isaiah", "Иер": "Jeremiah", "Иез": "Ezekiel", "Дан": "Daniel", "Иоил": "Joel", "Зах": "Zechariah",
  "Соф": "Zephaniah", "Мих": "Micah", "Прем": "Wisdom of Solomon", "Вар": "Baruch", "Мал": "Malachi", "Ион": "Jonah", "Иона": "Jonah",
};
const russian = {};
const unknown = new Set();
for (const file of azFiles) {
  for (const { date, status, line } of lines(file)) {
    if (status !== 200 || !line || line === "-") continue;
    const refs = [];
    for (const m of line.matchAll(/([123]?[А-ЯЁ][а-яё]+)\.\s?(\d+:\d+(?:\s?[–-]\s?\d+(?::\d+)?)?(?:,\s?\d+(?::\d+)?(?:\s?[–-]\s?\d+(?::\d+)?)?)*)/g)) {
      const book = RU[m[1]];
      if (!book) { unknown.add(m[1]); continue; }
      const ref = `${book} ${m[2].replace(/\s+/g, "").replace(/–/g, "-").replace(/,/g, ", ")}`;
      if (!refs.includes(ref)) refs.push(ref);
    }
    if (refs.length > 0) russian[date] = refs;
  }
}
if (unknown.size > 0) throw new Error(`books not in the map: ${[...unknown].join(" ")}`);

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(OUT, "course-proof-oca.json"), JSON.stringify({
  _comment: "The OCA's daily readings for the days Purify's daily course is proved against beyond data/calendar/official-readings.json (lib/calendar/__tests__/courseProof.test.ts). References only, every reading the day's page lists (its saints' and feasts' too), in the page's order.",
  _source: `oca.org/readings/daily/<year>/<month>/<day>, gathered by scripts/course-proof/collect-oca.mjs at its robots.txt's pace; written ${today} by scripts/course-proof/build.mjs.`,
  days: sorted(oca),
}, null, 0).replace(/\],"/g, '],\n"').replace('"days":{', '"days":{\n') + "\n");
fs.writeFileSync(path.join(OUT, "course-proof-russian.json"), JSON.stringify({
  _comment: "The Russian Church's daily readings on the Old calendar, by civil date, for proving Purify's daily course on that calendar (lib/calendar/__tests__/courseProof.test.ts). References only, every reading the day's page names, its books in English and its verses as the Synodal Bible counts them, which now and then begins a passage a verse or two from the King James Version's count.",
  _source: `azbyka.ru/days/<date>, its "Чтения Священного Писания" line, gathered by scripts/course-proof/collect-azbyka.mjs a page every ten seconds; written ${today} by scripts/course-proof/build.mjs.`,
  days: sorted(russian),
}, null, 0).replace(/\],"/g, '],\n"').replace('"days":{', '"days":{\n') + "\n");
console.log(`oca ${Object.keys(oca).length} days, russian ${Object.keys(russian).length} days`);

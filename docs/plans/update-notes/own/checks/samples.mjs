// The made-up reader's own pages: four gatherings and a journal, so the Florilegium, the journal and the users' Vault can be
// photographed as they stand after some months. Every line of a Father and every verse is read from our own library, word for
// word; the names of the gatherings and the notes are plain sample words.
import fs from "node:fs";
import path from "node:path";
import { TREE } from "../../system/checks/lib.mjs";

const json = (f) => JSON.parse(fs.readFileSync(path.join(TREE, f), "utf8"));
const DAY = 86_400_000;

/** The passage of a theology topic that begins with these words. */
function father(topic, begins) {
  let hit = null;
  const walk = (o) => {
    if (hit || !o || typeof o !== "object") return;
    if (!Array.isArray(o) && o.saintSlug && typeof o.text === "string" && o.text.startsWith(begins)) hit = o;
    else Object.values(o).forEach(walk);
  };
  walk(json(`data/theology/${topic}.json`));
  if (!hit) throw new Error(`no passage in ${topic} begins "${begins}"`);
  return { kind: "father", text: hit.text, author: hit.author, saintSlug: hit.saintSlug, work: hit.work, href: `/theology/${topic}` };
}
function verse(book, bookName, chapter, n) {
  const c = json(`data/bible/${book}/${chapter}.json`);
  const v = (c.verses ?? c).find((x) => (x.n ?? x.verse ?? x.number) === n);
  return { kind: "scripture", text: v.text ?? v.t, reference: `${bookName} ${chapter}:${n}`, book, chapter, verse: n };
}

export function gatherings(now = Date.parse("2026-12-30T09:20:00-05:00")) {
  let n = 0;
  const line = (item, days, note) => ({ id: `line-${++n}`, addedAt: now - days * DAY, ...item, ...(note ? { note } : {}) });
  const book = (id, title, days, items, description) => ({ id, title, ...(description ? { description } : {}), createdAt: now - days * DAY, updatedAt: items[0]?.addedAt ?? now, items });
  return [
    book("g-mercy", "Before confession", 40, [
      line(father("repentance-and-confession", "Now no one can repent"), 1, "Read this on the way in."),
      line(verse("psalms", "Psalm", 50, 10), 3),
      line(father("repentance-and-confession", "The sixth is that by repentance"), 9),
      line(father("repentance-and-confession", "When, then, you take away"), 12),
    ]),
    book("g-word", "The Word became flesh", 60, [
      line(father("theosis", "Therefore He was not man"), 5),
      line(verse("john", "John", 1, 14), 6, "The verse our priest keeps coming back to."),
      line(father("theosis", "and ye are in Me"), 8),
    ]),
    book("g-mother", "The Mother of God", 75, [
      line(father("the-theotokos", "Moreover we proclaim"), 20),
      line(verse("luke", "Luke", 1, 46), 21),
    ]),
    book("g-priest", "On the priesthood", 90, [line(father("the-priesthood", "Wherefore the consecrated priest"), 30)]),
  ];
}
if (process.argv[1]?.endsWith("samples.mjs")) console.log(JSON.stringify(gatherings(), null, 1));

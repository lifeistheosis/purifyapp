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
/** Some months of a journal, as the phone keeps them: its pages, the notes on verses, and a reading plan with a day just read. */
export function journal(now = Date.parse("2027-01-02T09:20:00-05:00")) {
  let n = 0;
  const at = (days, hour, minute = 0) => {
    const d = new Date(now - days * DAY);
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), hour + 5, minute)).toISOString();
  };
  const page = (days, hour, kind, body, more = {}) => {
    const when = at(days, hour, (n * 7) % 60);
    n += 1;
    return { id: `10000000-0000-4000-8000-${String(n).padStart(12, "0")}`, kind, body, createdAt: when, updatedAt: when, ...more };
  };
  const pages = [
    page(0, 7, "prayer", "# Before the day\n\nLord, bless the work of my hands today, and keep my tongue from anger. Remember my mother on the road."),
    page(1, 21, "reflection", "# The first page of the year\n\n[[notebook Nativity 2026]]\n[[cover john-chrysostom.v2.jpg]]\n\nWe stayed after the Liturgy and sang together until the candles were low. I want to keep this evening. Father said the year belongs to God before it belongs to us, and I have thought of it all the way home.\n\n[[verse john 1:14]]"),
    page(4, 20, "question", "That I would be less afraid to be seen praying.", {
      prompt: { key: "john:4:0", text: "What do you thirst for, and where have you looked for it?" },
      source: { type: "plan-day", planId: "john", day: 3, label: "Day 4: John 4" },
    }),
    page(8, 9, "reflection", "# Christmas morning\n\n[[notebook Nativity 2026]]\n\nSnow on the church steps, and the children louder than the bells. Christ is born."),
    page(18, 22, "prayer", "For Nicholas, who starts again on Monday. Give him patience, and friends who pray.", {}),
    page(39, 6, "reflection", "# Fasting, the second week\n\nIt is easier to keep from meat than from judging.\n\n- [x] Call my brother\n- [ ] Give away the coat"),
    page(75, 19, "reflection", "# An evening in the garden\n\n[[cover nektarios-of-aegina.v2.jpg]]\n\nRead aloud to my daughter until she slept, and then went on reading for myself."),
  ];
  const note = (days, hour, text) => JSON.stringify({ note: text, noteAt: at(days, hour) });
  return {
    "purify:journal": JSON.stringify(pages),
    "purify:bible:john:1:14": note(6, 8, "The verse our priest keeps coming back to."),
    "purify:bible:psalms:50:10": note(31, 21, "A clean heart is asked for, not made by trying."),
    "purify:plans": JSON.stringify({ john: { startedOn: "2026-12-27", done: { 0: "2026-12-27", 1: "2026-12-28", 2: "2026-12-29", 3: "2026-12-30", 4: "2026-12-31", 5: "2027-01-01" } } }),
  };
}
if (process.argv[1]?.endsWith("samples.mjs")) console.log(JSON.stringify(gatherings(), null, 1));

import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { DICTIONARY } from "@/lib/dictionary/terms";
import en from "@/lib/i18n/messages/en.json";
import { answerTo } from "@/lib/search/answer";
import { buildSearchCorpus } from "@/lib/search/buildCorpus";
import { CALLED, KNOWN_PLACES } from "@/lib/search/called";
import { mergeIndex, prepare, withDefinitions, type SearchRow, type TheologyEntry } from "@/lib/search/engine";
import { bookSlugsIn, referenceItems, referencesIn } from "@/lib/search/references";
import { buildTheologySearch } from "@/lib/theology/searchIndex";

// What people call things (N18, lib/search/called.ts). The words a newcomer
// has are not the Church's: until January 2027 half of a hundred everyday ones
// gave nothing, or something else. Each is asked here of the whole list, as
// the box itself asks it.

const MESSAGES = en as Record<string, string>;
const t = (key: string, values: Record<string, string | number> = {}) =>
  Object.entries(values).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, String(v)), MESSAGES[key] ?? key);
const tn = (key: string, n: number, values: Record<string, string | number> = {}) => t(`${key}.${n === 1 ? "one" : "other"}`, { count: n, ...values });

let rows: SearchRow[] = [];
let library: Parameters<typeof answerTo>[0];

beforeAll(async () => {
  rows = withDefinitions(mergeIndex(await buildSearchCorpus(), (await buildTheologySearch()) as TheologyEntry[]), DICTIONARY);
  library = { rows, prepared: prepare(rows) } as typeof library;
}, 60_000);

function ask(words: string) {
  const turn = { door: "all", kind: null } as const;
  return answerTo(library, { words, turn }, { lead: referenceItems(words, t, tn), boost: bookSlugsIn(words, t).map((slug) => `book-${slug}`) });
}
const first = (words: string) => ask(words).rows[0]?.label ?? "nothing";

describe("what people call things", () => {
  it("gives its words to rows that are there", () => {
    const there = new Set(rows.map((row) => row.id));
    expect(Object.keys(CALLED).filter((id) => !there.has(id))).toEqual([]);
  });

  it.each([
    // Prayers.
    ["our father", "The Lord's Prayer"],
    ["pater noster", "The Lord's Prayer"],
    ["o heavenly king", "The Trisagion Prayers"],
    ["glory be", "The Trisagion Prayers"],
    ["for the sick", "Intercessory prayers"],
    ["grace before meals", "Before meals"],
    ["bedtime prayer", "Before sleep"],
    ["prayer for the dead", "Prayers for the departed"],
    ["rosary", "Prayer rope"],
    // The year.
    ["easter", "Pascha"],
    ["easter sunday", "Pascha"],
    ["good friday", "Holy Week"],
    ["palm sunday", "Holy Week"],
    ["christmas", "Nativity"],
    ["advent", "The Nativity Fast"],
    ["epiphany", "Theophany"],
    ["assumption", "Dormition"],
    // The mysteries.
    ["marriage", "Mysteries"],
    ["wedding", "Mysteries"],
    ["communion", "Eucharist"],
    ["christening", "Baptism"],
    ["confirmation", "Chrismation"],
    ["last rites", "Holy Unction"],
    ["mass", "Divine Liturgy"],
    // A newcomer's questions.
    ["what is orthodoxy", "Start here"],
    ["how to become orthodox", "Start here"],
    ["purgatory", "Prayer for the Departed"],
    ["what is purgatory", "Prayer for the Departed"],
    ["protestant", "On sola scriptura"],
    ["hell", "The Resurrection of the Dead and the Last Judgment"],
    ["heaven", "The Resurrection of the Dead and the Last Judgment"],
    ["incense", "Your first Liturgy"],
    ["how do i fast", "The Fast"],
    ["why do orthodox pray to saints", "On praying to the saints"],
    ["who was st basil", "St. Basil the Great"],
    // Places of Scripture.
    ["ten commandments", "Exodus 20:1–17"],
    ["the beatitudes", "Matthew 5:3–12"],
    ["parable of the prodigal son", "Luke 15:11–32"],
    ["love is patient", "1 Corinthians 13"],
    // Our Old Testament is the Septuagint, whose psalms are numbered so.
    ["the lord is my shepherd", "Psalm 22:1–6"],
    // The account.
    ["my account", "Your account"],
    ["delete my account", "Your account"],
    ["how do i delete my account", "Your account"],
    ["log out", "Your account"],
    ["cancel subscription", "Your account"],
    ["change password", "Security"],
    ["feedback", "FAQ"],
    ["donate", "Support Purify"],
    ["gospel of the day", "Today"],
  ])("%s opens %s", (words, label) => {
    // The first, or second to a plan or a page that has the very words.
    expect(ask(words).rows.slice(0, 3).map((row) => row.label)).toContain(label);
    expect(ask(words).how, words).not.toBe("near");
  });

  it("puts the thing itself first", () => {
    for (const [words, label] of [
      ["our father", "The Lord's Prayer"],
      ["easter", "Pascha"],
      ["marriage", "Mysteries"],
      ["hell", "The Resurrection of the Dead and the Last Judgment"],
      ["why do orthodox pray to saints", "On praying to the saints"],
      ["the lord is my shepherd", "Psalm 22:1–6"],
      ["gospel of the day", "Today"],
      ["saint of the day", "Today"],
    ]) expect(first(words), words).toBe(label);
  });

  it("says that nothing was found, and never answers about another word", () => {
    for (const words of ["divorce", "football", "gold medal"]) expect(ask(words).how, words).toBe("nothing");
    expect(ask("purgatry")).toMatchObject({ how: "near", near: "purgatory" });
    expect(ask("what is purgatry").how).toBe("near");
  });

  it("knows each place of Scripture by verses that our Bible has", () => {
    const wrong: string[] = [];
    for (const [at] of KNOWN_PLACES) {
      const ref = referencesIn(at)[0];
      if (!ref) {
        wrong.push(`${at}: no reference`);
        continue;
      }
      const file = path.join("data/bible", ref.book.slug, `${ref.chapter}.json`);
      const verses = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")).verses as { n: number }[]).map((v) => v.n) : [];
      const asked = ref.kind === "range" ? [ref.verseFrom, ref.verseTo] : ref.kind === "verse" ? [ref.verse] : [1];
      if (!asked.every((n) => verses.includes(n))) wrong.push(`${at}: ${verses.length} verses`);
    }
    expect(wrong).toEqual([]);
    // One name is one place.
    const names = KNOWN_PLACES.flatMap(([, ...said]) => said.map((name) => name.toLowerCase()));
    expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
  });

  it("knows a place while its last word is being written, and shows that place alone", () => {
    expect(ask("good samar").rows[0].label).toBe("Luke 10:25–37");
    expect(ask("lord is my shepherd").rows.filter((row) => row.id.startsWith("ref-"))).toHaveLength(1);
  });
});

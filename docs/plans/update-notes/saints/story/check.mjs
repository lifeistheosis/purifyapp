// Holds a saint's story to the books it quotes, before a person checks it and after each mend:
//   node docs/plans/update-notes/saints/story/check.mjs [--write] [<slug> ...]   (every story in this folder without one)
//
// 1. Each quotation on a card stands letter by letter in the book its "cite" names, and ends as the book does. A cut is
//    shown by three dots, so a full stop that is not the book's own is found.
// 2. Each quotation in the paper's table "Where each fact stands" stands at the place it names: "Life 10: ...",
//    "Malachi 1:2: ...". A name is a book of the Bible, or one of the paper's own list ("- **Life**: ... `data/...json`").
//    A church's page is held too where it is saved (OCA=<folder with all-MM-DD.html, and troparia-MM-DD.html for its
//    hymns>); else its words are named as unread.
// 3. The form: one to ten cards, 45 words at most, a scene from the shelf and only once, the minutes by the app's own
//    measure, every explained word on its card, and the same words in the paper and in the file the app takes.
// 4. The first line is short enough for its place on Today. The last card leaves words in quotation marks that can stand
//    alone, and says whose they are where they are not his own and not Scripture ("by"). Each of the three doors opens a
//    page that is there, says its minutes right, and stands so in the paper.
// 5. --write writes the paper's "The words" from that file, with the app's own line under each quotation.
//
// A story without a fault, and read by one who did not write it, goes into the app with `node scripts/stories.mjs <slug>`.
//
// It cannot see whether a fact is true, whose words they are, or whether a cut changes the sense: a person does that.

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const HERE = import.meta.dirname;
const ROOT = join(HERE, "../../../../..");
process.chdir(ROOT);
await import(join(ROOT, "scripts/lib/register-alias.mjs"));
const { shownCite } = await import("@/lib/citations/shown");
const { getBook } = await import("@/lib/bible/books");
const { SAINTS } = await import("@/lib/saints/saints");
const { readingMinutes } = await import("@/lib/bible/readability");

const SHELVES = [join(HERE, "../../system/today/scenes"), join(HERE, "scenes"), join(ROOT, "public/covers/scenes")];
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const plain = (s) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();
const words = (s) => s.split(/\s+/).filter((w) => w && w !== "...").length;
const books = new Map(json(join(ROOT, "data/bible/books.json")).map((b) => [b.name, b.slug]));

const verses = (book, chapter, from, to = from) =>
  json(join(ROOT, `data/bible/${book}/${chapter}.json`)).verses.filter((v) => v.n >= from && v.n <= to).map((v) => v.text).join(" ");
const source = (c) =>
  c.kind === "scripture"
    ? verses(c.book, c.chapter, c.from, c.to)
    : json(join(ROOT, `data/saints/${c.saint}/${c.work}.json`)).sections.find((s) => s.n === c.section).paragraphs.slice(c.paragraph, (c.through ?? c.paragraph) + 1).join(" ");

/** The app's own line under a quotation, in English (components/citations/SourceLine.tsx). */
function lineOf(c) {
  const s = shownCite(c);
  if (!s) return null;
  if (s.kind === "scripture") return `${getBook(s.book).name} ${s.reference}, ${s.translation === "kjv" ? "King James Version" : "Brenton's Septuagint"}`;
  return [s.author, s.work, s.place, s.mark, s.edition].filter(Boolean).join(", ");
}

/** Where these words stand in a book, as whole words, or -1. */
function find(text, part, from = 0) {
  const letter = (c) => /[\p{L}\p{N}]/u.test(c ?? "");
  for (let at = text.indexOf(part, from); at >= 0; at = text.indexOf(part, at + 1)) {
    const end = at + part.length;
    if (!(letter(part[0]) && letter(text[at - 1])) && !(letter(part.at(-1)) && letter(text[end]))) return at;
  }
  return -1;
}

/** What is wrong with a quotation against its book, or null. */
function wrong(quote, book, whole = true) {
  const text = plain(book);
  const parts = plain(quote).split(/\s*\.\.\.\s*/);
  const cut = parts.at(-1) === "";
  let from = 0;
  for (const part of parts.filter(Boolean)) {
    const at = find(text, part, from);
    if (at < 0) return `not so in the book: "${part}"`;
    from = at + part.length;
  }
  // “Not far,” says he: the book closes its own quotation after the comma too.
  const closed = /,$/.test(parts.at(-1)) && /^['"]/.test(text.slice(from));
  return !whole || cut || closed || /[.?!]$/.test(parts.at(-1)) ? null : "its end is cut, and no dots say so";
}

/** A day's page of the Orthodox Church in America, where it is saved, as plain text: its lives, or its hymns. */
function churchPage(day, what) {
  const file = process.env.OCA && join(process.env.OCA, `${what === "troparia" ? "troparia" : "all"}-${day}.html`);
  if (!file || !existsSync(file)) return null;
  const signs = { amp: "&", quot: '"', nbsp: " ", lt: "<", gt: ">", ldquo: '"', rdquo: '"', lsquo: "'", rsquo: "'", mdash: "—", ndash: "–" };
  return readFileSync(file, "utf8").replace(/<\/?(?:a|b|em|i|span|strong|sup)\b[^>]*>/g, "").replace(/<[^>]+>/g, " ").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&(\w+);/g, (m, n) => signs[n] ?? m);
}

/** The paper's own list of sources: a name, and what the tool can read of it. */
function sourcesOf(paper) {
  const list = new Map();
  for (const [, name, rest] of paper.matchAll(/^- \*\*([^*]+)\*\*(.*)$/gm)) {
    const file = /`(data\/[^`]+\.json)`/.exec(rest)?.[1];
    const day = /oca\.org\/saints\/(all-lives|lives|troparia)\/\d{4}\/(\d\d)\/(\d\d)/.exec(rest);
    if (file) {
      const all = json(join(ROOT, file)).sections;
      list.set(name, (place) => {
        if (!place) return all.flatMap((s) => s.paragraphs).join(" ");
        // A numbered chapter runs on to the next number: what stands between belongs to it.
        const list = all.flatMap((s) => s.paragraphs);
        const from = list.findIndex((p) => p.startsWith(`${place}. `));
        const to = list.findIndex((p, i) => i > from && /^\d+\. /.test(p));
        const own = from < 0 ? [] : list.slice(from, to < 0 ? undefined : to);
        return (own.length ? own : (all.find((s) => String(s.n) === place)?.paragraphs ?? [])).join(" ");
      });
    } else if (day) list.set(name, () => churchPage(`${day[2]}-${day[3]}`, day[1]));
    else list.set(name, () => null);
  }
  return list;
}

const terms = new Set(json(join(ROOT, "data/dictionary/terms.json")).terms.map((t) => t.id));
/** What is wrong with a door, or null: it opens a page that is there, at the place it names, in the minutes it says. */
function wrongDoor({ label, href }) {
  const [path, at] = href.split("#");
  const [, room, first, second] = path.split("/");
  const minutes = /, (\d+) min$/.exec(label)?.[1];
  if (path === "/dictionary") return terms.has(at) ? null : "no such word";
  if (room === "bible") {
    const chapter = join(ROOT, `data/bible/${first}/${second}.json`);
    if (!existsSync(chapter)) return "no such chapter";
    // The reader's page names each verse so (components/bible/VerseRow.tsx).
    return !at || json(chapter).verses.some((v) => `v${v.n}` === at) ? null : "no such verse in it";
  }
  if (room === "prayers") return existsSync(join(ROOT, `data/prayers/rules/${first}.json`)) ? null : "no such prayer";
  if (room !== "saints") return "a page this tool does not know";
  const saint = SAINTS.find((x) => x.slug === first);
  if (!saint) return "no such saint";
  if (!second) {
    if (/^Read (his|her|their) life/.test(label) && !saint.life?.length) return "the page tells no life yet";
    return minutes && Number(minutes) !== readingMinutes(saint.life.join(" ")) ? `it takes ${readingMinutes(saint.life.join(" "))} min` : null;
  }
  if (!existsSync(join(ROOT, `data/saints/${first}/${second}.json`))) return "no such work";
  const [, n, i] = /^p-(\d+)-(\d+)$/.exec(at ?? "") ?? [];
  return !at || json(join(ROOT, `data/saints/${first}/${second}.json`)).sections.find((x) => x.n === Number(n))?.paragraphs[Number(i)] ? null : "no such place in it";
}

const written = (cards) =>
  cards
    .map((c, i) =>
      [
        `> **${i + 1}${c.title ? ` · ${c.title}` : ""}**`,
        ...(c.day ? [`> ${c.day}`] : []),
        `> ${c.text}`,
        ...(c.gloss ? [`> *${c.gloss}*`] : []),
        ...(c.cite ? [`> <sub>${lineOf(c.cite) ?? "NO SUCH PLACE"}</sub>`] : []),
        ...(c.by ? [`> <sub>On the picture that is sent: ${c.by}</sub>`] : []),
        ...(c.scene ? [`> <sub>The picture: ${c.scene}</sub>`] : []),
      ].join("  \n"),
    )
    .join("\n\n");

const args = process.argv.slice(2);
const write = args.includes("--write");
const asked = args.filter((a) => !a.startsWith("--"));
const slugs = asked.length ? asked : readdirSync(HERE).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
let faults = 0;

for (const slug of slugs) {
  const said = [];
  const fault = (where, what) => said.push(`  ${where}: ${what}`);
  const { cards, minutes, doors = {} } = json(join(HERE, `${slug}.json`));
  const at = join(HERE, `${slug}.md`);
  let paper = readFileSync(at, "utf8");
  let quotes = 0;
  let rows = 0;
  const unread = [];

  if (cards.length < 1 || cards.length > 10) fault("the story", `${cards.length} cards`);
  const all = cards.reduce((n, c) => n + words(c.text), 0);
  // lib/bible/readability.ts: 180 words a minute, one minute at least.
  if (minutes !== Math.max(1, Math.round(all / 180))) fault("the story", `${all} words are not ${minutes} min`);
  if (/[–—]/.test(JSON.stringify(cards))) fault("the story", "a long dash");

  // lib/today/stories/index.ts: what stands on Today before the story is read, and after it.
  const hook = /^.*?[.?!](?=\s|$)/.exec(cards[0].text)?.[0] ?? cards[0].text;
  if (hook.length > 70) fault("card 1", `its first line has ${hook.length} letters, and Today has room for 70`);
  const end = cards.at(-1);
  const left = /“([^”]*)”(?!.*“)/.exec(end.text)?.[1];
  if (!left) fault(`card ${cards.length}`, "it leaves no words in quotation marks");
  else if (left.startsWith("...")) fault(`card ${cards.length}`, "its last words begin with dots, and they stand alone under his name");
  if (end.cite?.kind === "work" && end.cite.saint !== slug && !end.by) fault(`card ${cards.length}`, 'whose words are these? ("by")');
  for (const reader of ["orthodox", "learning", "new"]) {
    const door = doors[reader];
    const bad = door ? wrongDoor(door) : "no door";
    if (bad) fault(`the door for ${reader}`, `${bad}${door ? ` (${door.href})` : ""}`);
    if (door && !paper.includes(`| ${door.label} | \`${door.href}\` |`)) fault(`the door for ${reader}`, "the paper says another");
  }

  cards.forEach((card, i) => {
    const where = `card ${i + 1}`;
    const alone = /^“[^”]*”$/.test(card.text);
    if (words(card.text) > 45) fault(where, `${words(card.text)} words`);
    for (const [, quote] of card.text.matchAll(/“([^“”]*)”/g)) {
      quotes += 1;
      const bad = card.cite ? wrong(quote, source(card.cite)) : 'a quotation with no "cite"';
      if (bad) fault(where, bad);
    }
    if (card.cite && !card.text.includes("“")) fault(where, 'a "cite" with no quotation');
    if (card.cite && !lineOf(card.cite)) fault(where, "its place is not in the app");
    // A mark that is straight, or has no partner, hides its quotation from the lines above.
    if (/["“”]/.test(card.text.replace(/“[^“”]*”/g, ""))) fault(where, "a quotation mark that is straight or stands alone");
    for (const [, word] of (card.gloss ?? "").matchAll(/(?:^|\. )([^:.]+):/g)) if (!`${card.title ?? ""} ${card.text}`.toLowerCase().includes(word.toLowerCase())) fault(where, `"${word}" is explained, and is not on the card`);
    if (card.scene) {
      if (!SHELVES.some((s) => existsSync(s) && readdirSync(s).some((f) => f.startsWith(`${card.scene}.v`)))) fault(where, `no scene "${card.scene}" on the shelf`);
      if (cards.findIndex((c) => c.scene === card.scene) !== i) fault(where, `the scene "${card.scene}" stands twice`);
      if (i === 0 || i === cards.length - 1 || alone) fault(where, "a scene where his icon, or one quotation, stands");
    }
  });

  // The paper's own words are the file's.
  const from = paper.indexOf("## The words");
  const to = paper.indexOf("\n## ", from + 5);
  const own = `## The words\n\n${written(cards)}\n\n${all} words, ${minutes} ${minutes === 1 ? "minute" : "minutes"} to read by the app's own measure, 180 words a minute.\n`;
  if (from < 0 || to < 0) fault("the paper", 'no "## The words"');
  else if (paper.slice(from, to) !== own) {
    if (!write) fault("the paper", "other words than the file the app takes (run with --write)");
    else writeFileSync(at, (paper = paper.slice(0, from) + own + paper.slice(to)));
  }

  // Each source's own words in the table, at the place the row names.
  const list = sourcesOf(paper);
  const names = [...list.keys(), ...books.keys()].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const named = new RegExp(`(?<![\\p{L}\\p{N}])(?=(?:${names.join("|")})(?: \\d+(?::\\d+(?:-\\d+)?)?)?:)`, "gu");
  for (const line of paper.slice(Math.max(0, paper.indexOf("## Where each fact stands"))).split("\n").filter((l) => /^\| \d/.test(l))) {
    for (const piece of line.split(named)) {
      const m = new RegExp(`^(${names.join("|")})(?: (\\d+)(?::(\\d+)(?:-(\\d+))?)?)?:`, "u").exec(piece);
      const own = [...piece.matchAll(/["“]([^"“”]+)["”]/g)].map((q) => q[1]);
      if (!own.length) continue;
      let book = null;
      if (m && m[3]) book = books.has(m[1]) ? verses(books.get(m[1]), Number(m[2]), Number(m[3]), Number(m[4] ?? m[3])) : null;
      else if (m) book = list.get(m[1])?.(m[2]) ?? null;
      if (!book) {
        unread.push(...own);
        continue;
      }
      for (const quote of own) {
        rows += 1;
        const bad = wrong(quote, book, false);
        if (bad) fault(`the table, ${m[0].slice(0, -1)}`, bad);
      }
    }
  }

  faults += said.length;
  console.log(`${slug}: ${cards.length} cards, ${all} words, ${minutes} min. ${quotes} quotations on the cards and ${rows} in the table: ${said.length ? `${said.length} faults` : "each letter by letter"}.`);
  for (const line of said) console.log(line);
  if (unread.length) console.log(`  a person reads these, the tool does not: ${unread.map((q) => `"${q}"`).join(", ")}`);
}
process.exit(faults ? 1 : 0);

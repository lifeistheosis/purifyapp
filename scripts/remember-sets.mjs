// The sets a reader learns by heart (2.0; his word of 2026-11-29, docs/plans/v2.0/learn-sets.md).
//
// Writes data/remember/sets.json from the texts the app carries. No line here is typed: each is cut
// from its text by the words it starts and ends with, and its place is the app's own citation
// (lib/citations/shown.ts), so the card links where the words stand. A line the text does not hold
// word for word, or one longer than a quote may be (QUOTE_MAX), is left out and named.
//
//   node --experimental-strip-types --import ./scripts/lib/register-alias.mjs scripts/remember-sets.mjs
//
// The choices are editorial and go to the priest check before the sets ship: which lines, the
// Creed in twelve articles, and the words each line leaves blank (none: the card's own rule).
// lib/remember/__tests__/sets.test.ts holds the file to the texts.

import fs from "node:fs";
import path from "node:path";

import { shownCouncil, shownWork } from "@/lib/citations/shown";

const ROOT = process.cwd();
const QUOTE_MAX = 600;
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const skipped = [];

function place(c) {
  const out = { href: c.href, author: c.author, work: c.work, place: c.place };
  if (c.mark) out.mark = c.mark;
  if (c.edition) out.edition = c.edition;
  return out;
}

/** The words from `from` to the end of `to`, as the paragraph holds them. */
function cut(paragraph, from, to) {
  const a = paragraph.indexOf(from);
  if (a < 0) return null;
  const b = paragraph.indexOf(to, a);
  if (b < 0) return null;
  return paragraph.slice(a, b + to.length);
}

// ── The Creed, as Morning Prayers prints it, in its twelve articles ────────
// Morning Prayers prints eleven paragraphs; the last holds the eleventh and twelfth articles.
const ARTICLE_BLANKS = [
  ["God", "Almighty", "Maker"],
  ["Only-begotten", "ages", "made", "essence"],
  ["salvation", "incarnate", "Virgin"],
  ["crucified", "Pilate", "buried"],
  ["third", "Scriptures"],
  ["ascended", "right"],
  ["glory", "judge", "kingdom"],
  ["Giver", "proceedeth", "worshipped", "prophets"],
  ["holy", "catholic", "apostolic"],
  ["baptism", "remission"],
  ["resurrection", "dead"],
  ["life", "age"],
];

function creed() {
  const rule = read("data/prayers/rules/morning.json");
  const prayer = (rule.prayers ?? rule.steps ?? []).find?.((p) => p.id === "creed") ?? findById(rule, "creed");
  if (!prayer) throw new Error("Morning Prayers holds no prayer with the id creed");
  const paragraphs = prayer.text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const last = paragraphs.pop();
  const split = last.indexOf(", and the life");
  if (split < 0) throw new Error("the Creed's last paragraph has changed: its twelfth article was not found");
  const articles = [...paragraphs, last.slice(0, split + 1), last.slice(split + 2)];
  if (articles.length !== 12) throw new Error(`the Creed came to ${articles.length} articles, not 12`);
  return articles.map((text, i) => ({
    key: `q:screed${String(i + 1).padStart(2, "0")}`,
    text,
    by: "The Symbol of Faith",
    cite: { href: "/prayers/morning#creed", author: "", work: "The Symbol of Faith", place: `Article ${i + 1}`, edition: "Morning Prayers" },
    blanks: ARTICLE_BLANKS[i],
    from: "data/prayers/rules/morning.json",
  }));
}

/** The object with this id anywhere in the rule, whatever its shape. */
function findById(node, id) {
  if (!node || typeof node !== "object") return null;
  if (node.id === id && typeof node.text === "string") return node;
  for (const v of Object.values(node)) {
    const hit = findById(v, id);
    if (hit) return hit;
  }
  return null;
}

// ── The Seven Councils, a line of each, in the councils' own documents ─────
const COUNCIL_LINES = [
  {
    council: "first-nicaea",
    document: "the-symbol-of-the-faith",
    by: "The First Council of Nicaea",
    from: "We believe in one God, the Father Almighty",
    to: "with the Father.",
    blanks: ["only-begotten", "made", "substance"],
  },
  {
    council: "first-constantinople",
    document: "the-niceno-constantinopolitan-creed",
    by: "The First Council of Constantinople",
    from: "And in the Holy Ghost, the Lord and Giver of life",
    to: "who spake by the prophets",
    blanks: ["Giver", "proceedeth", "worshipped"],
  },
  {
    council: "ephesus",
    document: "the-third-letter-of-cyril",
    by: "St Cyril of Alexandria, received at Ephesus",
    from: "If anyone will not confess that the Emmanuel",
    to: "let him be anathema.",
    blanks: ["Emmanuel", "Mother", "flesh"],
  },
  {
    council: "chalcedon",
    document: "the-definition-of-faith",
    by: "The Council of Chalcedon",
    from: "This one and the same Jesus Christ",
    to: "inseparably [united]",
    blanks: ["two", "unconfusedly", "immutably", "indivisibly", "inseparably"],
  },
  {
    council: "second-constantinople",
    document: "the-capitula",
    by: "The Second Council of Constantinople",
    from: "If anyone shall not confess that the nature or essence",
    to: "let him be anathema.",
    blanks: ["essence", "consubstantial", "Godhead", "Persons"],
  },
  {
    council: "third-constantinople",
    document: "the-definition-of-faith",
    by: "The Third Council of Constantinople",
    from: "we likewise declare that in him are two natural wills",
    to: "according to the teaching of the holy Fathers.",
    blanks: ["wills", "operations"],
  },
  {
    council: "second-nicaea",
    document: "the-decree-on-the-holy-icons",
    by: "The Second Council of Nicaea",
    from: "For the honour which is paid to the image",
    to: "reveres in it the subject represented",
    blanks: ["honour", "image", "represents"],
  },
];

function councils() {
  const out = [];
  COUNCIL_LINES.forEach((l, i) => {
    const doc = read(`data/councils/${l.council}/${l.document}.json`);
    for (const s of doc.sections) {
      for (const p of s.paragraphs) {
        const text = cut(p, l.from, l.to);
        if (!text) continue;
        const shown = shownCouncil({ council: l.council, document: l.document, section: s.n });
        if (!shown) throw new Error(`no place for ${l.council}/${l.document} section ${s.n}`);
        out.push({
          key: `q:scouncil${String(i + 1).padStart(2, "0")}`,
          text,
          by: l.by,
          cite: place(shown),
          blanks: l.blanks,
          from: `data/councils/${l.council}/${l.document}.json`,
        });
        return;
      }
    }
    throw new Error(`${l.council}/${l.document} does not hold "${l.from}" ... "${l.to}"`);
  });
  return out;
}

// ── A theology page's own cited lines: those that open where they stand ────
// The words are taken from the book itself, found by the page's quotation (its quote marks and its
// spacing may differ), so a card holds the book's own words. A quotation longer than a quote may be
// is learned by the excerpt named here, cut from it word for word, or not at all.
const EXCERPTS = {
  "Shining upon those that are cleansed": ["Hence comes foreknowledge", "the being made God."],
  "The Deity is simple and uncompound": ["Each then of the affirmations about God", "or an energy."],
};

const QUOTES = "\"'\u201c\u201d\u2018\u2019";

/** The book's own words for a quotation, from its paragraph, or null when the paragraph does not hold them. */
function inBook(paragraphs, quoted) {
  const pattern = quoted
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(new RegExp(`[${QUOTES}]`, "g"), `[${QUOTES}]`))
    .join("\\s+")
    // A quotation may end on a full stop where the book's sentence runs on ("him." for "him;").
    .replace(/(?:\\[.]|[,;:!?])+$/, "[.,;:!?]*");
  const re = new RegExp(pattern);
  for (const p of paragraphs) {
    const m = re.exec(p);
    if (!m) continue;
    let end = m.index + m[0].length;
    // A quotation cut inside a quote in the book takes its closing mark with it.
    if (new RegExp(`[${QUOTES}]`).test(p[end] ?? "") && (m[0].match(new RegExp(`[${QUOTES}]`, "g"))?.length ?? 0) % 2 === 1) end += 1;
    // Ended where the book's sentence runs on: the words, without the book's comma or semicolon.
    return p.slice(m.index, end).replace(/[,;:]+$/, "");
  }
  return null;
}

function theology(slug, code) {
  const page = read(`data/theology/${slug}.json`);
  const lines = [];
  const take = (quoted, by, shown, from, paragraphs) => {
    let words = String(quoted ?? "").trim();
    const excerpt = Object.entries(EXCERPTS).find(([first]) => words.startsWith(first));
    if (excerpt) words = cut(words, excerpt[1][0], excerpt[1][1]) ?? words;
    if (!shown) return skipped.push(`${slug}: no place for "${words.slice(0, 50)}"`);
    const own = inBook(paragraphs, words);
    if (!own) return skipped.push(`${slug}: not word for word in ${from}: "${words.slice(0, 50)}"`);
    if (own.length > QUOTE_MAX) return skipped.push(`${slug}: longer than a quote may be (${own.length}): "${own.slice(0, 50)}"`);
    lines.push({ key: `q:s${code}${String(lines.length + 1).padStart(2, "0")}`, text: own, by, cite: place(shown), blanks: [], from });
  };
  const workParagraphs = (c) => read(`data/saints/${c.saint}/${c.work}.json`).sections.find((s) => s.n === c.section)?.paragraphs ?? [];
  const councilParagraphs = (c) => read(`data/councils/${c.council}/${c.document}.json`).sections.find((s) => s.n === c.section)?.paragraphs ?? [];
  for (const f of page.florilegium ?? []) {
    const c = f.cite;
    if (c?.kind === "work") take(f.text, f.author, shownWork(c), `data/saints/${c.saint}/${c.work}.json`, workParagraphs(c));
    else if (c?.kind === "council") take(f.text, f.author, shownCouncil(c), `data/councils/${c.council}/${c.document}.json`, councilParagraphs(c));
  }
  for (const c of page.councils ?? []) {
    if (c.cite?.kind === "council") take(c.text, c.name, shownCouncil(c.cite), `data/councils/${c.cite.council}/${c.cite.document}.json`, councilParagraphs(c.cite));
  }
  return { title: page.title, lines };
}

const energies = theology("essence-energies", "energy");
const theotokos = theology("the-theotokos", "theotokos");

const sets = [
  { id: "creed", title: "The Symbol of Faith", line: "The Nicene Creed, as it is prayed, in its twelve articles.", lines: creed() },
  { id: "councils", title: "The Seven Councils", line: "A line from each of the seven Councils, in their own words.", lines: councils() },
  { id: "energies", title: energies.title, line: "The Fathers on the essence and the energies, in their own words.", page: "/theology/essence-energies", lines: energies.lines },
  { id: "theotokos", title: theotokos.title, line: "The Fathers and the Councils on the Mother of God, in their own words.", page: "/theology/the-theotokos", lines: theotokos.lines },
];
sets[0].page = "/theology/creed";
sets[1].page = "/councils";

const out = path.join(ROOT, "data/remember/sets.json");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, `${JSON.stringify({ sets }, null, 2)}\n`);
for (const s of sets) console.log(`${s.id}: ${s.lines.length} lines`);
console.log(`total: ${sets.reduce((n, s) => n + s.lines.length, 0)}`);
if (skipped.length) console.log(`left out:\n  ${skipped.join("\n  ")}`);

// The prayers after Communion and the prayers for the departed, from Hapgood 1906.
//
// Source: https://archive.org/download/cu31924029363128/cu31924029363128_djvu.txt
// Isabel Florence Hapgood, Service Book of the Holy Orthodox-Catholic
// Apostolic (Greco-Russian) Church, Houghton Mifflin, 1906. The Cornell
// University Library scan. Public domain in the United States.
//
// No word of a prayer is typed here, for the reasons scripts/ingest-hapgood-communion.mjs
// gives. What is written below is where each piece begins and where it ends, and the
// script takes what the scan has between the two. It stops, and writes nothing, when:
//
//   - a page's running head, a piece's first words or a misreading is not found once;
//   - a word broken at a line's end is settled neither by the book nor by hand (DECIDED).
//
// READ is what the scan's reader got wrong, found by eye on the page images. Each row is
// one place on one page. Every line of those pages that the app does not show is listed
// in the record too, so nothing is left out in silence.
//
// Usage:
//   node scripts/ingest-hapgood-two-prayers.mjs [--cache <path>] [--write]
//
// Without --write nothing is saved and the record goes to stdout.

import fs from "node:fs";
import path from "node:path";

const SOURCE_URL = "https://archive.org/download/cu31924029363128/cu31924029363128_djvu.txt";
const BOOK = "Isabel Florence Hapgood, Service Book of the Holy Orthodox-Catholic Apostolic (Greco-Russian) Church. Houghton Mifflin, Boston, 1906";
const SCAN =
  "Public domain. Transcription source: the Cornell University Library scan at archive.org (cu31924029363128). " +
  "Text verbatim, including Hapgood's spelling and punctuation; words the page breaks at a line's end are rejoined.";

const ROOT = process.cwd();
const OUT = (id) => path.join(ROOT, "data", "prayers", "rules", `${id}.json`);
const RECORD = path.join(ROOT, "docs", "editorial", "ingest-review", "hapgood-two-prayers.md");

const args = process.argv.slice(2);
const WRITE = args.includes("--write");
const cacheAt = args.indexOf("--cache");
const CACHE = cacheAt >= 0 ? args[cacheAt + 1] : null;

/** Each printed page used, by its running head and the next page's, as the scan reads them. */
const PAGES = {
  123: ["THE DIVINE LITURGY 123", "124 THE DIVINE LITURGY"],
  124: ["124 THE DIVINE LITURGY", "THE DIVINE LITURGY 125"],
  125: ["THE DIVINE LITURGY 125", "126 THE DIVINE LITURGY"],
  126: ["126 THE DIVINE LITURGY", "THE OFFICE OF THE DIVINE LITURGY OF"],
  559: ["A GENERAL SERVICE OF PRAYER", "56o A GENERAL SERVICE OF PRAYER"],
  565: ["THE GENERAL PANIKHIDA OR REQUIEM SERVICE 565", "S66 THE GENERAL PANIKHIDA OR REQUIEM SERVICE"],
  568: ["S68 THE GENERAL PANIKHIDA OR REQUIEM SERVICE", "THE GENERAL PANIKHIDA OR REQUIEM SERVICE 569"],
  569: ["THE GENERAL PANIKHIDA OR REQUIEM SERVICE 569", "PRAYERS IN PREPARATION FOR THE HOLY"],
};

/** The scan's misreadings: the page, what the scan has, what the page prints. */
const READ = [
  [123, "O God. {Thrice.)", "O God. (Thrice.)"],
  [123, "all the goqd things", "all the good things"],
  [124, "ascribe all glory. •", "ascribe all glory."],
  [124, "the Gentil£s, and", "the Gentiles, and"],
  [125, "in heaven. Hallowed", "in heaven, Hallowed"],
  [125, "on earth. As it is", "on earth, As it is"],
  [125, "our trespasses. As we", "our trespasses, As we"],
  [126, "( Twelve times)", "(Twelve times.)"],
  [559, "upon us. {Thrice.)", "upon us. (Thrice.)"],
  [559, "have mercy. {Thrice.)", "have mercy. (Thrice.)"],
  [559, "in heaven. Hallowed", "in heaven, Hallowed"],
  [559, "our trespasses. As we", "our trespasses, As we"],
  [568, "have mercy. {Thrice^ Bless.", "have mercy. (Thrice.) Bless."],
  [569, "eternal ! {Thrice.)", "eternal ! (Thrice.)"],
];

/** What stands in the margin and the scan does not hold, found by eye by the second reader (2026-12-25). */
const MARGIN = [
  [125, "Secretly.", "beside everything after the Lord's Prayer, to the foot of the page"],
  [565, "Secretly.", "beside the prayer “O God of spirits”"],
  [568, "Choir. Lord, have mercy. (Thrice.)", "beside the litany's first three petitions"],
];

/** A break the rest of the book does not settle, settled by eye. */
const DECIDED = {};

/** Our own two lines over a prayer; every other instruction is the book's. */
const PRIEST_LINE = "The priest says the last words, from “For thine is the kingdom.”";
const NAMES_LINE = "NN. stands for the names of the departed you pray for.";

/**
 * The two prayers. A piece is [page, its first words, its last words]; `with` is a second
 * piece that runs on from it in the same paragraph. Each piece is a paragraph of the page,
 * except on page 559, which runs the Trisagion's three prayers together where page 125
 * parts them: they are parted here as there.
 */
const PRAYERS = [
  {
    id: "thanksgiving",
    title: "Prayers after Communion",
    subtitle: "The Post-Communion Prayers, as printed in the Service Book",
    intro:
      "The Church's thanksgiving for those who have received the Holy Mysteries. These are the prayers Hapgood prints at the end of the Divine Liturgy, all of them, in her order and her words.",
    source: `${BOOK}, pages 123 to 126. ${SCAN}`,
    jurisdiction: "Pan-Orthodox",
    pages: [123, 124, 125, 126],
    parts: [
      {
        id: "i-thank-thee",
        title: "I thank thee, O Lord my God",
        pieces: [
          [123, "Glory to thee, O God.", "(Thrice.)"],
          [123, "I thank thee, O Lord my God,", "unto ages of ages. Amen."],
        ],
      },
      { id: "st-basil", title: "A Prayer of St. Basil the Great", pieces: [[123, "O Lord Christ, God,", "unto ages of ages. Amen."]] },
      {
        id: "st-simeon",
        title: "A Prayer of St. Simeon Metaphrastis",
        pieces: [[123, "O thou who, of thine own good will,", "Enlighten my five simple", { with: [124, "senses.", "every day ascribe all glory."] }]],
      },
      { id: "thy-holy-body", title: "May thy holy Body", pieces: [[124, "May thy holy Body,", "and of all the Saints."]] },
      {
        id: "to-the-birth-giver",
        title: "Another Prayer, to the Most Holy Birth-giver of God",
        pieces: [[124, "O all-holy Lady,", "unto all the ages. Amen."]],
      },
      { id: "now-lettest-thou", title: "Lord, now lettest thou thy servant", pieces: [[124, "Lord, now lettest thou", "of thy people Israel."]] },
      {
        id: "trisagion",
        title: "The Trisagion",
        pieces: [
          [124, "O Holy God, Holy Mighty,", "have mercy upon us."],
          [124, "Glory to the Father,", "unto ages of ages. Amen."],
          [125, "O all-holy Trinity,", "for thy Name's sake."],
        ],
      },
      {
        id: "our-father",
        title: "The Lord's Prayer",
        instruction: PRIEST_LINE,
        pieces: [
          [125, "Our Father, who art in heaven,", "from the Evil One :"],
          [125, "For thine is the kingdom,", "unto ages of ages. Amen."],
        ],
      },
      {
        id: "st-john-chrysostom",
        title: "Troparion and Kontakion of St. John Chrysostom",
        pieces: [
          [125, "The grace of thy lips,", "that our souls may be saved."],
          [125, "Glory to the Father,", "to the Holy Spirit."],
          [125, "From heaven hast thou received", "reveal things divine."],
          [125, "Now, and ever,", "unto ages of ages. Amen."],
        ],
      },
      {
        id: "st-basil-hymns",
        title: "Troparion and Kontakion of St. Basil the Great",
        instruction: "But if the Liturgy of St. Basil the Great hath been used:",
        pieces: [
          [125, "Thy voice is gone out", "that our souls may be saved."],
          [125, "Thou hast shown thyself", "manifested from heaven."],
        ],
      },
      {
        id: "o-protection",
        title: "Hymn to the Holy Birth-giver of God",
        pieces: [[125, "O Protection of Christians", "them that do thee honour."]],
      },
      {
        id: "more-honourable",
        title: "More honourable than the Cherubim",
        pieces: [
          [126, "Lord, have mercy.", "(Twelve times.)"],
          [126, "More honourable than the Cherubim,", "we magnify thee."],
          [126, "Glory to the Father,", "unto ages of ages. Amen."],
        ],
      },
    ],
  },
  {
    id: "departed",
    title: "Prayers for the departed",
    subtitle: "The Trisagion for the departed, as printed in the Service Book",
    intro:
      "Prayers for the rest of those who have fallen asleep in the Lord. This is the end of the Requiem Service, in Hapgood's order and her words. The litany, the short calls of the deacon and the priest, and the closing blessing with its “Bless.” are left out. Where the book prints NN., say the names of those you pray for: the departed you keep on the page of Your rule are set there for you.",
    source: `${BOOK}, pages 568 and 569 (the end of the General Panikhida or Requiem Service), with the prayers it refers to on pages 559 and 565. ${SCAN}`,
    pages: [559, 565, 568, 569],
    parts: [
      {
        id: "trisagion",
        title: "The Trisagion",
        pieces: [
          [559, "O Holy God, Holy Mighty,", "(Thrice.)"],
          [559, "Glory to the Father,", "unto ages of ages. Amen."],
          [559, "O all-holy Trinity,", "for thy Name's sake."],
          [559, "Lord, have mercy.", "(Thrice.)"],
          [559, "Glory to the Father,", "unto ages of ages. Amen."],
        ],
      },
      {
        id: "our-father",
        title: "The Lord's Prayer",
        instruction: PRIEST_LINE,
        pieces: [
          [559, "Our Father, who art in heaven,", "from the Evil One :"],
          [568, "For thine is the kingdom,", "unto ages of ages.", { with: [568, "Amen.", "Amen."] }],
        ],
      },
      {
        id: "souls-of-the-righteous",
        title: "With the souls of the righteous dead",
        pieces: [
          [568, "With the souls of the righteous dead,", "who lovest mankind."],
          [568, "In the place of thy rest,", "thou only lovest mankind."],
          [568, "Glory to the Father,", "to the Holy Spirit."],
          [568, "Thou art the God who descended", "the souls of thy servants."],
          [568, "Now, and ever,", "unto ages of ages. Amen."],
          [568, "O Virgin alone Pure", "their souls may be saved."],
        ],
      },
      {
        id: "god-of-spirits",
        title: "O God of spirits, and of all flesh",
        instruction: NAMES_LINE,
        names: "departed",
        pieces: [
          [565, "O God of spirits, and of all flesh,", "thy word is true."],
          [565, "For thou art the Resurrection,", "unto ages of ages.", { with: [565, "Amen.", "Amen."] }],
        ],
      },
      {
        id: "more-honourable",
        title: "More honourable than the Cherubim",
        pieces: [
          [568, "More honourable than the Cherubim,", "we magnify thee."],
          [568, "Glory to the Father,", "unto ages of ages. Amen."],
          [568, "Lord, have mercy.", "(Thrice.)"],
        ],
      },
      {
        id: "memory-eternal",
        title: "Memory eternal",
        instruction: NAMES_LINE,
        names: "departed",
        pieces: [
          [569, "Give rest eternal,", "memory to be eternal."],
          [569, "Memory eternal !", "(Thrice.)"],
        ],
      },
    ],
  },
];

/** The pace a prayer is prayed at: the first Communion set's, 2,747 words in 15 minutes. */
const WORDS_PER_MINUTE = 2747 / 15;

async function loadBook() {
  if (CACHE && fs.existsSync(CACHE)) return fs.readFileSync(CACHE, "utf8");
  const res = await fetch(SOURCE_URL, { headers: { "User-Agent": "purify-ingest" } });
  if (!res.ok) throw new Error(`source fetch failed: ${res.status}`);
  const text = await res.text();
  if (CACHE) fs.writeFileSync(CACHE, text, "utf8");
  return text;
}

/** The scan's lines, its double spaces made one. */
const linesOf = (book) => book.replace(/\r/g, "").split("\n").map((l) => l.replace(/\s+/g, " ").trim());

/** A page's own lines, without its running head, as the scan reads them. */
function rawPage(lines, n) {
  const [start, end] = PAGES[n].map((head) => {
    const at = lines.indexOf(head);
    if (at < 0) throw new Error(`page ${n}: "${head}" is not in the scan`);
    if (lines.indexOf(head, at + 1) >= 0) throw new Error(`page ${n}: "${head}" stands twice in the scan`);
    return at;
  });
  if (end < start) throw new Error(`page ${n}: it ends before it begins`);
  return lines.slice(start + 1, end).join("\n").replace(/\n{2,}/g, "\n\n").trim();
}

const decisions = [];

/** A word broken at a line's end, settled by the rest of the book, by hand, or not at all. */
function join(book, left, right, page) {
  const whole = left + right;
  const parted = `${left}-${right}`;
  const seen = (form) => new RegExp(`(?<![\\w-])${form}(?![\\w-])`, "i").test(book);
  const [a, b] = [seen(whole), seen(parted)];
  const by = DECIDED[parted.toLowerCase()];
  if (by) decisions.push([page, parted, by[0], `by eye: ${by[1]}`]);
  else if (a && !b) decisions.push([page, parted, whole, "joined: the book prints it whole elsewhere"]);
  else if (b && !a) decisions.push([page, parted, parted, "hyphen kept: the book prints it so elsewhere"]);
  else throw new Error(`page ${page}: the book does not settle "${parted}" (whole ${a}, with a hyphen ${b}). Look at the page and add it to DECIDED.`);
  return decisions[decisions.length - 1][2];
}

/** A page as printed: the scan's misreadings put right, each found exactly once. */
function printed(raw, n) {
  let text = raw;
  for (const [page, scan, print] of READ) {
    if (page !== n) continue;
    // Its spaces match a line's end too.
    const re = new RegExp(scan.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+"), "g");
    const hits = [...text.matchAll(re)];
    if (hits.length !== 1) throw new Error(`page ${n}: "${scan}" stands ${hits.length} times, not once`);
    text = text.replace(re, () => print);
  }
  return text;
}

/**
 * Printed lines as running text: broken words rejoined, one space between words, and none
 * before a stop, where 1906 set a thin one. A word is never broken over an empty line: on
 * page 568 the scan mixes a note in the margin into the text that way.
 */
function running(book, text, page) {
  return text
    .replace(/([A-Za-z]+)-\n([A-Za-z]+)/g, (_m, a, b) => join(book, a, b, page))
    .replace(/\s+/g, " ")
    .replace(/ ([;:,.!?])/g, "$1")
    .trim();
}

const book = await loadBook();
const lines = linesOf(book);
const flat = lines.join("\n");
const raws = {};
const pages = {};
for (const n of new Set(PRAYERS.flatMap((p) => p.pages))) {
  raws[n] = rawPage(lines, n);
  pages[n] = running(flat, printed(raws[n], n), n);
}

const tidy = (s) => s.replace(/ ([;:,.!?])/g, "$1");
const left = [];

const rules = PRAYERS.map((prayer) => {
  // How far down each page the pieces have come: they are taken in the page's own order.
  const down = Object.fromEntries(prayer.pages.map((n) => [n, 0]));
  const taken = Object.fromEntries(prayer.pages.map((n) => [n, []]));
  const take = ([page, first, last]) => {
    const text = pages[page];
    const a = text.indexOf(tidy(first), down[page]);
    if (a < 0) throw new Error(`${prayer.id}, page ${page}: "${first}" not found below what was taken`);
    const b = text.indexOf(tidy(last), a);
    if (b < 0) throw new Error(`${prayer.id}, page ${page}: "${last}" not found after "${first}"`);
    const end = b + tidy(last).length;
    taken[page].push([a, end]);
    down[page] = end;
    return text.slice(a, end);
  };
  const prayers = prayer.parts.map(({ id, title, instruction, names, pieces }) => ({
    id,
    title,
    ...(instruction ? { instruction } : {}),
    text: pieces
      .map(([page, first, last, more]) => (more ? `${take([page, first, last])} ${take(more.with)}` : take([page, first, last])))
      .join("\n\n"),
    ...(names ? { names } : {}),
  }));
  // What the pages print and the app does not show.
  for (const n of prayer.pages) {
    let at = 0;
    for (const [a, b] of [...taken[n], [pages[n].length, pages[n].length]]) {
      const gap = pages[n].slice(at, a).trim();
      if (gap) left.push([prayer.id, n, gap]);
      at = b;
    }
  }
  const words = prayers.reduce((n, p) => n + p.text.split(/\s+/).length, 0);
  return {
    words,
    rule: {
      id: prayer.id,
      title: prayer.title,
      subtitle: prayer.subtitle,
      intro: prayer.intro,
      estimatedMinutes: Math.round(words / WORDS_PER_MINUTE),
      source: prayer.source,
      ...(prayer.jurisdiction ? { jurisdiction: prayer.jurisdiction } : {}),
      prayers,
    },
  };
});

const cell = (s) => s.replace(/\|/g, "\\|");
const record = [
  "# Hapgood 1906: the prayers after Communion, and the prayers for the departed",
  "",
  "Generated. Do not hand-edit: rebuild with",
  "`node scripts/ingest-hapgood-two-prayers.mjs --write`.",
  "",
  `Source: ${SOURCE_URL}. A leaf of the scan is the printed page and 39.`,
  "",
  ...rules.flatMap(({ rule, words }) => [
    `## ${rule.title}`,
    "",
    `\`data/prayers/rules/${rule.id}.json\`: **${rule.prayers.length}** parts, **${words}** words.`,
    "",
    ...rule.prayers.map((p) => `- **${p.title}** (${p.text.split(/\s+/).length} words)`),
    "",
  ]),
  "## Where the scan misreads the page",
  "",
  "Found by eye on the page images. Each stands once on its page.",
  "",
  "| page | the scan | the page |",
  "|---|---|---|",
  ...READ.map(([p, a, b]) => `| ${p} | ${cell(a)} | ${cell(b)} |`),
  "",
  "## Words broken at a line's end",
  "",
  "| page | broken as | set as | why |",
  "|---|---|---|---|",
  ...decisions.map((d) => `| ${d.join(" | ")} |`),
  "",
  "## What these pages print and the app does not show",
  "",
  "| prayer | page | left out |",
  "|---|---|---|",
  ...left.map(([id, n, gap]) => `| ${id} | ${n} | ${cell(gap)} |`),
  "",
  "In the margin, and not in the scan's text:",
  "",
  ...MARGIN.map(([n, words, where]) => `- Page ${n}: "${words}", ${where}.`),
  "",
  'Page 559 opens with its title, "A General Service of Prayer", which this script takes for the page\'s head.',
  "",
  "## The scan's text",
  "",
  "Pages 123 to 126 are in `hapgood-divine-liturgy.md` (its pages 162 to 165). The other four, as the scan reads them:",
  "",
  ...[559, 565, 568, 569].flatMap((n) => [`### Page ${n}`, "", raws[n], ""]),
].join("\n");

if (WRITE) {
  for (const { rule } of rules) {
    fs.writeFileSync(OUT(rule.id), JSON.stringify(rule, null, 2) + "\n", "utf8");
    console.log(`wrote ${path.relative(ROOT, OUT(rule.id))}`);
  }
  fs.writeFileSync(RECORD, record, "utf8");
  console.log(`wrote ${path.relative(ROOT, RECORD)}`);
} else {
  console.log(record);
}
for (const { rule, words } of rules) console.log(`${rule.id}: ${rule.prayers.length} parts, ${words} words, ${rule.estimatedMinutes} min`);
console.log(`${READ.length} misreadings put right, ${decisions.length} broken words joined, ${left.length} lines left out and listed`);

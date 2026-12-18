// The record of how data/theology/the-canon-of-scripture.json was built (2026-12-18). It ran from a
// scratch folder holding the CCEL pages as text (./ccel, made by a footnote-dropping HTML reader) and
// ./canon-essay.json (the essay, now in the study file). Kept so the cut of every quotation can be read.
// Builds data/theology/the-canon-of-scripture.json. Every quotation is cut by
// script from the page it was read on (CCEL, saved in ./ccel) or from the
// app's own texts, between a start and an end anchor; nothing is typed.
import fs from "node:fs";
import path from "node:path";

const S = path.dirname(new URL(import.meta.url).pathname);
const REPO = "/home/user/purifyapp";
const DASH = "\u2014";
const clean = (s) => s.replace(/\s+/g, " ").trim();
const page = (f) => clean(fs.readFileSync(path.join(S, "ccel", f), "utf8"));
const cut = (text, from, to) => {
  const a = text.indexOf(from);
  if (a < 0) throw new Error(`start not found: ${from}`);
  const b = text.indexOf(to, a);
  if (b < 0) throw new Error(`end not found: ${to}`);
  const out = text.slice(a, b + to.length);
  if (out.includes(DASH)) throw new Error(`em dash in: ${from}`);
  if (out.length > 1400) throw new Error(`too long: ${from}`);
  return out;
};
const libPara = (saint, work, n, p) => {
  const w = JSON.parse(fs.readFileSync(`${REPO}/data/saints/${saint}/${work}.json`, "utf8"));
  const x = w.sections.find((s) => s.n === n).paragraphs[p];
  return clean(typeof x === "string" ? x : x.text);
};
const councilSec = (c, d, n) =>
  clean(JSON.parse(fs.readFileSync(`${REPO}/data/councils/${c}/${d}.json`, "utf8")).sections.find((s) => s.n === n).paragraphs.join(" "));

const CCEL = "https://ccel.org/ccel/schaff/";
const P = {
  festal: page("festal39.txt"),
  eus325: page("npnf201.iii.viii.xxv.txt"),
  eus426: page("npnf201.iii.ix.xxvi.txt"),
  ir321: page("anf01.ix.iv.xxii.txt"),
  ir420: page("ir420.txt"),
  cyril: page("npnf207.ii.viii.txt"),
  aug: page("npnf102.v.v.viii.txt"),
  jerome: page("npnf206.vii.iii.iv.txt"),
  phil: page("creeds2.vi.iii.i.txt"),
  apc: page("apc.txt"),
};

const text = (author, work, place, edition) => ({ kind: "text", author, work, place, edition });

const florilegium = [
  {
    author: "St Justin Martyr",
    saintSlug: "justin-martyr",
    work: "Dialogue with Trypho",
    reference: "Chapter 71 (ANF vol. 1), c. 160",
    text: cut(libPara("justin-martyr", "dialogue-with-trypho", 70, 0), "But I am far from putting reliance", "and they attempt to frame another."),
    gloss: "In a debate with a Jewish teacher, St Justin holds to the Greek translation of the seventy elders as the Old Testament the Church reads.",
    cite: { kind: "work", saint: "justin-martyr", work: "dialogue-with-trypho", section: 70, paragraph: 0 },
    source: `${CCEL}anf01/anf01.viii.iv.lxxi.html`,
    placement: 2,
  },
  {
    author: "St Irenaeus of Lyons",
    saintSlug: "irenaeus-of-lyons",
    work: "Against Heresies",
    reference: "Book III, Chapter 21, 3 (ANF vol. 1), c. 180",
    text: cut(P.ir321, "For the apostles, since they are of more ancient date", "harmonizes with the tradition of the apostles."),
    gloss: "St Irenaeus answers those who made new translations: the Apostles themselves agree with the Septuagint.",
    cite: text("St Irenaeus of Lyons", "Against Heresies", "Book III, Chapter 21, 3", "ANF 1 (1885)"),
    source: `${CCEL}anf01/anf01.ix.iv.xxii.html`,
    placement: 2,
  },
  {
    author: "St. Melito of Sardis",
    work: "Extracts, in Eusebius, Church History",
    reference: "Book IV, Chapter 26, 14 (NPNF II 1), c. 170",
    text: cut(P.eus426, "Accordingly when I went East", "Daniel, Ezekiel, Esdras."),
    gloss: "The oldest Christian list of the Old Testament we have. Esther is not in it, and Wisdom is.",
    cite: text("Eusebius", "Church History", "Book IV, Chapter 26, 14", "NPNF II 1 (1890)"),
    source: `${CCEL}npnf201/npnf201.iii.ix.xxvi.html`,
    placement: 3,
  },
  {
    author: "St Irenaeus of Lyons",
    saintSlug: "irenaeus-of-lyons",
    work: "Against Heresies",
    reference: "Book IV, Chapter 20, 2 (ANF vol. 1), c. 180",
    text: cut(P.ir420, "Truly, then, the Scripture declared", "all things should come into existence:\u201D"),
    gloss: "The words St Irenaeus calls Scripture here are the first commandment of the Shepherd of Hermas, a book the Church later set outside the canon.",
    cite: text("St Irenaeus of Lyons", "Against Heresies", "Book IV, Chapter 20, 2", "ANF 1 (1885)"),
    source: `${CCEL}anf01/anf01.ix.vi.xxi.html`,
    placement: 3,
  },
  {
    author: "Eusebius of Caesarea",
    work: "Church History",
    reference: "Book III, Chapter 25, 3 (NPNF II 1), c. 325",
    text: cut(P.eus325, "Among the disputed writings, which are", "or to another person of the same name."),
    gloss: "Five books that every Orthodox Bible holds today stand here among the disputed.",
    cite: text("Eusebius", "Church History", "Book III, Chapter 25, 3", "NPNF II 1 (1890)"),
    source: `${CCEL}npnf201/npnf201.iii.viii.xxv.html`,
    placement: 3,
  },
  {
    author: "Eusebius of Caesarea",
    work: "Church History",
    reference: "Book III, Chapter 25, 4 (NPNF II 1), c. 325",
    text: cut(P.eus325, "Among the rejected writings must be reckoned", "but which others class with the accepted books."),
    gloss: "The Shepherd, Barnabas and the Teaching of the Apostles set aside, and the Revelation left between two places.",
    cite: text("Eusebius", "Church History", "Book III, Chapter 25, 4", "NPNF II 1 (1890)"),
    source: `${CCEL}npnf201/npnf201.iii.viii.xxv.html`,
    placement: 3,
  },
  {
    author: "St Cyril of Jerusalem",
    saintSlug: "cyril-of-jerusalem",
    work: "Catechetical Lectures",
    reference: "Lecture IV, 35 (NPNF II 7), c. 350",
    text: cut(P.cyril, "Of these read the two and twenty books", "trench thou not upon its statutes."),
    gloss: "St Cyril's rule for those preparing for baptism: read what the Church reads openly. His New Testament, given after this, has no Revelation.",
    cite: text("St Cyril of Jerusalem", "Catechetical Lectures", "Lecture IV, 35", "NPNF II 7 (1894)"),
    source: `${CCEL}npnf207/npnf207.ii.viii.html`,
    placement: 4,
  },
  {
    author: "St Athanasius the Great",
    saintSlug: "athanasius-the-great",
    work: "Festal Letter 39",
    reference: "Section 5 (NPNF II 4), 367",
    text: cut(P.festal, "Again it is not tedious to speak", "And besides, the Revelation of John."),
    gloss: "The first list known that names exactly the twenty-seven books of the New Testament.",
    cite: text("St Athanasius the Great", "Festal Letter 39", "Section 5", "NPNF II 4 (1892)"),
    source: `${CCEL}npnf204/npnf204.xxv.iii.iii.xxv.html`,
    placement: 4,
  },
  {
    author: "St Athanasius the Great",
    saintSlug: "athanasius-the-great",
    work: "Festal Letter 39",
    reference: "Section 7 (NPNF II 4), 367",
    text: cut(P.festal, "But for greater exactness I add this also", "and the Shepherd."),
    gloss: "The books to be read: outside the canon, yet appointed by the Fathers for those preparing for baptism. Esther stands among them.",
    cite: text("St Athanasius the Great", "Festal Letter 39", "Section 7", "NPNF II 4 (1892)"),
    source: `${CCEL}npnf204/npnf204.xxv.iii.iii.xxv.html`,
    placement: 4,
  },
  {
    author: "St Jerome",
    saintSlug: "jerome-of-stridon",
    work: "Preface to the Books of Samuel and Kings",
    reference: "The \u201Chelmeted\u201D preface (NPNF II 6), c. 391",
    text: cut(P.jerome, "This preface to the Scriptures may serve", "and the Shepherd are not in the canon."),
    gloss: "St Jerome, translating from the Hebrew, draws the line at the Hebrew books.",
    cite: text("St Jerome", "Preface to the Books of Samuel and Kings", "The helmeted preface", "NPNF II 6 (1893)"),
    source: `${CCEL}npnf206/npnf206.vii.iii.iv.html`,
    placement: 4,
  },
  {
    author: "St Augustine of Hippo",
    saintSlug: "augustine-of-hippo",
    work: "On Christian Doctrine",
    reference: "Book II, Chapter 8, 13 (NPNF I 2), c. 397",
    text: cut(P.aug, "For two books, one called Wisdom", "since they have attained recognition as being authoritative."),
    gloss: "St Augustine, writing in the same years as St Jerome, counts Wisdom and Sirach among the prophetic books.",
    cite: text("St Augustine of Hippo", "On Christian Doctrine", "Book II, Chapter 8, 13", "NPNF I 2 (1887)"),
    source: `${CCEL}npnf102/npnf102.v.v.viii.html`,
    placement: 4,
  },
  {
    author: "St John of Damascus",
    saintSlug: "john-of-damascus",
    work: "An Exact Exposition of the Orthodox Faith",
    reference: "Book IV, Chapter XVII (NPNF II 9), c. 743",
    text: cut(libPara("john-of-damascus", "exact-exposition-of-the-orthodox-faith", 89, 2), "There are also the Panaretus", "nor were they placed in the ark."),
    gloss: "Wisdom and Sirach, honoured and read, but not counted among the twenty-two.",
    cite: { kind: "work", saint: "john-of-damascus", work: "exact-exposition-of-the-orthodox-faith", section: 89, paragraph: 2 },
    source: `${CCEL}npnf209/npnf209.iii.iv.iv.xvii.html`,
    placement: 6,
  },
  {
    author: "St John of Damascus",
    saintSlug: "john-of-damascus",
    work: "An Exact Exposition of the Orthodox Faith",
    reference: "Book IV, Chapter XVII (NPNF II 9), c. 743",
    text: libPara("john-of-damascus", "exact-exposition-of-the-orthodox-faith", 89, 3),
    gloss: "Our twenty-seven books with the Revelation, and the Apostolic Canons counted at the end.",
    cite: { kind: "work", saint: "john-of-damascus", work: "exact-exposition-of-the-orthodox-faith", section: 89, paragraph: 3 },
    source: `${CCEL}npnf209/npnf209.iii.iv.iv.xvii.html`,
    placement: 6,
  },
  {
    author: "St Philaret of Moscow",
    saintSlug: "philaret-of-moscow",
    work: "The Longer Catechism",
    reference: "Question 31 (tr. Blackmore, 1845, in Schaff, The Creeds of Christendom II, 1877)",
    text: cut(P.phil, "St. Cyril of Jerusalem, St. Athanasius the Great, and St. John Damascene reckon them", "who so reckon them in the original Hebrew tongue."),
    gloss: "The Russian catechism counts the Old Testament with Sts Cyril, Athanasius and John of Damascus.",
    cite: text("St Philaret of Moscow", "The Longer Catechism", "Question 31", "tr. Blackmore (1845), in Schaff, The Creeds of Christendom II (1877)"),
    source: `${CCEL}creeds2/creeds2.vi.iii.i.html`,
    placement: 8,
  },
  {
    author: "St Philaret of Moscow",
    saintSlug: "philaret-of-moscow",
    work: "The Longer Catechism",
    reference: "Question 35 (tr. Blackmore, 1845, in Schaff, The Creeds of Christendom II, 1877)",
    text: cut(P.phil, "Athanasius the Great says that they have been appointed", "preparing for admission into the Church."),
    gloss: "And the other books it takes as St Athanasius did: read by those preparing to enter the Church.",
    cite: text("St Philaret of Moscow", "The Longer Catechism", "Question 35", "tr. Blackmore (1845), in Schaff, The Creeds of Christendom II (1877)"),
    source: `${CCEL}creeds2/creeds2.vi.iii.i.html`,
    placement: 8,
  },
];

const councils = [
  {
    name: "The Synod of Laodicea",
    year: "c. 363",
    councilSlug: "laodicea",
    reference: "Canon LX",
    text: cut(councilSec("laodicea", "the-sixty-canons", 61), "These are all the books of Old Testament appointed to be read:", "22, Daniel."),
    gloss: "Esther is in and Baruch with Jeremiah; the New Testament that follows has no Revelation. The edition marks this canon as of most questionable genuineness.",
    cite: { kind: "council", council: "laodicea", document: "the-sixty-canons", section: 61 },
  },
  {
    name: "The Apostolic Canons",
    year: "4th century",
    reference: "Canon LXXXV",
    text: cut(P.apc, "Our own books, that is, those of the New Testament", "And the Acts of us the Apostles."),
    gloss: "The New Testament of the Apostolic Canons: the letters of Clement and the Constitutions in, the Revelation out.",
    cite: text("The Apostolic Canons", "The Canons of the Holy Apostles", "Canon LXXXV", "NPNF II 14 (1900)"),
  },
  {
    name: "The Council of Carthage, in the African Code",
    year: "419",
    councilSlug: "carthage-419",
    reference: "Canon XXIV",
    text: cut(councilSec("carthage-419", "the-african-code", 26), "Tobit.", "Macchabees, ij. books."),
    gloss: "The African Old Testament: Tobit, Judith and the Maccabees counted with the rest.",
    cite: { kind: "council", council: "carthage-419", document: "the-african-code", section: 26 },
  },
  {
    name: "The Council of Carthage, in the African Code",
    year: "419",
    councilSlug: "carthage-419",
    reference: "Canon XXIV",
    text: cut(councilSec("carthage-419", "the-african-code", 26), "for these are the things which we have received", "to be read in church."),
    gloss: "The bishops' reason: what the fathers handed down to be read.",
    cite: { kind: "council", council: "carthage-419", document: "the-african-code", section: 26 },
  },
  {
    name: "The Council in Trullo",
    year: "692",
    councilSlug: "third-constantinople",
    reference: "Canon II",
    text: cut(councilSec("third-constantinople", "the-canons-of-trullo", 3), "those too at Laodicea in Phrygia", "of Amphilochius of Iconium;"),
    gloss: "One canon receives Laodicea, Carthage and the Fathers' letters together, though their lists of books differ.",
    cite: { kind: "council", council: "third-constantinople", document: "the-canons-of-trullo", section: 3 },
  },
  {
    name: "The Synod of Jerusalem",
    year: "1672",
    councilSlug: "jerusalem-1672",
    reference: "Question III",
    text: cut(councilSec("jerusalem-1672", "the-confession-of-dositheus", 22), "For we judge these also", "confess them to be Sacred Scripture."),
    gloss: "The Greek answer to the Calvinist confession: the books to be read are genuine parts of Scripture, though not always reckoned so by all.",
    cite: { kind: "council", council: "jerusalem-1672", document: "the-confession-of-dositheus", section: 22 },
  },
];

const essay = JSON.parse(fs.readFileSync(path.join(S, "canon-essay.json"), "utf8"));

const study = {
  slug: "the-canon-of-scripture",
  title: "The canon of Scripture",
  subtitle: "Which books are in the Bible, and how the Church came to agree on them.",
  group: "textual",
  summary:
    "No verse of the Bible lists its books. The Church received them, read them and wrote them down over four centuries, and her synods and Fathers did not all draw the line in the same place. The Council in Trullo received their lists together without choosing one, which is why the Orthodox speak of an open canon: the heart of the Bible is the same everywhere, and the edge is still read two ways.",
  estimatedMinutes: 25,
  order: 250,
  subject: "scripture",
  curatedBy: "Purify Team",
  curatedOn: "2026-12-18",
  review: { status: "awaiting-clergy-review", drafted: "2026-12-18" },
  epigraph: "Of these read the two and twenty books",
  essay,
  florilegium,
  councils,
  scripture: [
    { ref: "Luke 24:44", bibleRef: "Luke 24:44", note: "The law of Moses, the prophets and the psalms: the Scriptures as the Lord names them." },
    { ref: "Romans 3:2", bibleRef: "Romans 3:2", note: "Unto them were committed the oracles of God: the Church received the Scriptures of Israel." },
    { ref: "2 Timothy 3:15-16", bibleRef: "2 Timothy 3:15", note: "All scripture is given by inspiration of God: said before any list was written." },
    { ref: "Hebrews 10:5", bibleRef: "Hebrews 10:5", note: "A body hast thou prepared me: the Psalm in the Septuagint's words." },
    { ref: "2 Peter 3:15-16", bibleRef: "2 Peter 3:15", note: "St Paul's letters already set beside the other scriptures." },
  ],
  related: ["holy-tradition", "comma-johanneum", "mark-longer-ending"],
};

const out = JSON.stringify(study, null, 2) + "\n";
const ours = [study.title, study.subtitle, study.summary, ...essay.flatMap((b) => [b.text ?? "", ...(b.items ?? [])]), ...florilegium.map((q) => q.gloss), ...councils.map((c) => c.gloss)].join("\n");
if (ours.includes(DASH)) throw new Error("em dash in our words");
fs.writeFileSync(`${REPO}/data/theology/the-canon-of-scripture.json`, out);
const words = (s) => s.split(/\s+/).filter(Boolean).length;
console.log("essay", words(essay.map((b) => b.text ?? (b.items ?? []).join(" ")).join(" ")), "quotes", words(florilegium.map((q) => q.text + " " + q.gloss).join(" ")), "councils", words(councils.map((c) => c.text).join(" ")));

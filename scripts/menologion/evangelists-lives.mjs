// The Lives of the Evangelists Mark and Luke and of St. James the Brother of the Lord, in the witnesses' own words
// (2.1, his yes of 2026-12-12: the three saints whose icons the Calendar's readings need, the Gospels of Mark and
// Luke and the Epistle of James; docs/plans/v2.1/calendar-revamp/).
//
// Read by scripts/ingest-witness-lives.mjs, as the months' Lives are (november-lives.mjs says how a passage is
// cut and read). No prose of ours: a section's title names the place in the book, the reader names the witness,
// and the citation names the edition. Scripture is the app's own Bible.
//
// St. Jerome's chapter on St. James (Lives of Illustrious Men 2) is left out: it gives, as Jerome's own opinion
// against those who call James the son of Joseph by another wife, that he was the son of the Theotokos's sister.
// Eusebius (II.1.2) gives him as the son of Joseph, and Eusebius tells the rest of what Jerome tells, Hegesippus's
// account of his life and death included, at greater length (II.23).

/** archive.org scans of each printed volume (two printings where there are two). */
const SCAN = {
  npnf201: ["selectlibraryofn01scha"],
  npnf203: ["selectlibraryofn03scha", "selectlibraryofn03schauoft"],
  anf01: ["antenicenefather01robe", "antenicenefather01buff"],
};

const ED = {
  eusebius: "tr. Arthur Cushman McGiffert (NPNF II 1, 1890)",
  jerome: "tr. Ernest Cushing Richardson (NPNF II 3, 1892)",
  irenaeus: "tr. Alexander Roberts and W. H. Rambaut (ANF 1, 1885)",
};

/** The words every source line ends with, saying how the text was read. */
const READ =
  "CCEL's transcription of each volume read word for word against archive.org's scans of the same printing; where they differ, the printed page is followed. The editions' footnotes, page numbers and running heads, and their marks in the text, are left out; the paragraphs and the numbers at their heads are as printed. The section titles name the place in each book.";
const SCRIPTURE_READ = "Scripture is the King James Version, as the app's Bible carries it, word for word.";

const e = (vol, from, more) => ({ vol, from, scans: SCAN[vol], ...more });
const kjv = (book, label, chapter, from, to, more) => ({
  kind: "scripture",
  book,
  chapter,
  from,
  ...(to ? { to } : {}),
  title: `${label} ${chapter}:${from}${to ? `-${to}` : ""}`,
  citation: `${label} ${chapter}:${from}${to ? `-${to}` : ""} (King James Version)`,
  minWords: 5,
  ...more,
});

/** St. Irenaeus on the four Gospels, which names both Evangelists. */
const IRENAEUS_GOSPELS = e("anf01", "1. We have learned from none others the plan of our salvation", {
  paras: [0, 0],
  startAt: "Matthew also issued a written Gospel",
  endAfter: "during his residence at Ephesus in Asia.",
  title: "Against Heresies III.1.1",
  author: "Irenaeus of Lyons",
  citation: `St. Irenaeus, Against Heresies III.1.1, ${ED.irenaeus}`,
  minWords: 40,
});

export const LIVES = [
  {
    saint: "apostle-mark",
    slug: "life-of-mark",
    title: "The Life of St. Mark",
    subtitle: "From the Acts and the Epistles, St. Irenaeus, Eusebius and St. Jerome",
    originalLanguage: "grc",
    source: `${SCRIPTURE_READ} St. Irenaeus, Against Heresies III.1.1, ${ED.irenaeus}; Eusebius, Church History II.15, II.16.1 and III.39.15, ${ED.eusebius}; St. Jerome, Lives of Illustrious Men 8, ${ED.jerome}; public domain. ${READ}`,
    passages: [
      kjv("acts", "Acts", 12, 12),
      kjv("acts", "Acts", 12, 25),
      kjv("acts", "Acts", 15, 37, 39),
      kjv("colossians", "Colossians", 4, 10),
      kjv("2-timothy", "2 Timothy", 4, 11),
      kjv("philemon", "Philemon", 1, 24),
      kjv("1-peter", "1 Peter", 5, 13),
      IRENAEUS_GOSPELS,
      e("npnf201", "Chapter XV.--The Gospel according to Mark.", {
        heading: 1,
        title: "Church History II.15",
        author: "Eusebius of Caesarea",
        citation: `Eusebius, Church History II.15, ${ED.eusebius}`,
      }),
      e("npnf201", "Chapter XVI.--Mark first proclaimed Christianity to the Inhabitants of", {
        heading: 1,
        paras: [0, 0],
        title: "Church History II.16.1",
        author: "Eusebius of Caesarea",
        citation: `Eusebius, Church History II.16.1, ${ED.eusebius}`,
        minWords: 20,
      }),
      e("npnf201", '15. "This also the presbyter [960] said: Mark, having become the', {
        paras: [0, 0],
        title: "Church History III.39.15",
        author: "Eusebius of Caesarea, from Papias",
        citation: `Eusebius, Church History III.39.15, ${ED.eusebius}`,
      }),
      e("npnf203", "Mark [2374] the disciple and interpreter of Peter", {
        title: "Lives of Illustrious Men 8",
        author: "Jerome",
        citation: `St. Jerome, Lives of Illustrious Men 8, ${ED.jerome}`,
      }),
    ],
  },
  {
    saint: "apostle-luke",
    slug: "life-of-luke",
    title: "The Life of St. Luke",
    subtitle: "From his own books and St. Paul's, St. Irenaeus, Eusebius and St. Jerome",
    originalLanguage: "grc",
    source: `${SCRIPTURE_READ} St. Irenaeus, Against Heresies III.1.1 and III.14.1, ${ED.irenaeus}; Eusebius, Church History III.4.7-8, ${ED.eusebius}; St. Jerome, Lives of Illustrious Men 7, ${ED.jerome}; public domain. ${READ}`,
    passages: [
      kjv("luke", "Luke", 1, 1, 4),
      kjv("acts", "Acts", 1, 1, 2),
      kjv("colossians", "Colossians", 4, 14),
      kjv("2-timothy", "2 Timothy", 4, 11),
      kjv("philemon", "Philemon", 1, 24),
      IRENAEUS_GOSPELS,
      e("anf01", "1. But that this Luke was inseparable from Paul, and his", {
        paras: [0, 0],
        // The paragraph's printed number, which both scans read as the letter i.
        ocr: ["1"],
        title: "Against Heresies III.14.1",
        author: "Irenaeus of Lyons",
        citation: `St. Irenaeus, Against Heresies III.14.1, ${ED.irenaeus}`,
      }),
      e("npnf201", "7. But Luke, [609] who was of Antiochian parentage and a physician by", {
        to: "9. As to the rest of his followers",
        title: "Church History III.4.7-8",
        author: "Eusebius of Caesarea",
        citation: `Eusebius, Church History III.4.7-8, ${ED.eusebius}`,
      }),
      e("npnf203", "Luke [2366] a physician of Antioch", {
        title: "Lives of Illustrious Men 7",
        author: "Jerome",
        citation: `St. Jerome, Lives of Illustrious Men 7, ${ED.jerome}`,
      }),
    ],
  },
  {
    saint: "apostle-james-brother-of-the-lord",
    slug: "life-of-james-the-just",
    title: "The Life of St. James the Just",
    subtitle: "From the Scriptures, and Eusebius with Hegesippus",
    originalLanguage: "grc",
    source: `${SCRIPTURE_READ} Eusebius, Church History II.1.2-4 and II.23, with the words of Clement, Hegesippus and Josephus that Eusebius gives there, ${ED.eusebius}, public domain. ${READ}`,
    passages: [
      kjv("matthew", "Matthew", 13, 55),
      kjv("1-corinthians", "1 Corinthians", 15, 7),
      kjv("galatians", "Galatians", 1, 19),
      kjv("galatians", "Galatians", 2, 9),
      kjv("acts", "Acts", 12, 17),
      kjv("acts", "Acts", 15, 13, 21),
      kjv("acts", "Acts", 21, 18),
      e("npnf201", "2. Then James, whom the ancients surnamed the Just [239] on account of", {
        to: "5. At that time also the promise of our Saviour",
        title: "Church History II.1.2-4",
        author: "Eusebius of Caesarea",
        citation: `Eusebius, Church History II.1.2-4, ${ED.eusebius}`,
      }),
      e("npnf201", "Chapter XXIII.--The Martyrdom of James, who was called the Brother of", {
        heading: 1,
        title: "Church History II.23",
        author: "Eusebius of Caesarea, with Hegesippus and Josephus",
        citation: `Eusebius, Church History II.23, ${ED.eusebius}`,
      }),
    ],
  },
];

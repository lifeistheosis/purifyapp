// The Lives of the saints readers asked for, in the witnesses' own words (2.1; his yes of 2026-12-13, "start
// adding those saints first", to the list his Community tags of 2026-12-10 made: docs/plans/v2.1/SCOPE.md, A1).
//
// Read by scripts/ingest-witness-lives.mjs, as the months' Lives are (november-lives.mjs says how a passage is
// cut and read). No prose of ours: a section's title names the place in the book, the reader names the witness,
// and the citation names the edition. Scripture is the app's own Bible.
//
// Only a saint a witness wrote of has a Life here (docs/editorial/menologion-month.md): St. Dionysius the
// Areopagite, of whom St. Luke and Eusebius, with Dionysius of Corinth, write. The others of the list have their
// entry of plain facts, from the reference named under it.

/** archive.org scans of each printed volume. */
const SCAN = {
  npnf201: ["selectlibraryofn01scha"],
};

const ED = {
  eusebius: "tr. Arthur Cushman McGiffert (NPNF II 1, 1890)",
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

export const LIVES = [
  {
    saint: "dionysius-the-areopagite",
    slug: "life-of-dionysius-the-areopagite",
    title: "The Life of St. Dionysius the Areopagite",
    subtitle: "From the Acts of the Apostles, and Eusebius with Dionysius of Corinth",
    originalLanguage: "grc",
    source: `${SCRIPTURE_READ} Eusebius, Church History III.4.11 and IV.23.3, ${ED.eusebius}; public domain. ${READ}`,
    passages: [
      // St. Paul at Athens and before the Areopagus, to the Areopagite who believed.
      kjv("acts", "Acts", 17, 16, 34),
      e("npnf201", "11. Besides these, that Areopagite, named Dionysius, who was the first", {
        to: "12. But the events connected with the apostolic succession we shall",
        title: "Church History III.4.11",
        author: "Eusebius of Caesarea",
        citation: `Eusebius, Church History III.4.11, ${ED.eusebius}`,
      }),
      e("npnf201", "3. He mentions Quadratus [1248] also, stating that he was appointed", {
        paras: [0, 0],
        startAt: "He records, moreover, that Dionysius the Areopagite",
        endAfter: "first obtained the episcopate of the church at Athens.",
        title: "Church History IV.23.3",
        author: "Eusebius of Caesarea, with Dionysius of Corinth",
        citation: `Eusebius, Church History IV.23.3, ${ED.eusebius}`,
        minWords: 20,
      }),
    ],
  },
];

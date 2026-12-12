// The Lives of the Prophets Moses and Isaiah, in Scripture's own words (2.1, his word of 2026-12-12, "add moses
// isaiah and solomon too": the writers of the Old Testament readings the Church reads most, so the Calendar's
// readings wear their icons; docs/plans/v2.1/calendar-revamp/).
//
// Read by scripts/ingest-witness-lives.mjs, as the months' Lives are (november-lives.mjs says how a passage is
// cut and read). No prose of ours: a section's title names the place in the book, and the citation names the
// edition. Scripture is the app's own Bible: Brenton's Septuagint for the Old Testament, the King James Version
// for the New.
//
// The one early witness to the Prophet Isaiah's death in the volumes the app reads from, St. Justin Martyr's
// Dialogue with Trypho 120 ("Isaiah, whom you sawed asunder with a wooden saw"), is left out: it is said against
// Trypho's people, and goes on to call the death "a mysterious type of Christ being about to cut your nation in
// two". His Life is Scripture alone.
//
// King Solomon, whose books (Proverbs, Ecclesiastes, the Song and Wisdom) the Church reads as often as these
// two, has no page and so no Life here: the calendar keeps no day of his own, and every saint's page carries
// one. His books wear his icon all the same (lib/calendar/readingWriters.ts).

/** The words every source line ends with, saying how the text was read. */
const SCRIPTURE_READ =
  "Scripture is Brenton's English Septuagint (1851) for the Old Testament and the King James Version for the New, as the app's Bible carries them, word for word; public domain. The section titles name the place in each book.";

const at = (chapter, from, to) => `${chapter}:${from}${to ? `-${to}` : ""}`;

const brenton = (book, label, chapter, from, to, more) => ({
  kind: "scripture",
  book,
  chapter,
  from,
  ...(to ? { to } : {}),
  title: `${label} ${at(chapter, from, to)}`,
  citation: `${label} ${at(chapter, from, to)} (Brenton's Septuagint, 1851)`,
  minWords: 5,
  ...more,
});

const kjv = (book, label, chapter, from, to, more) => ({
  kind: "scripture",
  book,
  chapter,
  from,
  ...(to ? { to } : {}),
  title: `${label} ${at(chapter, from, to)}`,
  citation: `${label} ${at(chapter, from, to)} (King James Version)`,
  minWords: 5,
  ...more,
});

export const LIVES = [
  {
    saint: "prophet-moses",
    slug: "life-of-moses",
    title: "The Life of the Prophet Moses",
    subtitle: "From the books of the Law, the Gospel and the Epistle to the Hebrews",
    originalLanguage: "grc",
    source: `Exodus 2, 3, 14 and 34, Numbers 12 and Deuteronomy 34; St. Matthew 17 and Hebrews 11. ${SCRIPTURE_READ}`,
    passages: [
      brenton("exodus", "Exodus", 2, 1, 15),
      brenton("exodus", "Exodus", 3, 1, 14),
      brenton("exodus", "Exodus", 14, 21, 31),
      brenton("exodus", "Exodus", 34, 28, 35),
      brenton("numbers", "Numbers", 12, 1, 8),
      brenton("deuteronomy", "Deuteronomy", 34, 1, 12),
      kjv("matthew", "Matthew", 17, 1, 3),
      kjv("hebrews", "Hebrews", 11, 23, 29),
    ],
  },
  {
    saint: "prophet-isaiah",
    slug: "life-of-isaiah",
    title: "The Life of the Prophet Isaiah",
    subtitle: "From his own book, Sirach and the Gospels",
    originalLanguage: "grc",
    source: `Isaiah 1, 6, 7, 37 and 38 and Sirach 48; St. Luke 4 and St. John 12. ${SCRIPTURE_READ}`,
    passages: [
      brenton("isaiah", "Isaiah", 1, 1),
      brenton("isaiah", "Isaiah", 6, 1, 9),
      brenton("isaiah", "Isaiah", 7, 10, 14),
      brenton("isaiah", "Isaiah", 37, 1, 7),
      brenton("isaiah", "Isaiah", 37, 33, 37),
      brenton("isaiah", "Isaiah", 38, 1, 8),
      brenton("sirach", "Sirach", 48, 22, 25),
      kjv("luke", "Luke", 4, 16, 21),
      kjv("john", "John", 12, 37, 41),
    ],
  },
];

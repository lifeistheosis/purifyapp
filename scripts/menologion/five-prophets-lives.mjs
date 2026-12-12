// The Lives of the Prophets Jeremiah, Ezekiel, Zechariah, Joel and Amos, in Scripture's own words (2.1, his word of
// 2026-12-12, "add ezekiel jeremiah zechariah joel and amos too": the books of Lent's lessons that wore no icon on
// the Calendar once Moses and Isaiah had theirs; docs/plans/v2.1/calendar-revamp/).
//
// Read by scripts/ingest-witness-lives.mjs, as moses-isaiah-lives.mjs is. No prose of ours: a section's title names
// the place in the book, and the citation names the edition. Scripture is the app's own Bible: Brenton's
// Septuagint for the Old Testament, the King James Version for the New. Jeremiah is numbered as the Septuagint
// and the app's Bible number him, so his dungeon is chapter 45 and his going down into Egypt chapter 50 (the King
// James Version's 38 and 43).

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
    saint: "prophet-jeremiah",
    slug: "life-of-jeremiah",
    title: "The Life of the Prophet Jeremiah",
    subtitle: "From his own books, the Maccabees and the Gospel",
    originalLanguage: "grc",
    source: `Jeremiah 1, 20, 45 and 50 (the Septuagint's numbering), Lamentations 1 and 2 Maccabees 2 and 15; St. Matthew 2. ${SCRIPTURE_READ}`,
    passages: [
      brenton("jeremiah", "Jeremiah", 1, 1, 10),
      brenton("jeremiah", "Jeremiah", 20, 7, 9),
      brenton("jeremiah", "Jeremiah", 45, 6, 13),
      brenton("jeremiah", "Jeremiah", 50, 4, 7),
      brenton("lamentations", "Lamentations", 1, 1),
      brenton("2-maccabees", "2 Maccabees", 2, 1, 5),
      brenton("2-maccabees", "2 Maccabees", 15, 12, 16),
      kjv("matthew", "Matthew", 2, 17, 18),
    ],
  },
  {
    saint: "prophet-ezekiel",
    slug: "life-of-ezekiel",
    title: "The Life of the Prophet Ezekiel",
    subtitle: "From his own book and Sirach",
    originalLanguage: "grc",
    source: `Ezekiel 1, 3, 37 and 44 and Sirach 49. ${SCRIPTURE_READ}`,
    passages: [
      brenton("ezekiel", "Ezekiel", 1, 1, 3),
      brenton("ezekiel", "Ezekiel", 1, 25, 28),
      brenton("ezekiel", "Ezekiel", 3, 1, 3),
      brenton("ezekiel", "Ezekiel", 37, 1, 10),
      brenton("ezekiel", "Ezekiel", 44, 1, 3),
      brenton("sirach", "Sirach", 49, 8),
    ],
  },
  {
    saint: "prophet-zechariah",
    slug: "life-of-zechariah",
    title: "The Life of the Prophet Zechariah",
    subtitle: "From his own book, Ezra and the Gospel",
    originalLanguage: "grc",
    source: `Zechariah 1, 5 and 9 and Ezra 5; St. Matthew 21. ${SCRIPTURE_READ}`,
    passages: [
      brenton("zechariah", "Zechariah", 1, 1),
      brenton("ezra", "Ezra", 5, 1, 2),
      brenton("zechariah", "Zechariah", 5, 1, 2),
      brenton("zechariah", "Zechariah", 9, 9),
      kjv("matthew", "Matthew", 21, 4, 5),
    ],
  },
  {
    saint: "prophet-joel",
    slug: "life-of-joel",
    title: "The Life of the Prophet Joel",
    subtitle: "From his own book and the Acts",
    originalLanguage: "grc",
    source: `Joel 1 and 2; the Acts 2. ${SCRIPTURE_READ}`,
    passages: [
      brenton("joel", "Joel", 1, 1),
      brenton("joel", "Joel", 2, 12, 13),
      brenton("joel", "Joel", 2, 28, 32),
      kjv("acts", "Acts", 2, 14, 21),
    ],
  },
  {
    saint: "prophet-amos",
    slug: "life-of-amos",
    title: "The Life of the Prophet Amos",
    subtitle: "From his own book and the Acts",
    originalLanguage: "grc",
    source: `Amos 1, 5, 7 and 9; the Acts 15. ${SCRIPTURE_READ}`,
    passages: [
      brenton("amos", "Amos", 1, 1),
      brenton("amos", "Amos", 7, 10, 15),
      brenton("amos", "Amos", 5, 21, 24),
      brenton("amos", "Amos", 9, 11, 12),
      kjv("acts", "Acts", 15, 13, 17),
    ],
  },
];

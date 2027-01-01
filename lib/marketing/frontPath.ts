import type { ChurchId } from "@/lib/history/churches";

/**
 * The front page under its first screen (2.1, his word of 2026-12-26: "I also want the rest of the front page
 * redesigned"; docs/plans/v2.1/suggestions/notes/64-front-page-rest/). The title over it says five things by turns:
 * pray with, learn about, sing with, read about, discover. Each word stands here by itself, over the thing it names, and
 * a visitor uses that thing on the page.
 */

/**
 * What waits for a priest: these lines, those of PATH_CHURCH and those of PATH_DISCOVER. Edgar's yes is to every word of them,
 * and not one changes without him. Until the priest has answered they are written here, in English, and nowhere else; then
 * they go into the 21 catalogs.
 *
 * The question a Christian who is not Orthodox asks first, and its answer (2026-12-26, "Yes to the words"). `called` is the
 * other way to begin, should the priest rather not have the line begin with Christ: "Called by", small, over His name, as
 * History's own page has it.
 */
export const PATH_ASK = {
  asks: "Where did the Church of the Apostles go?",
  answers: "She never left.",
  same: "The Orthodox Church is that same Church, continued to this day.",
  called: false as boolean,
} as const;

/**
 * The four Apostles beside it: which of the Churches (lib/history/churches.ts, whose order they keep), whose page each opens,
 * and his icon (public/front/, scripts/art/front-path.mjs).
 */
export const PATH_FOUR: Readonly<Partial<Record<ChurchId, { saint: string; icon: string }>>> = {
  jerusalem: { saint: "apostle-james-brother-of-the-lord", icon: "st-james" },
  antioch: { saint: "apostle-peter", icon: "st-peter" },
  alexandria: { saint: "apostle-mark", icon: "st-mark" },
  constantinople: { saint: "apostle-andrew", icon: "st-andrew" },
};

/**
 * What takes turns under Learn, in his order (his words of 2026-12-26): three lines on the Church. Each has one sentence out
 * of the library, which gives its sources there (__tests__/frontPath.test.ts), the page it opens, named in the site's own
 * words, and a picture, all cut to one frame (scripts/art/front-path.mjs; `wide` is how wide its larger file is).
 *
 * The lines have his yes, and wait for a priest as those over them do. The first picture is a chalice and not an icon of
 * Christ, since He stands right over it (2026-12-27).
 */
export const PATH_CHURCH = [
  {
    key: "millennium",
    line: "About the Church of the first millennium.",
    says: "Around the year 155 St. Justin Martyr described the Sunday Eucharist to a pagan emperor. The Divine Liturgy keeps its shape to this day.",
    href: "/history",
    opens: "onboard.day1.history.title",
    picture: "chalice",
    wide: 1190,
  },
  {
    key: "scriptures",
    line: "About the Church that gathered the Scriptures.",
    says: "The Bible did not come to the Church from outside: she received it, read it in her assemblies and handed it on.",
    href: "/theology/the-canon-of-scripture",
    opens: "study.theology.readStudy",
    picture: "evangelist",
    wide: 706,
  },
  {
    key: "apostles",
    line: "About the Church the Apostles left us.",
    says: "She keeps what the Apostles taught and is shepherded by those they appointed and their successors.",
    href: "/theology/holy-church",
    opens: "study.theology.readStudy",
    picture: "apostles",
    wide: 868,
  },
] as const;

/**
 * The chant under Sing. `plays` is whether its recording plays on this page: where it does not, the same button opens the
 * chant's own page, and nothing else changes. Another chant is another slug and version here, and nothing else.
 */
export const PATH_CHANT = { slug: "psalm-135", variant: "en", plays: false } as const;

/**
 * Where the words over the door are said: "He saith unto them, Come and see." He says them to two, and Arabic has a form
 * of its own for two: there they are the same words as Philip says them to one, a little on. The Greek Church's own text,
 * whose words stand there in Greek, counts one verse more by here (__tests__/frontPath.test.ts).
 */
export const PATH_COME: { book: string; chapter: number; from: number; said: Record<string, number | undefined> } = {
  book: "john",
  chapter: 1,
  from: 39,
  said: { ar: 46, el: 40 },
};

/** What stands under Discover: his line of 2026-12-26, and a sentence of ours with his yes. It waits for a priest too. */
export const PATH_DISCOVER = {
  line: "The Apostles, and those they taught.",
  says: "St. Ignatius and St. Polycarp learned from the Apostle John himself. Read them, and the saints of every century since.",
} as const;

/** A saint of the wall whose picture there is this page's own, since the site keeps no cover portrait of him. */
export const PATH_OWN_FACE: Readonly<Record<string, string>> = { "clement-of-rome": "/front/st-clement.v1.webp" };

/**
 * The saints of the wall, column by column, true icons all (lib/today/saintFaces.ts; docs/licensing/COVER_ICONS.md). It says
 * what the words beside it say (his choice of 2026-12-26: "The Apostles, and those they taught"): the Apostles stand first,
 * St. Polycarp beside St. John, who taught him, and then the saints after them, to the nineteenth century. The last column
 * stands only on a wide window. St. Peter, St. Mark and St. Andrew are not here: they stand further up, each with his
 * Church (his word of 2026-12-27), and nobody stands twice. St. John Chrysostom is not here either: he speaks under Read.
 * Nor are St. Ignatius, whose fresco is on the heritage list (lib/marketing/heritagePictures.ts), and St. Matthew and
 * St. Cyril of Alexandria: his icon is of Hilandar on Mount Athos, and of St. Cyril's nobody says where it is kept.
 */
export const PATH_WALL: readonly (readonly string[])[] = [
  ["apostle-luke", "apostle-john", "apostle-philip", "theotokos"],
  ["mary-magdalene", "polycarp-of-smyrna", "clement-of-rome", "spyridon-of-trimythous"],
  ["eustathius-of-antioch", "anthony-the-great", "gregory-of-nyssa", "gregory-palamas"],
  ["athanasius-the-great", "nicholas-the-wonderworker", "basil-the-great", "meletius-of-antioch"],
  ["tarasius-of-constantinople", "seraphim-of-sarov", "gregory-theologian", "arsenius-the-great"],
];
/** The saints a phone's row holds, in its order: the Apostles and those they taught, then down the centuries. The first is
 *  the one the page names before anyone has touched it. */
export const PATH_ROW = [
  "apostle-john",
  "polycarp-of-smyrna",
  "apostle-luke",
  "clement-of-rome",
  "apostle-philip",
  "mary-magdalene",
  "theotokos",
  "anthony-the-great",
  "athanasius-the-great",
  "nicholas-the-wonderworker",
  "gregory-of-nyssa",
  "seraphim-of-sarov",
] as const;
/** What stands under a saint's name: when, and one fact a newcomer understands, out of that saint's own page. */
export const PATH_WHO: Readonly<Record<string, string>> = {
  "apostle-john": "1st century · Ephesus",
  "polycarp-of-smyrna": "2nd century · Taught by the Apostle John",
  "clement-of-rome": "1st century · Had seen the Apostles",
  "eustathius-of-antioch": "4th century · Antioch",
  "apostle-luke": "1st century · Antioch",
  "apostle-philip": "1st century · Hierapolis",
  "mary-magdalene": "1st century · Magdala",
  theotokos: "1st century · The Virgin Mary",
  "athanasius-the-great": "4th century · Alexandria",
  "nicholas-the-wonderworker": "4th century · Myra",
  "basil-the-great": "4th century · Caesarea",
  "gregory-of-nyssa": "4th century · Brother of St. Basil",
  "meletius-of-antioch": "4th century · Antioch",
  "gregory-theologian": "4th century · Constantinople",
  "anthony-the-great": "4th century · Egypt",
  "spyridon-of-trimythous": "4th century · Cyprus",
  "arsenius-the-great": "5th century · Egypt",
  "tarasius-of-constantinople": "8th century · Constantinople",
  "gregory-palamas": "14th century · Thessaloniki",
  "seraphim-of-sarov": "19th century · Sarov",
};

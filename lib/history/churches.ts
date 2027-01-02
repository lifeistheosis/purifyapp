// The Churches of "From Christ to today" (note 76). His word, 2026-12-27: "we're going to do all the canonical ones ... Just
// do the major canonical ones, put their lineage", and of these twelve: "Use these twelve".
//
// They stand by age and never by rank. The app takes no side between Churches: nothing here says who is in communion with
// whom (.claude/rules/content.md, "No side between the canonical Churches"). Each stands with the saint it began with and its
// first bishop today (where each name is read: docs/plans/v2.1/suggestions/notes/72-orthodox-history/README.md). Nothing is
// claimed beyond what each Church hands down.

export type ChurchId =
  | "jerusalem" | "antioch" | "alexandria" | "rome" | "constantinople" | "cyprus"
  | "greece" | "georgia" | "bulgaria" | "russia" | "serbia" | "romania";

/** Whose photograph a picture is, where its licence asks for a name (CC BY): the words, the licence and its deed, the maker's page. */
export interface PhotoCredit {
  says: string;
  licence: string;
  deed: string;
  source: string;
}

export interface Church {
  id: ChurchId;
  /** Its name, and its line's title. */
  name: string;
  /**
   * It is named after a land and not after its bishop's city, so a man of its line is not called "Bishop of" it: his page says
   * "In the line of the Church of" (the Overseer, December 27, 2026). It is true of every man, and gives nobody a title.
   */
  land?: true;
  /** The saint it began with, whose icon stands for it. */
  saint: string;
  /** When, for the Churches that came after the Apostles' own. */
  year?: string;
  /**
   * That saint was not its bishop: a teacher, a king, a prince. So the saint stands before its first bishop, with the year and
   * with what History tells of it, where it has the event; `says` it in words that do not name the saint a second time.
   */
  begins?: { event?: string; says?: string };
  /** The Church its line goes back through (docs/plans/v2.0/patriarchs-lineages.md, "Back to"): a door to that line stands before its own. */
  from?: ChurchId;
  /** Its first bishop today. */
  today?: string;
  /** The last bishop of its line here and the year it ends, for the one that does. */
  last?: { name: string; year: string };
  /** Its picture's photographer, where the licence asks for one. The other eleven are icons in the public domain. */
  credit?: PhotoCredit;
}

export const CHURCHES: readonly Church[] = [
  // Eusebius, Church History II.1: "the first to be made bishop of the church of Jerusalem".
  { id: "jerusalem", name: "Jerusalem", saint: "St. James", today: "Theophilos III" },
  // Eusebius III.36: St. Ignatius, "second in succession to Peter".
  { id: "antioch", name: "Antioch", saint: "St. Peter", today: "John X" },
  // Eusebius II.16: Mark "first established churches in Alexandria"; II.24: Annianus "succeeded Mark the Evangelist".
  { id: "alexandria", name: "Alexandria", saint: "St. Mark", today: "Theodoros II" },
  // Eusebius III.4: Linus "was Peter's successor in the episcopate of the church there". The line ends with Leo IX, in whose
  // year the Great Schism is dated (docs/plans/v2.0/patriarchs-lineages.md, "Rome after 1054").
  { id: "rome", name: "Rome", saint: "St. Peter", last: { name: "Leo IX", year: "1054" } },
  // The Ecumenical Patriarchate's own list (data/history/succession/constantinople.json).
  { id: "constantinople", name: "Constantinople", saint: "St. Andrew", today: "Bartholomew" },
  // Acts 13:4 and 15:39: Barnabas "sailed unto Cyprus", his own country (Acts 4:36).
  { id: "cyprus", name: "Cyprus", land: true, saint: "St. Barnabas", today: "Georgios" },
  // Acts 17:34; Eusebius III.4: "the first bishop of the church at Athens". The Church's own calendar has St. Hierotheus before
  // him, and so has its line (docs/plans/theology/lines/for-a-priest.md, "Who stands first").
  { id: "greece", name: "Greece", land: true, saint: "St. Dionysius", today: "Ieronymos II" },
  // Socrates, Church History I.20: "In what Manner the Iberians were converted to Christianity".
  { id: "georgia", name: "Georgia", land: true, saint: "St. Nino", year: "4th century", begins: { event: "conversion-of-georgia", says: "The Conversion of Georgia" }, today: "Shio III" },
  { id: "bulgaria", name: "Bulgaria", land: true, saint: "St. Boris", year: "870", begins: {}, from: "constantinople", today: "Daniil" },
  { id: "russia", name: "Russia", land: true, saint: "St. Vladimir", year: "988", begins: { event: "conversion-of-kievan-rus" }, from: "constantinople", today: "Kirill" },
  { id: "serbia", name: "Serbia", land: true, saint: "St. Sava", year: "1219", from: "constantinople", today: "Porfirije" },
  // Iachint is Hyacinth in Romanian, and his name in his own Church's English. No icon of him with known rights was found, so a
  // church of Curtea de Argeș, where he lived, stands for its line.
  {
    id: "romania", name: "Romania", land: true, saint: "St. Iachint", year: "1359", from: "constantinople", today: "Daniel",
    credit: {
      says: "The church of St. Nicholas, Curtea de Argeș. Photograph by fusion-of-horizons, shown in part.",
      licence: "CC BY 2.0",
      deed: "https://creativecommons.org/licenses/by/2.0/",
      source: "https://commons.wikimedia.org/wiki/File:St._Nicholas_Church_at_Curtea_de_Arges,_Romania.jpg",
    },
  },
];

/** The door of a Church's line. */
export const churchHref = (id: ChurchId) => `/history/apostolic-succession/${id}`;

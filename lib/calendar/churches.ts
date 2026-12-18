/**
 * The Churches a reader can choose as their own (his word, 2026-12-17: "add all", then "All at once"; the plan is
 * docs/plans/jurisdictions.md, step 2). Each is named as it names itself, and the list is in the order of the
 * alphabet: it takes no side where Churches are in dispute (Ukraine's two, Ohrid). Choosing one sets the calendar the
 * reader follows (lib/calendar/styleDefault.ts) and the order of the daily course they read (lib/calendar/course.ts).
 *
 * Pure: no window.
 */
import type { CourseOrder } from "./course";

export type ChurchId =
  | "albania"
  | "alexandria"
  | "antioch"
  | "antiochian-north-america"
  | "athos"
  | "bulgaria"
  | "constantinople"
  | "cyprus"
  | "czech-slovakia"
  | "estonia"
  | "finland"
  | "georgia"
  | "goa"
  | "greece"
  | "jerusalem"
  | "oca"
  | "ohrid"
  | "poland"
  | "romania"
  | "rocor"
  | "russia"
  | "serbia"
  | "ukraine-ocu"
  | "ukraine-uoc";

/**
 * Whose list a Church's readings are proved against: its own, or a sister Church's that keeps the same Typikon (named,
 * and named to him), or none yet.
 */
export type Proof = "own" | { kin: ChurchId } | null;

export type Church = {
  id: ChurchId;
  /** Its own name, in English. */
  name: string;
  /** The calendar its fixed feasts keep. */
  calendar: "new" | "old";
  /** The order of the daily course it reads. */
  order: CourseOrder;
  /** Pascha by the Orthodox reckoning, or the Western (Finland's). */
  pascha: "orthodox" | "western";
  /** Whose list its readings are proved against (docs/plans/jurisdictions.md, step 2). */
  proof: Proof;
  /**
   * Where its own books keep an order of their own in the winter weeks (20 December to the Publican) that no rule
   * found explains, so the course reads the nearest proved order's there and the picker says so (his word,
   * 2026-12-17: "do recommended").
   */
  winter?: "nearest";
};

/**
 * Whether the app's feasts, fasts and seasons follow each reckoning of Pascha, as the daily course does. The Western
 * (Finland's) does since step B of docs/plans/jurisdictions.md (2026-12-17, his "Yes to both"), held by
 * lib/calendar/__tests__/paschaReckoning.test.ts, which fails on any place a reader sees that counts from Pascha
 * without the reader's own.
 */
export const PASCHA_FOLLOWED: Record<Church["pascha"], boolean> = { orthodox: true, western: true };

/**
 * The setting opens for readers only when every Church below has its proof and the app follows its Pascha (his word,
 * 2026-12-17: "All at once"; his yes to the picker the same day: "Yes to the picker").
 * lib/calendar/__tests__/churches.test.ts refuses it open sooner. Opened at his word, 2026-12-18: "Open the setting".
 */
export const CHURCH_SETTING_OPEN = true;

const LIST: Church[] = [
  { id: "antiochian-north-america", name: "Antiochian Orthodox Christian Archdiocese of North America", calendar: "new", order: "greek", pascha: "orthodox", proof: { kin: "cyprus" } },
  { id: "bulgaria", name: "Bulgarian Orthodox Church", calendar: "new", order: "greek", pascha: "orthodox", proof: { kin: "cyprus" } },
  { id: "cyprus", name: "Church of Cyprus", calendar: "new", order: "greek", pascha: "orthodox", proof: "own" },
  { id: "greece", name: "Church of Greece", calendar: "new", order: "greek", pascha: "orthodox", proof: { kin: "cyprus" } },
  { id: "constantinople", name: "Ecumenical Patriarchate of Constantinople", calendar: "new", order: "greek", pascha: "orthodox", proof: { kin: "cyprus" } },
  { id: "estonia", name: "Estonian Apostolic Orthodox Church", calendar: "new", order: "estonia", pascha: "orthodox", proof: "own" },
  { id: "finland", name: "Finnish Orthodox Church", calendar: "new", order: "finland", pascha: "western", proof: "own", winter: "nearest" },
  { id: "georgia", name: "Georgian Orthodox Church", calendar: "old", order: "slavic", pascha: "orthodox", proof: "own" },
  { id: "goa", name: "Greek Orthodox Archdiocese of America", calendar: "new", order: "greek", pascha: "orthodox", proof: { kin: "cyprus" } },
  { id: "alexandria", name: "Greek Orthodox Patriarchate of Alexandria", calendar: "new", order: "greek", pascha: "orthodox", proof: { kin: "cyprus" } },
  { id: "antioch", name: "Greek Orthodox Patriarchate of Antioch", calendar: "new", order: "greek", pascha: "orthodox", proof: { kin: "cyprus" } },
  { id: "jerusalem", name: "Greek Orthodox Patriarchate of Jerusalem", calendar: "old", order: "greek", pascha: "orthodox", proof: "own" },
  { id: "ohrid", name: "Macedonian Orthodox Church (Archdiocese of Ohrid)", calendar: "old", order: "serbia", pascha: "orthodox", proof: "own" },
  { id: "athos", name: "Mount Athos", calendar: "old", order: "greek", pascha: "orthodox", proof: { kin: "jerusalem" } },
  { id: "albania", name: "Orthodox Autocephalous Church of Albania", calendar: "new", order: "greek", pascha: "orthodox", proof: { kin: "cyprus" } },
  { id: "oca", name: "Orthodox Church in America", calendar: "new", order: "slavic", pascha: "orthodox", proof: "own" },
  { id: "czech-slovakia", name: "Orthodox Church of the Czech Lands and Slovakia", calendar: "old", order: "czech", pascha: "orthodox", proof: "own", winter: "nearest" },
  { id: "ukraine-ocu", name: "Orthodox Church of Ukraine", calendar: "new", order: "ocu", pascha: "orthodox", proof: "own" },
  { id: "poland", name: "Polish Orthodox Church", calendar: "old", order: "slavic", pascha: "orthodox", proof: { kin: "russia" } },
  { id: "romania", name: "Romanian Orthodox Church", calendar: "new", order: "romania", pascha: "orthodox", proof: "own" },
  { id: "russia", name: "Russian Orthodox Church", calendar: "old", order: "slavic", pascha: "orthodox", proof: "own" },
  { id: "rocor", name: "Russian Orthodox Church Outside of Russia", calendar: "old", order: "slavic", pascha: "orthodox", proof: { kin: "russia" } },
  { id: "serbia", name: "Serbian Orthodox Church", calendar: "old", order: "serbia", pascha: "orthodox", proof: "own" },
  { id: "ukraine-uoc", name: "Ukrainian Orthodox Church", calendar: "old", order: "slavic", pascha: "orthodox", proof: { kin: "russia" } },
];

/** Every Church, in the order of the alphabet by its own name. */
export const CHURCHES: readonly Church[] = [...LIST].sort((a, b) => a.name.localeCompare(b.name, "en"));

export function churchById(id: string | null | undefined): Church | null {
  return CHURCHES.find((c) => c.id === id) ?? null;
}

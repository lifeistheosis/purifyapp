// The picture of each day of a first week, for its card on Today (2.1, his Yes of January 1, 2027;
// docs/plans/v2.1/start-card/README.md). The picture says what the day is before a word is read.
//
// Each is one the app carries, so none waits for a signal (lib/onboarding/__tests__/weekPicture.test.ts), and each is held
// so that the card's close is never over a face.

import type { DayOneKey } from "./space";
import type { WeekStepKey } from "./week";

export type WeekPicture = {
  src: string;
  /** Where the picture is held when the card cuts it, as CSS object-position. */
  at: string;
  /** A wide drawing, which takes two thirds of the card; an icon, or a picture as narrow as one, takes half. */
  wide: boolean;
  /** How wide a narrow one may be for its height on a card wider than a phone's: a square shows a tall icon from the
   *  hair to the beard. */
  whole: number;
  /** On the low card of a day that is kept, it is drawn as many times the card's height, past its foot, as far as its own
   *  width allows (--most in app/globals.css). */
  tall?: number;
  /** On the narrowest cards, a page of 337 and less, whether the day waits or is kept: there the words take a line more,
   *  and the card is taller than the picture is wide. */
  small?: { at: string; tall: number };
  /** In Arabic and Urdu the card is the other way round, and the picture is not: where it is held there, and how far in its
   *  fade comes, as a share of what it is elsewhere. */
  rtl?: { at: string; fade?: number };
};

const wide = (src: string, at = "50% 50%"): WeekPicture => ({ src, at, wide: true, whole: 1.54 });
const narrow = (src: string, at = "50% 50%", whole = 1.18): WeekPicture => ({ src, at, wide: false, whole });

const START = wide("/art/start.v2.webp");
const RULE = wide("/art/rule.v2.webp", "50% 42%");
// His head stands at the picture's right, where the card has its close. Held by that side, and nearer on a low card, his
// eyes are beside it and below it. Read from the right, that side is the one that fades, so the fade stops before him.
const JOHN: WeekPicture = { ...narrow("/covers/john.v1.jpg", "100% 0%", 1.25), tall: 1.75, small: { at: "80% 0%", tall: 1.4 }, rtl: { at: "100% 0%", fade: 0.4 } };
// Two of its windows: as wide as the others it showed four, and none of them whole.
const YEAR = narrow("/art/calendar.v2.webp", "66% 50%");
const READING = wide("/art/reading.v2.webp", "60% 50%");
// Lower than the middle, where the close lay over a bishop's face.
const COUNCILS = wide("/art/councils.v2.webp", "50% 60%");
const HISTORY = wide("/art/history.v2.webp");
const THEOLOGY = wide("/art/theology.v2.webp");
const PENTECOST = narrow("/today/pentecost.v1.webp", "50% 40%", 1);
const PARISH = wide("/art/parish.v2.webp");

export const WEEK_PICTURES: Readonly<Record<WeekStepKey | DayOneKey, WeekPicture>> = {
  whatIsPrayer: START,
  startHere: START,
  yourRule: RULE,
  morningRule: RULE,
  morningPrayers: RULE,
  readings: wide("/art/bible.v2.webp", "60% 50%"),
  psalter: { ...narrow("/covers/david.v1.jpg", "60% 14%", 1.18), small: { at: "50% 14%", tall: 1.5 }, rtl: { at: "68% 14%" } },
  gospelJohn: JOHN,
  gospelsPlan: JOHN,
  churchYear: YEAR,
  feasts: YEAR,
  prayFathers: READING,
  fathersPath: READING,
  readingPaths: READING,
  beforeSleep: narrow("/today/evening.v2.webp", "50% 72%"),
  trisagion: wide("/art/chants.v2.webp", "50% 40%"),
  councils: COUNCILS,
  nicaea: COUNCILS,
  ephesus: COUNCILS,
  chalcedon: COUNCILS,
  carthage: COUNCILS,
  leo: COUNCILS,
  history: HISTORY,
  schism: HISTORY,
  afterChalcedon: HISTORY,
  theology: THEOLOGY,
  creed: THEOLOGY,
  saintsLives: wide("/art/saints.v2.webp"),
  job: wide("/art/walkthroughs.v2.webp"),
  pentecost: PENTECOST,
  ignatius: PENTECOST,
  maryOfEgypt: { ...narrow("/saints/icons/mary-of-egypt.v3.jpg", "50% 14%", 1), small: { at: "50% 14%", tall: 1.3 } },
  jesusPrayer: { ...narrow("/saints/icons/gregory-palamas.v3.jpg", "50% 26%", 0.96), small: { at: "50% 20%", tall: 1.3 } },
  signOfCross: { ...narrow("/icons/prayer/christ-pantocrator.v3.jpg", "50% 8%", 1), small: { at: "38% 4%", tall: 1.3 } },
  firstLiturgy: PARISH,
  parish: PARISH,
};

/** The week's end: the church, whole, its cross never cut. */
export const WEEK_END_PICTURE = PARISH;

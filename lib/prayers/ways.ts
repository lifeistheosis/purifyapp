// The four ways to pray on Prayers, each a page of its own (2.1, N25). Pure.
//
// One picture each, all four our own drawings in black and white, so that they are one set and take the look's colors
// (components/ui/Print.tsx). Cut from drawings the app has: docs/licensing/OWN_MEDIA.md, "The four ways to pray".

export type Way = {
  id: "learn" | "rope" | "chants" | "hours";
  href: string;
  nameKey: string;
  /** Its one line; with `count`, a line that counts. */
  lineKey: string;
  count?: number;
  picture: string;
};

/** How many lessons Learn to pray has; held to the lessons themselves by a test, so that Prayers does not carry them. */
export const LESSON_COUNT = 6;

const picture = (id: Way["id"]) => `/art/prayers/${id}.v1.webp`;

export const WAYS: readonly Way[] = [
  { id: "learn", href: "/prayers/learning", nameKey: "ui.learnToPray", lineKey: "prayers.lessonCount", count: LESSON_COUNT, picture: picture("learn") },
  { id: "rope", href: "/prayers/prayer-rope", nameKey: "prayers.jesusPrayer", lineKey: "prayers.rope.title", picture: picture("rope") },
  { id: "chants", href: "/chants", nameKey: "chants.title", lineKey: "chants.door.kicker", picture: picture("chants") },
  { id: "hours", href: "/prayers/hours", nameKey: "ui.theHours", lineKey: "prayers.hours.meta", picture: picture("hours") },
];

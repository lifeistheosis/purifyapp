// The feasts that move with Pascha, in the reading room (lib/reading/cards.ts, MOVABLE; lib/reading/select.ts,
// featuredFor).
//
// What a reader would notice if this broke: the wrong saint's book at the top of the room on a Sunday of Great Lent.
// The second and the fifth Sundays were counted a week early until St. John of the Ladder's Sunday was added between
// them: on April 11, 2027 the room would have put St. Mary of Egypt's Life at its top as the feast's book, a week
// before her own Sunday, on the Sunday that is St. John's.

import { describe, expect, it } from "vitest";

import table from "@/data/calendar/movable-readings.json";
import { orthodoxPascha } from "@/lib/calendar/pascha";
import { buildRoom, feastsOf } from "@/lib/reading/cards";
import { featuredFor } from "@/lib/reading/select";
import { MOVABLE_FEAST_KEYS } from "@/lib/saints/feastDay";

const DAY = 86_400_000;
const offsets = table.offsets as Record<string, { label: string }>;

/** What the calendar's own table calls the day each feast stands on. */
const CALLED: Record<string, string> = {
  "Second Sunday of Great Lent": "(2nd of Great Lent)",
  "Fourth Sunday of Great Lent": "(4th of Great Lent)",
  "Fifth Sunday of Great Lent": "(5th of Great Lent)",
  "Antipascha (Thomas Sunday)": "(Antipascha)",
  "Third Sunday of Pascha": "Myrrh-Bearing Women",
};

describe("a feast that moves with Pascha", () => {
  it("stands on the day the calendar's table has it, every one the profiles name", () => {
    expect(Object.keys(CALLED).sort()).toEqual([...MOVABLE_FEAST_KEYS.keys()].sort());
    for (const feast of MOVABLE_FEAST_KEYS.keys()) {
      const { movable, feasts } = feastsOf([feast]);
      expect(movable, feast).toHaveLength(1);
      expect(feasts, feast).toEqual([]);
      expect(offsets[String(movable[0])]?.label, feast).toContain(CALLED[feast]);
    }
  });

  it("puts its saint's book at the top on its own Sunday, and not the week before", () => {
    const room = buildRoom(false);
    for (const year of [2027, 2028]) {
      const sunday = (weeks: number) => new Date(orthodoxPascha(year).getTime() - weeks * 7 * DAY);
      expect(featuredFor(room, sunday(2), "new"), `${year}`).toEqual({ key: "mary-of-egypt/life-by-sophronius", reason: "feast" });
      const week = featuredFor(room, sunday(3), "new");
      expect(week?.reason === "feast" ? week.key : null, `${year}, a week before`).not.toBe("mary-of-egypt/life-by-sophronius");
    }
  });
});

// The story Purify Wrapped tells, scene by scene (N85; docs/plans/update-notes/wrapped/README.md).
//
// Pure: who the reader is, their year, and Purify's own go in, and a list of scenes comes out. What a reader has nothing
// for is not in it: never a zero, never "only". The screen plays it, and the video is made of it.

import { NAME_YEAR } from "./dates";
import type { Way } from "./stones/flight";
import { firstYear, oneStone, year as yearPicture, type Picture } from "./stones/pictures";

/** The app's words, in the reader's language. */
export type Say = {
  t: (key: string, vars?: Record<string, string | number>) => string;
  tn: (key: string, count: number, vars?: Record<string, string | number>) => string;
};

export type Words = {
  /** 28, under the picture. */
  head: string;
  /** 17, under that. */
  line?: string;
  /** What the stones spell out, for who hears the screen and does not see it. */
  spoken?: string;
};

/** One picture, how the stones come to it, and how long it stands. */
export type Beat = {
  picture: Picture;
  way: Way;
  /** The flight, and then how long the picture stands, in thousandths of a second. */
  ms: number;
  hold: number;
  words?: Words;
  /** A band of light goes once over the wall when it is laid. */
  sweep?: boolean;
  /** A tick in the hand when the stones are set. */
  tick?: "light" | "medium";
  /** The wall keeps level: an icon stands in it. */
  flat?: boolean;
};

/** One thin track at the top of the screen. */
export type Scene = { id: string; beats: Beat[] };

export type Told = {
  /** An account made in 2026. */
  firstYear: boolean;
};

const W = "wrappedNew.";

export function storyOf(told: Told, way: Way, { t }: Say): Scene[] {
  const scenes: Scene[] = [
    {
      id: "open",
      beats: [
        { picture: oneStone(), way: "fall", ms: 1500, hold: 1300, tick: "light", words: { head: t(`${W}open.stone`) } },
        {
          picture: yearPicture(NAME_YEAR),
          way: "gather",
          ms: 3000,
          hold: 3000,
          sweep: true,
          tick: "medium",
          words: { spoken: String(NAME_YEAR), head: t(`${W}open.year`), line: t(`${W}open.yearLine`) },
        },
      ],
    },
  ];
  if (told.firstYear)
    scenes.push({
      id: "badge",
      beats: [{ picture: firstYear(NAME_YEAR), way: way === "gather" ? "ring" : way, ms: 2200, hold: 4200, sweep: true, tick: "medium", words: { head: t(`${W}badge.head`), line: t(`${W}badge.line`) } }],
    });
  return scenes;
}

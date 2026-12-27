// The picture behind a new reader's first week (2.1's first steps; his note 26): the one their first day is about, so the
// week opens on what they asked for. Each is a picture the app has and shows by that name already; where a step has no
// entry the answer they picked first gives the picture of its own card (./pictures.ts).
//
// A cover, or a picture of Church history: the apps ask the website for those, so on a first open with no signal the
// week stands on the page's own ground, and its words are the same.
//
// A saint's day never stands beside another saint's face: St Leo has the council his letter was read at (his own portrait
// here is a Western one), and St Ignatius the apostles he learned from. His own icon is on the heritage list
// (lib/marketing/heritagePictures.ts), which keeps it from any place where Purify is shown to win people over, and a first
// open is close to one. The icon of Nicaea from Heraklion is on it too, so that day has the picture of their own answer.

import type { Intent } from "./space";
import { ANSWER_PICTURES, type AnswerPicture } from "./pictures";
import type { WeekStepKey } from "./week";

/** `focus` is where the crop sits: the face in the upper part, over the words. */
const STEP_PICTURES: Readonly<Partial<Record<WeekStepKey, Omit<AnswerPicture, "slot">>>> = {
  gospelJohn: { src: "/covers/saints/apostle-john.v1.jpg", focus: "50% 6%" },
  fathersPath: { src: "/covers/saints/john-chrysostom.v1.jpg", focus: "50% 8%" },
  prayFathers: { src: "/covers/saints/basil-the-great.v1.jpg", focus: "50% 8%" },
  pentecost: { src: "/history/media/pentecost.v1.jpg", focus: "50% 20%" },
  leo: { src: "/history/media/council-of-chalcedon.v1.jpg", focus: "50% 12%" },
  ignatius: { src: "/history/media/pentecost.v1.jpg", focus: "50% 20%" },
  maryOfEgypt: { src: "/covers/authors/mary-of-egypt.v1.jpg", focus: "50% 8%" },
  jesusPrayer: { src: "/covers/authors/gregory-palamas.v1.jpg", focus: "50% 8%" },
};

export function firstDayPicture(step: WeekStepKey, first: Intent | null): Omit<AnswerPicture, "slot"> {
  return STEP_PICTURES[step] ?? ANSWER_PICTURES[first ?? "prayer"];
}

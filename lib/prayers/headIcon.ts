// The icon at the head of a prayer's page (2.1, N25): whole, standing on the page itself, with no word and no button on it.
//
// It is the icon its row wears in the prayer book (./plates.ts, cut there to a small square), so what a reader tapped is what
// they meet, and hardly two prayers open under one picture. The prayers of the day, the Hours and the akathist keep the
// icons they had (./serviceArt.ts). Where each comes from, and its rights: docs/licensing/SECTION_MEDIA.md.

import { serviceArt } from "@/lib/prayers/serviceArt";

export type HeadIcon = { src: string; /** Its own pixels. */ width: number; height: number };

type Pixels = readonly [width: number, height: number];

/** Cut whole for the head: public/icons/prayer/whole/<id>.v1.webp. */
const WHOLE: Readonly<Record<string, Pixels>> = {
  "lords-prayer": [505, 789],
  "upon-waking": [566, 703],
  "before-meals": [564, 705],
  "after-meals": [562, 708],
  "before-sleep": [557, 715],
  repentance: [599, 665],
  protection: [564, 705],
  names: [524, 760],
  "pre-communion": [542, 735],
  thanksgiving: [450, 600],
  "lent-ephrem": [498, 719],
};

/** The icons the app's prayers already had (./icons.ts), by their slug. */
const KEPT: Readonly<Record<string, Pixels>> = {
  anastasis: [542, 800],
  "christ-pantocrator": [749, 1463],
  crucifixion: [599, 790],
  entombment: [529, 774],
  pentecost: [595, 800],
  "theotokos-of-vladimir": [456, 681],
  "three-hierarchs": [585, 728],
};

/** The icon of a prayer, by its rule's id, or "names", "learning", "mine". */
export function headIcon(id: string): HeadIcon {
  const own = WHOLE[id];
  if (own) return { src: `/icons/prayer/whole/${id}.v1.webp`, width: own[0], height: own[1] };
  const icon = serviceArt(id);
  const [width, height] = KEPT[icon.slug];
  return { src: icon.src, width, height };
}

/**
 * The icon a lesson of Learn to pray opens under (2.1, N25), by the prayer whose icon it is: each one the lesson's own subject.
 * They are choices about meaning, so they are on the clergy's list (docs/plans/update-notes/prayers/clergy-icons.md).
 */
const LESSONS: Readonly<Record<string, string>> = {
  "what-is-prayer": "learning", // the Three Hierarchs, who taught the Church to pray
  "sign-of-the-cross": "sixth-hour", // the Lord on the Cross
  "jesus-prayer": "lords-prayer", // the Lord Jesus Christ, whose Name it calls
  "trisagion-prayers": "upon-waking", // the Holy Trinity, whom these prayers glorify
  "morning-rule": "morning",
  "evening-rule": "evening",
};

export const lessonIcon = (id: string): HeadIcon => headIcon(LESSONS[id] ?? "learning");

/** The pairings themselves, for the tests. */
export const lessonIcons = (): [lesson: string, prayer: string][] => Object.entries(LESSONS);

/** The prayers with an icon cut whole for them, for the tests. */
export const wholeIcons = (): string[] => Object.keys(WHOLE);

/** How tall the place kept for an icon is, in the head's own unit (--u, components/prayers/prayer-pages.css). */
export const STAGE = 300;
const AREA = 58_000;
/** The unit is 1.3 pixels at most, and a phone's screen about 2.7 to the pixel: so none is drawn past 1.4 times what it holds. */
const HOLDS = 0.398;

/** What an icon measures there. All have one area, so none is larger than another for being narrow. */
export function headSize({ width, height }: Pick<HeadIcon, "width" | "height">): { w: number; h: number } {
  const ratio = width / height;
  const w = Math.min(Math.sqrt(AREA * ratio), STAGE * ratio, width * HOLDS);
  return { w: Math.round(w), h: Math.round(w / ratio) };
}

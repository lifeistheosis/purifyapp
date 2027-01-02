// The icon a request for prayers stands under (2.1, N46), on its row and whole at the head of its page.
//
// The one who asks may choose it (./banner.ts). Where they did not, it goes by what they ask for: his Yes of 2026-12-26 to
// "Maria, an illness", under the Theotokos of Vladimir. Which icon answers which need is a choice about meaning, so a priest
// reads the list first. Until he has, it stands in a test build alone, and every other build has the two icons of today: the
// Resurrection for the reposed, and Christ.
//
// The pictures and their rights: docs/licensing/SECTION_MEDIA.md.

import { TEST_BUILD } from "@/lib/build/testBuild";
import type { HeadIcon } from "@/lib/prayers/headIcon";
import { getPrayerIcon } from "@/lib/prayers/icons";

import { BANNER_ICONS } from "./banner";
import type { CampaignKind, ForWhom } from "./model";

/** Whether each need has its own icon here. */
export const NEEDS_HERE: boolean = TEST_BUILD;

/** Each icon whole, by the pixels its file has. */
const WHOLE = {
  "christ-pantocrator": ["christ-pantocrator.v3.jpg", 749, 1463],
  "theotokos-of-vladimir": ["need/theotokos-of-vladimir.v1.webp", 720, 900],
  "mystical-supper": ["whole/pre-communion.v1.webp", 542, 735],
  crucifixion: ["crucifixion.v2.jpg", 599, 790],
  pentecost: ["pentecost.jpg", 595, 800],
  anastasis: ["anastasis.jpg", 542, 800],
  entombment: ["entombment.v2.jpg", 529, 774],
  "three-hierarchs": ["three-hierarchs.v2.jpg", 585, 728],
  "christ-enthroned": ["christ-enthroned.jpg", 249, 360],
} as const satisfies Record<string, readonly [file: string, width: number, height: number]>;

export type NeedIcon = keyof typeof WHOLE;

/** What is asked, and the icon that answers it. For a priest to read: docs/plans/update-notes/community/pray/for-a-priest.md. */
export const ICON_OF_NEED: Readonly<Record<CampaignKind, NeedIcon>> = {
  healing: "theotokos-of-vladimir",
  study: "christ-pantocrator",
  travel: "christ-pantocrator",
  thanksgiving: "mystical-supper",
  comfort: "crucifixion",
  guidance: "pentecost",
  persecuted: "crucifixion",
  other: "christ-pantocrator",
  departed: "anastasis",
};

export type Need = {
  forWhom: ForWhom;
  /** What it is for; null for a name kept on a phone before the need was kept beside it. */
  kind?: CampaignKind | null;
  /** The icon its asker chose, or none. */
  banner?: string | null;
};

/** The icon it has when nobody chose one. */
export function iconOfNeed({ forWhom, kind }: Pick<Need, "forWhom" | "kind">): NeedIcon {
  if (forWhom === "departed") return ICON_OF_NEED.departed;
  return NEEDS_HERE && kind && kind !== "departed" ? ICON_OF_NEED[kind] : ICON_OF_NEED.other;
}

/** The icon it stands under. */
export function needIcon(need: Need): NeedIcon {
  return need.banner && BANNER_ICONS.includes(need.banner) ? (need.banner as NeedIcon) : iconOfNeed(need);
}

/** What its asker may choose from: the prayer book's icons (./banner.ts), after the one of its need where that is not among them. */
export function needChoices(need: Pick<Need, "forWhom" | "kind">): NeedIcon[] {
  const icons = BANNER_ICONS as readonly NeedIcon[];
  const own = iconOfNeed(need);
  return icons.includes(own) ? [...icons] : [own, ...icons];
}

/** Its name, for whoever cannot see it. */
export const needName = (icon: NeedIcon): string => getPrayerIcon(icon)?.title ?? "The Mystical Supper";

/** Cut to the faces, for a row: 54 by 68. */
export const needRow = (icon: NeedIcon): string => `/icons/prayer/need/${icon}-row.v1.webp`;

/** Whole, for the head of the page a row opens. */
export function needWhole(icon: NeedIcon): HeadIcon {
  const [file, width, height] = WHOLE[icon];
  return { src: `/icons/prayer/${file}`, width, height };
}

/** All of them, for the tests and for the choice. */
export const NEED_ICONS = Object.keys(WHOLE) as NeedIcon[];

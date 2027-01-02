// The icon a prayer stands under (1.7): the Hours, the prayers of the day, the Creed, Pascha, the departed and the akathist.
// The other prayers of the prayer book have one cut for them since 2.1 (./headIcon.ts), which asks here for the rest.
//
// The owner's note 16 of 2026-10-16 asked for a page per service with the
// hour's art at its head. Every picture here is one of the eight
// public-domain icons the app already carries (public/icons/prayer, listed
// with their sources in lib/prayers/icons.ts), so the pages add nothing to
// the download, and each was opened before it was paired.
//
// Which icon stands over which prayer is a choice about meaning, so each
// pairing says why, and the whole list waits for a future clergy review
// (docs/editorial-standards.md: there is no priest reviewing yet; the choice
// is made as canonically as we can and marked for that review).

import { getPrayerIcon, type PrayerIcon } from "@/lib/prayers/icons";

const ART: Record<string, string> = {
  // The Hours, each by what it remembers.
  "first-hour": "christ-pantocrator", // its closing prayer to Christ, the true Light
  "third-hour": "pentecost", // the descent of the Holy Spirit at the third hour
  "sixth-hour": "crucifixion", // the nailing to the Cross at the sixth hour
  "ninth-hour": "entombment", // the Lord's death at the ninth hour (the Crucifixion is the other reading)
  compline: "theotokos-of-vladimir", // Compline closes on its prayers to the Mother of God
  // The daily rule.
  "upon-waking": "anastasis", // rising from sleep, as from the tomb
  morning: "anastasis",
  midday: "crucifixion", // the midday rule keeps the Sixth Hour's troparion
  evening: "christ-pantocrator",
  "before-sleep": "theotokos-of-vladimir",
  pascha: "anastasis",
  creed: "three-hierarchs", // the Fathers who confessed the Symbol of Faith
  departed: "entombment", // the Lord laid in the tomb, who trampled down death; its row's own icon (./plates.ts)
  // The akathist, and the lessons.
  "akathist-theotokos": "theotokos-of-vladimir",
  learning: "three-hierarchs",
  // A reader's own rule: each part under its own icon, as the prayer book
  // stands its Morning and Evening prayers (1.8, the owner's pick A of
  // r3-27; docs/editorial-standards.md, Clergy item 26).
  "mine-morning": "anastasis",
  "mine-evening": "christ-pantocrator",
  mine: "christ-pantocrator",
};

/** Every other prayer stands under Christ Pantocrator, the face a prayer is said before. */
const DEFAULT_ART = "christ-pantocrator";

/** The icon for a prayer page, by its rule's id (or "learning", "mine"). */
export function serviceArt(id: string): PrayerIcon {
  return getPrayerIcon(ART[id] ?? DEFAULT_ART) ?? getPrayerIcon(DEFAULT_ART)!;
}

/** The pairings themselves, for the test that every one names a real icon. */
export function serviceArtPairs(): [string, string][] {
  return Object.entries(ART);
}

/** The name a prayer's icon travels under, from Prayers into the head of its page and back (2.1, N25). */
export const prayerCarry = (id: string): string => `prayer:${id}`;

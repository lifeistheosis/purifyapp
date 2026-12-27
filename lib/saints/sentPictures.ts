import type { Gaze } from "@/lib/share/verseCard";

/**
 * A saint's picture that goes out as another. His own stays on his page and in the app; what is sent out shows the one
 * beside it here, and never his own.
 *
 * St. George's own icon names no painter, no date and no home (lib/saints/iconRights.ts). In its place goes his board
 * of 1497 from the Kirillo-Belozersky monastery, which is his cover already (./heroes.ts, docs/licensing/SAINT_HEROES.md).
 * Edgar's yes, December 27, 2026.
 *
 * The Sunday letter asks this (lib/email/saintCard.ts). No card a reader makes can show St. George today: the app has no
 * words of his, and no saying or council wears his face. lib/share/__tests__/cardFace.test.ts fails on the day one can,
 * and lib/share/cardFace.ts must then ask this too, with `point`, where his face is, found by eye.
 */
const SENT_AS: Readonly<Record<string, SentPicture>> = {
  "saint-george": { src: "/covers/saints/saint-george.v1.jpg", point: [0.26, 0.25], looks: "left" },
};

export type SentPicture = { src: string; point: readonly [number, number]; looks: Gaze };

/** The names, without folder or ending, of the pictures that never go out themselves. */
export const NEVER_SENT: readonly string[] = Object.keys(SENT_AS);

/** What goes out in place of a saint's icon (`/saints/icons/...`), or null where the icon itself may. */
export function sentInPlaceOf(icon: string): SentPicture | null {
  const file = /\/saints\/icons\/([^/?#]+)\.[a-z]+(?:[?#].*)?$/.exec(icon)?.[1];
  return file && Object.hasOwn(SENT_AS, file) ? SENT_AS[file] : null;
}

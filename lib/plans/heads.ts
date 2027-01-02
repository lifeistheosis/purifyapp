/**
 * Where the head stands in each picture a plan wears, so that it is whole wherever the picture is cut (the checker's find 6 on
 * Android 123: "the whole head, and no button or word on it"). A plan's page cut nearly every one of them: on a tablet and on
 * a phone's side at the mouth, and on a phone the crowns of David and Solomon.
 *
 * `box` is the head in shares of the picture, from its left, its top, to its right, its foot: with the halo or the crown where
 * there is one, and for the Theotokos both faces. Each was drawn over its picture and looked at (2027-01-02). `ratio` is the
 * picture's own width over its height. By the file's own name, which changes with its picture.
 *
 * Imports nothing, so the screen can read it.
 */
export type Head = { ratio: number; box: readonly [left: number, top: number, right: number, foot: number] };

export const HEADS: Readonly<Record<string, Head>> = {
  // Acts: St. Luke before the Theotokos, his blue halo in the middle.
  "luke.v1.jpg": { ratio: 1, box: [0.25, 0.18, 0.77, 0.7] },
  // The four Gospels, and John in 21 days: St. John bowed over his book, at the right edge.
  "john.v1.jpg": { ratio: 1, box: [0.585, 0.07, 0.885, 0.53] },
  // The New Testament: St. Paul, at the left edge.
  "paul.v1.jpg": { ratio: 1, box: [0.1, 0.06, 0.49, 0.54] },
  // Proverbs: King Solomon, his crown against the picture's top.
  "solomon.v1.jpg": { ratio: 1, box: [0.145, 0, 0.7, 0.505] },
  // The Psalter: King David, his crown against the picture's top.
  "david.v1.jpg": { ratio: 1, box: [0.31, 0, 0.79, 0.565] },
  // The Nativity Fast: the Theotokos and her Son, cheek to cheek.
  "theotokos.v2.jpg": { ratio: 0.67, box: [0.14, 0.03, 0.76, 0.585] },
  // Holy Week: Christ Pantocrator of Sinai, in His halo.
  "christ-pantocrator.v3.jpg": { ratio: 0.512, box: [0.005, 0.02, 0.945, 0.44] },
};

/** A plan's picture beside its name, on its own page and on the season's card: two wide by three tall. */
export const LEAF = 2 / 3;

/** The share of a picture's width and height that shows in a frame it covers. */
export function shows(ratio: number, frame: number): { w: number; h: number } {
  return ratio > frame ? { w: frame / ratio, h: 1 } : { w: 1, h: ratio / frame };
}

/**
 * How a plan's picture is held: from its top, with the head in the middle of the leaf. In a square frame (a tile of the list,
 * and the leaf at the largest letters) a square picture is whole, and a tall one shows its upper part, where the head is. A
 * picture with no row here (a cover the website sends later) is held in the middle.
 */
export function headCut(src: string): { objectPosition: string } {
  const head = HEADS[src.split(/[?#]/)[0].split("/").pop() ?? ""];
  const w = head ? shows(head.ratio, LEAF).w : 1;
  const x = head && w < 1 ? ((head.box[0] + head.box[2]) / 2 - w / 2) / (1 - w) : 0.5;
  return { objectPosition: `${+(Math.min(1, Math.max(0, x)) * 100).toFixed(1)}% 0%` };
}

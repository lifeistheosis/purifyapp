// The faces and sizes both ways of looking at the iPhone's widgets share (look.mjs here, photo.sh on a Mac), and what each is handed.
// Sizes in points: s 158x158, m 338x158, l 338x354 (a 6.1-inch phone); S, M, L a 6.9-inch one; x, X the least, a small iPad's.
import { handed } from "../handed.mjs";
export const V = { today: ["day", "week", "rotating"], verse: ["minimal", "mosaic"], pray: ["default"], streak: ["number", "ring"], countdown: ["fast", "feast", "update"], saint: ["default"], mosaic: ["season", "cross", "lampada"], remember: ["default"] };
export const S = { x: [141, 141], X: [305.5, 141], s: [158, 158], m: [338, 158], l: [338, 354], S: [170, 170], M: [364, 170], L: [364, 382] };
/** `families` as "all" or "today:week,saint"; `o` is what handed.mjs takes, `letters` and `tint` aside. */
export function shots(when, families, sizes, { letters = 1, tint = false, ...o } = {}) {
  const at = new Date(when.replace(" ", "T")).getTime() / 1000, given = handed({ today: when.split(" ")[0], ...o }), all = [];
  for (const f of families === "all" ? Object.keys(V) : families.split(",")) { const [n, only] = f.split(":");
    for (const v of only ? [only] : V[n]) for (const s of sizes.split(",")) all.push({ name: `${n}-${v}-${s}`, family: n, look: v, w: S[s][0], h: S[s][1], letters, tint, handed: given, at }); }
  return all;
}

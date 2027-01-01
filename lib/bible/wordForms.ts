/**
 * The number Strong's gave a Greek word's form (2.1, his N60: "tap a word to
 * see its meaning, plus the Greek").
 *
 * The Greek beside a verse is numbered by the dictionary's word: ἦν, ἐστίν and
 * ἔσται are all 1510, "I am". Strong's gave many such forms a number of their
 * own (ἦν is 2258, "was"), and the English beside the Greek carries those. So
 * "was", "said", "you", "my" and "this" found no Greek with their number, and
 * 19,952 of the New Testament's words opened nothing when tapped.
 *
 * Read out of the app's own data, not from memory: a form's entry in Strong's
 * is the form as written (2257 is ἡμῶν), and the Greek says which dictionary
 * word is written so (1473). The verbs are told by their parse, since one
 * number covers every person: ἦν, ἦσαν and ἦτε are all 2258.
 */
import type { Token } from "./load";

/** A word's letters alone: no accents, breathings or marks, the two sigmas one. */
const bare = (w: string) =>
  w
    .normalize("NFD")
    .replace(/[^\p{L}]/gu, "")
    .toLowerCase()
    .replace(/ς/g, "σ");

const table = (s: string) => new Map(s.split(", ").flatMap((row) => row.split(" ").map((w, i, all) => [w, all[all.length - 1]] as const).slice(0, -1)));

/** By the form as written: each form, or the forms that share one, and its number. */
const WRITTEN: Record<string, ReadonlyMap<string, string>> = {
  // I, me, my, we, us, our
  "1473": table("εμε 1691, εμοι 1698, εμου 1700, ημασ 2248, ημεισ 2249, ημιν 2254, ημων 2257, με 3165, μοι 3427, μου 3450"),
  // thou, thee, thy, you, your
  "4771": table("σε 4571, σοι 4671, σου 4675, υμασ 5209, υμεισ 5210, υμιν 5213, υμων 5216"),
  // this, these
  "3778": table(
    "ταυτα 5023, ταυταισ ταυτασ 5025, ταυτη ταυτην ταυτησ 5026, τουτο τουτ 5124, τουτοισ 5125, τουτον 5126, τουτου 5127, τουτουσ 5128, τουτω 5129, τουτων 5130",
  ),
  // one, of a feminine thing
  "1520": table("μια μιαν μιασ 3391"),
  // a little while
  "3398": table("μικρον 3397"),
};

/** By how the word starts: greater, more, most. */
const STARTS: Record<string, readonly (readonly [string, string])[]> = {
  "3173": [["μειζ", "3187"]],
  "4183": [
    ["πλειστ", "4118"],
    ["πλε", "4119"],
  ],
};

/** By the parse: the verb "to be" by its tense and person, "said", "saw", "was seen", "behold", "was spoken", "remembered". */
const PARSED: Record<string, readonly (readonly [string, string])[]> = {
  "1510": [
    ["V-PAI-2S", "1488"],
    ["V-PAI-3S", "2076"],
    ["V-PAI-1P", "2070"],
    ["V-PAI-2P", "2075"],
    ["V-PAI-3P", "1526"],
    ["V-IAI", "2258"],
    ["V-IEI", "2252"],
    ["V-F", "2071"],
    ["V-PAP", "5607"],
    ["V-PAN", "1511"],
    ["V-PAS", "5600"],
    ["V-PAO", "1498"],
    ["V-PAM-2S", "2468"],
    ["V-PAM-3", "2077"],
  ],
  "3004": [["V-2A", "2036"]],
  "2046": [["V-AP", "4483"]],
  "3708": [
    ["V-2AMM", "2400"],
    ["V-2A", "1492"],
    ["V-FD", "3700"],
    ["V-AP", "3700"],
    ["V-FP", "3700"],
  ],
  "3403": [["V-AP", "3415"]],
};

/** The number Strong's gave this form, or the word's own number where the form has none. */
export function formNumber(t: Pick<Token, "w" | "s" | "p">, next?: Pick<Token, "s">): string | undefined {
  const { s, p = "" } = t;
  if (!s) return undefined;
  // οὐ μή, "not at all": Strong's numbers the two as one.
  if (s === "3756" && next?.s === "3361") return "3364";
  const parsed = PARSED[s]?.find(([start]) => p.startsWith(start));
  if (parsed) return parsed[1];
  const word = WRITTEN[s] || STARTS[s] ? bare(t.w) : "";
  return WRITTEN[s]?.get(word) ?? STARTS[s]?.find(([start]) => word.startsWith(start))?.[1] ?? s;
}

/**
 * English phrases that render one Greek word, joined under its number (2.0;
 * his question of 2026-11-29 on Psalm 46:2, "the most high doesnt get
 * highlighted (why is that?) check if its logical on why it doesnt highlight
 * or if its a bug").
 *
 * The aligner that tags Brenton's English (scripts/tag-septuagint-english.mjs)
 * links one English word to one Greek word, so of "most high" for ὕψιστος it
 * lit "most" alone in 36 places and neither word in 38. A phrase here is
 * linked whole: where one of its words carries the number, or where neither
 * does, the verse's Greek has the word, and no other English word in the
 * verse has claimed it. A phrase one of whose words is linked elsewhere is
 * left as it is. The interlinear counts the two words as one run
 * (lib/bible/wordAlign.ts), so they light together and light the one word.
 */

export const ONE_WORD_PHRASES: readonly { words: readonly string[]; s: string }[] = [
  // ὕψιστος, "most high", "the Most High".
  { words: ["most", "high"], s: "5310" },
];

const norm = (w: string) => w.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();

/** The verse's tags with each phrase of ONE_WORD_PHRASES joined under its number. */
export function joinPhrases<T extends string | null | undefined>(
  english: readonly string[],
  tags: readonly T[],
  greekNumbers: ReadonlySet<string>,
): (T | string)[] {
  const out: (T | string)[] = tags.slice();
  for (const { words, s } of ONE_WORD_PHRASES) {
    for (let i = 0; i + words.length <= english.length; i++) {
      if (!words.every((w, k) => norm(english[i + k] ?? "") === w)) continue;
      const span = out.slice(i, i + words.length);
      if (span.some((t) => t && String(t) !== s)) continue;
      const linked = span.some((t) => String(t) === s);
      const claimed = out.some((t, j) => String(t) === s && (j < i || j >= i + words.length));
      if (linked || (greekNumbers.has(s) && !claimed)) for (let k = 0; k < words.length; k++) out[i + k] = s;
    }
  }
  return out;
}

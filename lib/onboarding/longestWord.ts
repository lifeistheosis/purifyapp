/**
 * How wide the widest word of a name is, in em of the first week's card's own letters (app/globals.css, .week-card-title);
 * a look's name in its tile asks it too (app/pieces.css, .look-name).
 * The name is 22px, or as much larger as the phone makes its letters, and smaller only where that word would be cut in two:
 * "Excommunications" on a phone 360 wide, "Commencez" with the phone's largest letters. Each script has its own width of a
 * letter and a little that does not grow with the word, since a short word may be all wide letters. Measured over every name
 * a card can have, in the 21 languages (docs/plans/update-notes/fixes/walks/word-widths.mjs): each word has the room it
 * needs, and the letters are no smaller than that asks.
 */
const SCRIPTS: readonly (readonly [RegExp, letter: number, more: number])[] = [
  [/[\u10a0-\u10ff]/, 0.7, 0.35],
  [/[\u0400-\u04ff]/, 0.59, 0.3],
  [/[\u0370-\u03ff]/, 0.57, 0.4],
  [/[\u0600-\u06ff]/, 0.4, 1.6],
  [/[\u0900-\u097f]/, 0.42, 1.3],
];
const LATIN = [0.55, 0.45] as const;
/** Half as wide again as the letters beside them. */
const WIDE = /[mwMWжшщюыфмЖШЩЮЫФМ]/g;

export function longestWord(title: string): number {
  const widths = title.split(/[\s-]+/).map((word) => {
    const [, letter, more] = SCRIPTS.find(([of]) => of.test(word)) ?? [null, ...LATIN];
    return word ? (word.length + (word.match(WIDE)?.length ?? 0) / 2) * letter + more : 0;
  });
  return Math.round(Math.max(...widths) * 100) / 100;
}

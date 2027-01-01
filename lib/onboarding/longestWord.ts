/**
 * How wide the longest word of a name is, in em of the first week's card's own letters (app/globals.css, .week-card-title).
 * The name is 22px, and smaller only where that word would be cut in two: "Excommunications" on a phone 360 wide. Measured
 * over every name a card can have, in the 21 languages: Georgian's letters are the widest, then Cyrillic's.
 */
export function longestWord(title: string): number {
  const letters = Math.max(...title.split(/[\s-]+/).map((word) => word.length));
  const wide = /[\u10a0-\u10ff]/.test(title) ? 0.72 : /[\u0400-\u04ff]/.test(title) ? 0.64 : 0.58;
  return Math.round(letters * wide * 100) / 100;
}

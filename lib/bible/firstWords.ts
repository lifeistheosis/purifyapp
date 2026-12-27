/** More than the widest column holds in the reader's type, so the line always runs to its edge. */
export const FIRST_WORDS_ROOM = 120;

/**
 * The first words of a chapter, for the way on to it at the end of the one before (components/reader/WayOn.tsx): whole
 * when they are few, else cut at a word, with "…" on the last. The words are the Bible's own, never changed but for that.
 */
export function firstWords(text: string, room: number = FIRST_WORDS_ROOM): string {
  const words = text.trim().split(/\s+/);
  let said = words[0] ?? "";
  for (const word of words.slice(1)) {
    if (said.length + 1 + word.length > room) return `${said}…`;
    said += ` ${word}`;
  }
  return said;
}

// A reply's words as they were written, line breaks and all (2026-12-03, the owner, from his phone:
// "allow the text preview to show what the user is typing", and "ensure replies and the typing
// system incorporated true formatting (breaks etc)").
//
// Until then the reply box was one line (an input), so a break never reached a reply: a phone's
// keyboard has no Shift, Enter sent, and a pasted paragraph's breaks were turned into spaces. His
// own answer on the Reina-Valera came out as one block, with a double space where each paragraph
// had ended. Now the box grows and keeps the breaks, and the same tidy runs on the device and on the
// server (app/api/community/posts/[id]/replies, lib/community/ownWords.ts), so what the reader saw
// while sending is what everyone reads. It takes away only what no reader means: Windows line ends,
// spaces left at the end of a line, and more than one empty line in a row, so a reply cannot push a
// thread down with a wall of nothing.

/** The words as they are kept: the reader's own lines and paragraphs, tidied at the edges. */
export function tidyReply(words: string): string {
  return words
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Whether this Enter sends the reply. On a phone or a tablet it never does: their keyboard has no
 * Shift, so Enter is the only way to begin a new line, and Reply sends. With a computer's keyboard
 * Enter sends, as it always has, and Shift+Enter begins a new line. Never while a word is still being
 * composed (Chinese, Japanese or Korean input), whose Enter only chooses the word.
 */
export function enterSends(
  e: { key: string; shiftKey: boolean; nativeEvent?: { isComposing?: boolean } },
  touch: boolean,
): boolean {
  if (e.key !== "Enter" || e.shiftKey || e.nativeEvent?.isComposing) return false;
  return !touch;
}

/** Typing on a phone or a tablet: a finger to point and nothing to hover with. */
export function typingByTouch(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(hover: none) and (pointer: coarse)").matches
  );
}

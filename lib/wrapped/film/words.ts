// The words of the film (Purify Wrapped, N85). On the screen the page sets them; in the film they are drawn, in the same
// letters, sizes and lines. Pure but for the sheet it draws on, which is handed to it.

import type { Ink } from "../stones/shapes";

/** A verse's letters, so large that a short one fills its leaf as a long one does. In the points of the pictures' box. */
export const verseSize = (text: string): number => (text.length < 70 ? 27 : text.length < 130 ? 22 : text.length < 190 ? 18.5 : 16);

/** Letters that are read from the right. */
const RIGHT = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/;
/** Which way words run: as their own first letter does. */
export const runsRight = (text: string): boolean => RIGHT.test(/\p{L}/u.exec(text)?.[0] ?? "");

type Wide = (text: string) => number;

/**
 * Words in lines no wider than `most`, and as even as they can be in as few lines as they need. They part at their spaces;
 * one that binds (between "St." and the name) holds two words together.
 */
export function linesOf(text: string, most: number, wide: Wide): string[] {
  const words = text.split(/[ \n\t]+/).filter(Boolean);
  const inLines = (width: number): string[] => {
    const lines: string[] = [];
    for (const word of words) {
      const longer = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
      if (lines.length && wide(longer) <= width) lines[lines.length - 1] = longer;
      else lines.push(word);
    }
    return lines;
  };
  const few = inLines(most).length;
  if (few < 2) return inLines(most);
  // The narrowest measure that needs no more lines.
  let [low, high] = [most / few, most];
  for (let i = 0; i < 12; i++) {
    const middle = (low + high) / 2;
    if (inLines(middle).length > few) low = middle;
    else high = middle;
  }
  return inLines(high);
}

export type Letters = { size: number; weight: number; family: string; color: string; line: number; /** Closer together, in parts of their size. */ track?: number };

const font = ({ size, weight, family }: Letters) => `${weight} ${size}px ${family}`;

function dress(c: Ink, letters: Letters): void {
  c.font = font(letters);
  c.fillStyle = letters.color;
  c.textBaseline = "alphabetic";
  // A browser that does not know it sets the letters as they come.
  if ("letterSpacing" in c) c.letterSpacing = `${(letters.track ?? 0) * letters.size}px`;
}

/** The lines of a run of words, measured in its own letters. */
export function measured(c: Ink, text: string, letters: Letters, most: number): string[] {
  dress(c, letters);
  return linesOf(text, most, (s) => c.measureText(s).width);
}

/** Lines under each other from `top`, from the side the words begin at or about a middle. Returns where the next may begin. */
export function write(c: Ink, lines: readonly string[], letters: Letters, { x, top, middle = false, right = false }: { x: number; top: number; middle?: boolean; right?: boolean }): number {
  dress(c, letters);
  lines.forEach((text, i) => {
    c.direction = runsRight(text) ? "rtl" : "ltr";
    c.textAlign = middle ? "center" : right ? "right" : "left";
    c.fillText(text, x, top + (i + 0.5) * letters.line + letters.size * 0.35);
  });
  return top + lines.length * letters.line;
}

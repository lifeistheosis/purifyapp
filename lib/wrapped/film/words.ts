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

/** What parts one fact from the next on a line. */
const DOT = /\s·\s/;

/**
 * Words in lines no wider than `most`: in as few as they need, and those as even as they can be. They part at their spaces;
 * one that binds (between "St." and the name) holds two words together. Facts parted by a dot stay whole where they can,
 * and no line begins or ends with the dot.
 */
export function linesOf(text: string, most: number, wide: Wide): string[] {
  const facts = text.split(DOT);
  const whole = facts.length > 1 && facts.every((f) => wide(f) <= most);
  const [parts, between] = whole ? [facts, " · "] : [text.replace(new RegExp(DOT, "g"), "\u00a0· ").split(/[ \n\t]+/).filter(Boolean), " "];
  /** From one of them on, in so many lines: the lines, and how uneven they are (the sum of their squares). */
  type Set = { lines: string[]; uneven: number };
  const known = new Map<string, Set | null>();
  const set = (from: number, lines: number): Set | null => {
    if (!lines) return from === parts.length ? { lines: [], uneven: 0 } : null;
    const key = `${from}.${lines}`;
    const had = known.get(key);
    if (had !== undefined) return had;
    let best: Set | null = null;
    for (let to = from + 1; to <= parts.length; to++) {
      const line = parts.slice(from, to).join(between);
      const w = wide(line);
      // A word longer than the line has it to itself.
      if (w > most && to > from + 1) break;
      const rest = set(to, lines - 1);
      if (rest && (!best || w * w + rest.uneven < best.uneven)) best = { lines: [line, ...rest.lines], uneven: w * w + rest.uneven };
    }
    known.set(key, best);
    return best;
  };
  for (let lines = 1; lines <= parts.length; lines++) {
    const all = set(0, lines);
    if (all) return all.lines.map((line) => line.replace(/\s·$/, ""));
  }
  return [];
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

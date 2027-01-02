import { longestWord } from "@/lib/onboarding/longestWord";

/**
 * The columns of a choice (app/pieces.css, .ui-choice): as many as it is drawn with, and fewer where the phone's larger
 * letters make a word wider than its plate ("Reflection", "Ehepartner" ran out of theirs). At ordinary letters it is as drawn.
 * 22px: the plate's clear edge and its room, both sides.
 */
export function choiceColumns(cols: number, labels: readonly string[]): string {
  const word = Math.max(0, ...labels.map(longestWord));
  return `repeat(auto-fit, minmax(min(100%, max(100% / ${cols} - 1px, min(22px + ${word} * 15px * var(--letters, 1), (var(--letters, 1) - 1.05) * 99999px))), 1fr))`;
}

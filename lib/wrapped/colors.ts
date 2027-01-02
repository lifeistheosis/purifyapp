// The stones' colors are the look's own (N85): the ground is its page, the whitest stone its ink. Nothing is named here.

import type { StoneColors } from "./stones/draw";

/** "rgb(16 16 19)", "rgba(…)" or "color(srgb …)", as three numbers from 0 to 1. */
function read(css: string): [number, number, number] {
  const n = (css.match(/-?[\d.]+(?:e-?\d+)?/g) ?? ["0", "0", "0"]).map(Number);
  return css.startsWith("color(") ? [n[0], n[1], n[2]] : [n[0] / 255, n[1] / 255, n[2] / 255];
}

export function stoneColors(el: Element): StoneColors {
  const style = getComputedStyle(el);
  const ground = read(style.backgroundColor);
  const white = read(style.color);
  // The darkest stone is still a stone: a breath of the ink lies on it.
  const dark = ground.map((g, i) => g + (white[i] - g) * 0.02) as [number, number, number];
  return { ground, dark, white };
}

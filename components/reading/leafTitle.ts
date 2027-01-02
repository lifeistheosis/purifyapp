import type { CSSProperties } from "react";

import { emWidth } from "@/lib/reading/coverText";

/** The app's letters at a title's weight run wider than those the widths were measured at. */
const HEAVIER = 1.06;

/**
 * How wide the longest word of a title is, in the title's own size (`--word`). A leaf of the open book is half a phone's
 * page, and a word never runs past it or is cut: the title is as large as its longest word allows (front.module.css, .fits).
 */
export function leafTitle(title: string): CSSProperties {
  const longest = Math.max(...title.split(/\s+/).map((word) => emWidth(word, "sans")));
  return { "--word": +(longest * HEAVIER).toFixed(2) } as CSSProperties;
}

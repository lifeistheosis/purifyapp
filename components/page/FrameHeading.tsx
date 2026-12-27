"use client";

import type { CSSProperties } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";

/** How many letters the longest word has, for a line that must keep it whole in its column (--word, components/page/frame.css). */
export function longestWord(words: string): CSSProperties {
  return { "--word": Math.max(...words.split(/\s+/).map((w) => [...w].length)) } as CSSProperties;
}

/**
 * A heading in the page frame's first column (components/page/frame.css). It tells the frame how many letters its longest word
 * has in the reader's language, so that the heading fits its column whole: "Theology" stands at 52 points, and Georgian's
 * fifteen letters a size that holds them.
 */
export function FrameHeading({ k, as: Tag = "h2", id, className }: { k: string; as?: "h1" | "h2"; id?: string; className?: string }) {
  const { t } = useTranslate();
  const words = t(k);
  return (
    <Tag id={id} className={className} style={longestWord(words)}>
      {words}
    </Tag>
  );
}

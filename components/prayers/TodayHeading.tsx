import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * The small uppercase section heading used all over /prayers/today.
 *
 * It exists because the page used to label every one of its sections with a
 * `<p>`, so a screen reader met one `<h1>` and then eight unheaded blocks.
 * Turning those into real headings is the whole point of this component.
 *
 * No "use client": it has no hooks, so server components (OnThisDayHistory)
 * can render it too.
 */
export function TodayHeading({
  id,
  level = 2,
  tone = "paper",
  className,
  children,
}: {
  id?: string;
  level?: 2 | 3;
  /** `gold` marks the reader's own sections apart from the Church's. */
  tone?: "paper" | "gold";
  className?: string;
  children: ReactNode;
}) {
  const Tag = level === 2 ? "h2" : "h3";
  return (
    <Tag
      id={id}
      className={cn(
        "text-caption",
        tone === "gold" ? "text-gold/80" : "text-paper/60",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

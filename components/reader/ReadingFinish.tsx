"use client";

import { useLayoutEffect, useRef } from "react";

import { PurifyMark } from "@/components/ui/PurifyMark";
import { drawnOnArrival } from "@/lib/ui/drawnOnArrival";

/**
 * The finish of something read (his yes of 2026-12-26, docs/plans/chapter-end/): Purify's cross, drawn from the line
 * the page opened with, then the name of what was read and one quiet line. A chapter of the Bible wears it
 * (components/bible/ChapterEnd.tsx); a book and a History story can take it as it is.
 *
 * It answers once, as the reader comes to it: out of sight below the screen it waits undrawn, and draws itself when its
 * mark has come up over the screen's foot. A page that opens with its end already in sight (Psalm 116) shows it at rest,
 * for a page arrives whole. With motion off, and before the page has its script, it is simply there
 * (lib/ui/drawnOnArrival.ts).
 */
export function ReadingFinish({ id, name, line }: { id?: string; name: string; line: string }) {
  const root = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => drawnOnArrival(root.current, mark.current), []);
  return (
    <div ref={root} id={id} data-finish="" className="flex flex-col items-center text-center">
      <div ref={mark} aria-hidden className="rule-complete-lamp">
        <PurifyMark size={30} />
      </div>
      <h2 data-finish-words="" className="mt-1 text-balance font-sans! text-title font-semibold leading-tight tracking-[-0.02em] text-paper">
        {name}
      </h2>
      <p data-finish-after="" className="mt-1.5 font-sans text-ui text-paper/60">
        {line}
      </p>
    </div>
  );
}

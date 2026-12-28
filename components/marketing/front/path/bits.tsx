"use client";

import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import { TRIM } from "../trim";
import { ENGLISH, IN_PLACE, comes, headSize } from "./look";
import type { Turn } from "./useTurn";

/**
 * A piece's heading: his one word, always in the same place, and under it, in the same size, the real thing it opens
 * onto. The word is white. The thing is grey until the visitor uses it.
 */
export function PathHead({ id, word, long = false, english = false, className, children }: { id: string; word?: string; long?: boolean; english?: boolean; className?: string; children: ReactNode }) {
  return (
    <h2 id={id} {...(english && ENGLISH)} className={cn(TRIM, headSize(long), english && IN_PLACE, className)}>
      {word ? (
        <span {...comes(0)} className="block">
          {word}
        </span>
      ) : null}
      {word ? " " : null}
      <span {...comes(word ? 1 : 0)} className={cn("block", word && "text-paper/55")}>
        {children}
      </span>
    </h2>
  );
}

/** Words on show for one turn. `by` names the turn: a new one is a new element, and comes in. */
export function Said({ turn, by, className, children }: { turn: Turn<unknown>; by: string | number; className?: string; children: ReactNode }) {
  return (
    <span key={by} data-going={turn.going || undefined} data-turned={turn.turned || undefined} className={cn("path-said", className)}>
      {children}
    </span>
  );
}

/**
 * Holds the height of the tallest of `lines`, drawn by the stylesheet from an attribute and never seen, so what stands
 * under words that take turns keeps its place. `lines` are what the words are set in, and the longest of them.
 */
export function Held({ lines, className, children, ...rest }: { lines: readonly (readonly { set: string; words: string }[])[] } & ComponentPropsWithoutRef<"div">) {
  return (
    <div {...rest} className={cn("grid [&>*]:[grid-area:1/1]", className)}>
      <div>{children}</div>
      {lines.map((line, i) => (
        <div key={i} aria-hidden className="invisible">
          {line.map(({ set, words }, k) => (
            <div key={k} data-words={words} className={set} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** Where a piece leads: a line of text, a thumb tall, taking the room of its words alone. All of it is its own to tap, over a line that stands close. `english` is a name that is English in every language: it keeps to one line, in its own direction, and the arrow in the page's. */
export function PathLink({ href, english = false, className, children }: { href: string; english?: boolean; className?: string; children: string }) {
  const last = english ? 0 : children.lastIndexOf(" ") + 1;
  return (
    <Link
      href={href}
      prefetch={false}
      className={cn("relative -my-2.5 inline-flex min-h-11 items-center font-sans text-[15px] font-medium leading-[1.35] text-paper transition-colors hover:text-paper/70 motion-reduce:transition-none", className)}
    >
      {/* The arrow keeps to the last word, on one line or two: a space that may not break does not hold a picture. */}
      <span>
        {children.slice(0, last)}
        <span className="whitespace-nowrap">
          {english ? <span {...ENGLISH}>{children}</span> : children.slice(last)}
          {"\u00a0"}
          <ChevronRight size={14} className="inline-block align-[-0.14em] rtl:-scale-x-100" />
        </span>
      </span>
    </Link>
  );
}

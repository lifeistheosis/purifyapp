"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { usePathname } from "next/navigation";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { NEW_RELEASE, holdNew, inRelease, markAllSeen, markSeen, useNewMarks, type LibrarySection } from "@/lib/library/newMarks";
import { startSeenSync } from "@/lib/library/seenSync";
import { askWho } from "@/lib/supabase/askWho";
import { createClient } from "@/lib/supabase/client";

/**
 * The Herald's marks (build 102 note 5; redrawn for 2.1, his word of 2026-12-25: "more simplified, more clean ... one
 * time, one done"). Three, and no more: a red number on a door, a fine red outline on the thing itself, and, on its own
 * page, that it is new. All in the Church's red, the one red the app uses for what needs the eye; still, never a pulse.
 * The word New stands with the outline, quietly, among the thing's small facts. What clears them, and why they never come
 * back: lib/library/newMarks.ts.
 */

/**
 * A door's number: how many new things stand behind it, until the reader goes through it. With `under`, only those on
 * one way within the section (Theology's Doctrine, Foundations, Heresies and Apologetics), so the number leads from
 * Discover all the way to the thing (build 105 note 2).
 */
export function NewCount({ section, under }: { section: LibrarySection; under?: string }) {
  return <NewNumber section={section} n={useNewMarks().door(section, under)} />;
}

/** The number itself: on a door, and on a shut chapter of the prayer book (`shut`, lib/library/newMarks.ts). */
export function NewNumber({ section, n }: { section: LibrarySection; n: number }) {
  const { tn } = useTranslate();
  if (n < 1) return null;
  return (
    <span
      role="img"
      aria-label={tn("library.newCount", n)}
      data-new-count={section}
      className="ms-2 inline-flex h-5 min-w-5 -translate-y-px items-center justify-center rounded-full bg-crimson px-1.5 align-middle font-sans text-[11px] font-bold leading-none tabular-nums text-white"
    >
      {n}
    </span>
  );
}

/** Long enough on the screen to have been looked at, and not only passed on the way down. */
const LOOKED_AT_MS = 500;

/**
 * Calls holdNew once the new thing has stood on the screen, more than half of it, for half a second; the mark leaving
 * the screen's page is what ends it. A list drawn whole does not count its hidden rows as seen.
 */
function useLookedAt(ref: RefObject<HTMLElement | null>, href: string, live: boolean): void {
  useEffect(() => {
    const el = ref.current;
    if (!live || !el) return;
    let release: (() => void) | null = null;
    let timer = 0;
    const look = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (!entry.isIntersecting || release) return;
        timer = window.setTimeout(() => {
          release = holdNew(href);
          look.disconnect();
        }, LOOKED_AT_MS);
      },
      { threshold: 0.55 },
    );
    look.observe(el);
    return () => {
      window.clearTimeout(timer);
      look.disconnect();
      release?.();
    };
  }, [ref, href, live]);
}

/**
 * The outline round a new thing where it stands in its list. The card is the parent, which stands `relative`; nothing
 * in it moves. The word stands among the thing's small facts (NewFirst, NewUntilOpened). The update's tour wears the same
 * line (app/globals.css, .tour-ring).
 */
export function NewGlow({ href, className }: { href: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const live = useNewMarks().isNew(href);
  useLookedAt(ref, href, live);
  if (!live) return null;
  return <span ref={ref} aria-hidden data-new-edge="" className={cn("lib-new-edge pointer-events-none absolute inset-0 rounded-[inherit]", className)} />;
}

/**
 * "New", in words, among the small facts a new thing already says of itself: in their own type and only whiter, so it
 * moves no name and makes no row taller than its neighbours. His word of 2026-12-26: "i like the new i just dont like
 * how its placed and looks" (it was a red pill over the name). A screen reader hears it here, once.
 *
 * On a small line it comes first: "New · Feast April 25". The line stays one line (.new-first, app/globals.css): a fact
 * with no room after the word is not shown until the thing is opened, in the few languages and widths where that is so.
 * `facts` are the line's parts, where it has more than one; `runsOn` is for a line that may take two, on a tile.
 */
export function NewFirst({ href, facts, runsOn = false, children }: { href: string; facts?: readonly ReactNode[]; runsOn?: boolean; children: ReactNode }) {
  const { t } = useTranslate();
  if (!useNewMarks().isNew(href)) return <>{children}</>;
  const word = (
    <span data-new-mark="" className="font-semibold text-paper">
      {t("library.new")}
    </span>
  );
  if (runsOn) {
    return (
      <>
        {word} · {children}
      </>
    );
  }
  return (
    <span className="new-first">
      {word}
      {(facts ?? [children]).filter(Boolean).map((fact, i) => (
        <span key={i}> · {fact}</span>
      ))}
    </span>
  );
}

/**
 * Where the small fact has a narrow place, "New" stands in it until the thing is opened: at the end of a one-line row
 * (a prayer's length), under a cover, at the foot of a topic's card. Beside the fact there it took the name's room, and
 * "Prayers after Communion" broke in two on a phone.
 */
export function NewUntilOpened({ href, className, children }: { href: string; className?: string; children?: ReactNode }) {
  const { t } = useTranslate();
  if (useNewMarks().isNew(href)) {
    return (
      <span data-new-mark="" className={cn(className, "font-semibold text-paper")}>
        {t("library.new")}
      </span>
    );
  }
  return children ? <span className={className}>{children}</span> : null;
}

/**
 * On the new thing's own page, over its name: "New in 2.1". A line of its own (build 105 note 3: inline, it ran on
 * beside a study's step link, above the name and off its line). In grey, never the red of a notice: being here is
 * having opened it (his word, 2026-12-18: "when you go into it, just make sure the new in 2.0 is gray, and it
 * signifies you already opened it").
 */
export function NewOnPage({ className }: { className?: string }) {
  const { t } = useTranslate();
  const pathname = usePathname() ?? "";
  const { knew } = useNewMarks();
  if (!knew || !inRelease(pathname)) return null;
  return (
    <p data-new-page="" data-new-opened="" className={cn("flex w-fit items-center gap-2 font-sans text-caption font-semibold text-paper/80", className)}>
      <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-paper/45" />
      {t("library.newIn", { version: NEW_RELEASE })}
    </p>
  );
}

/** Mounted once in the root frame: what the reader opens is seen, and what is seen goes with their account. */
export function NewSeen() {
  const pathname = usePathname();
  useEffect(() => startSeenSync(createClient(), () => askWho({ now: true })), []);
  useEffect(() => {
    if (pathname) markSeen(pathname);
  }, [pathname]);
  return null;
}

/** "Mark all as seen", quiet, for the one list long enough to want it: Saints, with New chosen. */
export function MarkAllSeen({ section, className }: { section: LibrarySection; className?: string }) {
  const { t } = useTranslate();
  if (useNewMarks().count(section) < 1) return null;
  return (
    <button
      type="button"
      onClick={() => markAllSeen(section)}
      className={cn(
        "inline-flex min-h-11 items-center rounded-pill px-3 font-sans text-detail font-medium text-paper/60 transition-colors hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper",
        className,
      )}
    >
      {t("library.markAllSeen")}
    </button>
  );
}

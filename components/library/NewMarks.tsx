"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { NEW_RELEASE, holdNew, inRelease, markAllSeen, markSeen, useNewMarks, type LibrarySection } from "@/lib/library/newMarks";

/**
 * The marks of what is new in the library (build 102 note 5; lib/library/newMarks.ts).
 * All in the Church's red, the house's own token, the one red the app uses for
 * what needs the eye; still, never a pulse.
 */

/**
 * A door's number: how many of its section's new things this reader has not
 * opened. With `under`, only those on one way within the section (Theology's
 * Doctrine, Foundations, Heresies and Apologetics), so the number leads the
 * reader from the Discover door all the way to the thing (build 105 note 2).
 */
export function NewCount({ section, under }: { section: LibrarySection; under?: string }) {
  const { tn } = useTranslate();
  const marks = useNewMarks();
  const n = marks.count(section, under);
  if (!marks.on || n < 1) return null;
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

/**
 * A new thing where it stands in its list, until it is opened: a fine red edge
 * round its card and a soft red light within it. The card is the parent, which
 * stands `relative`; nothing in it moves. The word is NewPill, in the card's own
 * words, never laid over its picture (a picture covered it on the first still).
 */
export function NewGlow({ href, className }: { href: string; className?: string }) {
  const marks = useNewMarks();
  const live = marks.isNew(href);
  useShownNew(href, live);
  if (!live) return null;
  return <span aria-hidden className={cn("lib-new-edge pointer-events-none absolute -inset-px rounded-[inherit]", className)} />;
}

/**
 * A new thing shown in its list is noticed: it stays marked while the list is on screen, and is not new the next
 * time (his word, 2026-12-18: the notifiers "aren't going away after I already viewed it"; lib/library/newMarks.ts).
 */
function useShownNew(href: string, live: boolean): void {
  useEffect(() => (live ? holdNew(href) : undefined), [href, live]);
}

/** "New", at the head of a new thing's words in its list, until it is opened. */
export function NewPill({ href, className }: { href: string; className?: string }) {
  const { t } = useTranslate();
  const marks = useNewMarks();
  const live = marks.isNew(href);
  useShownNew(href, live);
  if (!live) return null;
  return (
    <span data-new-mark="" className={cn("inline-flex self-start rounded-pill bg-crimson px-2 py-0.5 font-sans text-[11px] font-bold leading-[1.35] text-white", className)}>
      {t("library.new")}
    </span>
  );
}

/**
 * On the new thing's own page, over its name: "New in 2.0". Opening it is what
 * clears its marks. A line of its own (build 105 note 3: inline, it ran on
 * beside a study's step link, above the name and off its line). In grey, never
 * the red of a notice: being here is having opened it (his word, 2026-12-18:
 * "when you go into it, just make sure the new in 2.0 is gray, and it
 * signifies you already opened it").
 */
export function NewOnPage({ className }: { className?: string }) {
  const { t } = useTranslate();
  const pathname = usePathname() ?? "";
  const marks = useNewMarks();
  if (!marks.on || !inRelease(pathname)) return null;
  return (
    <p data-new-page="" data-new-opened="" className={cn("flex w-fit items-center gap-2 font-sans text-caption font-semibold text-paper/80", className)}>
      <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-paper/45" />
      {t("library.newIn", { version: NEW_RELEASE })}
    </p>
  );
}

/** Mounted once in the root frame: a page opened leaves the marks. */
export function NewSeen() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname) markSeen(pathname);
  }, [pathname]);
  return null;
}

/** "Mark all as seen", quiet, at the foot of a section's new things. */
export function MarkAllSeen({ section, className }: { section: LibrarySection; className?: string }) {
  const { t } = useTranslate();
  const marks = useNewMarks();
  if (!marks.on || marks.count(section) < 1) return null;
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

/**
 * On a section's own page, under its name: how many of its new things this
 * reader has not opened, and the one way to clear them all at once. Nothing
 * while there are none, so the page is as it was for every other reader.
 */
export function NewSectionLine({ section, className }: { section: LibrarySection; className?: string }) {
  const { tn } = useTranslate();
  const marks = useNewMarks();
  const n = marks.count(section);
  if (!marks.on || n < 1) return null;
  return (
    <div data-new-line={section} className={cn("flex flex-wrap items-center gap-x-2", className)}>
      <span className="inline-flex items-center gap-2 font-sans text-detail font-semibold text-paper/80">
        <span aria-hidden className="lib-new-dot h-2 w-2 shrink-0 rounded-full bg-crimson" />
        {tn("library.newCount", n)}
      </span>
      <MarkAllSeen section={section} />
    </div>
  );
}

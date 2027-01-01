"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import type { AppReview } from "@/lib/marketing/storeRatings";
import { scrollBehavior } from "@/lib/ui/motion";
import { STORE_NAME, Stars } from "../../storeBits";
import { PathHead } from "./bits";
import { LABEL, comes } from "./look";

/**
 * What readers say, in one row a hand moves through (his word of 2026-10-17: "I want someone to be able to scroll through
 * the different reviews that we put"). Every one is real and shows what its store shows (lib/marketing/storeRatings.ts).
 * They stand on their own type, with no box round them. The row is the browser's own sideways scroll; the two buttons are
 * for a hand without one. `when` is a review's month, written out.
 */
export function PathReviews({ long, reviews }: { long: boolean; reviews: readonly (AppReview & { when: string })[] }) {
  const { t } = useTranslate();
  const track = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const row = track.current;
    if (!row) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const moved = Math.abs(row.scrollLeft);
      setEnds({ start: moved < 2, end: moved >= row.scrollWidth - row.clientWidth - 2 });
    };
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    row.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      row.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
    };
  }, []);

  /** On by as many as the window shows whole, and at least by one. */
  const go = useCallback((way: 1 | -1) => {
    const row = track.current;
    const first = row?.firstElementChild;
    if (!row || !first) return;
    const next = first.nextElementSibling ?? first;
    const step = Math.abs(next.getBoundingClientRect().left - first.getBoundingClientRect().left) || row.clientWidth;
    const whole = Math.max(1, Math.floor((row.clientWidth * 0.9) / step));
    const rtl = getComputedStyle(row).direction === "rtl" ? -1 : 1;
    row.scrollBy({ left: way * rtl * whole * step, behavior: scrollBehavior() });
  }, []);

  if (!reviews.length) return null;
  return (
    <section aria-labelledby="path-reviews" className="path-reviews">
      <div className="path-inner flex items-center justify-between gap-6">
        <PathHead id="path-reviews" long={long} className="min-w-0 flex-1">
          {t("home.reviews.title")}
        </PathHead>
        <div {...comes()} className="flex shrink-0 gap-2 max-md:hidden">
          <RowButton label={t("home.reviews.previous")} disabled={ends.start} onClick={() => go(-1)} back />
          <RowButton label={t("home.reviews.next")} disabled={ends.end} onClick={() => go(1)} />
        </div>
      </div>
      <ul
        ref={track}
        aria-label={t("home.reviews.region")}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a row that scrolls sideways is scrolled from the keyboard, so it takes focus
        tabIndex={0}
        className="path-row"
      >
        {reviews.map((r) => (
          // Each reads in the direction it was written in.
          <li key={r.id} {...comes(0, "side")} dir="auto">
            <figure className="flex h-full flex-col">
              <Stars label={t("home.apps.outOfFive", { rating: r.stars.toFixed(1) })} count={r.stars} outOf={5} size={14} tone="ink" />
              <blockquote className="mt-4 font-sans text-[17px] leading-[1.5] text-paper">
                {r.title ? <span className="block font-semibold">{r.title}</span> : null}
                {r.quote}
              </blockquote>
              <figcaption className={cn(LABEL, "mt-4")}>{[r.name, STORE_NAME[r.store], r.when].join(" · ")}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RowButton({ label, disabled, onClick, back }: { label: string; disabled: boolean; onClick: () => void; back?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="tap-press grid size-11 place-items-center rounded-full text-paper ring-1 ring-inset ring-paper/25 transition-[background-color,opacity] hover:bg-paper/[0.08] disabled:pointer-events-none disabled:opacity-30 motion-reduce:transition-none"
    >
      <ChevronRight size={18} className={back ? "-scale-x-100 rtl:scale-x-100" : "rtl:-scale-x-100"} />
    </button>
  );
}

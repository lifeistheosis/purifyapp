"use client";

// The card of a reader's first week (2.1, his Yes of January 1, 2027; docs/plans/v2.1/start-card/README.md): one dress for
// a day that waits, for a day that is kept, for the week's end, and for the page a day is kept on.
//
// The day's own picture stands at the side and melts into a calm, flat ground. Seven small marks say the count once. The
// whole card is the door, and its Begin is quiet: the prayer's white one stands above it on Today already.
//
// Its look is app/globals.css, "The first week's card"; its pictures are lib/onboarding/weekPicture.ts.

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type Ref } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Close } from "@/components/ui/icons/Close";
import { Print } from "@/components/ui/Print";
import { cn } from "@/lib/cn";
import { longestWord } from "@/lib/onboarding/longestWord";
import { WEEK_LENGTH } from "@/lib/onboarding/week";
import type { WeekPicture } from "@/lib/onboarding/weekPicture";
import { movePage } from "@/lib/ui/inPageMove";

import "./week-card-run.css";

/** The cards whose marks have been seen to fill since the app was opened: a finish is a moment, played once. */
const filled = new Set<string>();

export function WeekCard({
  ref,
  state,
  picture,
  eyebrow,
  spoken,
  title,
  line,
  marks,
  run,
  action,
  href,
  onOpen,
  onClose,
  className,
  ...marksOn
}: {
  ref?: Ref<HTMLDivElement>;
  /** A day that waits; a day that is kept, lower, its picture (tomorrow's) dim; the week's end. */
  state: "waits" | "kept" | "close";
  picture: WeekPicture;
  eyebrow?: string;
  /** What is said of the card to a reader who hears it, where the marks say more than its words. */
  spoken?: string;
  title: string;
  line?: string | null;
  /** How many of the seven are lit, up to today. None on a card that stands outside a week. */
  marks?: number;
  /** A count too long for marks, a fast's forty days: how much of its one line is filled, 0 to 1. */
  run?: number;
  action?: string;
  href?: string;
  onOpen?: () => void;
  onClose?: () => void;
  className?: string;
} & { [mark: `data-${string}`]: string | undefined }) {
  const { t } = useTranslate();
  // The mark of a day just kept fills smoothly, and at the week's end all seven, one after another.
  const done = state === "waits" ? null : `${state} ${marks}`;
  const [fills] = useState(() => done !== null && !filled.has(done));
  useEffect(() => {
    if (done !== null) filled.add(done);
  }, [done]);
  // Our own drawing is printed in the look's two colors; an icon stands as it is, in every look.
  const drawn = /^\/(art|today\/(morning|evening))/.test(picture.src);
  const face = (
    <>
      {drawn ? <Print src={picture.src} at={picture.at} /> : null}
      {/* eslint-disable-next-line @next/next/no-img-element -- the app carries it, at the size it is drawn */}
      <img src={picture.src} alt="" decoding="async" className={drawn ? "printed" : undefined} style={{ "--at": picture.at, "--whole": picture.whole, "--kept-tall": picture.tall, "--small-tall": picture.small?.tall, "--small-at": picture.small?.at, "--rtl-at": picture.rtl?.at, "--rtl-fade": picture.rtl?.fade } as CSSProperties} />
      <span className="week-card-words">
        {eyebrow ? <span className="week-card-line">{eyebrow}</span> : null}
        <span className="week-card-title" style={{ "--longest": longestWord(title) } as CSSProperties}>{title}</span>
        {line ? <span className="week-card-line week-card-after">{line}</span> : null}
        {action ? (
          <span className="week-card-go">
            {action}
            <ChevronRight size={16} aria-hidden className="shrink-0 rtl:-scale-x-100" />
          </span>
        ) : null}
        {marks !== undefined ? (
          <span aria-hidden className="week-card-marks">
            {Array.from({ length: WEEK_LENGTH }, (_, i) => (
              <i key={i} data-on={i < marks ? "" : undefined} data-fills={fills && (state === "close" ? i < marks : i === marks - 1) ? "" : undefined} style={state === "close" ? { animationDelay: `${280 + i * 90}ms` } : undefined} />
            ))}
          </span>
        ) : null}
        {run !== undefined ? <span aria-hidden className="week-card-marks week-card-run" style={{ "--run": `${Math.round(run * 100)}%` } as CSSProperties} /> : null}
      </span>
    </>
  );
  // What the print beside the picture needs of it: how wide it may stand on a wide card.
  const frame = { "--whole": picture.whole } as CSSProperties;
  const dress = { style: frame, "data-state": state, "data-wide": picture.wide ? "" : undefined, "data-moving": state === "close" && fills ? "" : undefined };
  return (
    <div ref={ref} className={cn("relative", className)} {...marksOn}>
      {href ? (
        <Link href={href} onClick={onOpen} aria-label={spoken} className="week-card tap-press" {...dress}>
          {face}
        </Link>
      ) : (
        <div className="week-card" {...dress}>
          {face}
        </div>
      )}
      {onClose ? (
        <button
          type="button"
          // It folds away and what stood under it glides up into its place, as the cards beside it do (./RoadCards.tsx).
          onClick={(e) => movePage(onClose, { grows: [e.currentTarget.parentElement] })}
          aria-label={t("onboard.nudge.dismiss")}
          className="week-card-x tap-press"
        >
          <Close size={14} data-mock-allow="palette" data-mock-why="it stands on a dark round of its own over the picture, in every look" />
        </button>
      ) : null}
    </div>
  );
}

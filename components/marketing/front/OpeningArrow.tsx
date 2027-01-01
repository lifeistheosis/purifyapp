"use client";

import { useEffect, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { scrollBehavior } from "@/lib/ui/motion";
import { FIRST_PIECE } from "./path/look";

/** A visitor who has gone this far down the page, in CSS pixels, is on their way. */
const ON_THE_WAY = 48;

/**
 * The round arrow at the foot of the opening, on a tablet and a computer: there is more under it, and a press brings the
 * first piece of that. It nudges downward while Purify's motion is on (the owner asked for the nudge back on 2026-10-01).
 * It stands over the foot of the window, clear of the day (app/globals.css, .mist-hero-day), and goes once the visitor is
 * on their way: under the opening nothing snaps, and the page goes where the hand goes. It keeps inside the box it shares
 * with the opening (app/page.tsx), so a page that comes back half way down never shows it there.
 */
export function OpeningArrow() {
  const { t } = useTranslate();
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const read = () => setGone(window.scrollY > ON_THE_WAY);
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);

  const go = () => {
    const first = document.getElementById(FIRST_PIECE)?.closest("section");
    // On a computer a piece has no box of its own: its thing has.
    const to = first?.getClientRects().length ? first : first?.querySelector("[data-path-thing]");
    to?.scrollIntoView({ block: "start", behavior: scrollBehavior() });
  };

  // Centred by the row it stands in, which a tap goes through: only the button takes one.
  return (
    <div className={cn("pointer-events-none sticky bottom-8 z-40 hidden h-0 items-end justify-center transition-[opacity,visibility] duration-300 motion-reduce:transition-none md:flex", gone && "invisible opacity-0")}>
      <button
        type="button"
        onClick={go}
        aria-label={t("common.continue")}
        className="pointer-events-auto grid size-11 place-items-center rounded-full border border-paper/20 bg-night/85 text-paper/70 shadow-[0_16px_48px_rgba(73,66,78,0.12)] backdrop-blur transition-colors duration-200 hover:border-paper/50 hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
      >
        <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="motion-safe:animate-[scroller-nudge_2.4s_ease-in-out_infinite]">
          <path d="M12 5 L12 18" />
          <path d="M6 12 L12 19 L18 12" />
        </svg>
      </button>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Close } from "@/components/ui/icons/Close";
import { backToMyOwn } from "@/lib/onboarding/testers";
import { useSpace } from "@/lib/onboarding/useSpace";
import { useTesting } from "@/lib/onboarding/useTesting";
import { visibleBand } from "@/lib/ui/readingPlace";

/**
 * The mark Testers mode keeps on every screen (1.8): "Testing as Catholic ·
 * Learning", so an admin never forgets the app is showing someone else. The
 * words open the switches in Settings; the cross is Back to my own, the way
 * out from anywhere. It reads the device, not the admin check, so the way out
 * is there even signed out. Renders nothing when no test is on.
 *
 * At the foot of the screen on the reading side, over the tab bar and the
 * player (app/globals.css, "Testers mode"), under the onboarding, which has
 * its own way out. It steps aside while a sheet is open, so it never covers
 * a sheet's own buttons.
 *
 * Over every piece that stands at the foot, measured (SCOPE B9, 2.0): it sat
 * at the height of the Bible's chapter pill and covered it ("v 1 of 51, John
 * 1, Listen"), as it would have a work's pill or a prayer's. So it stands 12px
 * over the highest piece marked as the screen's foot (lib/ui/readingPlace.ts,
 * the same measure the reading place takes), as that changes. Its words take
 * two lines rather than be cut short: "Testing as Another Christian tradition
 * · Completely new" lost its last word at a phone's width.
 */
export function TestersMark() {
  const { t } = useTranslate();
  const testing = useTesting();
  const { background, level } = useSpace();
  const mark = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mark.current;
    if (!testing || !el) return;
    let frame = 0;
    let lift = "";
    const place = () => {
      frame = 0;
      const next = `${Math.max(0, Math.round(window.innerHeight - visibleBand(el).bottom))}px`;
      // Only a change is written: the mark's own style is not watched, but nothing is set twice.
      if (next !== lift) el.style.setProperty("--testers-lift", (lift = next));
    };
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };
    place();
    // A piece at the foot comes and goes with a page, a scroll (the player draws in, a pill's
    // running line), a class on <html> (the player, the readings' bar) and the end of a fade.
    const watch = new MutationObserver(soon);
    watch.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "aria-hidden", "data-fit"] });
    window.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    document.addEventListener("transitionend", soon, true);
    return () => {
      watch.disconnect();
      window.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
      document.removeEventListener("transitionend", soon, true);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [testing]);

  if (!testing) return null;
  const who = [background ? t(`onboard.background.${background}`) : "", level ? t(`onboard.level.${level}`) : ""]
    .filter(Boolean)
    .join(" · ");
  return (
    <div
      ref={mark}
      role="status"
      className="testers-mark lm-card fixed start-3 z-[95] flex max-w-[calc(100vw-1.5rem)] items-center rounded-pill bg-night-soft shadow-[0_10px_28px_-12px_rgba(0,0,0,0.7)] ring-1 ring-inset ring-paper/25"
    >
      <Link
        href="/settings#testers"
        className="inline-flex min-h-11 min-w-0 items-center gap-2 ps-3.5 font-sans text-caption font-semibold text-paper"
      >
        <span aria-hidden className="testers-dot size-1.5 shrink-0 rounded-full bg-paper" />
        <span className="line-clamp-2 py-1.5 leading-snug">{who ? t("testers.mark", { who }) : t("testers.title")}</span>
      </Link>
      <button
        type="button"
        onClick={() => backToMyOwn()}
        aria-label={t("testers.back")}
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-paper/65 transition-colors hover:text-paper"
      >
        <Close size={12} />
      </button>
    </div>
  );
}

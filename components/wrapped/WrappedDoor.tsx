"use client";

// The way back to Purify Wrapped (N85): the year laid in the look's own two colors, by the same hand as the scenes. It
// stands from the day the story opens (lib/wrapped/dates.ts). Its place is the reader's Vault
// (components/usersVault/VaultPage.tsx). Settings has the same way as a row of its own.

import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { WrappedName } from "@/components/wrapped/WrappedName";
import { todayKey } from "@/lib/rhythm/dayKey";
import { stoneColors } from "@/lib/wrapped/colors";
import { isOpen, NAME_YEAR } from "@/lib/wrapped/dates";
import { stillPicture } from "@/lib/wrapped/still";
import { YEAR_STRIP, yearStrip } from "@/lib/wrapped/stones/pictures";

const never = () => () => {};

export function WrappedDoor({ className = "" }: { className?: string }) {
  const { t } = useTranslate();
  const canvas = useRef<HTMLCanvasElement>(null);
  const open = useSyncExternalStore(never, () => isOpen(todayKey()), () => false);
  useEffect(() => {
    const el = canvas.current;
    if (!el?.parentElement) return;
    const draw = () => void stillPicture(el, yearStrip(NAME_YEAR), YEAR_STRIP, stoneColors(el.parentElement!));
    // Another look was put on: the same stones in its colors.
    const watch = new MutationObserver(draw);
    // The stones are work, and the card stands far down its page: they are laid once it is less than a screen away.
    const near = new IntersectionObserver(
      (seen) => {
        if (!seen.some((e) => e.isIntersecting)) return;
        near.disconnect();
        draw();
        watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-look", "data-reading-mode", "data-theme"] });
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(el);
    return () => {
      near.disconnect();
      watch.disconnect();
    };
  }, [open]);

  if (!open) return null;
  return (
    <Link href="/wrapped" className={`ui-card block ${className}`} data-wrapped-door="">
      <canvas ref={canvas} aria-hidden="true" className="block w-full" style={{ aspectRatio: `${YEAR_STRIP.w} / ${YEAR_STRIP.h}` }} />
      <span className="mt-4 flex items-center justify-between gap-3">
        <span>
          <span className="ui-heading block">
            <WrappedName />
          </span>
          <span className="ui-line mt-1 block">{t("wrappedNew.door")}</span>
        </span>
        <ChevronRight size={18} aria-hidden className="shrink-0 text-(--quiet) rtl:-scale-x-100" />
      </span>
    </Link>
  );
}

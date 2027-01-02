"use client";

// The way in to Purify Wrapped on You (N85). In a build for Ven's own phone alone: readers find it in Settings and in their
// Vault once it has opened. The year is laid in the look's own two colors, by the same hand as the scenes.

import Link from "next/link";
import { useEffect, useRef } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { TEST_BUILD } from "@/lib/build/testBuild";
import { stoneColors } from "@/lib/wrapped/colors";
import { NAME_YEAR } from "@/lib/wrapped/dates";
import { stillPicture } from "@/lib/wrapped/still";
import { YEAR_STRIP, yearStrip } from "@/lib/wrapped/stones/pictures";

export function WrappedDoor({ className = "" }: { className?: string }) {
  const { t } = useTranslate();
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    if (!el?.parentElement) return;
    const draw = () => void stillPicture(el, yearStrip(NAME_YEAR), YEAR_STRIP, stoneColors(el.parentElement!));
    draw();
    // Another look was put on: the same stones in its colors.
    const watch = new MutationObserver(draw);
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-look", "data-reading-mode", "data-theme"] });
    return () => watch.disconnect();
  }, []);

  if (!TEST_BUILD) return null;
  return (
    <Link href="/wrapped" className={`ui-card block ${className}`} data-wrapped-door="">
      <canvas ref={canvas} aria-hidden="true" className="block w-full" style={{ aspectRatio: `${YEAR_STRIP.w} / ${YEAR_STRIP.h}` }} />
      <span className="mt-4 flex items-center justify-between gap-3">
        <span>
          <span className="ui-heading block">{t("wrappedNew.name")}</span>
          <span className="ui-line mt-1 block">{t("wrappedNew.door")}</span>
        </span>
        <ChevronRight size={18} aria-hidden className="shrink-0 text-(--quiet) rtl:-scale-x-100" />
      </span>
    </Link>
  );
}

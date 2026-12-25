"use client";

import Link from "next/link";
import type { MouseEvent } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Close } from "@/components/ui/icons/Close";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/lib/cn";
import { endsAtChristmas } from "@/lib/entitlements/keepPlus";
import { dateLocale } from "@/lib/i18n/deviceDates";

/**
 * "Your free Plus ends on January 1", once (his word, 2026-12-25: "or maybe a pop up?").
 *
 * The same Christmas card as the letter that says it (lib/email/keepPlus.ts) and the story it came with: the look's
 * garland on its holly red, then one heading, one quiet line and two ways on. No price, no countdown, and Not now is
 * as easy to press as Keep Plus. ./KeepPlusHost.tsx decides when it opens.
 */
export function KeepPlus({ open, ends, onKeep, onClose }: { open: boolean; ends: string; onKeep: (e: MouseEvent<HTMLAnchorElement>) => void; onClose: () => void }) {
  const { t, locale } = useTranslate();
  const day = new Date(ends).toLocaleDateString(dateLocale(locale), { day: "numeric", month: "long" });
  const title = t("plus.keep.title", { day });
  const christmas = endsAtChristmas(ends);
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      header={
        <div className="relative px-4 pt-1">
          {christmas ? (
            // Its own ground is in the picture, so it is the same card on every palette.
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/premium/keep-plus.webp" alt="" width={1080} height={430} className="block h-auto w-full rounded-2xl" />
          ) : null}
          {/* On the picture it wears Dark, as the picture does; without one, the reader's own palette. */}
          <div className={christmas ? "dark-island absolute end-6 top-3 rounded-full" : "flex justify-end"}>
            <button
              type="button"
              aria-label={t("common.close")}
              onClick={onClose}
              className={cn(
                "inline-flex h-11 w-11 items-center justify-center rounded-full transition-opacity active:opacity-70",
                christmas ? "bg-night/55 text-paper" : "text-paper/70",
              )}
            >
              <Close size={16} />
            </button>
          </div>
        </div>
      }
      desktop
      openFull
      bodyClassName="[scrollbar-gutter:auto]!"
      foot={
        <div className="px-4 pb-2 pt-2">
          <Link
            href="/pricing"
            onClick={onKeep}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-pill bg-paper px-6 font-sans text-[16px] font-semibold text-night transition-opacity active:opacity-85"
          >
            {t("plus.screen.keepIt")}
          </Link>
          <button type="button" onClick={onClose} className="mt-1 inline-flex min-h-11 w-full items-center justify-center font-sans text-ui font-medium text-paper/75">
            {t("plus.notNow")}
          </button>
        </div>
      }
    >
      <div className="pb-1 pt-4 text-center" data-keep-plus>
        <p className="mx-auto max-w-[320px] text-balance font-sans text-[26px] font-semibold leading-8 tracking-[-0.01em] text-paper">{title}</p>
        <p className="mx-auto mt-2 max-w-[320px] text-balance font-sans text-ui leading-6 text-paper/75">{t("plus.keep.body")}</p>
      </div>
    </Sheet>
  );
}

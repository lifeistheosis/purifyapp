"use client";

// A whole passage to keep (1.9, build 89 note 6; redrawn with the other two pages: update notes, N12). Its saint across the
// head, grown out of the cover it was opened from, its name, the one button, and the passage set to read in one card, the way
// it will stand in the reader's gathering once it is kept.
//
// A keep answers with a fact: the button becomes the way to the gathering it made, and the reader stays where they are
// reading.

import Link from "next/link";
import { useRef } from "react";

import { useUpgradeModal } from "@/components/billing/UpgradeModal";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PREMIUM_CHIP } from "@/components/premium/PremiumUI";
import { Check } from "@/components/ui/icons/Check";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import { plusFeaturesNow, usePlusFeatures } from "@/lib/entitlements/usePlusFeatures";
import { useFlorilegia } from "@/lib/florilegium/florilegium";
import type { VerseItem } from "@/lib/florilegium/groupLines";
import { gatheringHref } from "@/lib/florilegium/href";
import { passagePicture } from "@/lib/florilegium/pictures";
import { keptStarter, starterById, starterItems, starterReference, type Starter } from "@/lib/florilegium/starters";
import { useIsNative } from "@/lib/platform/native";
import { useCoversVersion } from "@/lib/readAloud/useCovers";
import { movePage } from "@/lib/ui/inPageMove";
import { useMounted } from "@/lib/useMounted";

import { headShape, Laid } from "./Cover";
import { FLOR_TITLE } from "./florStyle";
import { PassageCard } from "./LineCard";
import { useBookName } from "./useBookName";
import { passageCarry } from "./WholePassages";

export function StarterPage({ id }: { id: string }) {
  const { t, tn } = useTranslate();
  const native = useIsNative();
  const { florilegia, create, addItem } = useFlorilegia();
  const mounted = useMounted();
  useCoversVersion();
  const bookName = useBookName();
  const upgrade = useUpgradeModal();
  // false is a reader without Plus; null is not known yet, and never drawn as locked.
  const locked = usePlusFeatures() === false;
  const keeping = useRef(false);
  const action = useRef<HTMLDivElement>(null);

  const starter = starterById(id);
  if (!starter) return null;

  const name = t(starter.nameKey);
  const reference = starterReference(starter, bookName(starter.book));
  const kept = mounted ? keptStarter(florilegia, name, reference) : undefined;
  const picture = passagePicture(starter, native);
  const head = headShape(1);
  // The passage as the gathering will hold it, to be drawn by the same card: the first verse first.
  const verses = starterItems(starter, bookName(starter.book))
    .map((item) => ({ ...item, id: `${starter.id}-${item.kind === "scripture" ? item.verse : 0}`, addedAt: 0 }) as VerseItem)
    .reverse();

  function keep(s: Starter) {
    if (keeping.current) return;
    keeping.current = true;
    void plusFeaturesNow()
      .then((ok) => {
        if (ok === false) {
          keeping.current = false;
          upgrade.open("florilegium");
          return;
        }
        movePage(
          () => {
            try {
              const id = create(t(s.nameKey), starterReference(s, bookName(s.book)));
              for (const item of starterItems(s, bookName(s.book))) addItem(id, item);
            } finally {
              keeping.current = false;
            }
          },
          { grows: [action.current] },
        );
      })
      .catch(() => {
        keeping.current = false;
      });
  }

  return (
    <div data-starter-page={starter.id}>
      <p className="mb-6 hidden md:block native-md-hidden">
        <Link href="/florilegium" className="inline-flex items-center gap-1.5 text-ui font-semibold text-quiet transition-colors hover:text-ink">
          <ChevronLeft size={16} className="shrink-0 rtl:-scale-x-100" />
          {t("study.florilegium.title")}
        </Link>
      </p>
      <header>
        <span data-carry-into={passageCarry(starter.id)} className={cn("relative block overflow-hidden rounded-[22px] bg-fill", head.className)}>
          {picture ? <Laid key={picture.key} picture={picture} frame={head.frame} /> : null}
        </span>
        <h1 id={FLOR_TITLE} className="mt-5 text-balance text-title leading-[1.12] text-ink">
          {name}
        </h1>
        <p className="ui-line mt-1">
          {reference} · <span className="tabular-nums">{tn("study.florilegium.lineCount", starter.lines.length)}</span>
        </p>
      </header>

      <div ref={action} className="mt-5" data-starter-action="" aria-live="polite">
        {kept ? (
          <Link href={gatheringHref(kept.id)} className="ui-card ui-row" data-starter-kept="">
            <span aria-hidden className="ui-check" data-on="">
              <Check size={14} />
            </span>
            <span className="flex-1">{t("study.florilegium.inYours")}</span>
            <span className="text-ui font-semibold">{t("journal.composer.open")}</span>
            <ChevronRight size={16} className="rtl:-scale-x-100" />
          </Link>
        ) : (
          <button type="button" onClick={() => keep(starter)} data-starter-keep="" className={cn("tap-press w-full", locked ? "ui-quiet" : "ui-full")}>
            {t("study.florilegium.keepStarter")}
            {locked ? <span className={cn(PREMIUM_CHIP, "shrink-0 whitespace-nowrap")}>{t("study.purifyPlus")}</span> : null}
          </button>
        )}
      </div>

      <div className="mt-6" data-starter-passage="">
        <PassageCard bare verses={verses} textLang="en" />
      </div>
    </div>
  );
}

"use client";

// The passages the app has ready, whole, to begin with (update notes, N12: "Begin with a gathering" read like "Begin a new
// gathering"). Upright covers to go through sideways, their names under them: no word stands on an icon. One already kept is
// among the reader's own gatherings, and is not offered a second time.

import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import type { Florilegium } from "@/lib/florilegium/florilegium";
import { starterHref } from "@/lib/florilegium/href";
import { passagePicture } from "@/lib/florilegium/pictures";
import { keptStarter, STARTERS, starterReference } from "@/lib/florilegium/starters";

import { Laid } from "./Cover";
import { useBookName } from "./useBookName";

/** The name of a passage's picture, where it lifts from and where it lands (./StarterPage.tsx). */
export const passageCarry = (id: string) => `passage:${id}`;

export function WholePassages({ florilegia, native }: { florilegia: readonly Florilegium[]; native: boolean }) {
  const { t } = useTranslate();
  const bookName = useBookName();
  const left = STARTERS.filter((s) => !keptStarter(florilegia, t(s.nameKey), starterReference(s, bookName(s.book))));
  if (left.length === 0) return null;
  return (
    <section aria-labelledby="florilegium-passages">
      <h2 id="florilegium-passages" className="ui-heading">
        {t("florNew.passages")}
      </h2>
      <ul className="no-scrollbar -mx-5 mt-3 flex snap-x scroll-px-5 gap-3 overflow-x-auto overscroll-x-contain px-5 md:-mx-8 md:scroll-px-8 md:px-8" data-florilegium-starters="">
        {left.map((s) => {
          const picture = passagePicture(s, native);
          return (
            <li key={s.id} className="w-[calc(136px*var(--letters,1))] shrink-0 snap-start">
              <Link href={starterHref(s.id)} data-starter={s.id} className="press-card block">
                <span data-carry={passageCarry(s.id)} className="relative block aspect-[4/5] overflow-hidden rounded-[14px] bg-fill">
                  {picture ? <Laid key={picture.key} picture={picture} frame={0.8} /> : null}
                </span>
                <span className="mt-2.5 block text-ui font-semibold leading-[1.25] text-ink">{t(s.nameKey)}</span>
                <span className="ui-caption mt-0.5 block">{starterReference(s, bookName(s.book))}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

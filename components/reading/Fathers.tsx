"use client";

import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { FatherFace } from "@/components/theology/FatherFace";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { ScrollRail } from "@/components/ui/ScrollRail";
import type { FatherOnPage } from "@/lib/reading/library";

import { openListInPlace } from "./CoverRow";

/** The faces' size: about as wide as the hand that reaches for them. */
const FACE = 84;

/**
 * The Fathers themselves (N24): who wrote the books, by their faces, the one with the most works first. A face opens his
 * works in the Library; See all is every saint.
 */
export function Fathers({ fathers }: { fathers: FatherOnPage[] }) {
  const { t, tn } = useTranslate();
  if (fathers.length === 0) return null;
  const title = t("footer.theFathers");
  return (
    <section aria-labelledby="row-fathers" data-reading-row="fathers" className="mt-8 md:mt-10">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="row-fathers" className="ui-heading min-w-0">
          {title}
        </h2>
        <Link href="/saints" className="tap-press hit-44 inline-flex shrink-0 items-center gap-0.5 font-sans text-ui font-semibold text-quiet hover:text-ink">
          {t("common.seeAll")}
          <ChevronRight size={15} className="rtl:-scale-x-100" />
        </Link>
      </div>
      <ScrollRail as="ul" label={title} snap className="-mx-5 mt-4 md:-mx-8" trackClassName="items-start gap-3 px-5 scroll-px-5 md:px-8 md:scroll-px-8">
        {fathers.map((f) => {
          const to = `?author=${f.slug}`;
          return (
            <li key={f.slug} className="w-[104px]">
              <Link href={to} prefetch={false} onClick={(e) => openListInPlace(e, to)} className="press-card flex flex-col items-center text-center">
                <FatherFace father={f} size={FACE} centred />
                <span lang="en" dir="ltr" className="mt-2.5 block text-balance font-sans text-ui font-semibold leading-[1.25] text-ink">
                  {f.name}
                </span>
                <span className="ui-caption mt-1 block">{tn("saints.workCount", f.works)}</span>
              </Link>
            </li>
          );
        })}
      </ScrollRail>
    </section>
  );
}

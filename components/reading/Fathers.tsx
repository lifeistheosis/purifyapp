"use client";

import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { FatherFace } from "@/components/theology/FatherFace";
import { ScrollRail } from "@/components/ui/ScrollRail";
import { longestWord } from "@/lib/onboarding/longestWord";
import type { FatherOnPage } from "@/lib/reading/library";

import { SeeAll, useOpenList } from "./CoverRow";

/** The faces' size: about as wide as the hand that reaches for them. */
const FACE = 84;
/**
 * And their places': wider only where the phone's larger letters make a name's longest word so, or "Wonderworker" ran into
 * the name beside it.
 */
const widthOf = (name: string) => `max(104px, min(${longestWord(name)} * var(--text-ui) * var(--letters, 1), (var(--letters, 1) - 1.05) * 99999px))`;

/**
 * The Fathers themselves (N24): who wrote the books, by their faces, the one with the most works first. A face opens his
 * works in the Library; See all is every saint.
 */
export function Fathers({ fathers }: { fathers: FatherOnPage[] }) {
  const { t } = useTranslate();
  if (fathers.length === 0) return null;
  const title = t("footer.theFathers");
  return (
    <section aria-labelledby="row-fathers" data-reading-row="fathers" className="mt-8 md:mt-10">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="row-fathers" className="ui-heading min-w-0">
          {title}
        </h2>
        <SeeAll href="/saints" />
      </div>
      <ScrollRail as="ul" label={title} snap className="-mx-5 mt-4 md:-mx-8" trackClassName="items-start gap-3 px-5 scroll-px-5 md:px-8 md:scroll-px-8">
        {fathers.map((f) => (
          <li key={f.slug} style={{ width: widthOf(f.name) }}>
            <Face father={f} />
          </li>
        ))}
      </ScrollRail>
    </section>
  );
}

function Face({ father: f }: { father: FatherOnPage }) {
  const { tn } = useTranslate();
  const to = `?author=${f.slug}`;
  const onClick = useOpenList(to);
  return (
    <Link href={to} prefetch={false} onClick={onClick} className="press-card flex flex-col items-center text-center">
      <FatherFace father={f} size={FACE} centred />
      <span lang="en" dir="ltr" className="mt-2.5 block text-balance font-sans text-ui font-semibold leading-[1.25] text-ink">
        {f.name}
      </span>
      <span className="ui-caption mt-1 block">{tn("saints.workCount", f.works)}</span>
    </Link>
  );
}

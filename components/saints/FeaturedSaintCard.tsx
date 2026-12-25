import Link from "next/link";
import type { Saint } from "@/lib/saints/saints";
import { SaintIcon } from "./SaintIcon";
import { T } from "@/components/i18n/T";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { byPronoun } from "@/lib/saints/pronoun";

/** Distinguished full-width card for the featured saint (the Theotokos),
 *  pinned above the saints grid, and for the saint of the day above her
 *  (2.1, the fifty, 36), named by its eyebrow. */
export function FeaturedSaintCard({ saint, eyebrowKey = "saints.motherOfGod" }: { saint: Saint; eyebrowKey?: string }) {
  // The byname stands once (his rule of 2026-11-22): above the name, and not again in the line under
  // it, where the registry's epithet repeats it ("Archbishop of Constantinople · Golden-Mouth").
  const byname = saint.byname?.trim().toLowerCase();
  const epithet = byname
    ? saint.epithet
        .split("·")
        .map((part) => part.trim())
        .filter((part) => part && part.toLowerCase() !== byname)
        .join(" · ")
    : saint.epithet;
  return (
    <Link
      href={`/saints/${saint.slug}`}
      className="group block rounded-xl border border-gold/30 bg-gradient-to-br from-gold/[0.08] via-night to-night p-6 md:p-8 hover:border-gold/55 transition-colors duration-200"
    >
      <div className="flex flex-col sm:flex-row items-start gap-6 md:gap-8">
        <SaintIcon
          saint={saint}
          size="lg"
          // The first thing on Saints, so its icon comes with the page and not after it.
          priority
          className="ring-2 ring-gold/40 shadow-[0_0_36px_rgba(183,176,163,0.18)]"
        />
        <div className="min-w-0 flex-1">
          <p className="font-sans text-caption font-semibold text-gold mb-2">
            <T k={eyebrowKey} />
          </p>
          {saint.byname && (
            <p lang="en" dir="ltr" className="font-serif text-ui italic text-gold/90 mb-1">
              &ldquo;{saint.byname}&rdquo;
            </p>
          )}
          <h3 lang="en" dir="ltr" className="font-sans text-title md:text-heading font-bold text-paper leading-[1.05] tracking-[-0.02em]">
            {saint.name}
          </h3>
          {epithet ? (
            <p lang="en" dir="ltr" className="font-sans text-ui text-paper/60 mt-1.5">
              {epithet}
            </p>
          ) : null}
          <p lang="en" dir="ltr" className="mt-4 max-w-[640px] font-sans text-ui text-paper/75 leading-relaxed">
            {saint.shortBio}
          </p>
          {saint.titles?.length ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {saint.titles.slice(0, 4).map((t) => (
                <li
                  key={t}
                  lang="en"
                  dir="ltr"
                  className="rounded-pill border border-gold/25 px-3 py-1 font-sans text-caption text-paper/70"
                >
                  {t}
                </li>
              ))}
            </ul>
          ) : null}
          <p className="mt-5 flex items-center gap-1 font-sans text-ui font-medium text-gold group-hover:text-gold/80 transition-colors duration-150">
            {/* The card was the Theotokos' alone; the saint of the day may be a man or a pair. */}
            <T k={byPronoun(saint.pronoun, { his: "saints.readHisLife", her: "saints.readHerLife", their: "saints.readTheirLife" })} />
            <ChevronRight size={14} aria-hidden className="shrink-0 rtl:-scale-x-100" />
          </p>
        </div>
      </div>
    </Link>
  );
}

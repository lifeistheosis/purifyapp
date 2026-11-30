import { SourceLine } from "@/components/citations/SourceLine";
import { T } from "@/components/i18n/T";
import { shownCite } from "@/lib/citations/shown";
import { byPronoun, type Pronoun } from "@/lib/saints/pronoun";
import type { Quote } from "@/lib/saints/saints";
import { DESKTOP_READING } from "@/lib/ui/desktopReading";

/**
 * "In his own words": a few lines from the saint's works, each with where
 * it stands, exactly (1.8): the line every quotation in the app has
 * (components/citations/SourceLine.tsx), read from the quote's `cite`, which
 * opens the words where they stand. A line that is not word for word as its
 * edition prints it says so, with the passage to compare; a line that no
 * public-domain text we can find carries is not shown at all, and waits in
 * the registry with where we looked (lib/citations/__tests__/quotes.test.ts
 * holds every one). Plain Lora quotations parted by hairlines: no cards and
 * no decorative quote mark.
 */
export function QuotesSection({ quotes: all, pronoun }: { quotes: Quote[]; pronoun?: Pronoun }) {
  const quotes = all.filter((q) => q.cite.kind !== "untraced");
  if (quotes.length === 0) return null;
  return (
    <section aria-labelledby="saint-quotes">
      <h2 id="saint-quotes" className="text-title-sm leading-tight text-paper">
        {byPronoun(pronoun, {
          his: <T k="saints.inHisOwnWords" />,
          her: <T k="saints.inHerOwnWords" />,
          their: <T k="saints.inTheirOwnWords" />,
        })}
      </h2>
      <ul className={`mt-2 max-w-[680px] ${DESKTOP_READING.column} divide-y divide-paper/8`}>
        {quotes.map((q, i) => {
          const cite = shownCite(q.cite);
          return (
            <li key={i} className="py-5">
              <figure>
                <blockquote lang="en" dir="ltr" className={`font-serif text-lede leading-[1.55] text-paper/90 ${DESKTOP_READING.text19} xl:leading-[1.65]`}>{q.text}</blockquote>
                <figcaption className="mt-2">
                  {cite ? <SourceLine cite={cite} /> : null}
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

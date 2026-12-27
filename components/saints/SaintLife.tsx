import type { ReactNode } from "react";

import type { Saint } from "@/lib/saints/saints";
import type { HistoryEventMeta } from "@/lib/history/events";
import type { ListedSource } from "@/components/citations/Marked";
import { shownCite } from "@/lib/citations/shown";
import { LIFE_QUOTES } from "@/lib/saints/lifeQuotes";
import { lifeSourcesOf } from "@/lib/saints/lifeSources";
import { ViewInHistory } from "@/components/history/ViewInHistory";
import { T } from "@/components/i18n/T";
import { cn } from "@/lib/cn";
import { DisciplesSection } from "./DisciplesSection";
import { GreatFeastsSection } from "./GreatFeastsSection";
import { SaintLifeIn, SaintShortBio, SaintTitlesIn } from "./SaintInReadersLanguage";
import { ListenHere } from "@/components/reading/ListenHere";
import { TextPill } from "@/components/reading/TextPill";
import { listenId } from "@/lib/listen/texts";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { heroSrc, saintHero } from "@/lib/saints/heroes";
import { ReadingMarks } from "@/components/reading/SelectionToolsLazy";
import { LifeSection } from "./LifeSection";
import { QuotesSection } from "./QuotesSection";
import { SaintFacts } from "./SaintFacts";
import { SuggestAddition } from "./SuggestAddition";
import { TitlesSection } from "./TitlesSection";
import { DESKTOP_READING } from "@/lib/ui/desktopReading";

/**
 * The Life part of a saint's page (1.7): what he was, then the facts at a
 * glance, his titles where he has them, his life as it is written, his great
 * feasts, a few lines in his own words, his disciples, and the events of his
 * time in Orthodox History. Everything here was on the page before; it is
 * set calmly now, each part under a plain heading, parted by space and a
 * hairline. No word about the saint is new: the lives stay as written, and
 * stay marked for the future clergy review where they already are.
 *
 * The facts and the great feasts step aside on a computer, whose study rail
 * shows both (SaintStudyRail).
 *
 * His miracles close it (1.8): with the four doors of round 3b D (Life,
 * Writings, Web, Hymns) they are no longer a part of their own, so where a
 * verbatim account exists (St Anthony's) it is read here, under its own
 * heading, after everything else in his Life. The heading answers to
 * #miracles, the address the 1.7 switch wrote, so a link kept from then
 * still lands on them.
 */
export function SaintLife({
  saint,
  events,
  miracles,
}: {
  saint: Pick<
    Saint,
    "slug" | "name" | "shortBio" | "entrySource" | "life" | "titles" | "greatFeasts" | "quotes" | "disciples" | "pronoun" | "featured" | "born" | "reposed" | "see" | "feastDays" | "iconUrl"
  >;
  events: HistoryEventMeta[];
  /** The account of his miracles (MiraclesSection), when there is one. */
  miracles?: ReactNode;
}) {
  // The quotations inside the life, numbered in the order they stand, each
  // with its line (1.8, lib/saints/lifeQuotes.ts). A life in another
  // language marks only the words it shares with these.
  const written = saint.life.join("\n");
  const lifeSources: ListedSource[] = (LIFE_QUOTES[saint.slug] ?? [])
    .map((q) => ({ q, at: written.indexOf(q.words) }))
    .filter(({ at }) => at >= 0)
    .sort((a, b) => a.at - b.at)
    .map(({ q }, i) => ({ words: q.words, n: i + 1, shown: shownCite(q.cite) }));
  const readFrom = lifeSourcesOf(saint.slug);
  const after: { key: string; node: ReactNode; className?: string }[] = [];
  if (saint.greatFeasts?.length) {
    after.push({
      key: "feasts",
      className: "lg:hidden",
      node: <GreatFeastsSection feasts={saint.greatFeasts} pronoun={saint.pronoun} akathist={Boolean(saint.featured)} />,
    });
  }
  // A line no public-domain text we can find carries is kept in the registry
  // with where we looked, and not shown (the owner's word of 2026-10-18).
  const quotes = (saint.quotes ?? []).filter((q) => q.cite.kind !== "untraced");
  if (quotes.length) {
    after.push({ key: "quotes", node: <QuotesSection quotes={quotes} pronoun={saint.pronoun} /> });
  }
  if (saint.disciples?.length) {
    after.push({ key: "disciples", node: <DisciplesSection saint={saint} disciples={saint.disciples} /> });
  }
  if (miracles) {
    after.push({
      key: "miracles",
      node: (
        <section id="miracles" aria-labelledby="saint-miracles" className="scroll-mt-32">
          <h2 id="saint-miracles" className="text-title-sm leading-tight text-paper">
            <T k="saints.miracles" />
          </h2>
          <div className="mt-6">{miracles}</div>
        </section>
      ),
    });
  }

  return (
    <div>
      {/* In the reader's words where his life is written in them, on the device (./SaintInReadersLanguage.tsx). */}
      <SaintShortBio english={saint.shortBio} className="max-w-[640px] font-sans text-body leading-relaxed text-paper/80" />
      {/* Where those facts come from (1.9, November's saints): a page with no
          life of ours names its source under the entry, in the words of the
          study's own "Source". */}
      {saint.entrySource ? (
        <p className="mt-3 max-w-[640px] font-sans text-caption leading-[1.55] text-paper/55">
          <T k="study.source" />: <span lang="en" dir="ltr">{saint.entrySource}</span>
        </p>
      ) : null}
      <div className="mt-6 border-t border-paper/8 pt-5 lg:hidden">
        <SaintFacts saint={saint} />
      </div>
      {saint.titles?.length ? (
        <div className="mt-10">
          <SaintTitlesIn pronoun={saint.pronoun}>
            <TitlesSection titles={saint.titles} pronoun={saint.pronoun} />
          </SaintTitlesIn>
        </div>
      ) : null}
      <div className="mt-10">
        {/* The life read aloud, where it has a recording (1.9, lib/listen/recordings.ts). */}
        {/* The saint's icon, the page's own picture, is what the dock and Now Playing wear while it plays (build 98 note 2). */}
        <ListenHere id={listenId("life", saint.slug)} title={`The life of ${saint.name}`} by="Purify" art={lifeArt(saint)} className="mb-5" />
        {/* A phone and a tablet listen from the foot pill, as the Bible does (build 98 note 2). */}
        <TextPill nameKey="saints.tab.life" screen />
        {/* Any words of the life, selected and marked (1.9). */}
        <ReadingMarks />
        <SaintLifeIn slug={saint.slug} name={saint.name} quotes={(LIFE_QUOTES[saint.slug] ?? []).map((q) => ({ words: q.words, shown: shownCite(q.cite) }))}>
          <LifeSection paragraphs={saint.life} sources={lifeSources} saint={saint.slug} name={saint.name} />
        </SaintLifeIn>
        {/* Where a life of ours is read from (1.9, St. Xenia's profile): the
            books its paragraphs name, one to a line under it, set as the
            life's own list of sources is (components/citations/Marked.tsx),
            as a page of the new standard names its source under the entry
            (lib/saints/lifeSources.ts). */}
        {readFrom.length ? (
          <section aria-labelledby="life-books" className={`mt-8 max-w-[680px] ${DESKTOP_READING.column}`}>
            {/* A sans label: the heading rule in globals.css sets Lora on every heading. */}
            <h3 id="life-books" className="font-sans text-caption text-paper/55" style={{ fontFamily: "var(--font-sans)", fontWeight: 600 }}>
              <T k="study.history.sources" />
            </h3>
            <ul className="mt-2 space-y-1.5">
              {readFrom.map((book) => (
                <li key={book} lang="en" dir="ltr" className="font-sans text-caption leading-[1.55] text-paper/55">
                  {book}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
      {/* What would you add, and where is it written (1.9, call 24): under every life. */}
      <SuggestAddition name={saint.name} />
      {after.map((section) => (
        <div key={section.key} className={cn("mt-12 border-t border-paper/8 pt-10", section.className)}>
          {section.node}
        </div>
      ))}
      {/* The events he is bound up with, some of them long after him (St. Photius under 1054): never said to be of his lifetime. */}
      <ViewInHistory events={events} />
    </div>
  );
}

/**
 * The saint's picture for his life read aloud: his icon, the app's own, as
 * his page shows it (the wide hero comes over it where there is one, and
 * stands in for an icon that is not there); null for the plate.
 */
function lifeArt(saint: Pick<Saint, "slug" | "iconUrl">): string | null {
  if (saint.iconUrl) return saint.iconUrl;
  const hero = saintHero(saint.slug);
  return hero ? heroSrc(hero, IS_STATIC_EXPORT) : null;
}

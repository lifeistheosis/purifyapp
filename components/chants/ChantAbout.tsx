"use client";

import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Book } from "@/components/ui/icons/Book";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { hebrewLine } from "@/lib/bible/psalmNumbers";
import type { Chant, ChantIndexRow, ChantVariant } from "@/lib/chants/types";
import { textDir } from "@/lib/i18n/textDir";

import { ChantListItem } from "./ChantRow";
import { ChantWordsSource } from "./ChantWords";
import { EnglishForNow } from "./EnglishForNow";

/**
 * What a chant is, where it comes from and when it is sung (1.7), the places
 * it leads to, and its sources. The prose is written as canonically as it can
 * be, nothing invented, every source public domain and named, and it is
 * marked in its file for a future clergy review (the owner's standing note of
 * 2026-10-16). A part with a catalog key is in the reader's language; the
 * rest is English for now, and a reader in another language is told so once.
 *
 * A psalm names its number both ways (the owner's "automatic it" of
 * 2026-10-15): ours, as the Church counts, and the one most Bibles use.
 */
export function ChantAbout({ chant, variant, related }: { chant: Chant; variant: ChantVariant; related: readonly ChantIndexRow[] }) {
  const { t } = useTranslate();
  const part = (p: "what" | "history" | "when") => {
    const key = chant.aboutKeys?.[p];
    return key ? { text: t(key), english: false } : { text: chant.about[p], english: true };
  };
  const parts = [
    { id: "what", heading: t("chants.about.what"), ...part("what") },
    { id: "history", heading: t("chants.about.history"), ...part("history") },
    { id: "when", heading: t("chants.about.when"), ...part("when") },
  ];
  const someEnglish = parts.some((p) => p.english);
  const other = chant.psalm ? hebrewLine(chant.psalm) : null;

  return (
    <div className="chant-about">
      {someEnglish ? <EnglishForNow /> : null}
      {parts.map((p) => (
        <section key={p.id} aria-labelledby={`chant-about-${p.id}`}>
          <h2 id={`chant-about-${p.id}`} className="ui-heading">
            {p.heading}
          </h2>
          <p lang={p.english ? "en" : undefined} dir={textDir(p.english ? "en" : undefined)} className="mt-3 font-serif text-read leading-[1.6] text-ink">
            {p.text}
          </p>
          {p.id === "when" && chant.when.services?.length ? (
            <ul lang="en" dir="ltr" className="ui-line mt-3 space-y-1">
              {chant.when.services.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}

      {chant.psalm ? (
        <Link href={`/bible/psalms/${chant.psalm}`} className="ui-card ui-row">
          <Book size={22} />
          <span className="ui-words">
            {t("chants.readPsalm", { n: chant.psalm })}
            {other ? <small>{t(other.key, other.values)}</small> : null}
          </span>
          <ChevronRight size={16} className="rtl:-scale-x-100" />
        </Link>
      ) : null}

      {related.length ? (
        <section aria-labelledby="chant-about-related">
          <h2 id="chant-about-related" className="ui-heading">
            {t("chants.related")}
          </h2>
          <ul className="ui-group mt-3">
            {related.map((r) => (
              <li key={r.slug}>
                <ChantListItem row={r} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {chant.sources.length > 0 ? (
        <section aria-labelledby="chant-about-sources">
          <h2 id="chant-about-sources" className="ui-heading">
            {t("chants.about.sources")}
          </h2>
          <ul lang="en" dir="ltr" className="ui-line mt-3 space-y-3">
            {chant.sources.map((s) => {
              const by = [s.author, s.year].filter(Boolean).join(", ");
              const after = by ? `, ${by}` : "";
              return (
                <li key={`${s.title}-${s.year ?? ""}`}>
                  {s.url ? (
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      // 44 to a finger, its line's own height to a mouse (the touch count's rule for a link in a list).
                      className="inline-flex min-h-11 items-center font-semibold text-ink hover:underline hover:underline-offset-4 pointer-fine:min-h-0"
                    >
                      {s.title}
                    </a>
                  ) : (
                    <span className="font-semibold text-ink">{s.title}</span>
                  )}
                  {after ? <span>{after}</span> : null}
                  {s.note ? <span className="ui-caption block">{s.note}</span> : null}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <ChantWordsSource variant={variant} className="border-t border-line pt-5" />
    </div>
  );
}

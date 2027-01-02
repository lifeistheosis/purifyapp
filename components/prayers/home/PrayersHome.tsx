"use client";

// Prayers, drawn from the start (2.1, N25; Ven's word with Android 122 in his hand: "i want a full redesign"). In order:
//
//   the day's three   the icons of the morning, the noon and the evening, whole, the hour's in the middle (./Trip.tsx)
//   your rule         one quiet row
//   ways to pray      four pictures of one size (lib/prayers/ways.ts)
//   the prayer book   every prayer once, in six groups, all open (lib/prayers/book.ts)
//
// One page for every width: a phone's is one column; on a tablet and a computer the words stand beside the icons, the four
// ways in a row and the book in columns (./prayers-home.css). In the apps the bar says the page's name, and on the website
// the page does. What stood here until 2.1, and why each part left: docs/plans/update-notes/prayers/prayers.md.

import Link from "next/link";
import { useId, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { NewFirst, NewGlow } from "@/components/library/NewMarks";
import { NamesYouCarry } from "@/components/prayers/NamesYouCarry";
import { SearchDoor } from "@/components/search/SearchField";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { Print } from "@/components/ui/Print";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { usePaschaReckoning } from "@/lib/calendar/useChurch";
import { useToday } from "@/lib/calendar/useToday";
import { bookSeason, prayerBook, type BookRow } from "@/lib/prayers/book";
import { prayerCarry } from "@/lib/prayers/serviceArt";
import { usePrayerEnglish } from "@/lib/prayers/usePrayerEnglish";
import { WAYS, type Way } from "@/lib/prayers/ways";

import { Trip } from "./Trip";
import "./prayers-home.css";

export function PrayersHome({ paint }: { /** The script that lights the hour's prayer before the first paint (./Trip.tsx). */ paint?: ReactNode }) {
  const { locale, t } = useTranslate();
  const id = useId();
  const today = useToday();
  const reckoning = usePaschaReckoning();
  const book = prayerBook(today ? bookSeason(today, reckoning) : null);

  return (
    <div className="ph">
      <div className="ph-in">
        <div className="ph-open">
          <header className="ph-head">
            <h1 className="ph-title">{t("nav.prayers")}</h1>
            <figure className="ph-verse">
              <blockquote>{t("ui.prayWithoutCeasing")}</blockquote>
              <figcaption>{t("ui.1Thessalonians517")}</figcaption>
            </figure>
          </header>
          <Trip paint={paint} />
          <div className="ph-rule">
            <Link href="/prayers/personal" className="ui-card ui-row press-card">
              <span className="ui-words">
                {t("prayers.mine.title")}
                <small>{t("prayersNew.ruleLine")}</small>
              </span>
              <ChevronRight size={16} className="rtl:-scale-x-100" />
            </Link>
          </div>
        </div>

        <section aria-labelledby={`${id}-ways`} data-ways-to-pray="">
          <h2 id={`${id}-ways`} className="ui-heading">
            {t("prayers.waysToPray")}
          </h2>
          <div className="ph-ways">
            {WAYS.map((way) => (
              <WayCard key={way.id} way={way} />
            ))}
          </div>
        </section>

        <section aria-labelledby={`${id}-book`} data-prayer-book="">
          <div className="ph-book-head">
            <h2 id={`${id}-book`} className="ui-heading">
              {t("prayers.bookTitle")}
            </h2>
            {/* On a computer alone: a phone's bar has the glass. */}
            <SearchDoor place="prayers" placeholderKey="search.open" className="ph-search" />
          </div>
          <div className="ph-book">
            {book.map((group) => (
              <section key={group.id} aria-labelledby={`${id}-${group.id}`} className="ph-group">
                <h3 id={`${id}-${group.id}`}>{t(group.nameKey)}</h3>
                <ul className="ui-group">
                  {group.rows.map((row) => (
                    <li key={row.id}>
                      <PrayerRow row={row} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          {locale === "en" ? <English id={`${id}-english`} /> : null}
        </section>
      </div>
    </div>
  );
}

function WayCard({ way }: { way: Way }) {
  const { t, tn } = useTranslate();
  return (
    <Link href={way.href} data-tour={way.id === "rope" ? way.href : undefined} className="ui-card press-card ph-way">
      <span aria-hidden data-carry={way.picture} className="ph-way-pic">
        <Print src={way.picture} />
        <ArrivingImage src={way.picture} decoding="async" className="printed" />
      </span>
      <NewGlow href={way.href} />
      <span className="ph-way-words">
        <h3>{t(way.nameKey)}</h3>
        <small>
          <NewFirst href={way.href}>{way.count ? tn(way.lineKey, way.count) : t(way.lineKey)}</NewFirst>
        </small>
      </span>
    </Link>
  );
}

function PrayerRow({ row }: { row: BookRow }) {
  const { t } = useTranslate();
  const minutes = row.minutes ? t("today.minRead", { count: row.minutes }) : null;
  const line = row.id === "names" ? <NamesYouCarry none={t(row.lineKey!)} /> : row.lineKey ? t(row.lineKey) : null;
  return (
    <Link href={row.href} className="ui-row relative">
      <NewGlow href={row.href} />
      <ArrivingImage src={row.plate} loading="lazy" decoding="async" width={144} height={144} data-carry={prayerCarry(row.id)} className="ui-plate" />
      <span className="ui-words">
        {t(row.titleKey)}
        <small>
          <NewFirst href={row.href} facts={[line, minutes]}>
            {line}
            {line && minutes ? " · " : null}
            {minutes ? <span className="whitespace-nowrap">{minutes}</span> : null}
          </NewFirst>
        </small>
      </span>
      <ChevronRight size={16} className="rtl:-scale-x-100" />
    </Link>
  );
}

/** The English the prayers are said in, where they are chosen from, and not in Settings alone. */
function English({ id }: { id: string }) {
  const { t } = useTranslate();
  const [english, pick] = usePrayerEnglish();
  return (
    <div className="ph-english">
      <p id={id} className="ui-caption">
        {t("settings.prayerEnglish")}
      </p>
      <div role="group" aria-labelledby={id} className="ui-choice">
        {(["traditional", "modern"] as const).map((one) => (
          <button key={one} type="button" aria-pressed={english === one} onClick={() => pick(one)}>
            {t(one === "traditional" ? "settings.prayerEnglishTraditional" : "settings.prayerEnglishModern")}
          </button>
        ))}
      </div>
    </div>
  );
}

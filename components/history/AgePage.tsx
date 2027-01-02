// The page of one age (2.2, N16): what it was in a sentence, its events in the order they happened, and the next age.
//
// The event that opens the age stands large, and its picture is the one the reader tapped on the front. The others are
// rows: a picture, the title, the date. Each opens its account, its picture going with it. At the foot the next age
// waits, so the history reads on from Pentecost to today without a step back. On a computer the age's name and its
// sentence stay at the side while its events pass.

import Link from "next/link";

import { T } from "@/components/i18n/T";
import { NewGlow } from "@/components/library/NewMarks";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { ageEvents, ageHref, eventCarry, frontCut, LITURGY_TODAY, nextAge, opening, OPENING_FOCUS } from "@/lib/history/ages";
import type { Era, HistoryEventMeta } from "@/lib/history/events";
import { eraKey } from "@/lib/history/labels";
import { HISTORY_MEDIA_PREVIEW } from "@/lib/history/mediaPreviews";
import { TILE_PREVIEW } from "@/lib/history/tilePreviews";

import { AgeYears, EventDate, EventRow, Plate } from "./AgePieces";
import { TileName } from "./TileName";

/** The event the age opens with. */
function Opening({ event }: { event: HistoryEventMeta }) {
  const hero = event.media!.hero;
  return (
    <li>
      <Link href={`/history/${event.slug}`} className="history-opening tap-press">
        <NewGlow href={`/history/${event.slug}`} />
        <Plate
          avif={hero.replace(/\.jpg$/, ".avif")}
          fallback={hero}
          preview={HISTORY_MEDIA_PREVIEW[hero]}
          focus={OPENING_FOCUS[event.slug]}
          carry={eventCarry(event.slug)}
          lands
          first
          lead
          className="history-opening-picture"
        />
        <span className="history-opening-said">
          <span className="history-years">
            <EventDate event={event} />
          </span>
          <span lang="en" dir="ltr" className="history-opening-name">
            {event.title}
          </span>
        </span>
      </Link>
    </li>
  );
}

/** What comes after this age: the next one, or, after the last, the Liturgy today. */
function Later({ era }: { era: Era }) {
  const next = nextAge(era);
  const event = next ? opening(next) : null;
  return (
    <nav className="history-later">
      <h2 className="text-title-sm text-ink">
        <T k="study.history.later" />
      </h2>
      <Link href={next ? ageHref(next) : LITURGY_TODAY.href} className="history-later-door tap-press">
        <Plate
          avif={event ? `${frontCut(event.slug)}.avif` : `${LITURGY_TODAY.picture}.avif`}
          fallback={event ? `${frontCut(event.slug)}.webp` : `${LITURGY_TODAY.picture}.webp`}
          preview={TILE_PREVIEW[event ? `front/${event.slug}` : "front/liturgy-today"]}
          carry={event ? eventCarry(event.slug) : undefined}
          className="history-later-picture"
        />
        <span className="ui-words">
          <span className="history-years">{next ? <AgeYears era={next} /> : <T k="study.history.succession.today" />}</span>
          <span className="history-age-name">
            <TileName k={next ? eraKey(next, "label") : "invite.what"} />
          </span>
        </span>
        <ChevronRight size={16} className="text-quiet rtl:-scale-x-100" />
      </Link>
    </nav>
  );
}

export function AgePage({ era }: { era: Era }) {
  const [first, ...rest] = ageEvents(era);
  return (
    <section className="history-age-page">
      <header className="history-age-head">
        <p className="history-years">
          <AgeYears era={era} />
        </p>
        <h1 id="age-title" className="text-title text-ink">
          <T k={eraKey(era, "label")} />
        </h1>
        <p className="history-age-blurb">
          <T k={eraKey(era, "blurb")} />
        </p>
      </header>
      <div className="history-age-events">
        <ol>
          <Opening event={first} />
          {rest.map((event, i) => (
            <li key={event.slug}>
              <EventRow event={event} first={i < 3} />
            </li>
          ))}
        </ol>
        <Later era={era} />
      </div>
    </section>
  );
}

// Orthodox History's front (2.2, N16: "i want structure, simplicity, and better formatting and flow").
//
// Two thousand years in one look: eleven ages in the order of time, each a picture, its years and its name. It begins
// with Pentecost, as wide as the page, and ends with the Liturgy today. A tap opens the age, and the picture goes with it.
// The history was a list of every event under a filter and a slider of centuries: fifteen screens on a phone.

import Link from "next/link";

import { T } from "@/components/i18n/T";
import { ageEvents, ageHref, eventCarry, frontCut, LITURGY_TODAY, opening, OPENING_FOCUS } from "@/lib/history/ages";
import { HISTORY_ERAS, type Era } from "@/lib/history/events";
import { eraKey } from "@/lib/history/labels";
import { HISTORY_MEDIA_PREVIEW } from "@/lib/history/mediaPreviews";
import { TILE_PREVIEW } from "@/lib/history/tilePreviews";

import { AgeYears, Plate } from "./AgePieces";
import { NewInAge } from "./NewInAge";
import { TileName } from "./TileName";

/** The pictures that come with the page: the beginning, and the two under it, which the first screen of a phone shows. */
const ON_THE_FIRST_SCREEN = 3;

function Age({ era, at }: { era: Era; at: number }) {
  const event = opening(era);
  const hero = event.media!.hero;
  const beginning = at === 0;
  return (
    <li>
      <Link href={ageHref(era)} className="history-age tap-press">
        {/* The beginning is as wide as the page, and its own whole picture serves; the others have a cut of their own. */}
        <Plate
          avif={beginning ? hero.replace(/\.jpg$/, ".avif") : `${frontCut(event.slug)}.avif`}
          fallback={beginning ? hero : `${frontCut(event.slug)}.webp`}
          preview={beginning ? HISTORY_MEDIA_PREVIEW[hero] : TILE_PREVIEW[`front/${event.slug}`]}
          focus={beginning ? OPENING_FOCUS[event.slug] : undefined}
          carry={eventCarry(event.slug)}
          first={at < ON_THE_FIRST_SCREEN}
          lead={beginning}
          className="history-age-picture"
        />
        <span className="history-age-said">
          <span className="history-years">
            <NewInAge events={ageEvents(era).map((e) => e.slug)}>
              <AgeYears era={era} />
            </NewInAge>
          </span>
          <span className="history-age-name">
            <TileName k={eraKey(era, "label")} />
          </span>
        </span>
      </Link>
    </li>
  );
}

export function HistoryFront() {
  const { credit } = LITURGY_TODAY;
  return (
    <>
      <ol className="history-ages" data-tour="history-pictures">
        {HISTORY_ERAS.map((era, i) => (
          <Age key={era.id} era={era.id} at={i} />
        ))}
        <li>
          <Link href={LITURGY_TODAY.href} className="history-age tap-press">
            <Plate avif={`${LITURGY_TODAY.picture}.avif`} fallback={`${LITURGY_TODAY.picture}.webp`} preview={TILE_PREVIEW["front/liturgy-today"]} className="history-age-picture" />
            <span className="history-age-said">
              <span className="history-years">
                <T k="study.history.succession.today" />
              </span>
              <span className="history-age-name">
                <TileName k="invite.what" />
              </span>
            </span>
          </Link>
          <p className="history-credit">
            {/* One run of English, so under Arabic the licence still follows the words it belongs to. */}
            <span lang="en" dir="ltr">
              {credit.says}{" "}
              <a href={credit.deed} target="_blank" rel="noopener noreferrer license" className="hit-44">
                {credit.licence}
              </a>
            </span>
            {" · "}
            <a href={credit.source} target="_blank" rel="noopener noreferrer" className="hit-44">
              <T k="credits.source" />
            </a>
          </p>
        </li>
      </ol>
    </>
  );
}

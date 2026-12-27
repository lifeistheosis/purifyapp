// The line of Constantinople's bishops, from Bartholomew today back to the
// Apostle Andrew and Christ who called him (2.0; the website first, the apps
// from 2.0 at his word of 2026-12-05). His word, 2026-12-02: "i want you to make a full entire lineage
// from one of our patriarchs all the way back to jesus".
//
// A server component: every row is plain words, written once. The few parts
// that follow the reader's language on the device are islands: the words
// (<T>), a feast day written as the device writes a date (<FeastDays>), and a
// saint's icon (<SaintIcon>). What the line reads from the Patriarchate's
// list, and why, is lib/history/succession.ts.
//
// Phone first. The line is one column, newest first, in History's own eras,
// each era's name pinned under the bar as on the timeline (.history-era-head).
// A man the app has a page for is a door: his icon, his name, his years and
// the chevron. Everyone else is a line of words: the name, and the years at
// the end. Today's Patriarch opens the line, and Christ ends it, in the words
// of His call (Matthew 4:18-20).

import Link from "next/link";
import type { ReactNode } from "react";

import { T } from "@/components/i18n/T";
import { FeastDays } from "@/components/saints/FeastDays";
import { SaintIcon } from "@/components/saints/SaintIcon";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { HISTORY_ERAS } from "@/lib/history/events";
import { eraKey } from "@/lib/history/labels";
import { SUCCESSION_SOURCE, SUCCESSION_SOURCE_LABEL, successionByEra, THE_CALL, type Bishop } from "@/lib/history/succession";
import { getSaint } from "@/lib/saints/saints";
import { DESKTOP_READING } from "@/lib/ui/desktopReading";

/** "St." before a name the list marks with its cross. */
const shownName = (b: Bishop) => (b.saint ? `St. ${b.name}` : b.name);

function Feast({ feast }: { feast: string }) {
  return (
    <span className="mt-0.5 block font-sans text-caption leading-snug text-paper/65">
      <T k="saints.feastDay" /> <span className="text-paper/80"><FeastDays days={[feast]} /></span>
    </span>
  );
}

function Served({ b, className = "" }: { b: Bishop; className?: string }) {
  if (!b.served.length) return null;
  return (
    <span lang="en" dir="ltr" className={`font-sans text-detail leading-snug tabular-nums text-paper/65 ${className}`}>
      {b.served.join(", ")}
    </span>
  );
}

/** A man of the line: words, or a door to his page when the app has one. */
function Row({ b }: { b: Bishop }) {
  const saint = b.page ? getSaint(b.page) : null;
  if (saint) {
    return (
      <li id={b.id} className="scroll-mt-32 py-1">
        <Link
          href={`/saints/${saint.slug}`}
          className="tap-press isolate -mx-3 flex items-center gap-3.5 rounded-[14px] px-3 py-2 motion-safe:transition-colors motion-safe:duration-150 hover:bg-paper/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
        >
          <SaintIcon saint={{ name: saint.name, iconUrl: saint.iconUrl }} size="xs" />
          <span className="min-w-0 flex-1">
            <span lang="en" dir="ltr" className="block text-ui font-semibold leading-snug text-paper rtl:text-right">
              {shownName(b)}
            </span>
            {b.feast ? <Feast feast={b.feast} /> : null}
          </span>
          <Served b={b} className="max-w-[40%] shrink-0 text-end" />
          <ChevronRight size={16} className="shrink-0 text-paper/45 rtl:-scale-x-100" />
        </Link>
      </li>
    );
  }
  return (
    <li id={b.id} className="flex scroll-mt-32 items-baseline gap-4 py-2">
      <span className="min-w-0 flex-1">
        <span lang="en" dir="ltr" className={`block text-ui leading-snug rtl:text-right ${b.saint ? "text-paper" : "text-paper/90"}`}>
          {shownName(b)}
        </span>
        {b.feast ? <Feast feast={b.feast} /> : null}
      </span>
      <Served b={b} className="max-w-[58%] shrink-0 text-end" />
    </li>
  );
}

/** Today's Patriarch, who opens the line. */
function Today({ b }: { b: Bishop }) {
  return (
    <li id={b.id} className="scroll-mt-32 pb-5 pt-4" data-succession-today="">
      <p className="font-sans text-caption font-semibold text-paper/65">
        <T k="study.history.succession.today" />
      </p>
      <p lang="en" dir="ltr" className="mt-1 text-title font-bold leading-tight text-paper rtl:text-right">
        {b.name}
      </p>
      {b.title ? (
        <p lang="en" dir="ltr" className="mt-1 font-sans text-ui leading-snug text-paper/75 rtl:text-right">
          {b.title}
        </p>
      ) : null}
      <p className="mt-1.5 font-sans text-detail tabular-nums text-paper/65">
        <T k="study.history.succession.since" replacements={{ year: b.start }} />
      </p>
    </li>
  );
}

/** The Apostle Andrew, the first of the line, and Christ who called him. */
function Founder({ b }: { b: Bishop }) {
  const saint = b.page ? getSaint(b.page) : null;
  const words = (
    <>
      <span lang="en" dir="ltr" className="block text-lede font-bold leading-tight text-paper rtl:text-right">
        {shownName(b)}
      </span>
      {b.title ? (
        <span lang="en" dir="ltr" className="mt-1 block font-sans text-ui leading-snug text-paper/75 rtl:text-right">
          {b.title}
        </span>
      ) : null}
      <Served b={b} className="mt-1 block rtl:text-right" />
      {b.feast ? <Feast feast={b.feast} /> : null}
    </>
  );
  return (
    <li id={b.id} className="scroll-mt-32 pt-4" data-succession-founder="">
      {saint ? (
        <Link
          href={`/saints/${saint.slug}`}
          className="tap-press isolate -mx-3 flex items-center gap-4 rounded-[16px] px-3 py-2.5 motion-safe:transition-colors motion-safe:duration-150 hover:bg-paper/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
        >
          <SaintIcon saint={{ name: saint.name, iconUrl: saint.iconUrl }} size="sm" />
          <span className="min-w-0 flex-1">{words}</span>
          <ChevronRight size={18} className="shrink-0 text-paper/45 rtl:-scale-x-100" />
        </Link>
      ) : (
        <div>{words}</div>
      )}
    </li>
  );
}

/** One place in the line: today's Patriarch, the Apostle who began it, or a man between. */
function Entry({ b }: { b: Bishop }) {
  if (b.today) return <Today b={b} />;
  if (b.first) return <Founder b={b} />;
  return <Row b={b} />;
}

function TheCall() {
  return (
    <section aria-labelledby="succession-christ" className="succession-call mt-12 pb-2" data-succession-call="">
      <p className="font-sans text-caption font-semibold text-paper/65">
        <T k="study.history.succession.calledBy" />
      </p>
      <h2 id="succession-christ" className="mt-1 text-title font-bold leading-tight text-paper">
        <T k="study.history.succession.christ" />
      </h2>
      <figure className="mt-5 ps-4 md:ps-6">
        <blockquote className={`font-serif text-body italic leading-[1.7] text-paper/90 ${DESKTOP_READING.text17} xl:leading-[1.8]`}>
          <p lang="en" dir="ltr">{THE_CALL.text}</p>
        </blockquote>
        <figcaption className="mt-2 font-sans text-caption not-italic">
          <Link
            href={THE_CALL.href}
            lang="en"
            dir="ltr"
            className="inline-flex min-h-11 items-center text-paper/70 underline decoration-paper/25 underline-offset-4 hover:text-paper hover:decoration-paper/60"
          >
            {THE_CALL.ref}
          </Link>
        </figcaption>
      </figure>
    </section>
  );
}

/** History's door to the line: the Apostle Andrew's icon, the line's name and where it goes. */
export function SuccessionDoor({ className = "" }: { className?: string }) {
  const andrew = getSaint("apostle-andrew");
  return (
    <Link
      href="/history/apostolic-succession"
      data-succession-door=""
      className={`tap-press isolate -mx-3 flex max-w-[560px] items-center gap-3.5 rounded-[16px] px-3 py-2.5 motion-safe:transition-colors motion-safe:duration-150 hover:bg-paper/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper ${className}`}
    >
      {andrew ? <SaintIcon saint={{ name: andrew.name, iconUrl: andrew.iconUrl }} size="xs" /> : null}
      <span className="min-w-0 flex-1">
        <span className="block text-ui font-semibold leading-snug text-paper">
          <T k="study.history.succession.title" />
        </span>
        <span className="mt-0.5 block font-sans text-detail leading-snug text-paper/65">
          <T k="study.history.succession.door" />
        </span>
      </span>
      <ChevronRight size={18} className="shrink-0 text-paper/45 rtl:-scale-x-100" />
    </Link>
  );
}

/** The line, under the lead its page hands it (the page's one h1, as History's own lead is). */
export function SuccessionLine({ lead }: { lead: ReactNode }) {
  const eras = successionByEra();
  return (
    <section className="history-line bg-night px-5 pb-16 pt-5 md:px-8 md:pt-12" data-succession="">
      <div className={`mx-auto w-full max-w-[760px] ${DESKTOP_READING.wide}`}>
        {lead}

        {eras.map(({ era, bishops }) => {
          const e = HISTORY_ERAS.find((x) => x.id === era)!;
          // The line of the Church's tradition begins after Metrophanes: the note stands where it begins.
          const split = bishops.findIndex((b) => b.traditional);
          const parts = split > 0 ? [bishops.slice(0, split), bishops.slice(split)] : [bishops];
          return (
            <section key={era} aria-labelledby={`succession-era-${era}`} className="pb-4">
              <div className="history-era-head -mx-5 border-b border-paper/8 px-5 md:-mx-8 md:px-8 lg:mx-0 lg:px-0" data-under-bar="">
                <h2 id={`succession-era-${era}`} className="flex min-h-12 items-center gap-2.5 text-lede font-bold leading-tight text-paper">
                  <span className="min-w-0 text-balance">
                    <T k={eraKey(era, "label")} />
                  </span>
                  <span className="shrink-0 font-sans text-caption font-semibold tabular-nums text-paper/65">
                    {e.from}–{e.to}
                  </span>
                </h2>
              </div>
              {parts.map((part, i) => (
                <div key={i}>
                  {i === 1 ? (
                    <p className="mb-2 mt-5 max-w-[600px] font-sans text-detail leading-[1.6] text-paper/75" data-succession-tradition="">
                      <span className="font-semibold text-paper">
                        <T k="study.history.certainty.traditional-account.label" />.
                      </span>{" "}
                      <T k="study.history.succession.tradition" />
                    </p>
                  ) : null}
                  <ol className="pt-2">
                    {part.map((b) => (
                      <Entry key={b.id} b={b} />
                    ))}
                  </ol>
                </div>
              ))}
            </section>
          );
        })}

        <TheCall />

        <section aria-labelledby="succession-sources" className="mt-14">
          <h2 id="succession-sources" className="text-ui font-semibold text-paper/85">
            <T k="study.history.sources" />
          </h2>
          <ul className="mt-3 space-y-3 [overflow-wrap:anywhere]">
            <li lang="en" dir="ltr" className="font-sans text-ui leading-[1.6] text-paper/85">
              <a
                href={SUCCESSION_SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center underline decoration-paper/25 underline-offset-4 hover:text-paper hover:decoration-paper/60 pointer-fine:min-h-0"
              >
                {SUCCESSION_SOURCE_LABEL}
              </a>
            </li>
            <li lang="en" dir="ltr" className="font-sans text-ui leading-[1.6] text-paper/85">
              {THE_CALL.cite}
            </li>
          </ul>
        </section>
      </div>
    </section>
  );
}

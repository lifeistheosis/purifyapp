// Find a parish: the parish directories of the Orthodox jurisdictions, as
// links out, under the lands they serve (N29). The addresses, and the rules
// for what may be listed, are in lib/parishes/finders.ts: the rows, their
// words and their order are that list's, and nothing here ranks them.
//
// A server component on purpose. Nothing here needs the device, so every
// land's list is plain HTML in the native export and readable with no
// network; only the outside sites need one. The lands themselves, which one
// is open, and the reader's own land first are ./lands/ParishLands.tsx. The
// chrome goes through <T> so it follows a language switch inside the apps.
// Names of the bodies and the line under each stay as the data has them, as
// a council's place and year do.
//
// Over the lands stand the two ways on inside Purify: the guide to a first
// Liturgy, which is what a reader needs next once they have found a church
// (the owner's yes of 2026-11-23; docs/plans/onboarding-2.0.md, "Where the
// roads end"), and a friend invited (N28, ./InviteFriend.tsx). They are doors
// with a picture and not rows, so neither is taken for a directory.

import Link from "next/link";

import { ArtHead } from "@/components/art/ArtHead";
import { T } from "@/components/i18n/T";
import { DayKeptOnTap } from "@/components/onboarding/DayFrame";
import { Print } from "@/components/ui/Print";
import { findersByRegion } from "@/lib/parishes/finders";

import { InviteFriend } from "./InviteFriend";
import { ParishLands } from "./lands/ParishLands";

// The mark at the end of each row: an arrow leaving to the upper right.
// Drawn, not typed. The typed arrow is not in the subsets the app's own
// fonts load, so the phone picks a fallback for it, and on some phones that
// fallback is the colour emoji, on every row of the list.
function OutArrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

export function ParishFinderList() {
  const groups = findersByRegion();

  return (
    <section className="parish">
      {/* When Find a parish is today's step of a reader's first week (2.0, off for readers), the
          day is kept as the reader opens a finder or the way to the guide: their own act (the
          owner's "do all" of 2026-11-23). It draws nothing (components/onboarding/DayFrame.tsx). */}
      <DayKeptOnTap on="[data-parish-finder], [data-parish-guide]" />
      {/* Silver Night's head for this place (2.0, components/art/ArtHead.tsx); nothing where it is off. */}
      <ArtHead place="parish" />
      <header>
        <h1 id="parish-title" className="text-display-sm md:text-display leading-[1.1] text-ink">
          <T k="parishes.title" />
        </h1>
        <p className="parish-intro">
          <T k="parishes.intro" />
        </p>
      </header>

      {/* The two ways on, inside Purify: what a first Liturgy is like, and, for the one who goes already, a friend invited. */}
      <div className="parish-doors">
        <Link href="/start/first-liturgy" prefetch={false} data-parish-guide="" className="parish-door press-card">
          <span aria-hidden className="tile">
            <Print src="/art/window/start.v1.webp" />
            {/* eslint-disable-next-line @next/next/no-img-element -- a static export serves files as they are. */}
            <img src="/art/window/start.v1.webp" alt="" width={264} height={352} decoding="async" className="printed" />
          </span>
          <span className="min-w-0">
            <T k="onboard.day1.firstLiturgy.title" />
          </span>
        </Link>
        <InviteFriend />
      </div>

      {/* What is said of the directories stands with them: that each leads out of Purify. */}
      <ParishLands lands={groups.map(({ region }) => region)} foot={<T k="parishes.leaving" />}>
        {groups.map(({ region, finders }) => (
          <ul key={region.id} className="ui-group">
            {finders.map((f) => (
              <li key={f.url}>
                {/* A plain anchor in a new context, the way the app
                    opens every outside page (the Footer, a history
                    source, SoftTile's `external`). Inside the apps the
                    shell hands an outside address to the system
                    browser, so the directory opens outside Purify and
                    this list is still here when the reader comes back. */}
                <a href={f.url} data-parish-finder="" target="_blank" rel="noopener noreferrer" className="ui-row">
                  <span className="ui-words">
                    <span lang="en" dir="ltr" className="rtl:text-right">
                      {f.name}
                    </span>
                    <small lang="en" dir="ltr" className="rtl:text-right">
                      {f.serves}
                    </small>
                  </span>
                  <OutArrow />
                </a>
              </li>
            ))}
          </ul>
        ))}
      </ParishLands>
    </section>
  );
}

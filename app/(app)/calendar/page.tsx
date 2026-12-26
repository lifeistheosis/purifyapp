import { headers } from "next/headers";
import { Suspense } from "react";

import { ArtHead } from "@/components/art/ArtHead";
import { CalendarClient } from "@/components/calendar/CalendarClient";
import { CalendarSkeleton } from "@/components/calendar/CalendarSkeleton";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { SectionInfo } from "@/components/faq/SectionInfo";
import { drawnDay, otherDayPrepaint } from "@/lib/calendar/serverDay.server";
import { NONCE_HEADER } from "@/lib/security/headers";

export const metadata = {
  title: "Orthodox Calendar",
  description:
    "Today's saint, today's fast, and the month at a glance, following the New (Revised Julian) calendar.",
};

/**
 * A server shell. Everything day-dependent moved to CalendarClient.
 *
 * This file used to be the whole page, ~500 lines resolving the day, the
 * month, the commemorations, the fast and the readings on the server. On the
 * website that was correct and hourly ISR kept it fresh. In the native export
 * it was not: `output: "export"` has no server, so the day was answered once
 * at build time and `searchParams` are forced empty, which meant neither
 * `?today=` nor month navigation ever arrived. /calendar showed the build day,
 * in the build month, for the life of the install, and no amount of tapping
 * moved it.
 *
 * Today, the Bible tab and /prayers/today were converted to the client date
 * path in Beta 2.7; this was the one left behind, with a named exemption in
 * lib/calendar/__tests__/noFrozenDay.test.ts recording the debt. That
 * exemption is now gone, so the test fails if this ever regresses.
 *
 * From 2.1 the website's page carries the day after all (drawnDay): it is drawn
 * for each visit, so nothing in it can stand still, and it gives way to the
 * reader's own day as the page opens. In the export there is still none, so
 * `revalidate` stays absent.
 *
 * The Suspense boundary is required in the export, not decorative: CalendarClient
 * calls useSearchParams, and Next will not prerender a route containing an
 * unbounded useSearchParams without one. (The website's page is never
 * prerendered, and carries the calendar itself.) The fallback is the same skeleton the client
 * renders while it resolves the local day, so the shape does not change twice.
 *
 * On a phone (1.7.1) the page has the phone's own bar, as every 1.7 phone
 * page does: its name, the way back (to Discover, where the calendar's tile
 * is, when nothing of the app is behind it) and search. It stands in for the
 * apps' plain back bar (lib/nav/backBar.ts) and, on the website, for the
 * header on a phone. Hidden on a computer.
 */
export default async function CalendarPage() {
  const drawn = await drawnDay();
  // The page's nonce for its small script, as Discover passes its own: without it every visit's was reported to
  // /api/csp-report. The export draws no day, so it is never asked for a request it does not have.
  const nonce = drawn ? ((await headers()).get(NONCE_HEADER) ?? undefined) : undefined;
  return (
    <>
      {drawn && <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: otherDayPrepaint(drawn.day) }} />}
      <MobileTopBar titleKey="nav.calendar" back backFallback="/discover" trailing={<SectionInfo section="calendar" />} />
      {/* Silver Night: this place's picture as its head, carried from its Discover door (2.0, components/art/ArtHead.tsx). */}
      <div className="bg-night px-5 pt-4 md:px-8">
        <div className="mx-auto w-full max-w-[720px]">
          <ArtHead place="calendar" />
        </div>
      </div>
      {drawn ? (
        <CalendarClient drawn={drawn} />
      ) : (
        <Suspense fallback={<CalendarSkeleton />}>
          <CalendarClient />
        </Suspense>
      )}
    </>
  );
}

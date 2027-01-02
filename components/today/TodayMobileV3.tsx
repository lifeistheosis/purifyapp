import { MobileHeader } from "@/components/mobile/MobileHeader";
import { UpgradeModalProvider } from "@/components/billing/UpgradeModal";
import { VerseOfDayCard } from "./VerseOfDayCard";
import { RememberCard } from "./RememberCard";
import { WordCard } from "./WordCard";
import { FastPathCard } from "./FastPathCard";
import { FirstScreen } from "./FirstScreen";
import { FirstStepsNudge } from "@/components/onboarding/FirstStepsNudge";
import { KeepCard, PlusIntroCard, SecondChanceCard } from "@/components/onboarding/RoadCards";
import { CatechismCard } from "@/components/catechism/CatechismCard";
import { WidgetTipCard } from "@/components/widget/WidgetTip";
import { FirstLiturgyReminder } from "./FirstLiturgyReminder";
import { NameDayCard } from "./NameDayCard";
import { TodayDiptychs } from "@/components/prayers/TodayDiptychs";

/**
 * Mobile-only Today shell (v6.10 rework; Beta 2.3 i18n pass; 1.7 layout).
 *
 * The 1.7 layout is the owner's pick of 2026-10-15 ("B": the verse first),
 * from the rows he marked on 2026-10-07: a top bar, the streak as a row with
 * one sentence, the verse at four lines that opens its chapter, the day's
 * prayers as one row you swipe, and the Church's day as one list. The
 * pictures he chose from are in
 * Homebase/boards/purify-master/r17/shots/ask-today-calm.png.
 *
 * The top bar is the one every tab wears (MobileHeader, 1.7, his note of
 * 2026-10-16 that the five tabs each drew it differently): "Today" on the
 * left; the Premium pill, search and the bell on the right. Today had a bar
 * of its own with the pill on the left and no title. The first screen's own
 * title is an h2, because the bar's title is the screen's h1.
 *
 * The upgrade sheet is mounted here because Today is app/page.tsx, outside
 * the (app) group whose frame mounts it everywhere else. Without it, the
 * Premium pill and the Remember card on Today left the screen for /pricing
 * while the same pill on the other four tabs opened the sheet.
 *
 * This is LAYOUT ONLY. Everything derived from "what day is it" lives in
 * client children (FirstScreen, ChurchTodayRail), because a server
 * component under `output: "export"` renders once at build time and freezes
 * its answer into the APK.
 * See lib/calendar/useToday.ts.
 *
 * Every user-facing string is rendered by client children (useTranslate) or
 * <T> islands, so the whole surface follows a native locale switch.
 */
export function TodayMobileV3() {
  return (
    <UpgradeModalProvider>
      {/* Whole, as every page is (2.1, "A page arrives whole" in app/globals.css): Today sits outside the (app) group, so
          it has no `.route-fade` over it and says so itself. Its parts used to come in one after another, each time it
          was opened. */}
      <div data-arrives-whole="" className="flex flex-col bg-night">
        <MobileHeader titleKey="nav.today" />

        {/* The first screen, "The hour" (his pick of 2026-12-27), the website's own: the picture, the day and its fast,
            the greeting or the feast, one Begin, and the day's saint and readings. It stands first and whole every day:
            no card goes over it or above it (his word of 2026-12-29). */}
        <FirstScreen app />

        {/* `cascade` is what a later part of the screen comes in by (the welcome's question, RoadCards), and what the
            rest of the page no longer plays. */}
        <div className="cascade cascade-tight cascade-rise px-5 pt-4 pb-8 md:mx-auto md:w-full md:max-w-[760px] lg:max-w-[880px]">

          {/* One card that asks, never two: a new reader's step for today; else the day of a fast's path; else the account and
              the reminders after a first step; else one question for a reader who skipped them; else what Plus is. The
              first that stands is the only one shown. Each decides for itself and renders nothing otherwise, so the page holds no gap. */}
          <div className="one-ask">
            <FirstStepsNudge />
            <FastPathCard />
            <KeepCard />
            <SecondChanceCard />
            <PlusIntroCard />
          </div>

          {/* The streak is the flame in the bar; from 6 pm, with the day not kept, the line under Begin says what Begin
              keeps (N21). Its evening card stood here. */}

          {/* Your name day (1.8): the patron's icon, name and words, on that
              day only, above the day's word because it is the reader's. */}
          <NameDayCard className="mt-4" />

          {/* Your diptych today (1.8 on the apps): the names kept on their
              name day, a falling asleep's third, ninth and fortieth days and
              its years, and the Saturdays of the Souls. Nothing on other days. */}
          <TodayDiptychs className="mt-4" />

          {/* Hero: the day's word, the dominant element of the surface.
              `rise-none` so this child fades with the rest and does not move.
              It was required while VerseCardActions rendered a `fixed inset-0`
              sheet inline, where a translating ancestor becomes its containing
              block and displaces it. That sheet portals to <body> now, so this
              is defence in depth: kept because the card is the obvious place
              for the next inline overlay, and the failure is silent. */}
          <div className="rise-none my-9">
            <VerseOfDayCard />
          </div>

          {/* Your first Liturgy (1.7) and Today's Catechism, together under
              the day's word, so the verse stays first (1.8, the owner's round
              17, transitionary "A and B": one quiet line each for an Orthodox
              reader, two cards for a reader learning or new to the faith;
              lib/today/smallLook.ts). The reminder shows from six days before
              the day the reader chose in the guide until that day; the
              Catechism only while the bank holds questions. Each decides
              that itself and renders nothing otherwise, so neither leaves a
              gap here. */}
          <FirstLiturgyReminder className="mt-4" />
          <CatechismCard className="mt-4" />

          {/* A verse to say from memory (1.7, Plus), and one word of a Father: from the reader's own Florilegium where they
              have gathered any. "Pray" and "The Church today" stood here (N34): the hour's prayer is Begin and the rest are
              one tap away in Prayers; the saint, the fast and the readings stand on the first screen, once. */}
          <RememberCard className="mt-4" />
          <WordCard className="mt-4" />

          {/* The widget tip: once, in a shell that has a widget, after a
              reader's second day. Under the Church's day because that is what
              the widget shows, and at the foot so it never pushes the day's
              word down. It renders nothing otherwise (lib/widget/tip.ts). */}
          <WidgetTipCard className="mt-6" />
        </div>
        <span aria-hidden className="page-end" />
      </div>
    </UpgradeModalProvider>
  );
}

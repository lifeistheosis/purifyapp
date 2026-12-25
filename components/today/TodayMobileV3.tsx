import { MobileHeader } from "@/components/mobile/MobileHeader";
import { ArrivesWhole } from "@/components/nav/ArrivesWhole";
import { UpgradeModalProvider } from "@/components/billing/UpgradeModal";
import { VerseOfDayCard } from "./VerseOfDayCard";
import { PrayRail } from "./PrayNowCard";
import { ChurchTodayRail } from "./ChurchTodayRail";
import { RememberCard } from "./RememberCard";
import { FlorilegiumLineCard } from "./FlorilegiumLineCard";
import { TodayGreeting } from "./TodayGreeting";
import { FirstStepsNudge } from "@/components/onboarding/FirstStepsNudge";
import { KeepCard, PlusIntroCard, SecondChanceCard } from "@/components/onboarding/RoadCards";
import { StreakAtRisk } from "@/components/streak/StreakAtRisk";
import { CatechismCard } from "@/components/catechism/CatechismCard";
import { WidgetTipCard } from "@/components/widget/WidgetTip";
import { FirstLiturgyReminder } from "./FirstLiturgyReminder";
import { NameDayCard } from "./NameDayCard";
import { TodayDiptychs } from "@/components/prayers/TodayDiptychs";
import { T } from "@/components/i18n/T";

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
 * of its own with the pill on the left and no title. The greeting under it
 * is an h2 now, because the bar's title is the screen's h1.
 *
 * The upgrade sheet is mounted here because Today is app/page.tsx, outside
 * the (app) group whose frame mounts it everywhere else. Without it, the
 * Premium pill and the Remember card on Today left the screen for /pricing
 * while the same pill on the other four tabs opened the sheet.
 *
 * This is LAYOUT ONLY. Everything derived from "what day is it" lives in
 * client children (GreetingHeader, ChurchTodayRail), because a server
 * component under `output: "export"` renders once at build time and freezes
 * its answer into the APK. Do not reintroduce a `new Date()` here: it was
 * the cause of the app reading a stale day for the whole life of a build.
 * See lib/calendar/useToday.ts.
 *
 * Every user-facing string is rendered by client children (useTranslate) or
 * <T> islands, so the whole surface follows a native locale switch.
 */
export function TodayMobileV3() {
  return (
    <UpgradeModalProvider>
      <ArrivesWhole className="flex flex-col bg-night">
        <MobileHeader titleKey="nav.today" />

        {/* `cascade` staggers the direct children below by --stagger-step, so
            the surface resolves in reading order (greeting, the streak, the
            day's word, then the rule, then the doors) instead of all at once.
            `cascade-tight` shortens the step for a screen arriving, and
            `cascade-rise` adds the few px of upward travel. As the app starts,
            and then only: brought back by a tab or a step back, Today arrives
            whole (ArrivesWhole). */}
        <div className="cascade cascade-tight cascade-rise px-5 pt-3 pb-8 md:mx-auto md:w-full md:max-w-[760px] lg:max-w-[880px]">
          {/* A new reader's step for today, first on the screen while one is
              up (2026-11-22): whole, and its Begin clear of the tab bar. Under
              the greeting it stood at the fold with its button under the bar. */}
          <FirstStepsNudge />

          {/* The greeting, one design for each type of reader (1.8, the
              owner's round 14, transitionary). */}
          <TodayGreeting />

          {/* The streak stands at the top right of the bar (2.0, his word of
              2026-12-05), so its rope leaves Today (each thing once) and keeps
              the You tab. From 6 pm, a streak going and today not kept, the
              evening card still asks for the day. It waits while the Day 1
              card shows (his pick B of round 6, "Day 1 alone"). */}
          <StreakAtRisk className="mt-4" waitsForDayOne />

          {/* The roads (1.9, off for readers: lib/onboarding/flags.ts). After
              a first step, the account and the reminders in one offer; and
              for a reader who skipped the questions, one of them, a day on. */}
          <KeepCard className="mt-4" />
          <SecondChanceCard className="mt-4" />
          <PlusIntroCard className="mt-4" />

          {/* The Nativity Fast's day (1.8, his pick C of round 9): during the
              fast only, under the streak, its star a little higher each day. */}
          {/* The Nativity Fast's star stands in the lead now (1.9, the fifteen screens): one night on the screen. */}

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
          <div className="rise-none mt-4">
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

          {/* Pray (1.8, his pick B of round 13, "The hour, large"): the hour's
              prayer as one card, then the rest of the day's rule and the
              Prayer Rope Anthem as small tiles. */}
          <PrayRail className="mt-8" />

          {/* The "Explore" grid stood here: four tiles to /prayers, /bible,
              /saints and /calendar. Two were the same href as a tab 200px
              below it and the other two lit the Discover tab, so it restated
              the tab bar and called Bible "Scripture" while the tab said
              "Bible". The tab bar is the navigation. */}

          {/* The Church today (1.8, his pick B of round 12, "Bands"): the
              saint with his face, the fast as marks, the readings over a
              manuscript, then the rest of the day as rows. */}
          <p className="mt-8 mb-3 font-sans text-caption text-paper/55">
            <T k="today.churchToday" />
          </p>
          <ChurchTodayRail />

          {/* A saved verse to say from memory, once a day (1.7, Plus). */}
          <RememberCard className="mt-6" />

          {/* A line from the reader's own florilegium, one a day in turn
              (1.9). Nothing while they have gathered nothing. */}
          <FlorilegiumLineCard className="mt-4" />

          {/* The widget tip: once, in a shell that has a widget, after a
              reader's second day. Under the Church's day because that is what
              the widget shows, and at the foot so it never pushes the day's
              word down. It renders nothing otherwise (lib/widget/tip.ts). */}
          <WidgetTipCard className="mt-6" />
        </div>
      </ArrivesWhole>
    </UpgradeModalProvider>
  );
}

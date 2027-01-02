"use client";

// Everything the root layout mounts around a page, as ONE client component.
//
// WHY ONE. Each client component a server layout renders is named in the
// page's payload, on a line of its own with the list of script files it
// needs, about 350 bytes a line. The root layout rendered twenty-two of
// them, and the root layout is part of every page. In the apps' export that
// is 1,916 pages, each carrying those lines twice (its index.txt and its
// __next._index.txt): about 30 MB of the bundle, and every one of them read
// again each time the app looks ahead to a screen. Rendered from here, the
// same twenty-two components cost a page one line.
//
// Nothing about them changed in the move: the same components, in the same
// order, around the same page. The reasons each one is here, and not in the
// (app) layout, came with them. app/layout.tsx keeps what only a server can
// do: the fonts, the reader's language, the pre-paint scripts.
//
// lib/build/__tests__/rootFrame.test.ts holds the layout to rendering this
// and nothing else of its own.

import type { ReactNode } from "react";

import { AccountsGuard } from "@/components/accounts/AccountsGuard";
import { NewSeen } from "@/components/library/NewMarks";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";
import { useAskCampaignsAtFirstLaunch } from "@/lib/campaigns/useCampaignsOpen";
import { ClergyWelcomeHost } from "@/components/community/ClergyWelcomeHost";
import { DesktopPresenceBridge } from "@/components/desktop/DesktopPresenceBridge";
import { DiscordFirstRun } from "@/components/desktop/DiscordFirstRun";
import { DidNotLoad } from "@/components/errors/DidNotLoad";
import { ErrorReportBridge } from "@/components/errors/ErrorReportBridge";
import { GiftBridge } from "@/components/gifts/GiftBridge";
import { LocaleBootstrap } from "@/components/i18n/LocaleBootstrap";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { KeepPlusHost } from "@/components/billing/KeepPlusHost";
import { AppNudge } from "@/components/marketing/AppNudge";
import { NativeBridge } from "@/components/native/NativeBridge";
import { PackBridge } from "@/components/native/PackBridge";
import { PressToCopy } from "@/components/native/PressToCopy";
import { DownloadsBridge } from "@/components/native/DownloadsBridge";
import { SavingBridge } from "@/components/native/SavingBridge";
import { ShortcutListener } from "@/components/native/ShortcutListener";
import { WidgetBridgeSync } from "@/components/native/WidgetBridgeSync";
import { OpenedBridge } from "@/components/nav/OpenedBridge";
import { ReadyAhead } from "@/components/nav/ReadyAhead";
import { RouteExitBridge } from "@/components/nav/RouteExitBridge";
import { RouteTransition } from "@/components/nav/RouteTransition";
import { ScrollResetBridge } from "@/components/nav/ScrollResetBridge";
import { FirstRunGate } from "@/components/onboarding/FirstRunGate";
import { TestersMark } from "@/components/onboarding/TestersMark";
import { NowPlayingBar } from "@/components/prayers/NowPlayingBar";
import { PrayerOverHost } from "@/components/prayers/screen/PrayerOverHost";
import { ChantStraightThrough } from "@/components/chants/ChantStraightThrough";
import { AmbienceSheet } from "@/components/player/AmbienceSheet";
import { NowPlayingSheet } from "@/components/player/NowPlayingSheet";
import { VoicesSheet } from "@/components/reader/voices/VoicesSheet";
import { PrayerSyncBridge } from "@/components/profile/PrayerSyncBridge";
import { ProfilePrefsBridge } from "@/components/profile/ProfilePrefsBridge";
import { PushHealBridge } from "@/components/push/PushHealBridge";
import { ReviewHost } from "@/components/review/ReviewHost";
import { CommandPaletteMount } from "@/components/search/CommandPaletteMount";
import { StreakSavedHost } from "@/components/streak/StreakSavedHost";
import { AppThemeController } from "@/components/theme/AppThemeController";
import { KeepsakeSync } from "@/components/theme/KeepsakeSync";
import { InputModality } from "@/components/ui/InputModality";
import { MotionRoot } from "@/components/ui/MotionRoot";
import { UpdateBridge } from "@/components/update/UpdateBridge";
import { TourHost } from "@/components/whats-new/tour/TourHost";
import { WrappedByItself } from "@/components/wrapped/WrappedByItself";
import { settlePsalmsMove } from "@/lib/bible/psalmMoveBoot";
import type { LocaleCode } from "@/lib/i18n/locales";

// A reader's things on Psalms 113 to 115 move to their new places once the
// server has moved its own (lib/bible/psalmMoveBoot.ts, his yes of
// 2026-11-09). Asked as the app's code loads, so a reader who is not signed
// in is moved too; every sync of verse-numbered things waits for the answer
// (lib/sync/gate.ts). On the server this does nothing.
void settlePsalmsMove();

export function RootFrame({
  locale,
  messages,
  catechismAvailable,
  children,
}: {
  locale: LocaleCode;
  /** Omitted for English, whose catalog rides in the bundle (MessagesProvider). */
  messages?: Record<string, string>;
  /** Whether the question bank holds anything, which only the server can say. */
  catechismAvailable: boolean;
  children: ReactNode;
}) {
  // Community's switch knows the server's answer before the reader first goes
  // there. Here, not in the (app) frame, because Today is outside that group: on
  // a cold start at Today nothing asked, so the first switch into Community asked
  // as it was drawn, and its no closed the switch's held place under the reader
  // (Updates 88; lib/campaigns/useCampaignsOpen.ts).
  useAskCampaignsAtFirstLaunch();
  return (
    <>
      <MessagesProvider locale={locale} messages={messages}>
        {/* First of all, so its listener is the first Supabase calls at a sign-in: another
            account's sign-in makes the device's things its own before any bridge below reads them,
            then the app starts again as it (the account switcher, 2.0). Renders nothing. */}
        <AccountsGuard />
        {/* A new thing in the library leaves its marks once opened (build 102 note 5). */}
        <NewSeen />
        <AppThemeController />
        {/* 2026 Christmas, kept with the reader's account as well as on the device (2.0). Renders nothing. */}
        <KeepsakeSync />
        <LocaleBootstrap />
        {/* Here, for the same reason as NowPlayingBar below: Today sits
            outside the (app) group, so a bridge mounted in (app)/template.tsx
            would never clear the exit fade on a tap into Today. */}
        <RouteExitBridge />
        {/* The apps ready each tab's first opening ahead once the first
            screen has settled (lib/nav/readyAhead.ts). Renders nothing. */}
        <ReadyAhead />
        {/* A page opened by going forward starts at its top and is held there
            while it arrives (lib/ui/scrollReset.ts). Here for the reason
            above. Renders nothing. */}
        <ScrollResetBridge />
        {/* What opens shows itself: the page moves with it
            (lib/ui/showOpened.ts, 1.9). Here for the reason above. Renders
            nothing. */}
        <OpenedBridge />
        {/* Every page switch moves (lib/ui/routeMotion.ts, 1.9). Here for the
            reason above, and after the two above on purpose: it pictures the
            page once they have set it right. Renders one transparent pixel. */}
        <RouteTransition />
        {/* Here, for the same reason. Today is app/page.tsx, outside the
            (app) group, and Today is where a reader prays the morning rule
            from. Mounted in (app)/layout.tsx this bridge never ran for them,
            so their prayer history was written locally and never pushed or
            pulled. */}
        <PrayerSyncBridge />
        {/* And for the same reason: a browser that allowed reminders before
            2026-10-04 has no subscription behind the permission
            (lib/push/vapid.ts), and the reader who opens Purify, prays and
            leaves is who it was for. Renders nothing, and does nothing in the
            phone apps. */}
        <PushHealBridge />
        {/* Same reason again: onboarding runs over Today, so the reader who
            states their interests and then signs in may never mount the (app)
            layout. */}
        <ProfilePrefsBridge />
        {/* And again: the app opens on Today, so an update prompt mounted in
            the (app) layout would never reach the reader who opens Purify,
            prays, and closes it, which is most of them. Renders nothing on
            the web, and nothing on native until lib/appUpdate/release.ts
            declares a versionCode above the installed one. */}
        <UpdateBridge />
        {/* And for the same reason: the pop-up for a reader who has updated,
            and the guided tour of what the release brings (1.8), are shown
            on Today. It shares one update screen per open with the prompt
            above. Renders nothing until the tour is on, and loads the tour's
            layer only then. */}
        <TourHost />
        {/* Here for the same reason as the bridges above: the desktop app
            opens on Today, and a reader's Discord status should follow them
            from there. Renders nothing, and does nothing outside the desktop
            app or before the reader turns Discord status on in Settings. */}
        <DesktopPresenceBridge />
        <DiscordFirstRun />
        <InputModality />
        {/* Keeps data-motion current after the pre-paint script, runs the
            phone speed check, and in a browser that asked for calm says so
            once. */}
        <MotionRoot />
        {children}
        {/* Here, not in (app)/layout.tsx. Today is app/page.tsx, outside the
            (app) group, so a bar mounted there would unmount on every Today
            tap, which is exactly when a reader walks away from the player.
            Renders nothing until something is loaded. */}
        <NowPlayingBar />
        {/* A prayer begun from Today or Prayers, in its own screen over that page (2.1). Here for the same reason.
            Draws nothing, and brings nothing in, until a Begin asks. */}
        <PrayerOverHost />
        {/* A chant's shelf plays straight through (2.1), wherever the chant was started: here for
            the same reason. Draws nothing. */}
        <ChantStraightThrough />
        {/* Now Playing (1.7), the whole screen the bar opens, here for the
            same reason. Renders nothing until it is opened. */}
        <NowPlayingSheet />
        {/* The ambience sheet (1.7), opened from the sound button by the
            reader's chapter pager, Now Playing, the mini player and the
            reader's settings. Here for the same reason: the sound plays on
            every screen, Today included, and the bar that shows it opens
            this. Renders nothing until it is opened. */}
        <AmbienceSheet />
        {/* Who reads the Bible aloud (N35), opened from the reading bar, the reader's settings and Now Playing. Here for
            the same reason. Renders nothing until it is opened. */}
        <VoicesSheet />
        {/* "It's okay. We got you this time.": the one moment a hidden streak
            save shows itself, on whatever page Purify opens to. Here for the
            reason above. Renders nothing until a save has held a day. */}
        <StreakSavedHost />
        {/* A priest's welcome (2.1): once, the next time they open Purify after the team accepts them,
            and again from the bell's line. Here for the reason above. Renders nothing, and loads
            nothing, for everyone else. */}
        <ClergyWelcomeHost />
        {/* Purify 2026 Wrapped (N85): from July 1, 2027, once by itself for each account, over Today. Here for the
            reason above. Renders nothing, and loads nothing, for everyone else. */}
        <WrappedByItself />
        {/* Plus that was given, in its last two days: when it ends, and the way to keep it, once (2.1).
            Renders nothing, and loads nothing, for everyone else. */}
        <KeepPlusHost />
        {/* A gift that waits for this reader, once per app open. Here for the reason above: in the
            (app) layout it never opened on Today. Renders nothing for everyone else. */}
        <GiftBridge />
        {/* The store's own rating window (2.1): on a calm page after a plan, a week or a rope was
            finished, seldom, and after every window above. Draws nothing, and does nothing on the website. */}
        <ReviewHost />
        {/* And once more. This was in (app)/layout.tsx, so the palette did
            not exist on Today, which is the app's front door and the screen a
            phone reader returns to. Renders nothing until it is opened, and
            fetches the corpus only on that first open. */}
        <CommandPaletteMount />
        <FirstRunGate catechismAvailable={catechismAvailable} />
        {/* Testers mode's mark (1.8): "Testing as Catholic · Learning", on
            every screen while an admin is seeing Purify as another reader,
            with the way back. Here because the app opens on Today, outside
            the (app) group. Renders nothing when no test is on. */}
        <TestersMark />
        {/* The mobile website: "Purify is better in the app", once per visit. */}
        <AppNudge />
        {/* What the home screen widgets show (lib/widget). Inside the
            provider, as they speak the reader's language; renders nothing. */}
        <WidgetBridgeSync />
        {/* The errors list (admin A10): a script or a promise that fails on any
            screen, reported once (lib/errors/report.ts); renders nothing. */}
        <ErrorReportBridge />
        {/* What a tap asked for did not come, and the page stays: one line at the foot (lib/errors/partIsHere.ts).
            Here because it is said over whatever page, or sheet, the reader is on. Renders nothing until then. */}
        <DidNotLoad />
        {/* Every download a reader starts, told to the bell's sheet and to the
            phone (lib/downloads), and Purify's own ask before the phone's
            prompt. Inside the provider because what it tells the phone and
            asks the reader is in the reader's language: outside it every
            line was its key ("downloads.saving"), found by note 23's walk
            (scripts/gate/downloads.mjs). Does nothing in a browser. */}
        <DownloadsBridge />
        {/* Purify's own hold-to-copy. In the phone apps the system's text
            selection is off (globals.css, "The apps select nothing by
            themselves"), and a hold on any text without tools of its own
            offers Copy here. Inside the provider because the pill speaks the
            reader's language; renders nothing until a hold, and does nothing
            in a browser. */}
        <PressToCopy />
      </MessagesProvider>
      <AnalyticsTracker />
      <NativeBridge />
      {/* The app icon's shortcuts: a reader holds the icon on the home screen
          and taps Morning prayers, Today's reading or Continue reading, and
          this takes the app to that screen. Here because the app opens on
          Today, which is outside the (app) group. Renders nothing, and does
          nothing in a browser. */}
      <ShortcutListener />
      {/* New content from the website without a store build (lib/packs):
          the chosen verses ahead and the board message. Here because the app
          opens on Today, outside the (app) group. Renders nothing, and does
          nothing in a browser. */}
      <PackBridge />
      {/* A book's saving to listen offline, left unfinished, picked up again
          (lib/readAloud/saving.ts). Renders nothing, and does nothing in a
          browser. */}
      <SavingBridge />
    </>
  );
}

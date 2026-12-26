"use client";

// The settings screen.
//
// There was no /settings route at all. The preferences that exist were
// scattered: reader font and size, the interlinear default and the calendar
// reckoning sat behind AccountAuthGate on a tab called "Data", which is also
// where the row labelled "Notifications" pointed; the reading palette was
// reachable only from a reader toolbar; and export lived on its own page.
//
// Two rules shape this screen:
//
//   1. Nothing here that needs no account sits behind a sign-in. Font, size,
//      palette, interlinear, calendar reckoning and language are all plain
//      localStorage and always worked signed out, they were merely fenced in.
//   2. What genuinely needs an account (push subscriptions, export of synced
//      data, deleting an account) is linked to rather than duplicated, so
//      there is still exactly one implementation of each.
//
// From 1.6 this is the ONE Settings. On a phone the account's rows were in
// three places that led into each other: the You tab's list ("Account and
// security", "Export your library", "Settings", "Privacy", "About", "Sign
// out" and five more), a dashboard of four tabs behind the first of those,
// and this screen, which ended in an "Account" group linking back into the
// dashboard. The owner, 2026-10-13: "there is technically 3 sections that all
// have similar names. profile, settings, account ... if you have to delete
// sections and add them into one then do that". So the You tab keeps the
// reader's own rows and one door, and everything else is here, once, in this
// order:
//
//   Your account   (2.0) the accounts on this device and Add account, then
//                  Profile, Security, Notifications, the supporter mark.
//                  Signed out: the accounts still kept here, and Sign in.
//   Your space, Reading, The calendar, Language, Home screen
//                  as they were: what is kept on this device.
//   Testers mode   (1.8) under Your space, for admins alone: the server says
//                  who (app/api/admin/whoami).
//   Data           Export your library, Delete account.
//   Purify         Privacy, Support Purify, What's new, About.
//   Sign out
//
// From 1.8 it is made of lit panels, the owner's pick A of round 3 (Homebase/
// boards/purify-master/variants/r3-01-settings, locked 2026-10-30), after his
// note 9 of build 80 ("it feels vibe coded, like clicking buttons on a
// screen"): each group a raised panel, each row led by its glyph on a lit
// plate, each choice a carved track, on and off a switch (./LitPanel.tsx).
// The three he named are drawn anew: the size on a verse of John with a
// slider (./ReaderSize.tsx), the reading modes as small pages in their own
// colours (./ReadingModePages.tsx), First focus as onboarding's picture
// cards (./FirstFocus.tsx). The rest works as it did.
//
// No new words: every heading and row is a line the catalogs already held,
// but for Testers mode, which is new in 1.8 and has its own, and the account
// switcher's two (2.0, "In use" and "Add account").
// lib/nav/__tests__/oneSettings.test.ts holds this list and the You tab's;
// lib/settings/__tests__/litPanels.test.ts holds how it is drawn.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { cn } from "@/lib/cn";

import { PlusMark } from "@/components/billing/PlusMark";
import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { LanguagePicker } from "@/components/i18n/LanguagePicker";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useThemeWorn } from "@/components/theme/useWornPalette";
import { FONT_CLASSES, ReaderPrefsProvider, useReaderPrefs, type ReaderFont } from "@/components/reader/ReaderPrefs";
import { useCandleSeason } from "@/components/reader/CandleSeasonSwitch";
import { useVespers } from "@/components/reader/VespersSwitch";
import { ArrowUpLeft } from "@/components/ui/icons/ArrowUpLeft";
import { Bell } from "@/components/ui/icons/Bell";
import { Bolt } from "@/components/ui/icons/Bolt";
import { Book } from "@/components/ui/icons/Book";
import { Calendar } from "@/components/ui/icons/Calendar";
import { Check } from "@/components/ui/icons/Check";
import { Church } from "@/components/ui/icons/Church";
import { Compass } from "@/components/ui/icons/Compass";
import { Cross } from "@/components/ui/icons/Cross";
import { Erase } from "@/components/ui/icons/Erase";
import { HaloedHead } from "@/components/ui/icons/HaloedHead";
import { Info } from "@/components/ui/icons/Info";
import { Discord } from "@/components/ui/icons/Discord";
import { Lampada } from "@/components/ui/icons/Lampada";
import { Lock } from "@/components/ui/icons/Lock";
import { Plus } from "@/components/ui/icons/Plus";
import { PlusCheck } from "@/components/premium/PremiumUI";
import { usePremiumTier } from "@/lib/entitlements/usePremiumTier";
import { Share } from "@/components/ui/icons/Share";
import { Shield } from "@/components/ui/icons/Shield";
import { Sliders } from "@/components/ui/icons/Sliders";
import { Sun } from "@/components/ui/icons/Sun";
import { TimelineList } from "@/components/ui/icons/TimelineList";
import { User } from "@/components/ui/icons/User";
import { Vibrate } from "@/components/ui/icons/Vibrate";
import { Wheat } from "@/components/ui/icons/Wheat";
import { Wind } from "@/components/ui/icons/Wind";
import { WidgetTipSheet, useWidgetPlatform } from "@/components/widget/WidgetTip";
import { accountLabel, useSavedAccounts, type SavedAccount } from "@/lib/accounts/saved";
import { addAccountHref, signInHref, switchTo, switchWay } from "@/lib/accounts/switch";
import { useInterlinear } from "@/lib/bible/interlinear";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import type { CalendarStyleDefault } from "@/lib/calendar/styleDefault";
import type { PrayerEnglish } from "@/lib/prayers/english";
import { usePrayerEnglish } from "@/lib/prayers/usePrayerEnglish";
import { PrayingHands } from "@/components/ui/icons/tab/PrayingHands";
import { useIsDesktopApp } from "@/lib/desktop/bridge";
import { isNativeClient, useIsNative } from "@/lib/platform/native";
import { useClicksSetting } from "@/lib/ui/clicksSetting";
import {
  motionPlatform,
  motionPreference,
  osPrefersReducedMotion,
  setMotionPreference,
  subscribeReducedMotion,
  useReducedMotion,
} from "@/lib/ui/motion";
import { DiscordModes } from "@/components/desktop/DiscordModes";
import { useIsAdmin } from "@/lib/admin/useIsAdmin";
import { useSpace } from "@/lib/onboarding/useSpace";
import { useTesting } from "@/lib/onboarding/useTesting";
import { pickArm, pickedArm } from "@/lib/ab/device";
import { AB_TESTS } from "@/lib/ab/tests";
import { backToMyOwn, startTesting, testAs, testFirstOpen, testSignedOut } from "@/lib/onboarding/testers";
import { previewSignedOut } from "@/lib/onboarding/testing";
import { saveSpaceToAccount } from "@/lib/onboarding/accountSync";
import {
  refreshDayOne,
  writeDepth,
  writeFastingRule,
  writeFocus,
  writeIntent,
  writeLevel,
} from "@/lib/onboarding/state";
import { ALL_BACKGROUNDS, FASTING_RULES, LEVELS, depthFor, focusFor } from "@/lib/onboarding/space";
import { isDeveloperEmail } from "@/lib/dev/developer";
import { useShowSupporterMark } from "@/lib/profile/useShowSupporterMark";
import { READING_THEMES } from "@/lib/reader/readingModes";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { movePage } from "@/lib/ui/inPageMove";

import { FirstFocus, useOnboardedAgain } from "./FirstFocus";
import { ButtonRow, LinkRow, PageNamed, Plate, Row, Section, Switch, Track } from "./LitPanel";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { PART_TITLE, SETTINGS_PARTS, partOfHash, settingsPartHref, type SettingsPart } from "@/lib/settings/parts";
import { NewGlow, NewUntilOpened } from "@/components/library/NewMarks";
import { ChurchRow } from "./ChurchRow";
import { PatronRow } from "./PatronRow";
import { StorageSection } from "./StorageSection";
import { ReaderSizeRow } from "./ReaderSize";
import { ReadingModePages } from "./ReadingModePages";
import { AlphaGlyph, FacesGlyph, GlobeGlyph } from "./glyphs";

const FACES: readonly ReaderFont[] = ["serif", "display", "sans"];

/**
 * Who is signed in on this device, for the rows that differ: nothing here
 * reads or writes the account, and each account screen has its own gate.
 *
 * The session the device holds (readLocalSessionUser: no request, no lock)
 * is read as the page renders, so the account's rows are there with the
 * screen and the rest does not jump down after it. It was read after mount,
 * and signed out it waited on resolveUser; but a page switch is a View
 * Transition, which takes its picture of the page arriving before anything
 * set after mount has drawn (react-dom flushes that work once the picture is
 * ready), so the one Sign in row landed in the live page and everything
 * under it jumped 131px (Gate 2.0, 2026-11-13). With no session on the
 * device the reader is signed out: resolveUser's own first step is this same
 * read, and the rest of it could only answer "could not find out", which is
 * shown as signed out too. A page that wakes from its HTML reads it as it
 * wakes, as before (the server has no device).
 */
type Reader =
  | { known: false }
  | { known: true; email: null; id: null; name: "" }
  | { known: true; email: string; id: string; name: string };

const noSubscribe = () => () => {};

function useReader(): Reader {
  const client = useSyncExternalStore(noSubscribe, () => true, () => false);
  const local = useMemo(() => (client ? readLocalSessionUser() : null), [client]);
  if (!client) return { known: false };
  if (!local) return { known: true, email: null, id: null, name: "" };
  return { known: true, email: local.email ?? "", id: local.id, name: accountLabel(local).name };
}

/**
 * The account, first, because it is what a reader opening Settings from the
 * You tab most often came for. Three screens and one switch, each named for
 * what it holds. Signed out it is one row.
 */
function AccountSection({ reader }: { reader: Reader }) {
  const { t } = useTranslate();
  const tier = usePremiumTier();
  const holds = tier === "plus" || tier === "pro";
  if (!reader.known) return null;
  if (reader.email === null) {
    return (
      <Section id="account" title={t("settings.account")}>
        <AccountRows current={null} />
        <LinkRow href="/signin?next=/settings" icon={<User size={18} strokeWidth={1.7} />} label={t("common.signIn")} />
      </Section>
    );
  }
  return (
    <Section id="account" title={t("settings.account")}>
      <AccountRows current={{ id: reader.id, name: reader.name, email: reader.email }} />
      <LinkRow href="/account/profile" icon={<User size={18} strokeWidth={1.7} />} label={t("account.tabs.profile")} />
      {/* A reader who holds Plus or Pro: their plan, the door the phone's bar held as a pill until 2.1
          (docs/plans/v2.1/topbar-revamp/). The computer's menu under their picture holds the same. */}
      {holds ? <LinkRow href="/plan" icon={<PlusCheck size={17} />} label={t(tier === "pro" ? "nav.proActivated" : "nav.plusActivated")} /> : null}
      <LinkRow href="/account/security" icon={<Lock size={17} />} label={t("account.tabs.security")} />
      <LinkRow
        href="/account/notifications"
        icon={<Bell size={17} />}
        label={t("settings.notifications")}
        description={t("settings.notificationsHint")}
      />
      <SupporterMarkRow />
    </Section>
  );
}

/**
 * The accounts signed in on this device (2.0, his word of 2026-12-05: "add a account switcher ...
 * allow this account switcher to be smooth and seamless and without any bugs"), drawn as he said
 * yes to: the one in use first, with its tick, the others under it, then Add account. In the apps
 * another account is one tap; on the website it asks for its password (his yes the same day). The
 * list and the switch are lib/accounts/. Signed out, the accounts still kept here stand over Sign
 * in, and Add account is Sign in itself.
 */
function AccountRows({ current }: { current: SavedAccount | null }) {
  const { t } = useTranslate();
  const router = useRouter();
  const saved = useSavedAccounts();
  const [busy, setBusy] = useState(false);
  const others = saved.filter((a) => a.id !== current?.id);
  const open = async (target: SavedAccount) => {
    if (busy) return;
    const way = switchWay(target);
    if (!way.tap) {
      router.push(way.href);
      return;
    }
    setBusy(true);
    if (!(await switchTo(target))) {
      setBusy(false);
      router.push(signInHref(target.email));
    }
  };
  return (
    <>
      {current ? (
        <Row
          icon={<CommunityAvatar name={current.name} url={null} size={30} />}
          label={current.name}
          description={current.email}
          control={
            <span role="img" aria-label={t("settings.accountInUse")} className="inline-flex">
              <Check size={18} className="text-paper" />
            </span>
          }
        />
      ) : null}
      {others.map((a) => (
        <ButtonRow
          key={a.id}
          icon={<CommunityAvatar name={a.name} url={null} size={30} />}
          label={a.name}
          description={a.email}
          disabled={busy}
          onClick={() => void open(a)}
        />
      ))}
      {current ? <LinkRow href={addAccountHref()} icon={<Plus size={17} />} label={t("settings.addAccount")} /> : null}
    </>
  );
}

/**
 * The one preference here that reaches other readers: whether Community shows
 * a mark beside this account's name while a Plus or Pro subscription runs.
 * It sat under the You tab's list, and on the Data tab. Its own component, so
 * the account's row is asked for only when there is an account.
 */
function SupporterMarkRow() {
  const { t } = useTranslate();
  const [showMark, toggleShowMark] = useShowSupporterMark();
  return (
    <Row
      icon={<Cross size={17} />}
      label={t("settings.showSupporterMark")}
      description={t("settings.showSupporterMarkHint")}
      control={
        <Switch
          on={showMark}
          onChange={(on) => {
            if (on !== showMark) toggleShowMark();
          }}
          label={t("settings.showSupporterMark")}
        />
      }
    />
  );
}

/**
 * Candlelight at Vespers (1.9): Candlelight from sunset, when the Church's
 * day begins, to the morning, by itself. The same switch as under the
 * palettes in the reader's settings (components/reader/VespersSwitch.tsx).
 */
function VespersRow() {
  const { t } = useTranslate();
  const { on, set, locked } = useVespers();
  return (
    <Row
      icon={<Lampada size={18} />}
      label={
        <span className="inline-flex items-center gap-2">
          {t("bible.vespers.title")}
          {locked ? <PlusMark /> : null}
        </span>
      }
      description={t("bible.vespers.hint")}
      control={<Switch on={on} onChange={set} label={t("bible.vespers.title")} />}
    />
  );
}

/**
 * Candlelight keeps the season (1.9): its soft light in the colour of the
 * Church's long fasts. The same switch as under Candlelight at Vespers in
 * the reader's settings (components/reader/CandleSeasonSwitch.tsx).
 */
function CandleSeasonRow() {
  const { t } = useTranslate();
  const { on, set, locked } = useCandleSeason();
  return (
    <Row
      icon={<Calendar size={17} />}
      label={
        <span className="inline-flex items-center gap-2">
          {t("bible.season.title")}
          {locked ? <PlusMark /> : null}
        </span>
      }
      description={t("bible.season.hint")}
      control={<Switch on={on} onChange={set} label={t("bible.season.title")} />}
    />
  );
}

/** What the reader has gathered: take it away, or delete the account. Export
 *  needs no account (it writes what is on the device), deleting one does. */
function DataSection({ signedIn }: { signedIn: boolean }) {
  const { t } = useTranslate();
  return (
    <Section id="data" title={t("account.tabs.data")}>
      <LinkRow
        href="/account/export"
        icon={<Share size={17} />}
        label={t("settings.export")}
        description={t("settings.exportHint")}
      />
      {signedIn ? <LinkRow href="/account/data#danger" icon={<Erase size={17} />} label={t("account.deleteAccount")} /> : null}
    </Section>
  );
}

/** About Purify itself. These four closed the You tab's list. On a phone this
 *  is where giving lives: the lamp that stood in each tab's bar went in 1.7
 *  (the owner: it "does nothing useful there"); its row wears the lit candle.
 *  And the Discord, which What's new offered in a small post of its own until
 *  2.1 (round 12, 8, his yes of 2026-12-20). */
/** Purify's Discord, as the About page and the footer link it. */
const DISCORD_INVITE = "https://discord.gg/VzBYYUsNJ6";

function AboutSection({ developer }: { developer: boolean }) {
  const { t } = useTranslate();
  return (
    <Section id="about" title={t("settings.eyebrow")}>
      {/* No second line under these: each name says what it opens. */}
      <LinkRow href="/privacy" icon={<Shield size={17} />} label={t("footer.privacy")} />
      <LinkRow href="/support" icon={<Lampada size={18} />} label={t("nav.supportPurify")} />
      <LinkRow href="/whats-new" icon={<TimelineList size={17} />} label={t("nav.whatsNew")} />
      <LinkRow href="/about" icon={<Info size={17} />} label={t("nav.about")} />
      <LinkRow href={DISCORD_INVITE} external icon={<Discord size={17} />} label={t("settings.joinDiscord")} />
      {developer ? <LinkRow href="/account/developer" icon={<Bolt size={16} strokeWidth={1.7} />} label={t("ui.developer")} /> : null}
    </Section>
  );
}

/** The last row of the last screen, where a reader looks for it. */
function SignOutSection() {
  const { t } = useTranslate();
  return (
    <Section>
      <Link href="/signout" data-sign-out="" className="set-row set-link font-sans text-ui font-semibold text-crimson-soft">
        {t("common.signOut")}
      </Link>
    </Section>
  );
}

/**
 * "Your space": the answers from the first-run flow (lib/onboarding/space.ts),
 * open to change. Familiarity and focus pick the first step Today suggests,
 * so changing either brings that card back with the new step; fasting decides
 * how the fast shows on Today. None of it needs an account, and each change
 * is copied to the account when there is one.
 *
 * Each choice says under it what it means, in onboarding's own words, and
 * First focus is onboarding's picture cards with the Day 1 they give
 * (./FirstFocus.tsx, which says how it reads and writes the answers).
 */
function SpaceSection() {
  const { t } = useTranslate();
  const { level, intent, fasting, fastApplies } = useSpace();
  const again = useOnboardedAgain();
  // A choice here can change its row's height: the line under Familiarity,
  // and the Day 1 under the focus cards, come with a new reader's first
  // answer, and a level's line can run to two. The row grows as a change
  // inside the page and what stands below glides down (lib/ui/inPageMove.ts);
  // made at once it was an instant cut, everything under it dropping 26 to
  // 48px in a frame (Gate 6c's motion walk, CPU 4x). Still under reduced motion.
  const levelRow = useRef<HTMLDivElement>(null);
  const focusRow = useRef<HTMLDivElement>(null);
  return (
    <Section id="space" title={t("settings.space")} hint={t("settings.spaceHint")}>
      <Row
        rowRef={levelRow}
        icon={<HaloedHead size={18} />}
        label={t("settings.level")}
        sub={level ? t(`onboard.level.${level}Sub`) : null}
      >
        <Track
          value={level}
          options={LEVELS.map((l) => ({ value: l, label: t(`onboard.level.${l}`) }))}
          onChange={(l) =>
            movePage(
              () => {
                writeLevel(l);
                writeDepth(depthFor(l));
                refreshDayOne();
              },
              { grows: [levelRow.current] },
            )
          }
          label={t("settings.level")}
        />
      </Row>
      {/* No fasting rule to choose where the fast is not set on the reader's day: the Catholic's and the Protestant's roads (lib/onboarding/road.ts, fastApplies). */}
      {fastApplies ? (
        <Row icon={<Wheat size={22} strokeWidth={1.35} />} label={t("settings.fasting")} sub={t(`onboard.fasting.${fasting}Sub`)}>
          <Track
            value={fasting}
            options={FASTING_RULES.map((f) => ({ value: f, label: t(`onboard.fasting.${f}`) }))}
            onChange={(f) => {
              writeFastingRule(f);
            }}
            label={t("settings.fasting")}
          />
        </Row>
      ) : null}
      <Row rowRef={focusRow} icon={<Compass size={17} strokeWidth={1.7} />} label={t("settings.focus")}>
        <FirstFocus
          intent={intent}
          level={level}
          again={again}
          label={t("settings.focus")}
          onPick={(i) =>
            movePage(
              () => {
                writeIntent(i);
                writeFocus([focusFor(i)]);
                refreshDayOne();
                void saveSpaceToAccount();
              },
              { grows: [focusRow.current] },
            )
          }
        />
      </Row>
    </Section>
  );
}

/**
 * Testers mode (1.8), for admins alone. The owner, 2026-10-28: "add a testers
 * mode for admins (I am able to easily switch the preference of my user to
 * test out what different backgrounds see (Catholic protestant inquiring
 * etc)". Drawn only once the server has said this reader is an admin
 * (app/api/admin/whoami); the list never comes here.
 *
 * Where the reader comes from and how familiar they are switch at a tap, on
 * this device only, so every screen that reads the reader's type shows that
 * reader at once. First open shows the welcome questions again, as a new
 * reader meets them. Back to my own puts the admin's answers back exactly.
 * The first switch keeps them; while the mode is on nothing is counted,
 * nothing reaches the account, and a mark on every screen says so
 * (lib/onboarding/testers.ts, components/onboarding/TestersMark.tsx).
 */
function TestersSection({ signedIn }: { signedIn: boolean }) {
  const { t } = useTranslate();
  const router = useRouter();
  const admin = useIsAdmin(signedIn);
  const testing = useTesting();
  const { level, background } = useSpace();
  // The signed-out preview as the device holds it, read after the page wakes
  // and whenever a test starts or ends; a tap sets both. Deferred a tick, so
  // no state is set from the effect's own body.
  const [signedOut, setSignedOut] = useState(false);
  // The version of each test this admin chose to look at, read the same way.
  const [picks, setPicks] = useState<Record<string, string>>({});
  useEffect(() => {
    const id = window.setTimeout(() => {
      setSignedOut(previewSignedOut());
      setPicks(Object.fromEntries(AB_TESTS.flatMap((t) => (testing && pickedArm(t.id) ? [[t.id, pickedArm(t.id) as string]] : []))));
    }, 0);
    return () => window.clearTimeout(id);
  }, [testing]);
  if (!admin) return null;
  return (
    <Section id="testers" title={t("testers.title")} hint={t("testers.hint")}>
      <Row icon={<Church size={18} />} label={t("testers.from")}>
        <Track
          value={background}
          options={ALL_BACKGROUNDS.map((b) => ({ value: b, label: t(`onboard.background.${b}`) }))}
          onChange={(b) => testAs({ background: b })}
          label={t("testers.from")}
          cols={3}
        />
      </Row>
      <Row icon={<HaloedHead size={18} />} label={t("settings.level")}>
        <Track
          value={level}
          options={LEVELS.map((l) => ({ value: l, label: t(`onboard.level.${l}`) }))}
          onChange={(l) => testAs({ level: l })}
          label={t("settings.level")}
        />
      </Row>
      {/* 1.9: the version of a test to look at (lib/ab/device.ts, pickArm). A
          test shows an admin nothing by itself, and this is said to nobody. */}
      {AB_TESTS.map((test) => (
        <Row key={test.id} icon={<Sliders size={17} />} label={t("testers.version")} sub={test.asks}>
          <Track
            value={picks[test.id] ?? null}
            options={test.arms.map((arm) => ({ value: arm, label: arm }))}
            onChange={(arm) => {
              startTesting();
              pickArm(test.id, arm);
              setPicks((p) => ({ ...p, [test.id]: arm }));
            }}
            label={t("testers.version")}
          />
        </Row>
      ))}
      {/* 1.9, his question 137: the roads' signed-out way through, which an
          admin, always signed in, could not otherwise walk on their own phone. */}
      <ButtonRow
        icon={<User size={18} strokeWidth={1.7} />}
        label={t("testers.signedOut")}
        description={signedOut ? t("testers.signedOutOn") : t("testers.signedOutHint")}
        onClick={() => {
          testSignedOut(!signedOut);
          setSignedOut(!signedOut);
        }}
      />
      <ButtonRow
        icon={<ArrowUpLeft size={16} className="rtl:-scale-x-100" />}
        label={t("testers.firstOpen")}
        onClick={() => {
          testFirstOpen();
          router.push("/");
        }}
      />
      <ButtonRow
        icon={<User size={18} strokeWidth={1.7} />}
        label={t("testers.back")}
        onClick={() => backToMyOwn()}
        disabled={!testing}
      />
    </Section>
  );
}

/**
 * Animations, the owner's decision of 2026-09-29 (lib/ui/motionPreference.ts):
 * the Windows app always has this toggle; a browser shows it only once the
 * browser has asked for less motion or the reader has already chosen, since
 * otherwise there is nothing to override; the phone apps never show it, their
 * motion is always on unless the device is slow. Hidden on the server, since
 * none of it is knowable there.
 */
function motionRowVisible(): boolean {
  const platform = motionPlatform();
  return (
    platform === "desktop" ||
    (platform === "web" && (osPrefersReducedMotion() || motionPreference() !== "os"))
  );
}

function MotionSection() {
  const { t } = useTranslate();
  const reduced = useReducedMotion();
  const visible = useSyncExternalStore(subscribeReducedMotion, motionRowVisible, () => false);

  if (!visible) return null;
  return (
    <Section title={t("settings.motion")}>
      <Row
        icon={<Wind size={18} />}
        label={t("settings.animations")}
        control={<Switch on={!reduced} onChange={(on) => setMotionPreference(on ? "on" : "off")} label={t("settings.animations")} />}
      />
    </Section>
  );
}

/**
 * Clicks as you scroll (1.9; the arbiter's ask of 2026-11-11 and its yes to
 * these words): the light click in the hand as each prayer, chapter or event
 * passes, and when a rule is complete (lib/ui/clicksSetting.ts). On unless
 * turned off. In the phone apps only, where the clicks are: a browser never
 * gives one, so the row would promise nothing there.
 */
function ClicksRow() {
  const { t } = useTranslate();
  const native = useIsNative();
  const [on, setOn] = useClicksSetting();
  if (!native) return null;
  return (
    <Row
      icon={<Vibrate size={18} />}
      label={t("settings.clicks")}
      description={t("settings.clicksHint")}
      control={<Switch on={on} onChange={setOn} label={t("settings.clicks")} />}
    />
  );
}

/**
 * Discord status, in the desktop app only (desktop/, lib/desktop/). Decided
 * after mount: a server render and every other shell have no desktop bridge,
 * and rendering the section there would promise something they cannot do.
 * The four modes and their preview are components/desktop/DiscordModes.tsx.
 */
function DiscordSection() {
  const { t } = useTranslate();
  const desktop = useIsDesktopApp();
  if (!desktop) return null;
  return (
    <Section title={t("settings.discord")} hint={t("settings.discordHint")}>
      <DiscordModes />
    </Section>
  );
}

/**
 * The home screen widget, in a shell that has one (lib/widget/tip.ts: the
 * Android app today). The card on Today says it once and goes; this row is
 * where the steps stay. Anywhere else the section is not rendered, since it
 * would point at a widget that is not there.
 */
function WidgetSection() {
  const { t } = useTranslate();
  const platform = useWidgetPlatform();
  const [open, setOpen] = useState(false);
  if (!platform) return null;
  return (
    <>
      <Section title={t("settings.widget")}>
        <Row
          icon={<Sun size={18} />}
          label={t("settings.widgetRow")}
          description={t("settings.widgetHint")}
          control={
            <button type="button" onClick={() => setOpen(true)} className="set-btn hit-44">
              {t("widgetTip.show")}
            </button>
          }
        />
      </Section>
      <WidgetTipSheet open={open} onClose={() => setOpen(false)} platform={platform} />
    </>
  );
}

/**
 * A row for each of Settings' parts, under Reading (2.1, round 12, 7, his yes of 2026-12-20): each part's name,
 * opening its own page in the house's transition. On this device's row is the apps' alone, as its part is.
 */
function PartRows() {
  const { t } = useTranslate();
  const native = useIsNative();
  const parts = SETTINGS_PARTS.filter((p) => p !== "storage" || native);
  return (
    <nav aria-label={t("settings.title")} data-settings-parts="" className="mt-7">
      <ul className="overflow-hidden rounded-[18px] bg-paper/[0.03] ring-1 ring-inset ring-paper/[0.08]">
        {parts.map((p, i) => (
          <li key={p} className="relative">
            {/* The hairline between rows begins where the words do. */}
            {i > 0 ? <span aria-hidden className="absolute inset-x-0 top-0 ms-4 h-px bg-paper/[0.065]" /> : null}
            <Link href={settingsPartHref(p)} data-settings-part={p} className="set-link flex min-h-[52px] items-center justify-between gap-3 py-3 pe-3.5 ps-4">
              <NewGlow href={settingsPartHref(p)} className="inset-[3px] rounded-[15px]" />
              <span className="flex min-w-0 items-center gap-2.5 font-heading text-ui font-semibold leading-tight text-paper">
                {t(PART_TITLE[p])}
              </span>
              <NewUntilOpened href={settingsPartHref(p)} className="ms-auto shrink-0 font-sans text-[13px]" />
              <ChevronRight size={15} className="shrink-0 text-paper/45 rtl:-scale-x-100" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Body({ part }: { part?: SettingsPart }) {
  const { t } = useTranslate();
  // The size is ReaderSizeRow's, which asks as the Bible does (BIBLE_START_SIZE).
  const { font, setFont } = useReaderPrefs();
  // The palette the app is in, named under the Reading mode row's head, read
  // off the page (useThemeWorn), so the row never names one the app is not in.
  const worn = useThemeWorn();
  const mode = READING_THEMES.find((m) => m.id === worn);
  const modeName = mode ? (mode.labelKey ? t(mode.labelKey) : mode.label) : undefined;
  const { on: interlinearOn, toggle: toggleInterlinear } = useInterlinear();
  const [calStyle, pickCalStyle] = useCalendarStyleDefault();
  const [prayerEnglish, pickPrayerEnglish] = usePrayerEnglish();
  const reader = useReader();
  const signedIn = reader.known && reader.email !== null;

  const faceNames: Record<ReaderFont, string> = {
    serif: t("bible.fontSerif"),
    display: t("settings.fontDisplay"),
    sans: t("settings.fontSans"),
  };

  // The groups of the one page Settings was, in its order. Settings itself draws Reading, the settings used every
  // day, and a row for each of the rest, which opens its own page with its group as it stood (2.1, round 12, 7, his
  // yes of 2026-12-20; lib/settings/parts.ts).
  const account = (
    <>
      <AccountSection reader={reader} />
      {signedIn ? <SignOutSection /> : null}
    </>
  );
  const space = <SpaceSection />;
  const testers = <TestersSection signedIn={signedIn} />;
  const reading = (
    <>
      <Section id="reading" title={t("settings.reading")}>
        {/* Its head is the way to every palette, the fourteen looks among
            them (1.9, ./ReadingModeGallery.tsx), and says which one is on. */}
        <Row icon={<Book size={18} />} label={t("ui.readingMode")} description={modeName} href="/settings/reading-mode/">
          <ReadingModePages swatches />
        </Row>
        <VespersRow />
        <CandleSeasonRow />
        <Row icon={<FacesGlyph />} label={t("ui.readerFont")}>
          <Track
            faces
            value={font}
            options={FACES.map((f) => ({
              value: f,
              label: faceNames[f],
              // Each face drawn in itself, its name under it; the letters
              // left to right in every language, as the plate's are.
              face: (
                <>
                  <span aria-hidden dir="ltr" className={cn("set-face", FONT_CLASSES[f])}>
                    <span>A</span>
                    <span>a</span>
                  </span>
                  <span className="set-face-name">{faceNames[f]}</span>
                </>
              ),
            }))}
            onChange={setFont}
            label={t("ui.readerFont")}
          />
        </Row>
        <ReaderSizeRow />
        <Row
          icon={<AlphaGlyph />}
          label={t("ui.interlinearByDefault")}
          description={t("settings.interlinearHint")}
          control={
            <Switch
              on={interlinearOn}
              onChange={(on) => {
                if (on !== interlinearOn) toggleInterlinear();
              }}
              label={t("ui.interlinearByDefault")}
            />
          }
        />
        <ClicksRow />
      </Section>
    </>
  );
  const prayers = (
    <>
      {/* The English a reader prays in (2.1, his word of 2026-12-12: "add it in
          the settings of the prayers"): the traditional text, or its modern
          English where a rule has one (lib/prayers/modern.ts). The tab bar's
          praying hands name the group, as they name Prayers. */}
      <Section id="prayers" title={t("nav.prayers")}>
        <Row icon={<PrayingHands size={18} />} label={t("settings.prayerEnglish")} tour="/settings/prayers" description={t("settings.prayerEnglishHint")}>
          <Track
            value={prayerEnglish}
            options={[
              { value: "traditional" as PrayerEnglish, label: t("settings.prayerEnglishTraditional") },
              { value: "modern" as PrayerEnglish, label: t("settings.prayerEnglishModern") },
            ]}
            onChange={pickPrayerEnglish}
            label={t("settings.prayerEnglish")}
          />
        </Row>
      </Section>
    </>
  );
  const calendar = (
    <>
      <Section id="calendar" title={t("settings.calendar")}>
        {/* The reader's own Church, whose calendar the next row then follows (docs/plans/jurisdictions.md). */}
        <ChurchRow />
        <Row icon={<Calendar size={18} />} label={t("ui.calendarReckoning")}>
          <Track
            value={calStyle}
            options={[
              { value: "new" as CalendarStyleDefault, label: t("calendar.styleNew") },
              { value: "old" as CalendarStyleDefault, label: t("calendar.reckoning.old") },
            ]}
            onChange={pickCalStyle}
            label={t("ui.calendarReckoning")}
          />
        </Row>
        {/* The patron saint, whose name day the reckoning above decides (note 17). */}
        <PatronRow />
      </Section>
    </>
  );
  const motion = <MotionSection />;
  const language = (
    <>
      {/* The picker names the language itself, in its own words, so the row
          has its globe and the picker and no second "Language". */}
      <Section id="language" title={t("settings.language")}>
        <div className="set-row">
          <div className="set-lab">
            <Plate>
              <GlobeGlyph />
            </Plate>
            <LanguagePicker />
          </div>
        </div>
      </Section>
    </>
  );
  const discord = <DiscordSection />;
  const data = <DataSection signedIn={signedIn} />;
  // What is kept on this phone, its size and Remove (1.9), and the home screen widget: the apps only.
  const storage = (
    <>
      <StorageSection />
      <WidgetSection />
    </>
  );
  const about = <AboutSection developer={reader.known && isDeveloperEmail(reader.email ?? "")} />;

  if (part) return { account, space, prayers, calendar, language, data, storage, about }[part];
  return (
    <>
      {testers}
      {reading}
      {motion}
      {discord}
      <PartRows />
    </>
  );
}

/**
 * Up once the screen has been drawn as the device holds it. The choices here
 * are read from the device after the page is put together, so on a page
 * loaded whole a choice can change under the first frame; their motion waits
 * for this, a whole frame later, and the screen opens still (app/globals.css,
 * "Settings: lit panels").
 */
function useLive(): boolean {
  const [live, setLive] = useState(false);
  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setLive(true));
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return live;
}

export function SettingsClient({ part }: { part?: SettingsPart }) {
  const { t } = useTranslate();
  const live = useLive();
  const router = useRouter();
  // An address that named a section of the one long page (a letter's /settings#calendar, a search row of 2.0)
  // opens that section's page now. Reading and the testers' group are still here.
  useEffect(() => {
    if (part) return;
    const to = partOfHash(window.location.hash);
    if (to) router.replace(settingsPartHref(to));
  }, [part, router]);
  // What this device keeps is the apps' alone: on the website its page leads back to Settings. Asked of the
  // device itself, not of the hook, whose first answer while the page wakes is the server's (never native).
  useEffect(() => {
    if (part === "storage" && !isNativeClient()) router.replace("/settings");
  }, [part, router]);
  // ReadingModePages and the font and size rows read ReaderPrefs, which is
  // provided per route rather than globally.
  return (
    <ReaderPrefsProvider>
      <PageNamed.Provider value={part ? t(PART_TITLE[part]) : null}>
        <div className="set-root" data-live={live ? "" : undefined} data-settings-page={part ?? "settings"}>
          <Body part={part} />
        </div>
      </PageNamed.Provider>
    </ReaderPrefsProvider>
  );
}

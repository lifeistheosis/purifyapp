"use client";

// The settings screen, whole (2.3; his notes 10 and 11: "settings page full redesign", "some pages are unnecessary for
// an extra page").
//
// Nothing here that needs no account sits behind a sign-in, and what needs one is a door to its own screen, so there is
// one of each (the owner, 2026-10-13: "there is technically 3 sections that all have similar names. profile, settings,
// account ... if you have to delete sections and add them into one then do that").
//
// The order is the reader's own, from what they came for most often:
//
//   (no name)      the account or Sign in, Notifications, Your space, Language
//   Reading        the look, Candlelight's two switches; then the verse, its size and its face, and the Greek
//   Prayers        the English a reader prays in
//   The calendar   the Church, the reckoning, the patron saint
//   On this device the downloads, Export your library, the clicks, the widget, animations
//   Purify         Privacy, Support Purify, What's new, Purify 2026 Wrapped once it is open, About, the Discord
//   Testers mode   admins alone (the server says who: app/api/admin/whoami)
//
// Every setting of one or two choices is here and is one tap. A page of its own is for what fills one: Your account,
// Your space, Downloads (lib/settings/parts.ts), and every look (/settings/reading-mode).
//
// It is made of the one design's pieces (./LitPanel.tsx). lib/nav/__tests__/oneSettings.test.ts holds the list and the
// You tab's; lib/settings/__tests__/litPanels.test.ts holds how it is drawn.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { cn } from "@/lib/cn";
import { useMyPicture } from "@/lib/profile/myPicture";

import { PlusMark } from "@/components/billing/PlusMark";
import { CommunityAvatar } from "@/components/community/CommunityAvatar";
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
import { HaloedHead } from "@/components/ui/icons/HaloedHead";
import { Info } from "@/components/ui/icons/Info";
import { Discord } from "@/components/ui/icons/Discord";
import { Download } from "@/components/ui/icons/Download";
import { Lampada } from "@/components/ui/icons/Lampada";
import { Lock } from "@/components/ui/icons/Lock";
import { Plus } from "@/components/ui/icons/Plus";
import { Play } from "@/components/ui/icons/Play";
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
import { WrappedName } from "@/components/wrapped/WrappedName";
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
import { useNotificationsLine } from "@/lib/notifications/line";
import { useDaysAlone } from "@/lib/notifications/withoutAccount";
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
import { todayKey } from "@/lib/rhythm/dayKey";
import { isOpen } from "@/lib/wrapped/dates";

import { FirstFocus, useOnboardedAgain } from "./FirstFocus";
import { ButtonRow, LinkRow, PageNamed, Row, Section, Switch, Track } from "./LitPanel";
import { PART_TITLE, partOfHash, settingsPartHref, type SettingsPart } from "@/lib/settings/parts";
import { ChurchRow } from "./ChurchRow";
import { LanguageRow } from "./LanguageRow";
import { PatronRow } from "./PatronRow";
import { StorageSection } from "./StorageSection";
import { ReaderSizeRow } from "./ReaderSize";
import { ReadingModePages } from "./ReadingModePages";
import { AlphaGlyph, FacesGlyph } from "./glyphs";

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

/** The reader's own picture, as every other place draws them (lib/profile/myPicture.ts); their letter until they have one. */
function MyFace({ name }: { name: string }) {
  const me = useMyPicture();
  return <CommunityAvatar name={name} url={me.state === "in" ? me.picture : null} size={40} />;
}

/**
 * The first group of Settings: who is signed in, and the doors a reader opens Settings for. Signed out it is Sign in,
 * with the accounts still kept on this device over it. Language is among them, by its globe, where a reader who cannot
 * read the page finds it.
 */
function FirstSection({ reader }: { reader: Reader }) {
  const { t } = useTranslate();
  const notifications = useNotificationsLine();
  // With no account, what the phone says by itself is there all the same (lib/notifications/withoutAccount.ts).
  const daysAlone = useDaysAlone();
  const signedIn = reader.known && reader.email !== null;
  return (
    <Section id="you">
      {signedIn ? (
        <LinkRow href={settingsPartHref("account")} icon={<MyFace name={reader.name} />} label={reader.name} description={t("settings.account")} />
      ) : reader.known ? (
        <SignedOutRows />
      ) : (
        // The page as the server drew it, for the moment before the device says who is here: the room of the row.
        <div aria-hidden className="h-16" />
      )}
      {signedIn || daysAlone ? (
        <LinkRow
          href="/account/notifications"
          icon={<Bell size={20} />}
          label={t("settings.notifications")}
          description={daysAlone ? t("discover.tile.calendarBlurb") : notifications}
        />
      ) : null}
      <LinkRow href={settingsPartHref("space")} icon={<Compass size={20} strokeWidth={1.7} />} label={t("settings.space")} description={t("settings.spaceHint")} />
      <LanguageRow />
    </Section>
  );
}

/** Signed out: the accounts still kept on this device, and Sign in. */
function SignedOutRows() {
  const { t } = useTranslate();
  return (
    <>
      <AccountRows current={null} />
      <LinkRow href="/signin?next=/settings" icon={<User size={20} strokeWidth={1.7} />} label={t("common.signIn")} />
    </>
  );
}

/** Your account, on its page: the accounts of this device, then the account's own screens, then the way out. */
function AccountSection({ reader }: { reader: Reader }) {
  const { t } = useTranslate();
  const tier = usePremiumTier();
  const holds = tier === "plus" || tier === "pro";
  if (!reader.known) return null;
  if (reader.email === null) {
    return (
      <Section id="account" title={t("settings.account")}>
        <SignedOutRows />
      </Section>
    );
  }
  return (
    <>
      <Section id="account" title={t("settings.account")}>
        <AccountRows current={{ id: reader.id, name: reader.name, email: reader.email }} />
      </Section>
      <Section>
        <LinkRow href="/account/profile" icon={<User size={20} strokeWidth={1.7} />} label={t("account.tabs.profile")} />
        <LinkRow href="/account/security" icon={<Lock size={20} />} label={t("account.tabs.security")} />
        {/* A reader who holds Plus or Pro: their plan, the door the phone's bar held as a pill until 2.1
            (docs/plans/v2.1/topbar-revamp/). The computer's menu under their picture holds the same. */}
        {holds ? <LinkRow href="/plan" icon={<PlusCheck size={20} />} label={t(tier === "pro" ? "nav.proActivated" : "nav.plusActivated")} /> : null}
        <SupporterMarkRow />
      </Section>
    </>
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
          icon={<MyFace name={current.name} />}
          label={current.name}
          description={current.email}
          control={
            <span role="img" aria-label={t("settings.accountInUse")} className="inline-flex">
              <Check size={20} className="text-ink" />
            </span>
          }
        />
      ) : null}
      {others.map((a) => (
        <ButtonRow
          key={a.id}
          icon={<CommunityAvatar name={a.name} url={null} size={40} />}
          label={a.name}
          description={a.email}
          disabled={busy}
          onClick={() => void open(a)}
        />
      ))}
      {current ? <LinkRow href={addAccountHref()} icon={<span className="grid w-[40px] place-items-center"><Plus size={20} /></span>} label={t("settings.addAccount")} /> : null}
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
      icon={<Cross size={20} />}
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
      icon={<Lampada size={20} />}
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
      icon={<Calendar size={20} />}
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

/** About Purify itself. These four closed the You tab's list. On a phone this
 *  is where giving lives: the lamp that stood in each tab's bar went in 1.7
 *  (the owner: it "does nothing useful there"); its row wears the lit candle.
 *  And the Discord, which What's new offered in a small post of its own until
 *  2.1 (round 12, 8, his yes of 2026-12-20). */
/** Purify's Discord, as the About page and the footer link it. */
const DISCORD_INVITE = "https://discord.gg/VzBYYUsNJ6";

function AboutSection({ developer }: { developer: boolean }) {
  const { t } = useTranslate();
  // From July 1, 2027, by the reader's own day (N85; lib/wrapped/dates.ts).
  const wrapped = useSyncExternalStore(noSubscribe, () => isOpen(todayKey()), () => false);
  return (
    <Section id="about" title={t("settings.eyebrow")}>
      {/* No second line under these: each name says what it opens. */}
      <LinkRow href="/privacy" icon={<Shield size={20} />} label={t("footer.privacy")} />
      <LinkRow href="/support" icon={<Lampada size={20} />} label={t("nav.supportPurify")} />
      <LinkRow href="/whats-new" icon={<TimelineList size={20} />} label={t("nav.whatsNew")} />
      {wrapped ? <LinkRow href="/wrapped" icon={<Play size={20} />} label={<WrappedName />} /> : null}
      <LinkRow href="/about" icon={<Info size={20} />} label={t("nav.about")} />
      <LinkRow href={DISCORD_INVITE} external icon={<Discord size={20} />} label={t("settings.joinDiscord")} />
      {developer ? <LinkRow href="/account/developer" icon={<Bolt size={20} strokeWidth={1.7} />} label={t("ui.developer")} /> : null}
    </Section>
  );
}

/** The last rows of the account's page: out of it, and out of Purify. */
function SignOutSection() {
  const { t } = useTranslate();
  return (
    <Section>
      <Link href="/signout" data-sign-out="" className="ui-row">
        <span className="ui-words">{t("common.signOut")}</span>
      </Link>
      <Link href="/account/data#danger" className="ui-row">
        <span className="ui-words text-red">{t("account.deleteAccount")}</span>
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
        icon={<HaloedHead size={20} />}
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
        <Row icon={<Wheat size={20} strokeWidth={1.35} />} label={t("settings.fasting")} sub={t(`onboard.fasting.${fasting}Sub`)}>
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
      <Row rowRef={focusRow} icon={<Compass size={20} strokeWidth={1.7} />} label={t("settings.focus")}>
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
      <Row icon={<Church size={20} />} label={t("testers.from")}>
        <Track
          value={background}
          options={ALL_BACKGROUNDS.map((b) => ({ value: b, label: t(`onboard.background.${b}`) }))}
          onChange={(b) => testAs({ background: b })}
          label={t("testers.from")}
          cols={3}
        />
      </Row>
      <Row icon={<HaloedHead size={20} />} label={t("settings.level")}>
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
        <Row key={test.id} icon={<Sliders size={20} />} label={t("testers.version")} sub={test.asks}>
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
        icon={<User size={20} strokeWidth={1.7} />}
        label={t("testers.signedOut")}
        description={signedOut ? t("testers.signedOutOn") : t("testers.signedOutHint")}
        onClick={() => {
          testSignedOut(!signedOut);
          setSignedOut(!signedOut);
        }}
      />
      <ButtonRow
        icon={<ArrowUpLeft size={20} className="rtl:-scale-x-100" />}
        label={t("testers.firstOpen")}
        onClick={() => {
          testFirstOpen();
          router.push("/");
        }}
      />
      <ButtonRow
        icon={<User size={20} strokeWidth={1.7} />}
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

function MotionRow() {
  const { t } = useTranslate();
  const reduced = useReducedMotion();
  const visible = useSyncExternalStore(subscribeReducedMotion, motionRowVisible, () => false);
  if (!visible) return null;
  return (
    <Row
      icon={<Wind size={20} />}
      label={t("settings.animations")}
      control={<Switch on={!reduced} onChange={(on) => setMotionPreference(on ? "on" : "off")} label={t("settings.animations")} />}
    />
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
      icon={<Vibrate size={20} />}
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
function WidgetRow() {
  const { t } = useTranslate();
  const platform = useWidgetPlatform();
  const [open, setOpen] = useState(false);
  if (!platform) return null;
  return (
    <div>
      <ButtonRow icon={<Sun size={20} />} label={t("settings.widgetRow")} description={t("settings.widgetHint")} opens expanded={open} onClick={() => setOpen(true)} />
      <WidgetTipSheet open={open} onClose={() => setOpen(false)} platform={platform} />
    </div>
  );
}

/**
 * What is this device's own: what is downloaded to it (the apps), what a reader takes away from it, and how it
 * moves. Export writes what the device holds, so it needs no account.
 */
function DeviceSection() {
  const { t } = useTranslate();
  const native = useIsNative();
  return (
    <Section id="device" title={t("settings.storage")}>
      {native ? <LinkRow href={settingsPartHref("storage")} icon={<Download size={20} />} label={t(PART_TITLE.storage)} description={t("settings.storageHint")} /> : null}
      <LinkRow href="/account/export" icon={<Share size={20} />} label={t("settings.export")} description={t("settings.exportHint")} />
      <WidgetRow />
      <ClicksRow />
      <MotionRow />
    </Section>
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

  if (part === "account")
    return (
      <>
        <AccountSection reader={reader} />
        {signedIn ? <SignOutSection /> : null}
      </>
    );
  if (part === "space") return <SpaceSection />;
  // What is kept on this phone, its size and Remove (1.9): the apps only.
  if (part === "storage") return <StorageSection />;
  return (
    <>
      <FirstSection reader={reader} />
      <Section id="reading" title={t("settings.reading")}>
        {/* Its head is the way to every look (1.9, ./ReadingModeGallery.tsx), and says which one is on. */}
        <Row icon={<Book size={20} />} label={t("ui.readingMode")} description={modeName} href="/settings/reading-mode/">
          <ReadingModePages />
        </Row>
        <VespersRow />
        <CandleSeasonRow />
      </Section>
      <Section id="text" under>
        <ReaderSizeRow />
        <Row icon={<FacesGlyph />} label={t("ui.readerFont")}>
          <Track
            faces
            value={font}
            options={FACES.map((f) => ({
              value: f,
              label: faceNames[f],
              // Each face drawn in itself, its name under it; the letters
              // left to right in every language, as the glyphs are.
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
      </Section>
      {/* The English a reader prays in (2.1, his word of 2026-12-12: "add it in
          the settings of the prayers"): the traditional text, or its modern
          English where a rule has one (lib/prayers/modern.ts). It had a page of
          its own until his note 11. */}
      <Section id="prayers" title={t("nav.prayers")}>
        <Row icon={<PrayingHands size={20} />} label={t("settings.prayerEnglish")} tour="/settings/prayers" description={t("settings.prayerEnglishHint")}>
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
      <Section id="calendar" title={t("settings.calendar")}>
        {/* The reader's own Church, whose calendar the next row then follows (docs/plans/jurisdictions.md). */}
        <ChurchRow />
        <Row icon={<Calendar size={20} />} label={t("ui.calendarReckoning")}>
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
        <PatronRow signedIn={signedIn} />
      </Section>
      <DeviceSection />
      <DiscordSection />
      <AboutSection developer={reader.known && isDeveloperEmail(reader.email ?? "")} />
      <TestersSection signedIn={signedIn} />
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

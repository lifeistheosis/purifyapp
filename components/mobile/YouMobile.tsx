"use client";

// The You tab: the reader's own screen.
//
// Rebuilt for 1.8 on the owner's word of 2026-10-17: "when you click on you,
// I want the you revamp in terms of like how the verses, paragraphs,
// bookmarks, and notes are ... it just doesn't feel that useful ... I feel
// like the retention is low in terms of those sections ... make the routes
// better, make the design better, give some sections more usefulness."
//
// And its sections redrawn on his note 71 of build 86 (2026-10-31): "now I
// want you to revamp this screens sections". His photo showed one box after
// another at the same weight, the Plus pill and a Purify Premium row going to
// the same place, three names for one subscription (Plus, Premium, Pro), and
// Learn by heart and Share as two loose pills. His pick was A of r3-25, "A,
// the ladder, then the day" (Homebase/boards/purify-master/variants/
// r3-25-you.html), and refinements 3 (one name, Plus) and 4 (the rope for
// the red flame), which he accepted with it.
//
// What is here, top to bottom, each part at its own weight:
//
//   1. The Ladder of Divine Ascent under the clear bar, fading into the page
//      as Prayers' Pantocrator does, and the reader standing on it: their
//      picture, their name, their patron saint and their badges, the whole of
//      it the way to their profile; signed out, Sign in where the name stands
//      (../you/YouHero, ../you/YouIdentity).
//   2. The life kept, one piece on the page: the prayer rope from Today and
//      under its knots one quiet line of what this week held
//      (../you/LifeKept); with no day kept yet, nothing (2.1, his yes of
//      2026-12-14: no "Start your streak").
//   3. Your Vault, one card: the arch of their days with the newest thing
//      they have in it, and everything else behind it (N86,
//      ../usersVault/VaultDoor).
//   4. Where you left off: one card, the newest place large with its
//      cover and how far in, the two after it small (../you/PickUpCard).
//   5. A verse you kept, on one flat ground, with Learn by heart
//      and Share as one bar at its foot (../you/KeptVerse).
//   6. What you have kept, as a shelf of covers with their counts, See all
//      with the total (../you/KeptShelf).
//   7. The catechisms seen through, in one quiet line.
//   8. The reader's own rows, the lightest thing on the page: the journal,
//      the Florilegium, and ONE door to Settings, which holds the account and
//      everything else once. See the note at the list below.
//
// Each part is drawn only when there is something in it. Round 3 of the
// fifteen screens (build 98 note 11) holds that to the end: fresh eyes found
// that "after a strong picture, a new reader meets three empty things in a
// row: '0 days' again, the same card as on Today, then 'What will you learn?'
// and 'Bookmark a verse to keep it here'". So a new reader meets the picture
// with Sign in, the door to their Vault, and the rows; the verse to learn and
// the shelf come once there is somewhere left off or something kept.
//
// The subscription is named once on this screen, by the pill in the bar,
// which is its one door: the "Purify Premium" row is gone (refinement 3).

import { useCallback, useLayoutEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { MobileShell } from "./MobileShell";
import { MobileHeader } from "./MobileHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { PlusLock } from "@/components/billing/PlusMark";
import { Seal } from "@/components/ui/icons/Seal";
import { KeptShelf } from "@/components/you/KeptShelf";
import { KeptVerse } from "@/components/you/KeptVerse";
import { LifeKept } from "@/components/you/LifeKept";
import { PickUpCard, usePickUp } from "@/components/you/PickUpCard";
import { YouHero } from "@/components/you/YouHero";
import { YouRows, type YouRow } from "@/components/you/YouRows";
import type { YouWho } from "@/components/you/YouIdentity";
import { useCompletedCollections } from "@/lib/catechism/useCollectionProgress";
import { useCompletionCount } from "@/lib/catechism/useCompletionCount";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { usePlusFeatures } from "@/lib/entitlements/usePlusFeatures";
import { usePremiumTier } from "@/lib/entitlements/usePremiumTier";
import { eikonBoxEnabled } from "@/lib/eikonBox/flags";
import { localBookNames } from "@/lib/bible/books";
import { useJournal } from "@/lib/bible/journal";
import { useBookmarks } from "@/lib/bookmarks";
import { useJournalRecords } from "@/lib/journal/entries";
import { journalFeed } from "@/lib/journal/feed";
import { readerName } from "@/lib/profile/readerName";
import { useLearning } from "@/lib/remember/useLearning";
import { useLearnSheets } from "@/components/learn/LearnSheets";
import { todayKey } from "@/lib/rhythm/dayKey";
import { inFilter, savedFeed } from "@/lib/saved/feed";
import { useSavedHighlights } from "@/lib/saved/highlights";
import { useSavedPassages, useSavedWords } from "@/lib/saved/passages";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { resolveUser } from "@/lib/supabase/resolveUser";
import { VaultDoor } from "@/components/usersVault/VaultDoor";
import { verseOf } from "@/components/saved/SavedRow";
import { verseForDay } from "@/lib/you/you";

/**
 * Who is signed in on this device, read the way Settings reads it: the
 * session the device holds, before the first paint, with no request and no
 * lock; else resolveUser for the rarer cases. "Could not find out" is shown
 * as signed out, which offers Sign in and loses nothing. Until 1.8 this tab
 * asked the network (getUser) every time it opened, and drew a loading
 * screen while it waited.
 *
 * Arriving from another screen of the app, a reader with a session is known
 * as the tab is first drawn, not a frame after (1.9, build 98 note 11): there
 * is no server render to disagree with then, and the reader's picture coming
 * back from Profile has the place it left to land in, in the frame the tab
 * arrives (lib/ui/routeMotion.ts, carryBack). Hydrating a page the server
 * drew, it is adopted before the first paint, as it always was.
 */
const noSubscribe = () => () => {};

function useReader(): YouWho {
  // False on the server and on the hydrating render, true on every other.
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  const [reader, setReader] = useState<YouWho>(() => {
    const local = hydrated ? readLocalSessionUser() : null;
    return local ? { state: "in", id: local.id, name: readerName(local) } : { state: "unknown" };
  });
  useLayoutEffect(() => {
    const local = readLocalSessionUser();
    if (local) {
      /* eslint-disable-next-line react-hooks/set-state-in-effect -- the
         session lives in the device's own storage, which a server render does
         not have: it is adopted after mount, before the first paint. */
      setReader({ state: "in", id: local.id, name: readerName(local) });
      return;
    }
    // No session kept on the device: signed out, from the first frame, as
    // the shop's signed pages say it (lib/shop/signedOutAtOnce.ts). Until
    // now the screen waited for resolveUser, and its outline under the bar
    // (the 178 and 230px boxes below) stood for a frame or two and was gone:
    // with motion reduced, /account/ flashed a box 330 by 30px, 3 of 4 runs
    // (Updates 90). The ask still runs, and a signed-in answer stands.
    setReader({ state: "out" });
    let cancelled = false;
    resolveUser().then((auth) => {
      if (cancelled) return;
      setReader(auth.state === "signed-in" ? { state: "in", id: auth.user.id, name: readerName(auth.user) } : { state: "out" });
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return reader;
}

export function YouMobile() {
  const { t, tn } = useTranslate();
  const reader = useReader();

  // What the reader has kept and written, read off the device once for the
  // whole screen: every part below draws from the same lists, so a count on
  // one cover is the count on the screen it opens.
  const { bookmarks } = useBookmarks();
  const highlights = useSavedHighlights();
  const passages = useSavedPassages();
  const marked = useSavedWords();
  const notes = useJournal();
  const records = useJournalRecords();
  const feed = useMemo(() => savedFeed(bookmarks, highlights, passages, marked), [bookmarks, highlights, passages, marked]);
  const journal = useMemo(() => journalFeed(notes, records), [notes, records]);

  const books = useMemo(() => localBookNames(t), [t]);
  const verseLabel = useCallback(
    (book: string, chapter: number, verse: number) => `${books[book] ?? t(`bible.books.${book}`)} ${chapter}:${verse}`,
    [books, t],
  );
  const [today] = useState(() => todayKey());
  const verseToday = useMemo(() => {
    const item = verseForDay(
      feed.filter((i) => inFilter(i, "verses")),
      today,
    );
    const v = item ? verseOf(item) : null;
    return v ? { ...v, reference: verseLabel(v.book, v.chapter, v.verse) } : null;
  }, [feed, today, verseLabel]);

  // Where the reader left off, and whether there is a verse to learn: with
  // neither, neither card is drawn, nor the shelf's line on how to keep a
  // verse. The invitation at the Ladder's foot is the one empty thing.
  const pickUp = usePickUp();
  const { chosen } = useLearning();
  const nothingYet = pickUp.length === 0 && !chosen && !verseToday;
  // Learn by heart with nothing chosen and no kept verse to offer is a row among the reader's own, which opens
  // the sheet that chooses, where it was a large card holding only its way in (2.1, round 12 item 19, his yes of
  // 2026-12-20). With a verse to show, the card shows it, as before (components/you/KeptVerse.tsx).
  const learnRow = !chosen && !verseToday;
  const learn = useLearnSheets();

  const tier = usePremiumTier();
  // Without Plus (known, not guessed: null while the answer loads draws no mark).
  const plusLocked = usePlusFeatures() === false;
  const catechisms = useCompletionCount();
  const completed = useCompletedCollections();

  // The reader's own rows, and ONE door to everything else: Settings.
  //
  // This list was eleven rows under the heading "Account": Account and
  // security, Purify Premium, Diptychs, Export your library, Settings,
  // Privacy, Support Purify, What's new, About, Developer, Sign out. Three of
  // them led into each other. "Account and security" opened a dashboard of
  // four tabs (Profile, Security, Data, Sessions); "Settings" ended in an
  // "Account" group that linked back into those tabs; and "Export your
  // library" was a row here, a row there, and a card on the Data tab. The
  // owner, of this list on his own phone, 2026-10-13: "there is technically 3
  // sections that all have similar names. profile, settings, account. like it
  // needs to be even more simplified. if you have to delete sections and add
  // them into one then do that".
  //
  // So there are two names. You is the reader's: who they are, their streak,
  // what they have kept, and the rows below, each a thing of theirs. Settings
  // (components/settings/SettingsClient.tsx) is everything else, once: the
  // account first, then how the app reads, then data, then about Purify, then
  // Sign out. The reader's own name at the top opens their Profile, the one
  // account screen that is about who they are, and signed out Sign in stands
  // there in its place (1.8, note 71; it was this list's first row). The
  // subscription's door is the pill in the bar alone: the Purify Premium row
  // that led to the same place went with note 71 (refinement 3).
  // lib/nav/__tests__/oneSettings.test.ts holds both lists.
  const settings: YouRow[] = [];

  // The Pro perk, first among the reader's own rows, so it reads as a
  // membership benefit rather than a stray link. Hidden entirely for
  // everyone else: an unclaimable row is worse than no row.
  if (eikonBoxEnabled() && tier === "pro") {
    settings.push({
      label: t("ui.claimYourEikonBox"),
      href: "/account/eikon-box",
      hint: t("ui.thisMonthsBoxAndWhere"),
    });
  }

  // What the reader writes and what they gather, always here, written in or
  // not (build 93 note 9, the owner: "Ensure the journal and anything related
  // to that specific journal UI, like the florigelium, ensure it's all
  // available to be chosen on the settings page"; the arbiter's word: these
  // two rows on You, and the same two in Settings). Until then the journal's
  // one door on You was its cover on the shelf, drawn only once something was
  // written, and the Florilegium had none. Gathering is Plus's, so without
  // Plus its row wears the mark's padlock alone, as the verse card above does
  // (KeptVerse): the subscription is named once on this screen, by the pill in
  // the bar. The page it opens shows that reader what is theirs
  // (components/florilegium/FlorilegiumGate.tsx).
  // Your books first (2.0, the reader's review of 2026-12-03: "There must be a 'library' section where I
  // can read from where I left off"): every book of the Fathers begun, each where it was left
  // (app/(app)/reading/books). Reading's Continue reading is its other way in, its See all.
  if (learnRow) settings.push({ label: t("you.verse.learn"), hint: t("you.verse.learnRow"), onSelect: learn.change });
  settings.push({
    label: t("reading.books.title"),
    href: "/reading/books",
    hint: t("reading.books.hint"),
  });
  settings.push(
    {
      label: t("journal.title"),
      href: "/journal",
      hint: t("you.journalHint"),
    },
    {
      label: t("community.yourFlorilegium"),
      href: "/florilegium",
      hint: t("study.florilegium.lead"),
      mark: plusLocked ? (
        <span data-you-row-plus="" className="inline-flex shrink-0 items-center text-quiet">
          <PlusLock size={13} />
          <span className="sr-only">{t("plus.badge")}</span>
        </span>
      ) : undefined,
    },
  );

  settings.push(
    // Your rule and Prayer campaigns stood here until 2.0 (his word, 2026-11-29:
    // "Remove Your Rule button and incorporate the names into the prayer section",
    // and "Remove Prayer Campaigns button"): the names a reader carries are said on
    // Prayers' own door to their rule (components/prayers/NamesYouCarry.tsx), and the
    // campaigns they pray stand on Pray together.
    // The one door, closing the list. Its mark stood in this screen's bar
    // too until 1.7, when every tab took the same bar (MobileHeader): the
    // owner wanted the same things on the right of it on all five.
    {
      label: t("settings.title"),
      href: "/settings",
      // Light mode leads the hint because it is the thing readers go looking
      // for and could not find: the palette lived behind a toolbar pill inside
      // the Bible reader, and this list is where a phone reader looks first.
      hint: t("ui.lightModeReadingTheCalendar"),
    },
  );

  // The Ladder and the life kept come at once: neither waits on who is here.
  // The reader's name stands on the picture once the device has said, before
  // the first paint when a session is on the device; until then its place is
  // kept, so nothing under it moves.
  const hero = (
    <YouHero who={reader}>
      {/* For everyone: a reader keeps a streak on this device before they
          ever sign in. With no day kept yet, nothing. */}
      <LifeKept feed={feed} journal={journal} />
    </YouHero>
  );

  // The rest waits for the same moment, and the screen's own parts are read
  // off the device in it, so they arrive together rather than one by one.
  if (reader.state === "unknown") {
    return (
      <MobileShell header={<MobileHeader titleKey="nav.you" streak={false} />} hero={hero}>
        {/* The Vault, the card, the verse, the shelf, and the rows. */}
        <Skeleton weight="mid" rounded="rounded-[22px]" className="h-[150px] w-full" />
        <Skeleton weight="mid" rounded="rounded-[22px]" className="mt-6 h-[178px] w-full" />
        <Skeleton weight="mid" rounded="rounded-[24px]" className="mt-6 h-[230px] w-full" />
        <div className="mt-6">
          <Skeleton weight="faint" className="h-3 w-28" />
          <Skeleton weight="faint" rounded="rounded-2xl" className="mt-2.5 h-[130px] w-full" />
        </div>
        <Skeleton weight="faint" rounded="rounded-[18px]" className="mt-6 h-[124px] w-full" />
      </MobileShell>
    );
  }

  return (
    <MobileShell header={<MobileHeader titleKey="nav.you" streak={false} />} hero={hero}>
      {/* Everything they have earned, read and kept, behind one door (N86). It stands for a new reader too: it is a place. */}
      <VaultDoor className="mb-6" />
      <PickUpCard rows={pickUp} />

      {/* What the reader is learning by heart: the one they chose, else the day's kept verse, else the way in
          (build 93 note 11), which waits until there is somewhere left off (round 3). */}
      <KeptVerse className="mt-6 first:mt-0" verse={verseToday} />

      <KeptShelf className="mt-6 first:mt-0" feed={feed} journal={journal} verseLabel={verseLabel} quiet={nothingYet} />

      {/* One quiet line, and only once there is something to say. No streak,
          no "today", no count of what was not done. */}
      {catechisms > 0 && (
        <p data-you-catechisms="" className="mt-5 flex items-center gap-[9px] px-1 font-serif text-detail leading-snug text-quiet">
          <Seal size={17} className="shrink-0 text-quiet" />
          {tn("catechism.accountCount", catechisms)}
        </p>
      )}
      {/* And the collections seen through, one line each, for everyone. The
          only place a completion is shown outside the collections page. */}
      {completed.length > 0 && (
        <ul className={catechisms > 0 ? "mt-1 flex flex-col gap-0.5 px-1" : "mt-5 flex flex-col gap-0.5 px-1"}>
          {completed.map((c) => (
            <li key={c.slug} className="font-serif text-detail text-quiet">
              <Link href="/catechism/collections" className="inline-flex min-h-11 items-center hover:text-ink transition-colors [transition-duration:var(--duration-fast)] motion-reduce:transition-none pointer-fine:min-h-0">
                {t("catechism.collections.completedLine", { name: c.name })}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {/* No heading over the list. It said "Account" to a signed-in reader
          and "Settings" to everyone else, over rows that were neither: one
          more name for this screen. The supporter mark's switch that sat
          under it is the account's, and is in Settings with the account. */}
      <div className="mt-6 first:mt-0" data-you-rows="">
        <YouRows items={settings} />
      </div>
      {/* Drawn whatever the row: choosing a verse there makes it the chosen one, so the row goes, and the practise
          sheet that follows the choice opens here all the same. */}
      {learn.sheets}
    </MobileShell>
  );
}

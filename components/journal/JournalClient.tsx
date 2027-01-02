"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react";

import { useUpgradeModal } from "@/components/billing/UpgradeModal";
import { ClosedBook } from "@/components/ui/icons/ClosedBook";
import { Flower } from "@/components/ui/icons/Flower";
import { cn } from "@/lib/cn";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { BeginFrom, useWaitingQuestions, type Beginning } from "@/components/journal/BeginFrom";
import { FromThisDay } from "@/components/journal/FromThisDay";
import { JournalFeed } from "@/components/journal/JournalFeed";
import { JournalPrompts } from "@/components/journal/JournalPrompts";
import { TodayPage } from "@/components/journal/TodayPage";
import { useSourceLabel } from "@/components/journal/useSourceLabel";
import { WriteButton } from "@/components/journal/WriteButton";
import { UndoBar } from "@/components/ui/UndoBar";
import { readVerseAnnotation, writeVerseAnnotation } from "@/lib/bible/annotations";
import { fromThisDay, useJournal, type JournalEntry } from "@/lib/bible/journal";
import { useFlorilegia } from "@/lib/florilegium/florilegium";
import { usePlusFeatures } from "@/lib/entitlements/usePlusFeatures";
import { dateLocale } from "@/lib/i18n/deviceDates";
import {
  clearDraft,
  dismissPlanDay,
  readDraft,
  readRecords,
  removeRecord,
  restoreRecord,
  useJournalRecords,
  writeDraft,
  type JournalDraft,
  type JournalRecord,
} from "@/lib/journal/entries";
import { takeJournalPage } from "@/lib/journal/gatheringActions";
import { gatheringOf } from "@/lib/journal/gatherings";
import { holdAtTop, justKept, keptSeen } from "@/lib/journal/justDone";
import { draftWaits, keepWaiting, openKeeping } from "@/lib/journal/keepDraft";
import { WRITE_HREF, writeHrefFor } from "@/lib/journal/openWriting";
import { parsePage } from "@/lib/journal/page";
import { takeJournalOpen } from "@/lib/journal/quoteInJournal";
import { journalFeed, noteKey, type JournalItem, type PlanQuestion } from "@/lib/journal/feed";
import { useIsNative } from "@/lib/platform/native";
import { printPart } from "@/lib/ui/printPart";
import { useUndo } from "@/lib/ui/useUndo";
import { useMounted } from "@/lib/useMounted";

const BLANK: JournalDraft = { kind: "reflection", body: "" };

// On the server there is no page to place, and useLayoutEffect only warns.
const useArrivalEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * The journal (1.7, the owner's note 23: "the journal feels thin and not made
 * for phones. Needs a lot of work"; drawn new for N13 of the update notes).
 *
 * Its own entries (lib/journal/entries.ts) and the notes written on verses
 * (lib/bible/journal.ts), in one list by day. What was written begins on the
 * first screen: over it stand today, in a few lines beside whom the day is of
 * (components/journal/TodayPage.tsx), and the one way to write. A day is a
 * leaf with its saint (components/journal/DayLeaf.tsx). A reading plan's
 * question and what was written on this day of an earlier month come after the
 * first leaf; what there is to write about, on the page with nothing on it
 * yet (components/journal/BeginFrom.tsx), which an empty journal shows too.
 *
 * Everyone's, from 1.9 (his word of 2026-11-08: "let's make the free version
 * just a journal, right, for you"; docs/1.9-build/JOURNAL.md). Writing, the
 * days, today's page and every entry are free. What Plus adds is shown, never
 * hidden: From this day and the journal's search carry the Plus mark and open
 * the upgrade sheet named for the journal. Printing stays free, as the
 * library's export does: what a reader wrote is theirs to keep.
 */
export function JournalClient() {
  const { t, tn, locale } = useTranslate();
  const router = useRouter();
  const native = useIsNative();
  const mounted = useMounted();
  const locked = usePlusFeatures() === false;
  const upgrade = useUpgradeModal();
  const notes = useJournal();
  const records = useJournalRecords();
  const { entry, offer, undo } = useUndo();

  const items = useMemo(() => journalFeed(notes, records), [notes, records]);
  // Plus: the notebooks the pages name (lib/journal/page.ts). A notebook is
  // the pages that name it, so there is no list of them to keep in step.
  const notebooks = useMemo(() => {
    const names = new Set<string>();
    for (const r of records) {
      if (r.deletedAt) continue;
      const name = parsePage(r.body).notebook;
      if (name) names.add(name);
    }
    return [...names].sort((a, b) => a.localeCompare(b));
  }, [records]);
  // The reader's gatherings (1.9, build 93 note 19): a notebook that bears a
  // gathering's name is that gathering's (lib/journal/gatherings.ts), and the
  // list says so and leads to it.
  const { florilegia } = useFlorilegia();
  const gatherings = useMemo(() => florilegia.map((f) => ({ id: f.id, name: f.title, lines: f.items.length })), [florilegia]);
  const { sourceLabel, bookName } = useSourceLabel();

  const waiting = useWaitingQuestions();
  const [now] = useState(() => new Date());
  // The notebook the list shows: chosen by its chip, or at the side on a computer.
  const [book, setBook] = useState<string | null>(null);
  const rail = notebooks.length > 0;
  const remembered = useMemo(() => fromThisDay(notes, now).slice(0, 2), [notes, now]);

  // ── Writing ──────────────────────────────────────────────────────────
  const [waitingDraft, setWaitingDraft] = useState(false);
  useEffect(() => {
    const kept = readDraft();
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- the kept
       draft is on the device, read after the first paint. */
    setWaitingDraft(!!kept && draftWaits(kept));
  }, []);

  // What waits is kept before anything else opens, and the same page goes on
  // (lib/journal/waiting.ts). Until 2026-11-11 the page opened here took the
  // waiting one's place: half a thought, closed, was lost to the next entry
  // tapped (the journal's fact 17).
  const lay = useCallback((next: JournalDraft) => {
    const page = openKeeping(next);
    writeDraft(page);
  }, []);
  // The page is written on a page of its own (1.9, Fable round 3): it is
  // written into the kept draft, which that page reads, and the journal goes
  // there. `over`: the journal was only passed through on the way (a quote
  // laid from a prayer, a gathering's page), so the writing page takes its
  // place and the way back leads to where the reader was.
  const begin = useCallback(
    (next: JournalDraft, over = false) => {
      lay(next);
      if (over) router.replace(WRITE_HREF);
      else router.push(WRITE_HREF);
    },
    [lay, router],
  );

  // Write goes on with the page that waits, or with a question put to the
  // reader and not yet answered; with neither, a new page.
  const write = () => {
    const kept = readDraft();
    begin(kept && (draftWaits(kept) || (!kept.editing && kept.prompt)) ? kept : BLANK);
  };
  const beginFrom = (from: Beginning) => begin({ kind: from.source?.type === "plan-day" ? "question" : "reflection", body: "", prompt: from.prompt, source: from.source });

  // A quote just laid on the page being written (Quote in journal, from a
  // held paragraph or a verse's Study; lib/journal/quoteInJournal.ts): the
  // journal opens on that page.
  useEffect(() => {
    if (!mounted || !takeJournalOpen()) return;
    const kept = readDraft();
    if (!kept) return;
    begin(kept, true);
  }, [mounted, begin]);

  const openRecord = useCallback(
    (r: JournalRecord, over = false) => begin({ kind: r.kind, body: r.body, prompt: r.prompt, source: r.source, editing: r.id }, over),
    [begin],
  );

  // One of a gathering's pages, asked for from the gathering (components/
  // florilegium/GatheringPages.tsx): the journal opens on it.
  useEffect(() => {
    if (!mounted) return;
    const id = takeJournalPage();
    const asked = id ? readRecords().find((r) => r.id === id && !r.deletedAt) : undefined;
    if (asked) openRecord(asked, true);
  }, [mounted, openRecord]);

  const answer = (q: PlanQuestion) => {
    if (waiting) beginFrom({ prompt: { key: q.key, text: q.text }, source: waiting.source });
  };

  // A page in the list is a link to the page it is written on, so its cover
  // goes with it (lib/ui/routeMotion.ts). An entry is asked for by its id; a
  // verse's note is laid first, since it is kept on its verse and has none.
  const hrefOf = (item: JournalItem) => (item.record ? writeHrefFor(item.record.id) : WRITE_HREF);
  const layNote = (n: JournalEntry) =>
    lay({
      kind: "reflection",
      body: n.note,
      source: { type: "verse", book: n.book, chapter: n.chapter, verse: n.verse, label: `${bookName(n.book)} ${n.chapter}:${n.verse}` },
      editing: noteKey(n.book, n.chapter, n.verse),
    });
  const openItem = (item: JournalItem) => {
    if (item.note) layNote(item.note);
  };

  // ── The page just kept (lib/journal/justDone.ts) ─────────────────────
  const [kept] = useState(() => (mounted ? justKept() : null));
  useArrivalEffect(() => {
    keptSeen();
    if (kept?.isNew) return holdAtTop();
    // Once, as the journal opens.
  }, []);

  // ── Taking away, with Undo ───────────────────────────────────────────
  const remove = (item: JournalItem) => {
    // The page taken away is the one that waits with changes: they are kept on
    // it first, so Undo brings back what was written, and nothing waits on a
    // page that is gone. Until 2026-11-11 Continue writing then opened it, and
    // Done put the words on the removed entry, where no one saw them again.
    const waiting = readDraft();
    const itemKey = item.note ? noteKey(item.note.book, item.note.chapter, item.note.verse) : item.record?.id;
    if (waiting?.editing && waiting.editing === itemKey) {
      keepWaiting(waiting);
      clearDraft();
      setWaitingDraft(false);
    }
    if (item.note) {
      const n = item.note;
      const before = readVerseAnnotation(n.book, n.chapter, n.verse);
      // The note goes; a highlight on the verse stays.
      writeVerseAnnotation(n.book, n.chapter, n.verse, { ...before, note: undefined, noteAt: undefined, at: undefined });
      offer({ label: t("journal.deleted"), restore: () => writeVerseAnnotation(n.book, n.chapter, n.verse, { ...before, at: undefined }) });
      return;
    }
    if (item.record) {
      const id = item.record.id;
      removeRecord(id);
      offer({ label: t("journal.deleted"), restore: () => restoreRecord(id) });
    }
  };

  // How many, and since when: "14 entries · since October 4". With nothing
  // written, what the journal is for.
  const line = useMemo(() => {
    if (!mounted) return null;
    if (items.length === 0) return t("journal.lede");
    const count = tn("journalNew.entries", items.length);
    const first = items.reduce<string | null>((was, i) => (i.at && (!was || i.at < was) ? i.at : was), null);
    if (!first || items.length === 1) return count;
    try {
      const at = new Date(first);
      const since = new Intl.DateTimeFormat(dateLocale(locale), { month: "long", day: "numeric", ...(at.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }) }).format(at);
      return at.toDateString() === now.toDateString() ? count : `${count} · ${t("journalNew.since", { date: since })}`;
    } catch {
      return count;
    }
  }, [mounted, items, t, tn, locale, now]);

  const between =
    waiting || remembered.length > 0 ? (
      <>
        {waiting ? <JournalPrompts question={waiting.questions[0]} dayLabel={waiting.label} onAnswer={answer} onNotNow={() => dismissPlanDay(waiting.planId, waiting.day)} /> : null}
        {remembered.length > 0 ? <FromThisDay notes={remembered} bookName={bookName} onLocked={locked ? () => upgrade.open("journal") : undefined} onOpen={layNote} /> : null}
      </>
    ) : null;

  return (
    <>
      {/* From a tablet's width the day, Write and the notebooks stand at the
          side, in reach as the list goes by; on a phone they come first. They
          are held there only where the screen is high enough to show them
          whole: on a phone on its side they go by with the page. */}
      <div className="md:grid md:grid-cols-[280px_minmax(0,1fr)] md:items-start md:gap-8 lg:grid-cols-[304px_minmax(0,1fr)] lg:gap-12">
        <div className="below-topbar md:top-[72px] md:-mt-5 md:pt-5 [@media(min-width:768px)_and_(min-height:600px)]:sticky">
          {/* While they are held, the top bar stays over them (lib/ui/scrollAway.ts). */}
          <span aria-hidden data-under-bar="" className="hidden [@media(min-width:768px)_and_(min-height:600px)]:block" />
          <TodayPage line={line}>
            <WriteButton onClick={write} draft={waitingDraft} hidden={!!entry} />
          </TodayPage>
          {mounted && rail ? <NotebookRail notebooks={notebooks} gatherings={gatherings} chosen={book} onChoose={setBook} /> : null}
        </div>
        <div className="min-w-0 pt-5 md:pt-0">
          {!mounted ? (
            <div className="min-h-[50vh]" />
          ) : items.length === 0 ? (
            <div data-journal-empty="" className="pb-5 pt-3 md:pt-0">
              <BeginFrom opens onBegin={beginFrom} />
              <p className="ui-line mt-4">{t("journal.emptyLine")}</p>
            </div>
          ) : (
            <div className="pb-5">
              <JournalFeed
                items={items}
                hrefOf={hrefOf}
                onOpen={openItem}
                onRemove={remove}
                sourceLabel={sourceLabel}
                onSearchLocked={locked ? () => upgrade.open("journal") : undefined}
                notebooks={notebooks}
                gatherings={gatherings}
                notebook={book}
                onNotebook={setBook}
                railShown={rail}
                kept={kept?.key ?? null}
                between={between}
              />
              {/* 1.9 (s4-09, "a reader's journal is theirs"): on the website, the
                  browser's own print, whose dialog saves a PDF; the page prints
                  its entries alone (lib/ui/printPart.ts). The
                  apps' WebView cannot print: there the journal leaves with
                  Export your library, through the share sheet. */}
              {!native ? (
                <button type="button" onClick={printPart} className="ui-quiet mt-6">
                  {t("journal.print")}
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>
      <UndoBar entry={entry} onUndo={undo} />
    </>
  );
}

/**
 * Plus: the notebooks at the side of the journal, where the screen has the
 * room (1.9, JOURNAL.md, "notebooks at the side"). All, then each notebook
 * the pages name; the one shown stands on a step of ground. A notebook that
 * is a gathering's wears the Florilegium's flower (build 93 note 19).
 */
function NotebookRail({
  notebooks,
  gatherings,
  chosen,
  onChoose,
}: {
  notebooks: readonly string[];
  /** The reader's gatherings: a notebook that bears one's name wears the flower. */
  gatherings: readonly { name: string }[];
  chosen: string | null;
  onChoose: (notebook: string | null) => void;
}) {
  const { t } = useTranslate();
  const row = (on: boolean) => cn("ui-row", on && "font-semibold");
  return (
    <nav aria-label={t("journal.notebooks")} data-journal-rail="" className="mt-8 hidden [@media(min-width:768px)_and_(min-height:700px)]:block">
      <p className="ui-heading">{t("journal.notebooks")}</p>
      <ul className="mt-2">
        <li>
          <button type="button" aria-pressed={!chosen} data-active={!chosen || undefined} onClick={() => onChoose(null)} className={row(!chosen)}>
            <span className="ui-words">{t("common.all")}</span>
          </button>
        </li>
        {notebooks.map((n) => (
          <li key={n}>
            <button type="button" aria-pressed={chosen === n} data-active={chosen === n || undefined} onClick={() => onChoose(chosen === n ? null : n)} className={row(chosen === n)}>
              {gatheringOf(n, gatherings) ? <Flower size={20} /> : <ClosedBook size={20} />}
              <span className="ui-words">
                <bdi>{n}</bdi>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

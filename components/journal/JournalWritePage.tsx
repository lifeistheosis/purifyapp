"use client";

// Writing in the journal, as a page of its own (1.9, Fable round 3; build 97
// note 2, the owner on 2026-11-14: "journal is still messy in terms of UI ...
// rather than a pop up window for the journal game you give it its own
// simplified optimized UI?"; build 98 note 4: "I wanted this system and
// design revamped").
//
// It was a sheet as tall as the screen (components/journal/JournalComposer.tsx)
// with Close and Done in its head, a second Done in each tray, a toolbar of
// four tools at its foot and a tray opening on top of them. Now:
//
//   the head     the way back at the start, the day in the middle as the
//                small line, and ONE Done at the end, the page's only filled
//                button. Back keeps what is written as the page that waits
//                (lib/journal/waiting.ts), as Close did; Done keeps the entry.
//                The day is the page's own: a kept page says when it was
//                written (N13 of the update notes), and not today.
//   the page     one calm surface on the page's own ground: what the page is
//                about, with the face of who wrote it
//                (components/journal/AboutCard.tsx); the kind as the house's
//                track; the title, with the page's cover whole beside it when
//                one is chosen (components/journal/PageCover.tsx); and the
//                words, as fields with no box and no ring.
//   to begin     while nothing is on the page, what there is to write about
//                stands under the words: today's readings, the verses marked
//                today, a reading plan's questions, a question for the day
//                (components/journal/BeginFrom.tsx). It goes with the first
//                letter, or as one of them is taken.
//   one control  a round button with the plus at the foot's start side. It
//                opens the page's one sheet (components/journal/WriteSheet.tsx).
//                With the keyboard up it stands alone just above the keys
//                (app/globals.css, .journal-add): nothing else rides the
//                keyboard, and nothing appears or goes as it comes. The page
//                only scrolls, and it keeps room at its foot as tall as the
//                control and its gap (.journal-write-room), so the last line
//                written scrolls clear of it.
//
// A page for writing only: it holds the screen as Community's page for making
// a post does (components/community/write/WriteLayer.tsx, lib/ui/overlay.ts), so
// the tab bar and the floating pills step aside while it is open, with the
// keyboard up or down, and come back as the reader leaves.
//
// The page being written is the journal's kept draft (lib/journal/entries.ts,
// purify:journal.draft): whatever opens this page writes it first
// (lib/journal/openWriting.ts), and the page reads it on the device, so it is
// one static page in the apps' export. A kept page may also be asked for by
// its id (?entry=, or lib/journal/gatheringActions.ts). It is looked at in the
// first frame, so the page arrives whole and its cover lands in its place;
// what waited is kept right after (openPage).
//
// A verse's note opened from the journal's list is words alone here too, as
// it is kept on its verse: no kind, no title, no control.

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { AboutCard } from "@/components/journal/AboutCard";
import { BeginFrom, type Beginning } from "@/components/journal/BeginFrom";
import { KIND_KEY } from "@/components/journal/kindKey";
import { PageBlocks } from "@/components/journal/PageBlocks";
import { SharedPageLine, useJournalShare } from "@/components/journal/SharePageButton";
import { usePage } from "@/components/journal/usePage";
import { useSourceLabel } from "@/components/journal/useSourceLabel";
import { WriteSheet, type WriteSheetView } from "@/components/journal/WriteSheet";
import { TOP_ICON, TOP_PLATE } from "@/components/nav/topPlate";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { Plus } from "@/components/ui/icons/Plus";
import { readVerseAnnotation } from "@/lib/bible/annotations";
import { cn } from "@/lib/cn";
import { usePlusFeatures } from "@/lib/entitlements/usePlusFeatures";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { clearDraft, JOURNAL_KINDS, MAX_BODY, readDraft, readRecords, removeRecord, useJournalRecords, writeDraft, type JournalDraft } from "@/lib/journal/entries";
import { askedJournalPage, takeJournalPage } from "@/lib/journal/gatheringActions";
import { sayKept } from "@/lib/journal/justDone";
import { draftWaits, keepDone, openKeeping, wouldOpen } from "@/lib/journal/keepDraft";
import { JOURNAL_HREF, openedFromVerse } from "@/lib/journal/openWriting";
import { pageIsEmpty, parsePage } from "@/lib/journal/page";
import { takeJournalOpen } from "@/lib/journal/quoteInJournal";
import { noteVerse } from "@/lib/journal/waiting";
import { goBack } from "@/lib/nav/goBack";
import { choiceColumns } from "@/lib/ui/choiceColumns";
import { movePage } from "@/lib/ui/inPageMove";
import { setOverlayOpen } from "@/lib/ui/overlay";
import { softTick } from "@/lib/ui/softTick";
import { useMounted } from "@/lib/useMounted";

const BLANK: JournalDraft = { kind: "reflection", body: "" };

// On the server there is no page to mark, and useLayoutEffect only warns.
const useHoldEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** The kept page asked for, by its id: from a gathering, or in the page's own address (`entry`). */
function pageAsked(entry: string | null): JournalDraft | null {
  const id = askedJournalPage() ?? entry;
  const asked = id ? readRecords().find((r) => r.id === id && !r.deletedAt) : undefined;
  return asked ? { kind: asked.kind, body: asked.body, prompt: asked.prompt, source: asked.source, editing: asked.id } : null;
}

/** The page to draw: the one asked for, else the one being written, else a new one. Only looked at. */
function lookAt(entry: string | null): JournalDraft {
  const asked = pageAsked(entry);
  return asked ? wouldOpen(asked) : (readDraft() ?? BLANK);
}

/** The same page, opened: what waits is kept before another page opens, and the same page goes on (lib/journal/waiting.ts). */
function openPage(entry: string | null): void {
  // The ask to open the journal on this page is answered here.
  takeJournalOpen();
  const asked = pageAsked(entry);
  takeJournalPage();
  writeDraft(asked ? openKeeping(asked) : (readDraft() ?? BLANK));
}

/** When a kept page, or a verse's note, was written. Null for a page not kept yet. */
function writtenOn(editing: string | undefined): string | null {
  if (!editing) return null;
  const at = noteVerse(editing);
  if (at) return readVerseAnnotation(at.book, at.chapter, at.verse).noteAt ?? null;
  return readRecords().find((r) => r.id === editing)?.createdAt ?? null;
}

export function JournalWritePage() {
  const mounted = useMounted();
  // The page holds the screen: the tab bar and the floating pills step aside
  // (lib/ui/overlay.ts), as they do for Community's page for making a post.
  // Said as the page is committed, so the bar is going as the page arrives.
  // The page itself scrolls, so nothing is locked.
  useHoldEffect(() => {
    setOverlayOpen(true);
    return () => setOverlayOpen(false);
  }, []);
  return mounted ? <Opened /> : <Head />;
}

function Opened() {
  // The address as the router has it. In the first frame of a page switched to inside the app the window's own is still the
  // page being left, and a page opened from its row in the journal came up with nothing on it.
  const search = useSearchParams();
  const [entry] = useState(() => search.get("entry"));
  const [first] = useState(() => lookAt(entry));
  useEffect(() => openPage(entry), [entry]);
  return <Writing first={first} fromVerse={openedFromVerse(search.toString())} />;
}

/** The page's head: the way back, the day it is of, and the one Done. */
function Head({ onBack, onDone, doneDisabled = true, written = null }: { onBack?: () => void; onDone?: () => void; doneDisabled?: boolean; /** When a kept page was written. */ written?: string | null }) {
  const { t, locale } = useTranslate();
  const router = useRouter();
  const day = (() => {
    try {
      const now = new Date();
      const of = written ? new Date(written) : now;
      const thisYear = of.getFullYear() === now.getFullYear();
      return new Intl.DateTimeFormat(dateLocale(locale), thisYear ? { weekday: "long", month: "long", day: "numeric" } : { month: "long", day: "numeric", year: "numeric" }).format(of);
    } catch {
      return "";
    }
  })();
  return (
    <div
      // The marker globals.css looks for to give a phone this bar alone, and
      // what stands at the top of the screen (lib/ui/readingPlace.ts).
      data-mobile-topbar
      data-screen-edge="top"
      data-journal-head=""
      className="journal-write-head topbar-safe sticky top-0 z-30 border-b border-line bg-page"
    >
      <div data-bar-part="" className="mx-auto grid h-12 max-w-[760px] grid-cols-[minmax(max-content,1fr)_minmax(0,auto)_minmax(max-content,1fr)] items-center gap-2 px-2">
        <button
          type="button"
          aria-label={t("nav.back")}
          data-journal-back=""
          onClick={onBack ?? (() => goBack(router, JOURNAL_HREF))}
          className={`${TOP_PLATE} tap-press justify-self-start text-ink`}
        >
          <ChevronLeft {...TOP_ICON} className="rtl:-scale-x-100" />
        </button>
        {/* The day, as the small line, in the middle of the bar whatever stands at its ends, and never over either: with the
            phone's larger letters it grows by a third at most, and takes two lines. */}
        <p
          suppressHydrationWarning
          data-journal-written={written ? "" : undefined}
          className="ui-caption text-balance text-center font-semibold"
          style={{ fontSize: "min(13px, 17px / var(--letters, 1))", lineHeight: 1.2 }}
        >
          {day}
        </p>
        <button
          type="button"
          onClick={onDone}
          disabled={doneDisabled}
          data-journal-done=""
          className="ui-quiet ui-small ui-on hit-44 me-1.5 justify-self-end"
        >
          {t("common.done")}
        </button>
      </div>
    </div>
  );
}

/** How long what there is to write about takes to go, once the first letter is written. */
const GOING_MS = 200;

/**
 * What there is to write about stands while nothing is on the page, and goes
 * softly at the first letter: for a moment it is still there, and going. One
 * of its rows taken, it is gone at once (`drop`), inside the page's own move.
 */
function useStanding(on: boolean): { standing: "here" | "going" | "gone"; drop: () => void } {
  const [held, setHeld] = useState(on);
  // Nothing on the page again: it stands again at once.
  if (on && !held) setHeld(true);
  useEffect(() => {
    if (on || !held) return;
    const id = window.setTimeout(() => setHeld(false), GOING_MS);
    return () => window.clearTimeout(id);
  }, [on, held]);
  return { standing: on ? "here" : held ? "going" : "gone", drop: () => setHeld(false) };
}

function Writing({ first, fromVerse }: { first: JournalDraft; /** Opened from its verse: it draws no Open back to it (lib/journal/openVerseNote.ts). */ fromVerse: boolean }) {
  const { t } = useTranslate();
  const router = useRouter();
  const locked = usePlusFeatures() === false;
  const { sourceLabel } = useSourceLabel();
  const records = useJournalRecords();
  // Plus: the notebooks the pages name (lib/journal/page.ts), to pick again.
  const notebooks = useMemo(() => {
    const names = new Set<string>();
    for (const r of records) {
      if (r.deletedAt) continue;
      const name = parsePage(r.body).notebook;
      if (name) names.add(name);
    }
    return [...names].sort((a, b) => a.localeCompare(b));
  }, [records]);

  const [draft, setDraft] = useState<JournalDraft>(first);
  const change = (next: JournalDraft) => {
    setDraft(next);
    writeDraft(next);
  };
  const isNote = draft.editing?.startsWith("note:") ?? false;
  const [written] = useState(() => writtenOn(first.editing));
  const editor = usePage(true, draft.body, (body) => change({ ...draft, body }));
  const empty = isNote ? draft.body.trim().length === 0 : pageIsEmpty(editor.page);
  // A saved page may be shared (step 3), and its sharing stopped; a verse's note and a page not yet kept may not.
  const shareable = !!draft.editing && !isNote && !empty;
  const share = useJournalShare(shareable && draft.editing ? draft.editing : null, draft.body, editor.page.title);

  const [sheet, setSheet] = useState<WriteSheetView | null>(null);

  // Left by the phone's own Back, or any other way that is not the head's:
  // a page with nothing new on it does not wait (lib/journal/waiting.ts).
  useEffect(
    () => () => {
      const kept = readDraft();
      if (kept && !draftWaits(kept)) clearDraft();
    },
    [],
  );

  // What waits is what is not kept yet. A kept entry opened to be read and
  // left as it was does not: Write begins a new page after it.
  const back = () => {
    if (!draftWaits(draft)) clearDraft();
    goBack(router, JOURNAL_HREF);
  };
  // Done's rules are lib/journal/waiting.ts (`keeping`).
  const done = () => {
    const k = keepDone(draft);
    clearDraft();
    if (draft.body.trim()) softTick();
    // The journal shows which page was kept (lib/journal/justDone.ts). A new one is the first in the list.
    if (k.do === "add") sayKept({ key: `rec:${readRecords()[0]?.id}`, isNew: true });
    else if (k.do === "update") sayKept({ key: `rec:${k.id}`, isNew: false });
    else if (k.do === "note" && k.note && draft.editing) sayKept({ key: draft.editing, isNew: false });
    goBack(router, JOURNAL_HREF);
  };
  /** A kept page taken away from its own page. The list does it with a swipe (components/journal/DayLeaf.tsx). */
  const remove = () => {
    clearDraft();
    if (draft.editing) removeRecord(draft.editing);
    goBack(router, JOURNAL_HREF);
  };

  // ── What it is about ─────────────────────────────────────────────────
  const about = useRef<HTMLDivElement>(null);
  const hasSubject = !!draft.source || !!draft.prompt;
  // A page with nothing on it, begun nowhere, and not one of a notebook's or a gathering's: those were opened with something in mind.
  const { standing, drop } = useStanding(!isNote && !draft.editing && !hasSubject && empty && !editor.page.notebook && !editor.page.cover);
  const beginFrom = (from: Beginning) =>
    movePage(() => {
      change({ ...draft, kind: from.source?.type === "plan-day" ? "question" : draft.kind, prompt: from.prompt, source: from.source });
      drop();
    });
  const letGo = () => movePage(() => change({ ...draft, prompt: undefined, source: undefined }), { grows: [about.current] });

  return (
    <>
      <Head onBack={back} onDone={done} doneDisabled={empty && !draft.editing} written={written} />
      <section data-journal-write="" className="journal-write-room min-h-[70vh] bg-page px-5 text-ink md:px-8" aria-label={t("journal.write")}>
        <div data-journal-composer="" className="mx-auto w-full max-w-[720px]">
          {shareable ? <SharedPageLine share={share} /> : null}
          {hasSubject ? (
            <div ref={about} className="pt-5">
              <AboutCard source={draft.source} prompt={draft.prompt?.text} sourceLabel={sourceLabel} openLink={!fromVerse} onRemove={draft.editing ? undefined : letGo} />
            </div>
          ) : null}

          {isNote ? null : (
            // The kind, as the house's track (.ui-choice): one small choice,
            // one form. A tap on one holds the cursor where it is, as the
            // page's control does: the keyboard stays up and the words keep
            // their place.
            <div role="radiogroup" aria-label={t("journal.kindLabel")} data-journal-kinds="" className="ui-choice mt-5 grid" style={{ gridTemplateColumns: choiceColumns(JOURNAL_KINDS.length, JOURNAL_KINDS.map((k) => t(KIND_KEY[k]))) }}>
              {JOURNAL_KINDS.map((k) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={draft.kind === k}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => change({ ...draft, kind: k })}
                  className="hit-44"
                  // The lit choice stands on its raised plate (::before), which
                  // checkMock cannot read as a ground (components/settings/LitPanel.tsx, Track).
                  data-mock-allow={draft.kind === k ? "contrast" : undefined}
                  data-mock-why={draft.kind === k ? "the lit choice on its raised plate (::before), 11:1 or more, measured" : undefined}
                >
                  {t(KIND_KEY[k])}
                </button>
              ))}
            </div>
          )}

          {isNote ? (
            <label className="mt-5 block">
              <span className="sr-only">{t("journal.composer.label")}</span>
              <textarea dir="auto"
                value={draft.body}
                maxLength={MAX_BODY}
                rows={6}
                onChange={(e) => change({ ...draft, body: e.target.value })}
                placeholder={t(draft.editing?.startsWith("note:words:") ? "saints.words.note" : "bible.notePlaceholder")}
                className="block min-h-[40vh] w-full resize-none bg-transparent font-serif text-body leading-[1.7] text-ink placeholder:text-quiet focus:outline-none"
              />
            </label>
          ) : (
            <PageBlocks editor={editor} placeholder={t("journal.composer.placeholder")} onPage short={standing !== "gone"} onProps={() => setSheet("notebook")} />
          )}

          {standing === "gone" ? null : (
            <div aria-hidden={standing === "going" || undefined} className={cn("mt-8 transition-opacity duration-200 ease-house", standing === "going" && "pointer-events-none opacity-0")}>
              <BeginFrom onBegin={beginFrom} />
            </div>
          )}
        </div>
      </section>

      {isNote ? null : (
        <>
          {/* The page's one control. It takes no cursor from the words, so
              the keyboard stays as it is; its place is app/globals.css
              (.journal-add): at the foot's start side over the safe area,
              and with the keyboard up alone just above the keys. */}
          <button
            type="button"
            data-journal-add=""
            aria-label={t("journal.page.tools")}
            aria-haspopup="dialog"
            aria-expanded={sheet !== null}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => setSheet("menu")}
            className="journal-add tap-press inline-flex h-11 w-11 items-center justify-center rounded-full bg-card text-ink shadow-float"
          >
            <Plus size={20} />
          </button>
          <WriteSheet open={sheet !== null} start={sheet ?? "menu"} onClose={() => setSheet(null)} editor={editor} notebooks={notebooks} locked={locked} share={shareable ? share : null} onRemove={draft.editing ? remove : undefined} />
        </>
      )}
    </>
  );
}

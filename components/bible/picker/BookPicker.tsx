"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";

import { Reference } from "@/components/bible/Reference";
import { TranslationList, useTranslationChoice } from "@/components/bible/TranslationList";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SearchField } from "@/components/search/SearchField";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Close } from "@/components/ui/icons/Close";
import { Book } from "@/components/ui/icons/Book";
import { Sheet } from "@/components/ui/Sheet";
import { loadBookFacts, useBookFacts } from "@/lib/bible/bookFacts";
import { bookIcon } from "@/lib/bible/bookIcon";
import { bibleCanon, getBook, localBookNames } from "@/lib/bible/books";
import { BOOKS_OPEN_EVENT, booksViewOf, configuredTranslations, type BooksView } from "@/lib/bible/booksSheet";
import { pickerHits, type PickerHit } from "@/lib/bible/pickerFind";
import { dayReadings, readingsOptionsFor } from "@/lib/calendar/orthodox";
import { useCalendarStyleDefault } from "@/lib/calendar/useCalendarStyleDefault";
import { useCourseOrder } from "@/lib/calendar/useChurch";
import { useTodayAtOnce } from "@/lib/calendar/useToday";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { coverName } from "@/lib/readAloud/covers";
import { flowItemOf, hrefOf, startReadingsFlow } from "@/lib/readings/flow";
import { placesIn } from "@/lib/readings/placesIn";
import { openSearch } from "@/lib/search/open";
import { useEscape } from "@/lib/ui/escape";
import { prefersReducedMotion } from "@/lib/ui/motion";
import { onPhoneLetters } from "@/lib/ui/phoneLetters";

import { BookList } from "./BookList";
import { BookPicture } from "./BookPicture";
import { ChapterPane } from "./ChapterPane";
import { Found } from "./Found";

import "./picker.css";

/** What the sheet shows: the books beside their chapters, what the field finds, or the versions. */
type View = "books" | "find" | "versions";

/**
 * The picker of a book and a chapter (note 4, his word: "i want the Bible book & chapter design revamped/remade"). The chapter's
 * title and the name on its pill open it.
 *
 * The book that is picked stands on top with its own icon, who wrote it beside it. Under it every book is on one side and its
 * chapters on the other, both always in sight: any chapter of the Bible is two taps away, and nothing opens, closes or jumps on the
 * way. Each side keeps its own scroll, and both begin at the reader's place.
 *
 * One field finds a book, a chapter or a verse as it is typed, and shows where the reader was before a word is. The version is beside
 * it, and turns this same sheet to the versions. At the foot, the day's readings. The plans and the journal that stood there are on
 * the Bible's own page, one Back away.
 */
export function BookPicker({
  open,
  onClose,
  currentSlug,
  currentChapter,
}: {
  open: boolean;
  onClose: () => void;
  currentSlug: string;
  currentChapter: number;
}) {
  const { t, tn } = useTranslate();
  const router = useRouter();
  const [picked, setPicked] = useState(currentSlug);
  const [view, setView] = useState<View>("books");
  const [typed, setTyped] = useState("");
  /** Whether the reader has picked another book since it opened: what is there as it opens does not move in. */
  const [moved, setMoved] = useState(false);
  /** The view this opening was asked for; the line under the chapter's title asks for the versions. */
  const [asked, setAsked] = useState<BooksView>("books");
  const [openedOn, setOpenedOn] = useState<BooksView>("books");
  /** Where there is room for one side alone: whether it is the books. */
  const [listShown, setListShown] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setPicked(currentSlug);
      setView(asked);
      setOpenedOn(asked);
      setAsked("books");
      setTyped("");
      setMoved(false);
      setListShown(false);
    }
  }
  useEffect(() => {
    const ask = (e: Event) => setAsked(booksViewOf(e));
    window.addEventListener(BOOKS_OPEN_EVENT, ask);
    return () => window.removeEventListener(BOOKS_OPEN_EVENT, ask);
  }, []);
  useEffect(() => {
    if (open) void loadBookFacts();
  }, [open]);

  const field = useRef<HTMLInputElement | null>(null);
  const lead = useRef<HTMLDivElement | null>(null);
  const stood = useRef<number | null>(null);
  const turn = (to: View) => {
    if (to === view) return;
    stood.current = lead.current?.getBoundingClientRect().top ?? null;
    setView(to);
  };
  // The field goes from its place under the book to the top of the sheet and back, and is the same field all the way.
  useLayoutEffect(() => {
    const from = stood.current;
    const row = lead.current;
    stood.current = null;
    if (from === null || !row || prefersReducedMotion()) return;
    const by = from - row.getBoundingClientRect().top;
    if (Math.abs(by) < 1) return;
    row.animate([{ transform: `translateY(${by}px)` }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }, [view]);

  const here = useMemo(() => ({ book: currentSlug, chapter: currentChapter }), [currentSlug, currentChapter]);
  const finding = view === "find";
  const hits = useMemo(() => (finding ? pickerHits(typed, picked, t, tn) : []), [finding, typed, picked, t, tn]);

  const leaveFind = () => {
    field.current?.blur();
    setTyped("");
    turn("books");
  };
  // The phone's Back and Escape close one thing: what was turned to, then the sheet.
  const turned = open && (finding || (view === "versions" && openedOn === "books"));
  const back = () => (finding ? leaveFind() : turn("books"));
  useAndroidBack(turned, back);
  useEscape(turned, back);

  const pick = (slug: string) => {
    if (slug !== picked) setMoved(true);
    setPicked(slug);
    setListShown(false);
  };
  const go = (href: string) => {
    onClose();
    // The chapter the reader is in: the sheet only goes.
    if (href === `/bible/${currentSlug}/${currentChapter}`) return;
    router.push(href);
  };
  const onHit = (hit: PickerHit) => {
    if (hit.href) return go(hit.href);
    if (hit.slug) pick(hit.slug);
    leaveFind();
  };
  const search = () => {
    const words = typed.trim();
    onClose();
    openSearch("bible", words);
  };

  const one = useLargeLetters();
  const name = t(`bible.books.${currentSlug}`);
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={getBook(currentSlug) ? `${name} ${currentChapter}` : t("bible.pickABook")}
      fill
      panelClassName="bp-panel"
      header={view === "books" ? <BookHead slug={picked} moved={moved} onClose={onClose} /> : view === "versions" ? <VersionsHead onBack={openedOn === "books" ? back : null} onClose={onClose} /> : <></>}
      lead={
        view === "versions" ? null : (
          <div ref={lead} className="bp-find">
            <SearchField
              value={typed}
              onChange={setTyped}
              onFocus={() => turn("find")}
              onSubmit={() => (hits[0] ? onHit(hits[0]) : typed.trim() ? search() : undefined)}
              placeholder={t("pickerNew.find")}
              label={t("bible.searchPlaceholder")}
              inputRef={field}
              className="bp-field"
            />
            {finding ? (
              <button type="button" onClick={leaveFind} className="bp-cancel">
                {t("common.cancel")}
              </button>
            ) : (
              <VersionButton book={currentSlug} onTurn={() => turn("versions")} />
            )}
          </div>
        )
      }
      foot={view === "books" ? <TodaysReadings onClose={onClose} /> : null}
      bodyClassName={view === "books" ? "bp-body" : undefined}
    >
      {view === "versions" ? (
        <Versions book={currentSlug} onChosen={() => (openedOn === "versions" ? onClose() : turn("books"))} />
      ) : finding ? (
        <Found typed={typed} hits={hits} here={here} onHit={onHit} onGo={go} onSearch={search} onMove={() => field.current?.blur()} />
      ) : (
        <div className="bp-sides" data-one={one ? (listShown ? "books" : "chapters") : undefined}>
          {!one || listShown ? <BookList picked={picked} onPick={pick} /> : null}
          {!one || !listShown ? <ChapterPane slug={picked} here={here} moved={moved} onGo={go} onAllBooks={one ? () => setListShown(true) : null} /> : null}
        </div>
      )}
    </Sheet>
  );
}

/** The picked book: its icon, its name, and who wrote it. English says it as the book's first chapter does; elsewhere the icon's own name. */
function BookHead({ slug, moved, onClose }: { slug: string; moved: boolean; onClose: () => void }) {
  const { t, locale } = useTranslate();
  const facts = useBookFacts();
  const name = t(`bible.books.${slug}`);
  const icon = bookIcon(slug);
  const by = (locale === "en" ? facts?.[slug]?.by : null) ?? (icon ? coverName(icon.cover, t) : null) ?? t(`bible.category.${groupOf(slug)}`);
  return (
    <div className="bp-head">
      <BeforeAndAfter slug={slug} />
      <div
        key={slug}
        className="bp-in bp-title"
        data-moved={moved || undefined}
        data-long={name.length > 17 || undefined}
        style={{ "--word": Math.max(...name.split(/\s+/).map((w) => w.length)) } as CSSProperties}
      >
        <h2>{name}</h2>
        <p>{by}</p>
      </div>
      <button type="button" aria-label={t("common.close")} onClick={onClose} className="ui-icon">
        <Close size={20} />
      </button>
    </div>
  );
}

/** The icon, the last one going out under it as the next comes in. */
function BeforeAndAfter({ slug }: { slug: string }) {
  const [shown, setShown] = useState<{ now: string; before: string | null }>({ now: slug, before: null });
  if (shown.now !== slug) setShown({ now: slug, before: shown.now });
  return (
    <span className="bp-icon">
      {shown.before ? <BookPicture key={`was-${shown.before}`} slug={shown.before} /> : null}
      <BookPicture key={shown.now} slug={shown.now} className={shown.before ? "bp-comes" : undefined} />
    </span>
  );
}

function groupOf(slug: string): string {
  for (const { categories } of bibleCanon()) {
    for (const group of categories) if (group.books.some((b) => b.slug === slug)) return group.label.toLowerCase().replace(/ /g, "-");
  }
  return "";
}

/** The version the chapter is read in, beside the field: a tap turns the sheet to all of them. */
function VersionButton({ book, onTurn }: { book: string; onTurn: () => void }) {
  const { t } = useTranslate();
  const { label } = useTranslationChoice(book, configuredTranslations());
  return (
    <button type="button" data-books-version="" aria-label={t("bible.switchTranslationCurrentAria", { name: label })} onClick={onTurn} className="ui-quiet bp-version">
      <span dir="auto">{label}</span>
      <ChevronDown size={16} aria-hidden />
    </button>
  );
}

function VersionsHead({ onBack, onClose }: { onBack: (() => void) | null; onClose: () => void }) {
  const { t } = useTranslate();
  return (
    <div className="bp-head bp-turned" data-back={onBack ? "" : undefined}>
      {onBack ? (
        <button type="button" aria-label={t("common.back")} onClick={onBack} className="ui-icon">
          <ChevronLeft size={22} className="rtl:-scale-x-100" />
        </button>
      ) : null}
      <h2 className="ui-heading">{t("bible.translationLabel")}</h2>
      <button type="button" aria-label={t("common.close")} onClick={onClose} className="ui-icon">
        <Close size={20} />
      </button>
    </div>
  );
}

/** The versions, in the rows of every place one is chosen, downloads with them. A choice keeps the reader's verse. */
function Versions({ book, onChosen }: { book: string; onChosen: () => void }) {
  const configured = configuredTranslations();
  const { testament, list, current, choose, shown, chooseBible } = useTranslationChoice(book, configured);
  const top = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (top.current?.parentElement) top.current.parentElement.scrollTop = 0;
  }, []);
  return (
    <div ref={top} data-books-versions="" className="bp-found">
      <TranslationList
        testament={testament}
        list={list}
        current={current}
        configured={configured}
        onChoose={(tr) => {
          onChosen();
          choose(tr);
        }}
        book={book}
        shown={shown}
        onChooseBible={(bible) => {
          onChosen();
          chooseBible(bible);
        }}
      />
    </div>
  );
}

/** The day's readings, at the sheet's foot: a tap opens the first at its verse and leads on through the others, as on Today. */
function TodaysReadings({ onClose }: { onClose: () => void }) {
  const { t } = useTranslate();
  const today = useTodayAtOnce();
  const [style] = useCalendarStyleDefault();
  const order = useCourseOrder();
  const walk = useMemo(() => {
    if (!today) return [];
    const day = dayReadings(today, readingsOptionsFor(style, order));
    return [...day.readings, ...day.ordinary, ...day.commemoration].map(flowItemOf);
  }, [today, style, order]);
  if (!walk.length) return null;
  const books = localBookNames(t);
  return (
    <div data-books-doors="" className="bp-foot">
      <Link
        href={hrefOf(walk[0])}
        onClick={() => {
          startReadingsFlow(walk);
          onClose();
        }}
        className="ui-row"
      >
        <Book size={22} aria-hidden />
        <span className="ui-words">
          {t("readingsFlow.startLabel")}
          <small>
            <Reference>{walk.flatMap((item) => placesIn(item, books)).join(" · ")}</Reference>
          </small>
        </span>
        <ChevronRight size={18} className="rtl:-scale-x-100" />
      </Link>
    </div>
  );
}

const lettersOf = () => (Number(document.documentElement.style.getPropertyValue("--letters")) || 1) >= 1.3;

/** A phone's letters at 130% and more: the two sides do not fit beside each other, and take turns (--letters, lib/ui/lettersPrepaint.ts). */
function useLargeLetters(): boolean {
  return useSyncExternalStore(onPhoneLetters, lettersOf, () => false);
}

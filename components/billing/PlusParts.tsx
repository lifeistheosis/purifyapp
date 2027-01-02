"use client";

// What a reader gets from Plus, each part shown and said plainly (the update notes' N72, his words: "a revamped purify plus
// paywall page"). Before, the parts stood one under another between hairlines, a long grey page under a picture that said
// nothing of them. Now they stand as a wall of tiles: the picture of each is the part itself, made from the app's own
// component or file for it, and under it its name and one short line.
//
//   Word study          John 1:1 in the Greek beside the English, the studied word marked
//   the reading modes   three looks' own pages, edge to edge
//   Cross-references    a verse of John 1 and the places it echoes, from the chapter's own file
//   the journal         three of the covers its picker offers
//   Listen offline      a saved recording's cover, and its check
//   Ambience            the sounds' photographs
//   Compare             Psalm 50:1 in the app's English and the Greek Church's text, each at its own place
//   the plans           the days of one, those read filled
//   Remember the verse  John 1:5 with its longer words left blank
//   the Florilegium     two Fathers' faces, as a gathering wears them
//   every device        a verse marked as a highlight marks it
//   history             the Thread's own map, and where one council went
//   the profile         the reader's own picture in a frame
//   the mark            the mark by the reader's name
//
// A tap opens the part: its tile grows into its own screen, working (components/billing/PlusTry.tsx). A picture is hidden
// from a screen reader; the name and the line are what it reads. What each picture shows is said, and held to the app's data,
// in lib/premium/plusParts.ts. The upgrade sheet (components/billing/UpgradeModal.tsx) shows the same tiles: opened by a lock,
// that lock's part stands first and wide, in the lock's own words, with what stays free beside it.

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { SupporterMark } from "@/components/community/SupporterMark";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { FeatureMark } from "@/components/premium/PremiumUI";
import { BIBLE_START_SIZE, FONT_CLASSES, useReaderPrefs } from "@/components/reader/ReaderPrefs";
import { LookTile } from "@/components/settings/ReadingModePages";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { Bookmark } from "@/components/ui/icons/Bookmark";
import { Check } from "@/components/ui/icons/Check";
import { getAmbienceTrack } from "@/lib/ambience/ambience";
import { loadInterlinear } from "@/lib/bible/chapterData";
import { unpackCrossRefs, type StoredCrossRefs } from "@/lib/bible/crossRefPack";
import { crossRefNumbers, type CrossRefItem } from "@/lib/bible/crossRefShape";
import { DOWNLOADABLE_BIBLES } from "@/lib/bible/downloads/catalog";
import { DEFAULT_HIGHLIGHT_COLOR, highlightVars } from "@/lib/bible/highlightColors";
import { cn } from "@/lib/cn";
import { useDesktopApp } from "@/lib/desktop/useDesktopApp";
import { textDir } from "@/lib/i18n/textDir";
import {
  PART_COMPARE,
  PART_COVERS,
  PART_FATHERS,
  PART_LINES,
  PART_MARKED,
  PART_MODES,
  PART_OFFLINE,
  PART_PLACES,
  PART_PLAN,
  PART_REFS,
  PART_SOUNDS,
  PART_WORD,
  tileSizes,
  type TileSize,
} from "@/lib/premium/plusParts";
import { plusRowsLedBy, rowLeads, rowsHere, type PlusRow } from "@/lib/premium/plusRows";
import { TRY_REMEMBER_VERSE, TRY_THREAD } from "@/lib/premium/plusTry";
import { TRY_COMPARE, TRY_COMPARE_BIBLES, TRY_COMPARE_ENGLISH } from "@/lib/premium/tryCompare";
import { DECORATIONS } from "@/lib/profile/cosmetics";
import { useMyPicture } from "@/lib/profile/myPicture";
import { READING_THEMES } from "@/lib/reader/readingModes";
import { stepWords } from "@/lib/remember/blanks";
import { johnVerse } from "@/lib/settings/preview";
import { useLargeLetters } from "@/lib/ui/largeLetters";
import { useRowsNow } from "@/lib/ui/useRowsNow";
import { familyOf } from "@/lib/ui/warmFaces";

/** The Greek in the Bible's Greek face, as the reader sets it. */
const GREEK = { fontFamily: "var(--font-greek), serif" } as const;

/** Where the journal's covers and the Fathers' icons are kept (public/saints/icons, carried in the apps). */
const ICONS_AT = "/saints/icons/";

/** The tiles the page draws as it opens: two screens of them. The rest come once it has opened (lib/ui/useRowsNow.ts). */
const AT_ONCE = 8;

/**
 * Every part of Plus. `onTry` opens one: its own screen for a moment, called from the tap itself with the tile that was
 * tapped, so the one can grow into the other. `hrefFor` makes the tiles doors instead, for a reader who has Plus.
 */
export function PlusParts({
  lead,
  onTry,
  hrefFor,
  onLeave,
  upTo,
  className,
}: {
  /** The lock the sheet was opened by: its part first, wide, in the lock's words. */
  lead?: string | null;
  onTry?: (id: string, tile: HTMLElement) => void;
  hrefFor?: (id: string) => string | undefined;
  /** Called as a door is opened (the sheet closes). */
  onLeave?: () => void;
  /** Draw only the first `upTo` tiles (the upgrade sheet as it rises, lib/premium/sheetParts.ts). */
  upTo?: number;
  className?: string;
}) {
  const { t } = useTranslate();
  const desktopApp = useDesktopApp();
  const large = useLargeLetters();
  const rows = rowsHere(plusRowsLedBy(lead), { desktopApp });
  const led = rowLeads(lead, { desktopApp });
  const sizes = tileSizes(rows.map((r) => r.id), led);
  const now = useRowsNow(rows.length, AT_ONCE);
  return (
    <ul className={cn("grid gap-3", !large && "grid-cols-2", className)} aria-label={t("plus.sheet.title")} data-plus-parts="">
      {rows.slice(0, Math.min(upTo ?? rows.length, now)).map((row, i) => (
        <PlusTile key={row.id} row={row} size={sizes[i]} led={led && i === 0} large={large} onTry={onTry} href={hrefFor?.(row.id)} onLeave={onLeave} />
      ))}
    </ul>
  );
}

/**
 * Two small tiles on one line share the height of their pictures, so their names stand level: the picture and the words are two
 * rows of the page's own grid (a subgrid). Where the browser has none (iOS 15), each tile is as tall as its own words ask.
 */
const LEVEL =
  "supports-[grid-template-rows:subgrid]:row-span-2 supports-[grid-template-rows:subgrid]:grid supports-[grid-template-rows:subgrid]:grid-rows-subgrid supports-[grid-template-rows:subgrid]:gap-y-0";
const PLAIN = cn("ui-card flex h-full w-full flex-col overflow-hidden p-0", LEVEL);
const TILE = cn("press-card text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink", PLAIN);

/** One part: its picture, its name and its line. The one a lock was for says what the lock has always said, and what stays free. */
function PlusTile({
  row,
  size,
  led,
  large,
  onTry,
  href,
  onLeave,
}: {
  row: PlusRow;
  size: TileSize;
  led: boolean;
  /** One to a line, whatever its size. */
  large: boolean;
  onTry?: (id: string, tile: HTMLElement) => void;
  href?: string;
  onLeave?: () => void;
}) {
  const { t } = useTranslate();
  const wide = size === "wide" || large;
  const tile = (
    <>
      <TilePicture id={row.id} wide={wide} low={led} />
      <span className={cn("flex flex-1 flex-col", wide ? "px-5 pb-5 pt-4" : "px-4 pb-4 pt-3")}>
        <span className={cn("block text-balance", wide ? "ui-heading" : "ui-text font-semibold leading-[1.25]")}>{led && row.title ? t(row.title) : t(row.name)}</span>
        <span className={cn("mt-1 block", wide ? "ui-line" : "ui-caption")}>{led ? t(row.body) : t(PART_LINES[row.id])}</span>
        {led && row.keep ? <span className="ui-caption mt-2 block">{t(row.keep)}</span> : null}
        {led && onTry ? <span className="ui-quiet ui-small mt-4 self-start bg-card">{t("plus.try.open")}</span> : null}
      </span>
    </>
  );
  return (
    <li data-plus-feature={row.id} data-plus-tile={size} data-lead={led ? "" : undefined} className={cn("min-w-0", LEVEL, size === "wide" && !large && "col-span-2")}>
      {href ? (
        <Link href={href} onClick={onLeave} data-plus-door={row.id} className={TILE}>
          {tile}
        </Link>
      ) : onTry ? (
        <button type="button" onClick={(e) => onTry(row.id, e.currentTarget)} data-plus-try-open={row.id} className={TILE}>
          {tile}
        </button>
      ) : (
        <div className={PLAIN}>{tile}</div>
      )}
    </li>
  );
}

type Picture = (is: { wide: boolean }) => ReactNode;

/** Each part's picture, by its row's id. */
const PICTURES: Readonly<Record<string, Picture>> = {
  "word-study": WordPicture,
  "reading-modes": LooksPicture,
  "cross-refs": RefsPicture,
  journal: CoversPicture,
  offline: SavedPicture,
  ambience: SoundsPicture,
  compare: ComparePicture,
  plans: PlanPicture,
  remember: RememberPicture,
  florilegium: FathersPicture,
  sync: MarkedPicture,
  "immersive-history": MapPicture,
  profile: FramePicture,
  "supporter-mark": MarkPicture,
  "discord-frames": DiscordPicture,
};

/** The ids drawn here: for the tests, which hold them to every row of the list. */
export const PART_PICTURE_IDS: readonly string[] = Object.keys(PICTURES);

/** A part's picture, over its name. Hidden from a screen reader, and never in the way of the tap. `low`: the part a lock was for, whose words and its Try have to stand in the sheet's first screen with it. */
function TilePicture({ id, wide, low = false }: { id: string; wide: boolean; low?: boolean }) {
  const Drawn = PICTURES[id];
  return (
    <span aria-hidden data-plus-specimen={id} className={cn("pointer-events-none relative flex flex-col overflow-hidden bg-fill", wide && !low ? "min-h-[172px]" : "min-h-[132px]")}>
      {Drawn ? <Drawn wide={wide} /> : null}
    </span>
  );
}

/**
 * A file the page shows a piece of, asked for once the page is up (app/bible-data, carried in the apps and read from the
 * page's own origin): undefined while it comes, null if it could not be read.
 */
function useFileOf<T>(load: () => Promise<T | null>): T | null | undefined {
  const [file, setFile] = useState<T | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    void load()
      .catch(() => null)
      .then((read) => {
        if (live) setFile(read);
      });
    return () => {
      live = false;
    };
    // The loaders below are fixed: one file, asked for once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return file;
}

const loadGreek = () => loadInterlinear(PART_WORD.book, PART_WORD.chapter);

/**
 * The Greek face is ready to draw these words in (true), or the wait for it is over (it never came: the words are drawn
 * in what there is). Until then the verse is held unseen in its room, so it is drawn once, where it stays, and not first
 * in the face's stand-in and then again a word further on (Gate 2.1-3, finding C).
 */
function useFaceFor(words: string): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!words) return;
    let live = true;
    const done = () => {
      if (live) setReady(true);
    };
    const fonts = typeof document === "undefined" ? undefined : document.fonts;
    // The face itself, not its stand-in: "Cardo Fallback" is a local() face (Times New Roman), absent on Android and
    // here, and asking for the whole list rejects at once with a network error, which would end the wait unwaited.
    const family = familyOf("--font-greek")?.split(",")[0]?.trim();
    if (!fonts?.load || !family) return done();
    try {
      void fonts.load(`22px ${family}`, words).then(done, done);
    } catch {
      // A font string the browser cannot read: the words are drawn in what there is.
      return done();
    }
    const enough = window.setTimeout(done, 1500);
    return () => {
      live = false;
      window.clearTimeout(enough);
    };
  }, [words]);
  return ready;
}

/** Word study: the verse in the Greek, the studied word marked, and the app's English under it. With no Greek to be had, the word alone. */
function WordPicture() {
  const { font } = useReaderPrefs(BIBLE_START_SIZE);
  const greek = useFileOf(loadGreek);
  const line = greek?.text[PART_WORD.verse] ?? "";
  const faceReady = useFaceFor(line);
  const word = greek?.tokens[PART_WORD.verse]?.find((token) => token.s === PART_WORD.strongs)?.w ?? null;
  const pieces = word ? line.split(word) : [line];
  return (
    <span className="flex flex-1 flex-col justify-center px-5 py-5">
      {/* The verse's room on a phone while the file and its face come, so nothing under it moves: three lines, the most
          John 1:1 takes at 360 to 434 wide, the verse in the middle of it (Gate 2.1-3, finding C). */}
      <span className="flex min-h-[4.5em] flex-col justify-center text-[22px] leading-[1.5] sm:min-h-[3em]">
        {greek === null ? (
          <span lang="grc" dir="ltr" style={GREEK} className="block text-[44px] leading-[1.2] text-ink">
            {PART_WORD.lemma}
          </span>
        ) : (
          <span lang="grc" dir="ltr" style={GREEK} className={cn("block text-ink", !faceReady && "invisible")}>
            {pieces.map((piece, i) => (
              <span key={i}>
                {i > 0 ? <span className="underline decoration-quiet decoration-2 underline-offset-[7px]">{word}</span> : null}
                {piece}
              </span>
            ))}
          </span>
        )}
      </span>
      <span lang="en" dir="ltr" className={cn("mt-3 block text-[15px] leading-[1.5] text-quiet", FONT_CLASSES[font])}>
        {johnVerse(PART_WORD.verse)}
      </span>
    </span>
  );
}

/** The reading modes: three looks Plus adds, each a page of its own in its own colors, edge to edge. */
function LooksPicture() {
  const { t } = useTranslate();
  const { font } = useReaderPrefs(BIBLE_START_SIZE);
  return (
    <span className="flex flex-1 items-stretch" style={{ "--look-h": "204px", "--look-type": "15px" } as CSSProperties}>
      {PART_MODES.map((id) => {
        const mode = READING_THEMES.find((m) => m.id === id);
        return (
          <span key={id} className="look min-w-0 [&>.look-tile]:h-full [&>.look-tile]:rounded-none! [&>.look-tile]:after:hidden" style={{ width: "auto", flex: "1 1 0" }}>
            <LookTile id={id} name={(mode?.labelKey ? t(mode.labelKey) : mode?.label) ?? ""} font={font} />
          </span>
        );
      })}
    </span>
  );
}

/** The chapter's references alone: the places, without the words of each, which are a file a book. */
const loadRefs = (): Promise<Record<number, CrossRefItem[]> | null> =>
  fetch(`/bible-data/crossrefs/${PART_REFS.book}/${PART_REFS.chapter}.json`)
    .then((r) => (r.ok ? (r.json() as Promise<StoredCrossRefs>) : null))
    .then((packed) => (packed ? unpackCrossRefs(packed, () => null) : null));

/** Cross-references: the places a verse echoes; where there is the room, the verse over them. */
function RefsPicture({ wide }: { wide: boolean }) {
  const { t } = useTranslate();
  const { font } = useReaderPrefs(BIBLE_START_SIZE);
  const refs = useFileOf(loadRefs);
  const places = refs?.[PART_REFS.verse]?.slice(0, PART_REFS.most) ?? [];
  const reference = `${t(`bible.books.${PART_REFS.book}`)} ${PART_REFS.chapter}:${PART_REFS.verse}`;
  return (
    <span className={cn("flex flex-1 flex-col justify-center py-4", wide ? "px-5" : "px-3.5 min-[390px]:px-4")}>
      <span className="ui-caption block">{reference}</span>
      {wide || (refs !== undefined && places.length === 0) ? (
        <span lang="en" dir="ltr" className={cn("mt-1 block text-[17px] leading-[1.45] text-ink", FONT_CLASSES[font])}>
          {johnVerse(PART_REFS.verse)}
        </span>
      ) : null}
      {/* The lines' room while the file comes. */}
      <span className={cn("mt-2 flex font-sans font-semibold leading-[1.35] text-ink", wide ? "min-h-[21px] flex-wrap gap-x-5 gap-y-1 text-[15px]" : "min-h-[69px] flex-col gap-1 text-[14px] empty:hidden min-[390px]:text-[15px]")}>
        {places.map((place, i) => (
          <span key={i} className="underline decoration-quiet decoration-1 underline-offset-4">
            {t(`bible.books.${place.book}`)} <span className="whitespace-nowrap">{crossRefNumbers(place)}</span>
          </span>
        ))}
      </span>
    </span>
  );
}

/** The journal: three of the covers a page of it may wear, side by side. */
function CoversPicture() {
  return (
    <span className="absolute inset-0 flex gap-[2px]">
      {PART_COVERS.map((file) => (
        <span key={file} className="relative min-w-0 flex-1 overflow-hidden bg-line">
          <ArrivingImage src={`${ICONS_AT}${file}`} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-[50%_22%]" />
        </span>
      ))}
    </span>
  );
}

/** Listen offline: a saved recording's cover, and the check it wears once it is kept. */
function SavedPicture() {
  return (
    <span className="absolute inset-0 flex">
      {PART_OFFLINE ? (
        <span className="relative min-w-0 flex-[2.2] overflow-hidden bg-line">
          <ArrivingImage src={PART_OFFLINE.cover} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        </span>
      ) : null}
      <span className="grid flex-1 place-items-center">
        <span className="ui-check size-9" data-on="">
          <Check size={20} strokeWidth={2.4} />
        </span>
      </span>
    </span>
  );
}

/** Ambience: the three sounds its line names, each in its painting, the rain large and the two others beside it. */
function SoundsPicture() {
  const [first, ...others] = PART_SOUNDS.flatMap((id) => getAmbienceTrack(id)?.picture ?? []);
  return (
    <span className="absolute inset-0 flex gap-[2px]" data-mock-allow="palette" data-mock-why="each painting's own color, under it until it is drawn">
      <span className="relative min-w-0 flex-[1.7] overflow-hidden" style={{ backgroundColor: first.ground }}>
        <ArrivingImage src={first.src} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
        {others.map((picture) => (
          <span key={picture.src} className="relative min-h-0 flex-1 overflow-hidden" style={{ backgroundColor: picture.ground }}>
            <ArrivingImage src={picture.src} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          </span>
        ))}
      </span>
    </span>
  );
}

/** Compare: one verse in the app's English and in the Greek Church's text, two pages side by side, each at the place its own numbering puts it. */
function ComparePicture() {
  const { t } = useTranslate();
  const { font } = useReaderPrefs(BIBLE_START_SIZE);
  const large = useLargeLetters();
  const bible = DOWNLOADABLE_BIBLES.find((b) => b.id === PART_COMPARE);
  const theirs = TRY_COMPARE_BIBLES.find((r) => r.bible === PART_COMPARE);
  if (!bible || !theirs) return null;
  return (
    // The line between the two pages is the gap between their grounds.
    <span className={cn("grid flex-1 gap-px bg-line", !large && "grid-cols-2")}>
      <span className="flex flex-col bg-fill px-4 py-5 ps-5">
        <span className="ui-caption block">{`${t(`bible.books.${TRY_COMPARE.book}`)} ${TRY_COMPARE.chapter}:${TRY_COMPARE.verse}`}</span>
        <span lang="en" dir="ltr" className={cn("mt-2 block text-[15px] leading-[1.5] text-ink", FONT_CLASSES[font])}>
          {TRY_COMPARE_ENGLISH}
        </span>
      </span>
      <span className="flex flex-col bg-fill px-4 py-5 pe-5">
        <span className="ui-caption block">{theirs.at}</span>
        <span lang={bible.textLang} dir={textDir(bible.textLang)} style={GREEK} className="mt-2 block text-[16px] leading-[1.5] text-ink">
          {theirs.words}
        </span>
      </span>
    </span>
  );
}

/** The plans: one of them by its name, and its days, those read filled. */
function PlanPicture({ wide }: { wide: boolean }) {
  const { t } = useTranslate();
  return (
    <span className={cn("flex flex-1 flex-col justify-center gap-3 py-4", wide ? "px-5" : "px-4")}>
      <span className="block font-sans text-[15px] font-semibold leading-[1.3] text-ink">{t(`plans.${PART_PLAN.id}.name`)}</span>
      <span className="grid w-full max-w-[200px] grid-cols-7 gap-[6px]">
        {Array.from({ length: PART_PLAN.days }, (_, i) => (
          <span key={i} className={cn("aspect-square rounded-full", i < PART_PLAN.read ? "bg-accent" : "shadow-[inset_0_0_0_1.5px_var(--quiet)]")} />
        ))}
      </span>
    </span>
  );
}

/** Remember the verse: the verse with its longer words left blank, as its card on Today leaves them. */
function RememberPicture({ wide }: { wide: boolean }) {
  const { font } = useReaderPrefs(BIBLE_START_SIZE);
  return (
    <span className={cn("flex flex-1 items-center py-4", wide ? "px-5" : "px-4")}>
      <span lang="en" dir="ltr" className={cn("block text-[16px] leading-[1.7] text-ink", FONT_CLASSES[font])}>
        {stepWords(johnVerse(TRY_REMEMBER_VERSE), 1).map((w, i) => (
          <span key={i}>
            {i ? " " : null}
            {w.lead}
            {w.blank ? <span className="rounded-[6px] bg-line px-1 text-transparent">{w.word}</span> : w.word}
            {w.tail}
          </span>
        ))}
      </span>
    </span>
  );
}

/** The Florilegium: two Fathers' faces side by side, as the cover of a gathering of their lines is. */
function FathersPicture() {
  return (
    <span className="absolute inset-0 flex gap-[2px]">
      {PART_FATHERS.map(({ file, point: [x, y] }) => (
        <span key={file} className="relative min-w-0 flex-1 overflow-hidden bg-line">
          <ArrivingImage
            src={`${ICONS_AT}${file}`}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full scale-[1.3] object-cover"
            style={{ objectPosition: `${x * 100}% ${y * 60}%`, transformOrigin: `${x * 100}% ${y * 80}%` }}
          />
        </span>
      ))}
    </span>
  );
}

/** Every device: a verse the reader marked, in the color a highlight begins with, and the bookmark at its side. */
function MarkedPicture({ wide }: { wide: boolean }) {
  const { font } = useReaderPrefs(BIBLE_START_SIZE);
  return (
    <span className={cn("flex flex-1 flex-col justify-center gap-2.5 py-4", wide ? "px-5" : "px-4")}>
      <span lang="en" dir="ltr" className={cn("block text-[16px] leading-[1.6] text-ink", FONT_CLASSES[font])}>
        <span data-hl-color={DEFAULT_HIGHLIGHT_COLOR} style={highlightVars(DEFAULT_HIGHLIGHT_COLOR) as CSSProperties} className="box-decoration-clone rounded-[6px] bg-[var(--hl-verse)]">
          {johnVerse(PART_MARKED.verse)}
        </span>
      </span>
      <Bookmark size={20} className="text-quiet" />
    </span>
  );
}

const loadLand = (): Promise<string | null> =>
  fetch("/history-land.json")
    .then((r) => (r.ok ? (r.json() as Promise<{ land?: string }>) : null))
    .then((d) => d?.land ?? null);

/** The piece of the history map the tile shows, in the map's own units: from Italy to Constantinople. */
const MAP = { x: 3226, y: 366, w: 408, h: 184 } as const;
/** A point on a screen, in the map's units, at the width of a phone's tile. */
const UNIT = MAP.w / 391;

/** History: the Thread's own map, and where one council went, the last of its places marked as the map marks where the reader stands. */
function MapPicture() {
  const land = useFileOf(loadLand);
  const places = PART_PLACES.map((name) => TRY_THREAD.steps.map((s) => s.place).find((p) => p?.name === name) ?? (TRY_THREAD.home?.name === name ? TRY_THREAD.home : null)).filter((p) => p !== null && p !== undefined);
  return (
    // The places are named in English in every language, as on the map itself.
    <span lang="en" dir="ltr" className="absolute inset-0 block">
      <svg viewBox={`${MAP.x} ${MAP.y} ${MAP.w} ${MAP.h}`} preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        {land ? <path d={land} className="fill-line" /> : null}
        {places.map((p, i) => {
          const last = i === places.length - 1;
          const east = p.x > MAP.x + MAP.w / 2;
          return (
            <g key={p.name}>
              <circle cx={p.x} cy={p.y} r={(last ? 6.5 : 4) * UNIT} className={last ? "fill-accent" : "fill-quiet"} />
              <text
                x={p.x + (east ? -10 : 12) * UNIT}
                y={p.y + 4.5 * UNIT}
                textAnchor={east ? "end" : "start"}
                fontSize={13 * UNIT}
                className="fill-ink font-sans font-semibold"
              >
                {p.name}
              </text>
            </g>
          );
        })}
      </svg>
    </span>
  );
}

/** The reader as Community shows them: their own name and picture when signed in, "You" until then. */
function useMe(): { name: string; picture: string | null } {
  const { t } = useTranslate();
  const me = useMyPicture();
  return me.state === "in" ? { name: me.name, picture: me.picture } : { name: t("nav.you"), picture: null };
}

/** The profile: the reader's own picture in a frame. */
function FramePicture() {
  const me = useMe();
  return (
    <span className="grid flex-1 place-items-center">
      <CommunityAvatar name={me.name} url={me.picture} size={76} decoration={DECORATIONS[2]} />
    </span>
  );
}

/** The mark: by the reader's name, as a post in Community carries it. */
function MarkPicture() {
  const me = useMe();
  return (
    <span className="flex flex-1 items-center justify-center gap-2 px-4">
      <CommunityAvatar name={me.name} url={me.picture} size={40} />
      <span className="flex min-w-0 items-center gap-1 font-sans text-[17px] font-semibold text-ink">
        <span className="truncate">{me.name}</span>
        <SupporterMark tier="plus" />
      </span>
    </span>
  );
}

/** The Windows app's Discord status: the portrait, ringed. */
function DiscordPicture() {
  return (
    <span className="grid flex-1 place-items-center text-ink">
      <FeatureMark id="discord-frames" size={56} />
    </span>
  );
}

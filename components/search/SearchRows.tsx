"use client";

import Link from "next/link";
import { memo, useEffect, useSyncExternalStore, type ComponentType, type MouseEvent, type ReactNode, type SVGProps } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PictureCreditNote } from "@/components/saints/PictureCredit";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Settings } from "@/components/ui/icons/Settings";
import { Print } from "@/components/ui/Print";
import { PurifyMark } from "@/components/ui/PurifyMark";
import { Reference } from "@/components/bible/Reference";
import { cn } from "@/lib/cn";
import { iconFace } from "@/lib/saints/iconFaces";
import { DAY_ROW_PX } from "@/lib/search/day";
import { hitParts, pictureOf, type SearchRow } from "@/lib/search/engine";
import { meaningOf, subscribeLibrary, warmMeanings } from "@/lib/search/library";

/*
 * What the search is made of (N18): an answer, the first answer, a row of the
 * day, and a heading over some of them. Every answer wears a picture, its own
 * or its part's, so what it is shows before it is read. Drawn with the app's
 * own pieces (app/pieces.css); what is the search's alone is in ./search.css.
 */

type Glyph = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;

/** What an answer does when it is chosen: the link opens its page, and the search makes way for it. */
export type Go = (href: string, event: MouseEvent<HTMLAnchorElement>) => void;

/** A plain tap or click, and not one that asks for another window. */
export function plainTap(event: MouseEvent<HTMLAnchorElement>): boolean {
  return !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/** A heading over some rows, and a word to press at its end. Over a part of the library it opens that part's own page. */
export function Head({ children, end, page, onGo }: { children: ReactNode; end?: ReactNode; page?: string; onGo?: Go }) {
  return (
    <div className="search-head">
      <h2>
        {page ? (
          <Link href={page} prefetch={false} onClick={(e) => onGo?.(page, e)} className="hit-44 search-page">
            {children}
            <ChevronRight size={18} className="rtl:-scale-x-100" />
          </Link>
        ) : (
          children
        )}
      </h2>
      {end}
    </div>
  );
}

/** The words found, in the ink, where the line they stand in is quiet. */
function Hit({ text, words }: { text: string; words: string }) {
  if (!words) return text;
  return hitParts(text, words).map((part, i) => (part.hit ? <b key={i}>{part.text}</b> : part.text));
}

/**
 * A saint by the face in his icon; his initial where there is no icon, and
 * while the icon comes: it arrives whole over the initial, never a band at a
 * time (build 85, note 52). It travels into his page.
 */
export function Face({ src, name, soon }: { src?: string; name: string; soon?: boolean }) {
  const initial = name.replace(/^(St\.?|Saint|Holy|Blessed)\s+/i, "").charAt(0).toUpperCase();
  return (
    <>
      <span aria-hidden data-carry={src} className="ui-face search-face">
        <span className={cn(src && "img-arrive-under")}>{initial}</span>
        {src ? (
          <ArrivingImage
            src={src}
            loading={soon ? "eager" : "lazy"}
            decoding="async"
            style={{ objectPosition: `50% ${iconFace(src)}%` }}
          />
        ) : null}
      </span>
      {/* A picture whose licence asks its maker be named says so to a screen reader (2026-11-11). */}
      <PictureCreditNote src={src} />
    </>
  );
}

/** A drawing (lib/art), which the look prints in its own ink; any other picture is shown as it is. */
const isDrawing = (src: string) => src.startsWith("/art/");

/** A small window of a drawing, an icon, or a mark where there is neither. */
function Plate({ picture, glyph: G }: { picture?: string | null; glyph?: Glyph }) {
  if (picture && !isDrawing(picture)) {
    return (
      <span aria-hidden className="ui-plate search-plate">
        <ArrivingImage src={picture} loading="lazy" decoding="async" style={{ objectPosition: `50% ${iconFace(picture)}%` }} />
      </span>
    );
  }
  if (picture) {
    return (
      <span aria-hidden className="ui-plate tile search-plate">
        <Print src={picture} at="50% 36%" />
        {/* eslint-disable-next-line @next/next/no-img-element -- a static export serves files as they are. */}
        <img src={picture} alt="" width={44} height={44} decoding="sync" className="printed" />
      </span>
    );
  }
  return (
    <span aria-hidden className="ui-plate search-plate">
      {G ? <G size={20} /> : <PurifyMark size={20} />}
    </span>
  );
}

const isSaint = (row: SearchRow) => row.group === "Saints" && row.id.startsWith("saint-");

/** An answer's one line: what it is, or the library's own line on it where the reader looks for that (a doctrine, a word). */
export function lineOf(row: SearchRow, own: boolean): string | undefined {
  return own ? (row.line ?? row.sublabel) : (row.sublabel ?? row.line);
}

/** What only its part's name stands under, in a list. */
const NAMED_BY_PART = /^(?:dictionary|theology|topic|apologetics)-/;

/**
 * The line under the first answer. There is room here to say the thing
 * itself: what a word means, what a study is about. They are written in
 * English, so in another language its part's name stands there, as in the
 * list.
 */
function useFirstLine(row: SearchRow, own: boolean): string | undefined {
  const { locale } = useTranslate();
  const says = locale === "en" && NAMED_BY_PART.test(row.id);
  const word = says && row.id.startsWith("dictionary-");
  const meaning = useSyncExternalStore(subscribeLibrary, () => (word ? meaningOf(row.href) : null), () => null);
  useEffect(() => {
    if (word) warmMeanings();
  }, [word]);
  return meaning ?? lineOf(row, own || says);
}

type AnswerProps = {
  row: SearchRow;
  /** Its place in the list, from 0: what a computer's arrow keys count by. */
  at: number;
  /** What was typed, to be seen in the line. */
  words: string;
  /** The library's own line under the name. */
  own: boolean;
  chosen?: boolean;
  /** It cannot open now: what stands under it says why. */
  away?: string;
  /** Words alone: in a list where every row would wear the same picture, none does. */
  bare?: boolean;
  /** The heading it stands under, which its line does not say again. */
  under?: string;
  onGo: Go;
};

/** An answer: its picture, its name, and one line on what it is. */
export const Answer = memo(function Answer({ row, at, words, own, chosen, away, bare, under, onGo }: AnswerProps) {
  const said = lineOf(row, own);
  const line = away ?? (said === under ? undefined : said);
  return (
    <Link
      href={row.href}
      prefetch={false}
      data-idx={at}
      data-active={chosen || undefined}
      data-away={away ? "" : undefined}
      onClick={(e) => onGo(row.href, e)}
      className="ui-row search-answer"
    >
      {bare ? null : isSaint(row) ? <Face src={row.picture} name={row.label} soon={at < 12} /> : <Plate picture={pictureOf(row)} glyph={row.group === "Settings" ? Settings : undefined} />}
      <span className="ui-words">
        <span className="search-name">{row.label}</span>
        {line ? (
          <small>
            <Hit text={line} words={away ? "" : words} />
          </small>
        ) : null}
      </span>
    </Link>
  );
});

/** The first answer, larger, its picture in an arch: most searches are for one thing, and this is it. */
export const FirstAnswer = memo(function FirstAnswer({ row, at, words, own, chosen, away, onGo }: AnswerProps) {
  const said = useFirstLine(row, own);
  const line = away ?? said;
  const shown = pictureOf(row);
  const icon = shown && !isDrawing(shown) ? shown : undefined;
  const picture = icon ? null : shown;
  return (
    <Link
      href={row.href}
      prefetch={false}
      data-idx={at}
      data-first=""
      data-active={chosen || undefined}
      data-away={away ? "" : undefined}
      onClick={(e) => onGo(row.href, e)}
      className="ui-row search-first"
    >
      <span aria-hidden data-carry={isSaint(row) ? icon : undefined} className={cn("search-arch", picture && "tile")}>
        {icon ? (
          <ArrivingImage src={icon} loading="eager" decoding="async" style={{ objectPosition: `50% ${iconFace(icon)}%` }} />
        ) : picture ? (
          <>
            <Print src={picture} />
            {/* eslint-disable-next-line @next/next/no-img-element -- a static export serves files as they are. */}
            <img src={picture} alt="" width={264} height={352} decoding="sync" className="printed" />
          </>
        ) : row.group === "Settings" ? (
          <Settings size={26} />
        ) : (
          <PurifyMark size={26} />
        )}
      </span>
      {icon ? <PictureCreditNote src={icon} /> : null}
      <span className="ui-words">
        <span className="search-name">{row.label}</span>
        {line ? (
          <small>
            <Hit text={line} words={away ? "" : words} />
          </small>
        ) : null}
      </span>
    </Link>
  );
});

/**
 * A row of the day (1.8, r3-31 B): what the place offers today, by its face
 * or its glyph, its name and what it is, at one height (DAY_ROW_PX) for a
 * name of one line, so the room its place holds is the room it takes.
 *
 * A name is shown whole (the gate's confirm run, 2026-11-12: "St. John the
 * Merciful, Patriarch of Alexandria" ended in an ellipsis on the Search
 * sheet). The name takes the lines it needs and its row grows with it; of
 * every name the day shows on any day of the calendar, the most lines is
 * four, November 2's Martyrs Acindynus and those with him at 320 wide. The
 * line under it, what it is, stays one line.
 */
export function DayLine({
  glyph,
  face,
  title,
  sub,
  href,
  onGo,
}: {
  glyph: Glyph;
  /** A saint by the face in his icon, where his profile has one. */
  face?: { src: string; name: string };
  title: string;
  sub?: string;
  href: string;
  onGo: Go;
}) {
  return (
    <Link href={href} prefetch={false} onClick={(e) => onGo(href, e)} data-search-day-row="" className="ui-row" style={{ minHeight: DAY_ROW_PX }}>
      {face ? <Face src={face.src} name={face.name} soon /> : <Plate glyph={glyph} />}
      <span className="ui-words">
        <span className="break-words">
          <Reference>{title}</Reference>
        </span>
        {sub ? <small className="truncate">{sub}</small> : null}
      </span>
    </Link>
  );
}

/**
 * The day. In the apps it is known from the first frame; on the website the
 * calendar arrives a moment after the screen, and until then its room is
 * held, so its rows come into it and nothing on the screen moves (the
 * owner's note 83).
 */
export function DayBlock({ title, slots, children }: { title: string; slots: number; children?: ReactNode }) {
  const shown = Boolean(children);
  return (
    <section data-search-day="" data-shown={shown ? "" : undefined} aria-hidden={shown ? undefined : true} className="search-group search-day">
      <Head>{title}</Head>
      <div style={shown ? undefined : { minHeight: slots * DAY_ROW_PX }}>{children}</div>
    </section>
  );
}

/** One quiet line: no signal, and the search answers from what is on the phone. */
export function OfflineLine() {
  const { t } = useTranslate();
  return (
    <p role="status" data-search-offline="" className="ui-line search-note">
      {t("search.offline")}
    </p>
  );
}

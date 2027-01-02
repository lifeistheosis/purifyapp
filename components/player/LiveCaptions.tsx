"use client";

import { memo, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";

import { clockNow, subscribeClock } from "@/lib/player/clock";
import { LONG_LINE, followWord, lineAt, lineParts, linesAreLong, wordAt, wordsOf, type CaptionLine } from "@/lib/player/captions";
import { houseEase, seen, wakeClock } from "@/lib/player/wordsGlide";
import { lineToMeet, singingStarted } from "@/lib/player/meetSinging";
import { getAudioSnapshot, subscribeAudio, type CaptionSource } from "@/lib/prayers/persistentAudioStore";
import { cn } from "@/lib/cn";
import { textDir } from "@/lib/i18n/textDir";

import "./sung-words.css";

/**
 * The words, lit as they are sung or read: one component for the full player,
 * a chant's page and the chant at the top of Chants, lit by the one clock
 * (lib/player/clock.ts), so no two places can light different lines.
 *
 *   - A word turns from quiet to ink as it is sung (build 86 note 78: each at
 *     its own time where the timing file has it), and keeps a soft light for
 *     as long as it is held. The line's other words wait, the lines round it
 *     are quiet, and with nothing sung every line is ink, to be read.
 *   - Every line keeps its size and its place (2.2, N49). The line being sung
 *     grew and the rest moved round it until then, every row measured and
 *     carried at each line, and each word was given a strength of its own,
 *     which cut its light square at the word's edges. Now a word is marked
 *     when it changes, never once a frame, and two rows are drawn again when
 *     the line does.
 *   - The box follows: the line being sung rises to a third of the way down,
 *     and a line longer than the box is followed row by row, unless the
 *     reader has just scrolled to look elsewhere.
 *   - A tap on a line goes there, once its recording is the one playing.
 *
 * The words as they are sung lead, and a line's English stands under them
 * (his pick of 2026-10-31 for a chant's page; 2.2 for the player too, so the
 * same chant reads the same way everywhere).
 */

/** Where the line being sung stands in the box, from the top. */
const ANCHOR = 0.3;
/** After the reader scrolls the words, they are left alone this long. */
const HANDS_OFF_MS = 4000;
/** The move from one line to the next. */
const MOVE_MS = 520;

/** The full player, a chant's page, or the chant at the top of Chants: a window on its words, which no finger scrolls. */
type Look = "player" | "page" | "stage";

function reduced(): boolean {
  return typeof document !== "undefined" && document.documentElement.dataset.motion === "reduce";
}

// Drawn again only when its words or the line being sung change: the player
// around it draws four times a second, and a chapter is hundreds of words.
export const LiveCaptions = memo(function LiveCaptions({
  source,
  lines,
  timed,
  current,
  live,
  active = true,
  look,
  rtl = false,
  lang,
  onSeek,
  footer,
  spanNear,
  className,
}: {
  /** Every line, as it is drawn: timed or not, the words are the words. */
  source: CaptionSource;
  /** Its timed lines (useSungLines), the same index for the same line. */
  lines: CaptionLine[];
  /** Every line has its time: only then does anything light. */
  timed: boolean;
  /** The line being sung, from the one clock; -1 for none. */
  current: number;
  /** These words' recording is the one in the player. */
  live: boolean;
  /** On the screen (Now Playing's words while they are the view shown). */
  active?: boolean;
  look: Look;
  rtl?: boolean;
  /** The language the words are sung in. */
  lang?: string;
  /** A tap on a line: there. Without it no line is pressed. */
  onSeek?: (at: number) => void;
  /** Under the last line, in the same box: where the words come from. */
  footer?: ReactNode;
  /**
   * A long text (a Father's work, a life): a line's words are a span each
   * only from the line before the one being read to this many after it, where
   * they light and are followed; every other line is its words as one text,
   * drawn the same (Updates 98n, build 98 note 2). Unset: every word a span.
   */
  spanNear?: number;
  className?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const wordRefs = useRef<(HTMLSpanElement | null)[][]>([]);
  /** The line the page shows lit. */
  const shown = useRef(-1);
  const lastHand = useRef(-Infinity);
  const scrolling = useRef(0);
  const currentRef = useRef(current);
  const followingRef = useRef(false);
  const following = live && timed && active;
  const linesRef = useRef(lines);
  linesRef.current = lines;
  const anchor = look === "stage" ? 0 : ANCHOR;
  const clear = look === "stage" ? { top: 0, foot: 0.3 } : undefined;

  function stopScroll() {
    if (scrolling.current) cancelAnimationFrame(scrolling.current);
    scrolling.current = 0;
  }

  /**
   * The word being sung, kept in sight (note 78): where it has gone under the
   * box's fade at the foot (a long line, row after row) or over its top, the
   * box moves it to where the line being sung stands, gliding on the house
   * curve, at once with Purify's motion off (scrollTo). Never while the reader
   * has just scrolled the words or the box is already moving.
   */
  function keepInSight(el: HTMLElement | null | undefined) {
    const box = boxRef.current;
    if (!box || !el || scrolling.current || performance.now() - lastHand.current < HANDS_OFF_MS) return;
    let top = 0;
    let node: HTMLElement | null = el;
    while (node && node !== box) {
      top += node.offsetTop;
      node = node.offsetParent as HTMLElement | null;
    }
    if (node !== box) return;
    const to = followWord(
      { top, bottom: top + el.offsetHeight },
      { scrollTop: box.scrollTop, height: box.clientHeight, max: box.scrollHeight - box.clientHeight },
      anchor,
      clear,
    );
    if (to !== null && Math.abs(to - box.scrollTop) >= 1) scrollTo(to, true);
  }

  /** The scroll that stands line `i` at the anchor, within what the box can scroll. */
  function targetFor(i: number): number | null {
    const box = boxRef.current;
    const row = rowRefs.current[i];
    if (!box || !row) return null;
    const max = box.scrollHeight - box.clientHeight;
    return Math.max(0, Math.min(max, Math.round(row.offsetTop - box.clientHeight * anchor)));
  }

  /**
   * The words to where the singing is (build 98 note 13): the line being sung,
   * or the first in the opening before any is sung (lib/player/meetSinging.ts),
   * gliding on the house curve, at once with Purify's motion off (scrollTo).
   * Nothing once the singing is over.
   */
  function meetSinging(cur: number, smooth: boolean) {
    const at = cur >= 0 ? cur : lineToMeet(linesRef.current, getAudioSnapshot().currentTime);
    if (at === null) return;
    const top = targetFor(at);
    if (top !== null) scrollTo(top, smooth);
  }

  /** To `top`: gliding on the house curve, on the clock given or the wall's, or at once. */
  function scrollTo(top: number, smooth: boolean, clock?: (now: number) => number) {
    const box = boxRef.current;
    if (!box) return;
    stopScroll();
    const from = box.scrollTop;
    if (!smooth || reduced() || Math.abs(top - from) < 1) {
      box.scrollTop = top;
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const p = clock ? clock(now) : Math.min(1, (now - start) / MOVE_MS);
      box.scrollTop = from + (top - from) * houseEase(p);
      scrolling.current = p < 1 ? requestAnimationFrame(step) : 0;
    };
    scrolling.current = requestAnimationFrame(step);
  }

  // The words of the line being sung, marked from the clock as each is
  // reached: `now` while it is held, `on` once it is sung (sung-words.css).
  // The clock ticks once a frame; a mark is set only when it changes.
  useEffect(() => {
    if (!following) return;
    const put = (el: HTMLSpanElement | null, mark: string) => {
      if (el && el.dataset.sungWord !== mark) el.dataset.sungWord = mark;
    };
    const wipe = (i: number) => wordRefs.current[i]?.forEach((el) => put(el, ""));
    let line = -1;
    let sung = -2;
    let held = -2;
    let head: HTMLSpanElement | null = null;
    const unsubscribe = subscribeClock(() => {
      const t = clockNow();
      const cur = lineAt(lines, t);
      if (cur !== line) {
        wipe(line);
        line = cur;
        sung = held = -2;
      }
      if (cur < 0) return;
      const words = lines[cur].words;
      const k = wordAt(words, t);
      // A word timed to its end is held until then; one with no end, until the next.
      const end = k >= 0 ? words[k].end : undefined;
      const now = typeof end === "number" && t > end ? -1 : k;
      const els = wordRefs.current[cur] ?? [];
      // A long text's line reached by a seek gets its spans in the draw after: marked again then.
      const first = els.find(Boolean) ?? null;
      if (k === sung && now === held && first === head) return;
      els.forEach((el, j) => put(el, j === now ? "now" : j <= k ? "on" : ""));
      if (k > 0 && k !== sung) keepInSight(els[k]);
      sung = k;
      held = now;
      head = first;
    });
    return () => {
      unsubscribe();
      wipe(line);
    };
    // keepInSight reads refs only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [following, lines]);

  // Another set of words (a version chosen, another track): the line being
  // sung stands in place at once, or the top. Before the line's own effect
  // below, which then has nothing to move.
  useLayoutEffect(() => {
    stopScroll();
    // Another version is a start (build 98 note 13): the reader's last scroll
    // was of the other words, so the following holds back for it no longer.
    lastHand.current = -Infinity;
    shown.current = current;
    const box = boxRef.current;
    if (!box) return;
    const top = active && current >= 0 ? targetFor(current) : null;
    box.scrollTop = top ?? 0;
    // Only a new set of words: the line's own changes are the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source]);

  // The line being sung changed: the box follows.
  useLayoutEffect(() => {
    currentRef.current = current;
    followingRef.current = following;
    const from = shown.current;
    shown.current = current;
    if (!active || !boxRef.current) return;
    if (current < 0) {
      // Back before the first line (a seek to the start), or the singing
      // long over: to the top.
      if (live && from >= 0) scrollTo(0, true);
      return;
    }
    if (!rowRefs.current[current]) return;
    if (performance.now() - lastHand.current > HANDS_OFF_MS) {
      const top = targetFor(current);
      // Arriving (the words just shown, a version just chosen) stands the
      // line in place; a line following the last one glides there.
      if (top !== null) scrollTo(top, from >= 0 || current === 0);
    }
    // targetFor and scrollTo read refs only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, active, live, timed]);

  // Woken (a sheet over the player gone, or Now Playing's words chosen
  // again): to the line being sung. Where the words can be seen as they wake,
  // they glide there on the house curve, as the line moves while reading,
  // paced by the frames so the wake's own long frame carries no more of the
  // way than two short ones (Updates 75: they stepped 87px in the one frame
  // the ambience sheet left). Where they cannot (the Words view chosen from
  // Cover, its panel still at opacity 0), they stand in place at once and
  // fade in there. At once with Purify's motion off (scrollTo).
  useLayoutEffect(() => {
    if (!active) return;
    const cur = currentRef.current;
    if (cur < 0) {
      // In the opening, before any line is sung, while it plays: the first line
      // (build 98 note 13). Paused, the words stay where the reader left them.
      if (live && timed && getAudioSnapshot().playing) meetSinging(cur, seen(boxRef.current));
      return;
    }
    const top = targetFor(cur);
    if (top === null) return;
    if (seen(boxRef.current)) scrollTo(top, true, wakeClock(MOVE_MS));
    else scrollTo(top, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  // The singing started (build 98 note 13): Play pressed, a seek while it
  // plays, or another recording begun, read from the player's own answers
  // (lib/player/meetSinging.ts), nothing drawn again for it. The words go at
  // once to the line being sung, or in the opening to the first, wherever the
  // box had been scrolled: Play is the reader's own word, so the following
  // holds back no longer for a scroll before it. Words loaded already playing
  // (Play on this version's page, which loads it as it starts) meet it too.
  useEffect(() => {
    if (!live || !timed) return;
    let was = getAudioSnapshot();
    if (was.playing && followingRef.current) {
      lastHand.current = -Infinity;
      meetSinging(currentRef.current, seen(boxRef.current));
    }
    return subscribeAudio(() => {
      const now = getAudioSnapshot();
      const started = singingStarted(was, now);
      was = now;
      if (!started || !followingRef.current) return;
      lastHand.current = -Infinity;
      meetSinging(-1, true);
    });
    // meetSinging and the refs it reads are stable for the words' life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, timed]);

  // The reader's own scrolling: leave the words where they put them for a
  // while, then, if the words are still being sung, go back to the line.
  // Paused, the words stay where the reader left them.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    let back = 0;
    const hand = () => {
      lastHand.current = performance.now();
      stopScroll();
      window.clearTimeout(back);
      back = window.setTimeout(() => {
        if (!followingRef.current || !getAudioSnapshot().playing) return;
        // To the line being sung, or in the opening to the first (build 98 note 13).
        meetSinging(currentRef.current, true);
      }, HANDS_OFF_MS + 50);
    };
    box.addEventListener("wheel", hand, { passive: true });
    box.addEventListener("touchmove", hand, { passive: true });
    return () => {
      box.removeEventListener("wheel", hand);
      box.removeEventListener("touchmove", hand);
      window.clearTimeout(back);
      stopScroll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const long = useMemo(() => linesAreLong(source), [source]);
  const seekable = live && timed && Boolean(onSeek);
  const at = Math.max(current, 0);
  return (
    <div
      ref={boxRef}
      data-sung-look={look}
      data-sung-text={long ? "long" : undefined}
      className={cn(
        "no-scrollbar relative overflow-x-hidden",
        look === "stage" ? "pointer-events-none overflow-y-hidden" : "overflow-y-auto overscroll-contain",
        className,
      )}
    >
      <ol
        dir={rtl ? "rtl" : undefined}
        className={look === "stage" ? "pb-10" : cn(look === "page" ? "pt-5" : "pt-9", footer ? "pb-2" : "pb-24")}
      >
        {source.map((line, i) => (
          <Line
            key={i}
            i={i}
            line={line}
            timed={timed ? lines[i] : null}
            state={current < 0 ? "rest" : i === current ? "lit" : "off"}
            spanned={spanNear === undefined || (i >= at - 1 && i <= at + spanNear)}
            onSeek={seekable ? onSeek : undefined}
            lang={lang}
            rows={rowRefs}
            words={wordRefs}
          />
        ))}
      </ol>
      {footer ? <div className="pb-24">{footer}</div> : null}
    </div>
  );
});

/** One line: its words as they are sung, and what stands under them. Drawn again only when its own light changes. */
const Line = memo(function Line({
  i,
  line,
  timed,
  state,
  spanned,
  onSeek,
  lang,
  rows,
  words,
}: {
  i: number;
  line: CaptionSource[number];
  /** The line with its words' times, once it has them. */
  timed: CaptionLine | null;
  state: "rest" | "lit" | "off";
  /** A word a span, to light: else the same words as one text. */
  spanned: boolean;
  onSeek?: (at: number) => void;
  lang?: string;
  rows: RefObject<(HTMLLIElement | null)[]>;
  words: RefObject<(HTMLSpanElement | null)[][]>;
}) {
  const { main, under, gloss } = lineParts(line);
  const said = timed ? timed.words.map((w) => w.text) : wordsOf(line.text);
  // Each word over its sound (notes 56 and 59): one stack a word, lit as one,
  // read in the line's own direction.
  const sounds = main.pairs && main.pairs.length === said.length ? main.pairs : null;
  const latinLang = lang ? `${lang}-Latn` : undefined;
  const sungLang = main.latin ? latinLang : lang;
  const ref = (j: number) => (el: HTMLSpanElement | null) => {
    (words.current[i] ??= [])[j] = el;
  };
  const space = (j: number) => (j < said.length - 1 ? " " : "");
  const body = (
    <>
      <span data-sung-main data-sung-latin={main.latin ? "" : undefined} dir={textDir(sungLang)} lang={sungLang}>
        {sounds
          ? said.map((word, j) => (
              // Its own key, never a plain word's: a view switched while the
              // line is sung would keep the plain word's span as this one's holder.
              <span key={`pair-${j}`}>
                <span ref={ref(j)} data-sung-word="" data-sung-pair="">
                  <span>{word}</span>
                  <span data-sung-sound dir={textDir(latinLang)} lang={latinLang}>
                    {sounds[j]}
                  </span>
                </span>
                {space(j)}
              </span>
            ))
          : spanned
            ? said.map((word, j) => (
                <span key={j} ref={ref(j)} data-sung-word="">
                  {word}
                  {space(j)}
                </span>
              ))
            : said.join(" ")}
      </span>
      {under.map((u, k) => (
        <span key={k} data-sung-under dir={textDir(latinLang)} lang={latinLang}>
          {u.text}
        </span>
      ))}
      {gloss ? (
        <span data-sung-gloss dir="ltr" lang="en">
          {gloss}
        </span>
      ) : null}
    </>
  );
  return (
    <li
      ref={(el) => {
        rows.current[i] = el;
      }}
      data-sung={state}
      data-sung-long={main.text.length > LONG_LINE ? "" : undefined}
      aria-current={state === "lit" ? "true" : undefined}
    >
      {onSeek && timed ? (
        <button type="button" onClick={() => onSeek(timed.at)}>
          {body}
        </button>
      ) : (
        <div>{body}</div>
      )}
    </li>
  );
});

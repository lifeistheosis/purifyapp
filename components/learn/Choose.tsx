"use client";

// What will you learn? (1.9, build 93 note 11; drawn anew for N32.) Three lists of words in two colors are one page now, and
// each part of it shows what it holds:
//
//   the field           a verse by its reference, a line to be found, or the reader's own words (./Ask.tsx)
//   You are learning    what they have, as cards: whose words they are, the first of them, and how far along they are
//   Line by line        the four sets, each its own icon, with a part of its line for every line taken up (lib/remember/sets.ts)
//   From the Fathers    lines the app carries with the place they stand at, each beside the face of who said it
//
// A card opens into its practice. Choosing is open to every reader; checking the words is the Plus feature it was.

import { useEffect, useMemo, useRef, useState } from "react";

import { Laid, SourceMark } from "@/components/florilegium/Cover";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ScrollRail } from "@/components/ui/ScrollRail";
import { Check } from "@/components/ui/icons/Check";
import { Close } from "@/components/ui/icons/Close";
import { Pen } from "@/components/ui/icons/Pen";
import { localBookNames } from "@/lib/bible/books";
import { loadChantFaces, wordCharsOf } from "@/lib/chants/wordFaces";
import { cn } from "@/lib/cn";
import { useFlorilegia } from "@/lib/florilegium/florilegium";
import type { SourcePicture } from "@/lib/florilegium/pictures";
import { openingOf } from "@/lib/florilegium/todayLine";
import { useIsNative } from "@/lib/platform/native";
import { useCoversVersion } from "@/lib/readAloud/useCovers";
import { faceName, learnPicture, quotePicture, setPicture } from "@/lib/remember/faces";
import { quoteItem, type LearnItem, type LearnQuote } from "@/lib/remember/items";
import { stepOf } from "@/lib/remember/schedule";
import { heldLines, LEARN_SETS, nextLine, setLineItem, setOfKey, SETS_LIVE, type LearnSet } from "@/lib/remember/sets";
import { carriedQuotes, gatheredQuotes, type QuoteOffer } from "@/lib/remember/sources";
import { learnName, useLearning } from "@/lib/remember/useLearning";
import { movePage } from "@/lib/ui/inPageMove";
import { useRowsNow } from "@/lib/ui/useRowsNow";

import { Ask, type Take } from "./Ask";
import { useLearnText } from "./LearnSheets";

/** The shape of the picture on a card (./learn.css, .learn-card-picture). */
const CARD = 5 / 3;
/** How much of its words a card says: under its picture, and alone. */
const UNDER_PICTURE = 92;
const ALONE = 200;
/** A Father's line in the list: its first sentences. */
const IN_LIST = 170;
/** The lines the first screens of the list show. */
const FIRST_LINES = 6;
/** The design's own button over a picture. */
const OVER = { "data-over": "", "data-mock-allow": "palette", "data-mock-why": "the design's own button over a picture: half black and white on every look" };

/** The first of some words, and the mark that they go on, which never stands on a line alone. */
const firstOf = (words: string, most: number) => openingOf(words, most).replace(/ …$/, "\u00a0…");

export function Choose({
  first,
  onTake,
  onRemove,
  onDaily,
}: {
  /** A page's own set: the sets come first, and it first of them. */
  first?: string;
  onTake: Take;
  onRemove: (item: LearnItem) => void;
  /** The choice given up: each day chooses. */
  onDaily: () => void;
}) {
  const learning = useLearning();
  const { list } = learning;
  const mine = useMemo(() => list.filter((v) => !(SETS_LIVE && setOfKey(v.key))), [list]);
  const sets = SETS_LIVE ? <Sets key="sets" learning={learning} first={first} onTake={onTake} /> : null;
  const learned = mine.length ? <Learned key="mine" mine={mine} learning={learning} onTake={onTake} onRemove={onRemove} onDaily={onDaily} /> : null;
  return (
    <div data-learn-choose="" className="learn-choose">
      <Ask onTake={onTake} />
      {first ? [sets, learned] : [learned, sets]}
      <FromTheFathers mine={mine} onTake={onTake} />
    </div>
  );
}

// ── You are learning ──────────────────────────────────────────────────────

type Learning = ReturnType<typeof useLearning>;

function Learned({
  mine,
  learning,
  onTake,
  onRemove,
  onDaily,
}: {
  mine: readonly LearnItem[];
  learning: Learning;
  onTake: Take;
  onRemove: (item: LearnItem) => void;
  onDaily: () => void;
}) {
  const { t } = useTranslate();
  const native = useIsNative();
  useCoversVersion();
  const { store, chosen } = learning;
  // The chosen one first as the sheet opens, then the newest. The order holds while it is open, so no card is moved from under a
  // finger: one just taken up stands before them all, and one put back by Undo stands where it stood.
  const [order, setOrder] = useState<readonly string[]>(() => [...mine].sort((a, b) => Number(b.key === chosen?.key) - Number(a.key === chosen?.key) || b.addedAt - a.addedAt).map((v) => v.key));
  const fresh = mine.filter((v) => !order.includes(v.key)).sort((a, b) => b.addedAt - a.addedAt);
  if (fresh.length) setOrder([...fresh.map((v) => v.key), ...order]);
  const inOrder = useMemo(() => [...mine].sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key)), [mine, order]);
  // A face stands large once: the next words of the same writer have him small beside their name.
  const cards = useMemo(() => {
    const seen = new Set<string>();
    return inOrder.map((item) => {
      const picture = learnPicture(item, native);
      const large = picture !== null && !seen.has(picture.key);
      if (picture) seen.add(picture.key);
      return { item, picture, large };
    });
  }, [inOrder, native]);

  const takeOff = (item: LearnItem, card: HTMLLIElement | null) => {
    // The card goes, and the cards after it come into its place.
    const after: Element[] = [];
    for (let next = card?.nextElementSibling; next && after.length < 4; next = next.nextElementSibling) after.push(next);
    movePage(() => onRemove(item), { grows: [card], glides: after });
  };

  const byDay = !store.chosen?.key;
  return (
    <section className="learn-part">
      <h2 className="ui-heading">{t("learn.learning")}</h2>
      <ScrollRail as="ul" label={t("learn.learning")} snap byItem fade="from-[var(--sheet-on)]" className="-mx-5 mt-3" trackClassName="learn-cards">
        {cards.map(({ item, picture, large }) => (
          <LearnCard
            key={item.key}
            item={item}
            picture={picture}
            large={large}
            current={chosen?.key === item.key}
            step={stepOf(store.entries[item.key]?.box ?? 0)}
            onTake={(from) => onTake(item, "choose", from)}
            // What was taken up here is taken off here; a saved verse is taken off where it was saved.
            onRemove={store.items[item.key] ? (card) => takeOff(item, card) : undefined}
          />
        ))}
      </ScrollRail>
      {mine.length > 1 ? (
        <button type="button" data-learn-daily="" aria-pressed={byDay} onClick={onDaily} className="ui-row mt-2">
          <span className="flex-1">{t("learn.daily")}</span>
          <span aria-hidden data-on={byDay || undefined} className="ui-check">
            <Check size={14} />
          </span>
        </button>
      ) : null}
    </section>
  );
}

function LearnCard({
  item,
  picture,
  large,
  current,
  step,
  onTake,
  onRemove,
}: {
  item: LearnItem;
  picture: SourcePicture | null;
  /** His picture stands over the words; small beside the name otherwise. */
  large: boolean;
  current: boolean;
  step: number;
  onTake: (from: Element) => void;
  onRemove?: (card: HTMLLIElement | null) => void;
}) {
  const { t } = useTranslate();
  const { text, status } = useLearnText(item);
  const card = useRef<HTMLLIElement>(null);
  const name = learnName(item, t, localBookNames(t));
  const english = item.kind === "quote" ? { lang: "en", dir: "ltr" as const } : undefined;
  return (
    <li ref={card} className="learn-card-of">
      <button type="button" data-learn-row={item.kind} aria-pressed={current} onClick={(e) => onTake(e.currentTarget)} className="ui-card learn-card tap-press">
        {large && picture ? (
          <span data-learn-face={faceName(item)} className="learn-card-picture">
            <Laid key={picture.key} picture={picture} frame={CARD} />
          </span>
        ) : null}
        <span className="learn-card-words">
          <span className="learn-who" {...(onRemove && !large ? { "data-room": "" } : {})}>
            {large ? null : item.kind === "own" ? (
              <span aria-hidden className="learn-mark learn-pen">
                <Pen size={16} />
              </span>
            ) : (
              <span data-learn-face={faceName(item)} className="learn-mark">
                <SourceMark picture={picture} book={item.kind === "verse"} />
              </span>
            )}
            <span {...english}>{name}</span>
          </span>
          <span className="learn-card-text" {...(english ?? { dir: "auto" })}>
            {text ? firstOf(text.text, large ? UNDER_PICTURE : ALONE) : t(status === "missing" ? "saved.openToRead" : "common.loading")}
          </span>
          <span aria-hidden className="learn-card-foot">
            <span className="ui-track learn-step">
              {[1, 2, 3].map((n) => (
                <i key={n} data-on={n <= step || undefined} />
              ))}
            </span>
            {current ? (
              <span className="ui-check" data-on="">
                <Check size={14} />
              </span>
            ) : null}
          </span>
        </span>
      </button>
      {onRemove ? (
        <button type="button" data-learn-remove="" aria-label={`${t("common.remove")}: ${name}`} onClick={() => onRemove(card.current)} className={cn("ui-icon absolute learn-off hit-44", large && "learn-off-over")} {...(large ? OVER : {})}>
          <Close size={16} />
        </button>
      ) : null}
    </li>
  );
}

// ── Line by line ──────────────────────────────────────────────────────────

/**
 * The sets (2.0, docs/plans/v2.0/learn-sets.md). Taking one up keeps its next line, the first when it is new; a set already
 * begun goes on from the line the reader took up last. Every line is a text's own words.
 */
function Sets({ learning, first, onTake }: { learning: Learning; first?: string; onTake: Take }) {
  const { t, tn, locale } = useTranslate();
  const native = useIsNative();
  const { store, chosen } = learning;
  const items = store.items;
  const now = chosen ? setOfKey(chosen.key)?.set.id : undefined;
  const sets = first ? [...LEARN_SETS].sort((a, b) => Number(b.id === first) - Number(a.id === first)) : LEARN_SETS;

  /** The line a set opens at: the one taken up last, or its next, which is its first when none was. */
  const lineOf = (set: LearnSet) => {
    const held = heldLines(set, items);
    return { line: held.length ? held[held.length - 1] : nextLine(set, items), begun: held.length > 0 };
  };
  const take = (set: LearnSet, from: Element) => {
    const { line, begun } = lineOf(set);
    if (!line) return;
    if (begun) onTake(setLineItem(line, (items[line.key] as LearnQuote).addedAt), "choose", from);
    else onTake(setLineItem(line), "keep", from);
  };

  // The letters those lines are set in, asked for before the tap: Nicaea's has a word of its Greek in it, and a line set again
  // as the letters come takes a row more than its picture left it.
  const letters = wordCharsOf(LEARN_SETS.map((set) => ({ text: lineOf(set).line?.text })));
  useEffect(() => void loadChantFaces(letters), [letters]);

  return (
    <section className="learn-part">
      <h2 className="ui-heading">{t("learnNew.sets")}</h2>
      <p className="ui-line">
        {t("learn.setsNote")}
        {locale !== "en" ? ` ${t("learn.english")}` : null}
      </p>
      <ul data-learn-list="set" className="learn-sets">
        {sets.map((set) => {
          const held = new Set(heldLines(set, items).map((l) => l.key));
          const picture = setPicture(set.id, native);
          return (
            <li key={set.id}>
              <button type="button" data-learn-row="set" data-learn-set={set.id} aria-pressed={now === set.id} onClick={(e) => take(set, e.currentTarget)} className="learn-set tap-press">
                <span data-learn-face={`set:${set.id}`} className="learn-set-picture">
                  {picture ? <Laid key={picture.key} picture={picture} frame={1.1} lazy /> : null}
                </span>
                <span lang="en" dir="ltr" className="learn-set-name">
                  {set.title}
                </span>
                <span data-learn-set-count="" className="ui-line">
                  {held.size ? t("learn.setHeld", { n: held.size, total: set.lines.length }) : tn("learn.setLines", set.lines.length)}
                </span>
                <span aria-hidden className="ui-track learn-set-track">
                  {set.lines.map((l) => (
                    <i key={l.key} data-on={held.has(l.key) || undefined} />
                  ))}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ── From the Fathers ──────────────────────────────────────────────────────

function FromTheFathers({ mine, onTake }: { mine: readonly LearnItem[]; onTake: Take }) {
  const { t, locale } = useTranslate();
  const native = useIsNative();
  const { florilegia } = useFlorilegia();
  // The lines the reader gathered, then the app's own, each once; what is being learned stands above, and not here again.
  const offers = useMemo(() => {
    const seen = new Set(mine.map((v) => v.key));
    return [...gatheredQuotes(florilegia), ...carriedQuotes()].filter((o) => (seen.has(o.key) ? false : (seen.add(o.key), true)));
  }, [mine, florilegia]);
  const shown = useRowsNow(offers.length, FIRST_LINES);
  const take = (o: QuoteOffer, from: Element) => {
    const item = quoteItem(o);
    if (item) onTake(item, "keep", from);
  };
  if (!offers.length) return null;
  return (
    <section className="learn-part">
      <h2 className="ui-heading">{t("study.theology.fromTheFathers")}</h2>
      {/* The books are English editions, and are shown as they print: said, for a reader in another language. */}
      {locale !== "en" ? <p className="ui-line">{t("learn.english")}</p> : null}
      <ul data-learn-list="quote" className="ui-group mt-1">
        {offers.slice(0, shown).map((o) => (
          <li key={o.key}>
            <button type="button" data-learn-row="offer" onClick={(e) => take(o, e.currentTarget)} className="ui-row learn-line">
              <span data-learn-face={o.key} className="learn-line-face">
                <SourceMark picture={quotePicture(o.by, native)} book={false} />
              </span>
              <span lang="en" dir="ltr" className="ui-words">
                <span className="learn-line-by">{o.by}</span>
                <span className="learn-line-text">{firstOf(o.text, IN_LIST)}</span>
                <small className="learn-line-work">{[o.cite.work, o.cite.place].filter(Boolean).join(", ")}</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

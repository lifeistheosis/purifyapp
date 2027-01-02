"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PlainNote } from "@/components/plain/PlainRow";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { requestQuoteFocus } from "@/lib/reading/quoteFocus";
import { check } from "@/lib/start/liturgyPlan";
import type { WalkItem, WalkPart as Part, WalkQuote } from "@/lib/start/walk";

import { ChurchPlan } from "./ChurchPlan";

/**
 * A part told thing by thing: what is there and what it means (2.1, N27). Where its things have a place in the church, the plan
 * of it stays in sight under the bar, or beside the words on a wider screen, and its mark keeps to the one being read.
 */
export function WalkPart({ part, children }: { part: Part; children: ReactNode }) {
  const { t } = useTranslate();
  const list = useRef<HTMLOListElement>(null);
  const plan = useRef<HTMLDivElement>(null);
  const planned = part.items.every((item) => item.place);
  const [here, point] = useHere(list, plan, planned);
  const last = part.items.length - 1;

  // "Read what happens during the Liturgy" is a line of the checklist, and is done once this part has been read to its end.
  useEffect(() => {
    if (part.id === "during" && here === last) check("read");
  }, [part.id, here, last]);

  const head = (
    <header>
      <h1 id="walk-title" className="prayer-name">
        {t(part.title)}
      </h1>
      {part.lead ? <p className="prayer-line">{t(part.lead)}</p> : null}
    </header>
  );
  return (
    <div data-planned={planned ? "" : undefined} className="walk-two">
      <div className="walk-side">
        {head}
        {planned ? (
          <div ref={plan} className="walk-plan">
            <ChurchPlan place={part.items[here].place!} n={here + 1} altar={part.id !== "arrive"} />
          </div>
        ) : null}
      </div>
      <div className="walk-words">
        <ol ref={list} className="walk-items">
          {part.items.map((item, i) => (
            <li key={item.id} data-walk-item={item.id} data-here={planned && i === here ? "" : undefined} onPointerEnter={planned ? () => point(i) : undefined}>
              <h2 className="walk-name">
                {planned ? (
                  <span aria-hidden className="walk-n">
                    {i + 1}
                  </span>
                ) : null}
                {t(item.title)}
              </h2>
              <p className="ui-text">{t(item.body)}</p>
              <More item={item} />
            </li>
          ))}
        </ol>
        {children}
      </div>
    </div>
  );
}

/** What an item rests on, behind one small button, and its door to where Purify has more. */
function More({ item }: { item: WalkItem }) {
  const { t, locale } = useTranslate();
  const { why, door } = item;
  if (!why && !door) return null;
  return (
    <div className="walk-more">
      {why ? (
        <PlainNote label={t("start.liturgy.ui.why")}>
          {why.line ? <p className="ui-text">{t(why.line)}</p> : null}
          {why.quotes.map((q, i) => (
            <Quoted key={q.text} quote={q} door={why.quotes[i + 1]?.href !== q.href} all={why.quotes} />
          ))}
          {locale !== "en" && why.quotes.length > 0 ? <p className="ui-caption">{t("start.liturgy.ui.english")}</p> : null}
        </PlainNote>
      ) : null}
      {door ? (
        <Link href={door.href} className="ui-quiet ui-small hit-44">
          {t(door.label)}
          <ChevronRight size={14} className="rtl:-scale-x-100" />
        </Link>
      ) : null}
    </div>
  );
}

/**
 * The source's own words, in the English they were published in, and where they stand. Its door opens the whole text on these
 * very words (lib/reading/quoteFocus.ts); two quotations from one page have one door, under the second.
 */
export function Quoted({ quote, door, all }: { quote: WalkQuote; door: boolean; all: readonly WalkQuote[] }) {
  const { t } = useTranslate();
  const words = `“${quote.text}”`;
  return (
    <figure className="walk-quote">
      <blockquote lang="en" dir="ltr" className="ui-text">
        {words}
      </blockquote>
      <figcaption className="ui-caption">
        {quote.of ? t(quote.of) : null}
        {quote.of && quote.at ? ", " : null}
        {quote.at ? (
          <span lang="en" dir="ltr">
            {quote.at}
          </span>
        ) : null}
      </figcaption>
      {door ? (
        <Link
          href={quote.href}
          onClick={() =>
            requestQuoteFocus(
              quote.href,
              all.filter((other) => other.href === quote.href).map((other) => other.text),
            )
          }
          className="ui-quiet ui-small hit-44"
        >
          {t("start.liturgy.ui.read")}
          <ChevronRight size={14} className="rtl:-scale-x-100" />
        </Link>
      ) : null}
    </figure>
  );
}

type Box = RefObject<HTMLElement | null>;

/** Less than this to scroll, and the page is as good as whole on the screen. */
const WHOLE = 24;

/**
 * The item being read. A line goes down the page's free height as the page is read, from under the plan at its beginning to the
 * foot of the screen at its end, and the last item to have reached it is the one: so each has its turn, the first at the top
 * and the last at the bottom, whatever their length. Where the whole part is on the screen at once there is nothing to scroll,
 * and the one under the pointer, or under a finger, is it.
 */
function useHere(list: Box, plan: Box, on: boolean): [number, (i: number) => void] {
  const [here, setHere] = useState(0);
  useEffect(() => {
    if (!on) return;
    let frame = 0;
    const look = () => {
      frame = 0;
      const ol = list.current;
      const stage = plan.current?.getBoundingClientRect();
      const room = document.documentElement.scrollHeight - window.innerHeight;
      if (!ol || !stage || room < WHOLE) return;
      const beside = stage.right <= ol.getBoundingClientRect().left || stage.left >= ol.getBoundingClientRect().right;
      const top = beside ? stage.top : stage.bottom;
      const line = top + (window.innerHeight - top) * Math.min(1, Math.max(0, window.scrollY / room));
      let n = 0;
      Array.from(ol.children).forEach((li, i) => {
        if (li.getBoundingClientRect().top <= line) n = i;
      });
      setHere(n);
    };
    const ask = () => {
      frame ||= requestAnimationFrame(look);
    };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [list, plan, on]);
  const point = useCallback((i: number) => {
    if (document.documentElement.scrollHeight - window.innerHeight < WHOLE) setHere(i);
  }, []);
  return [here, point];
}

"use client";

// Find a parish as a map (N29, his note: "we could implement some type of design here rather than just a long list of text").
// The reader's own land stands large, the three others small beneath it, and under them the directories of the land that is
// large. A tap on a small land brings it near: it grows into the great one's place, which goes back behind it to where the
// small one stood, and its directories come with it.
//
// The directories themselves are drawn by the server component and handed in as they are, so every row is plain HTML in the
// website's page and in the apps' export. This draws the lands and says which one is open.
//
// THE READER'S OWN LAND FIRST, AND NOTHING MOVES AFTER THE PAGE IS DRAWN (lib/parishes/regionFirst.ts says why and how it is
// told). A reader who comes to the page from inside Purify finds their own land large from the first frame. A page opened
// from outside (a search engine, a link, the app waking on this page) was drawn by the server in the page's own order before
// any script ran, and it keeps that order for the visit.

import { Fragment, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode, type SyntheticEvent } from "react";
import { flushSync } from "react-dom";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import type { ParishRegionId } from "@/lib/parishes/finders";
import { traded } from "@/lib/parishes/landPlaces";
import { LAND_BOX, LAND_SHAPES } from "@/lib/parishes/landShapes.generated";
import { loadedOn, regionOfTimeZone, regionOrder } from "@/lib/parishes/regionFirst";
import { emWidth } from "@/lib/reading/coverText";
import { boxOf, bring, come, saidOf, setBack, setWordsBack, type Box, type Said } from "@/lib/ui/fly";
import { GLIDE_MS, canGlide } from "@/lib/ui/glide";
import { endKeepLength } from "@/lib/ui/keepLength";
import { PAGE_SCROLL } from "@/lib/ui/readingPlace";
import { CLEAR_PX } from "@/lib/ui/showOpened";
import { softTick } from "@/lib/ui/softTick";

import "./lands.css";

/** True when the page now showing is the one the document itself was loaded on (loadedOn says how). */
function loadedOnThisPage(): boolean {
  try {
    const [first] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    return loadedOn(first?.name, window.location.href);
  } catch {
    // No such record to ask: a page opened from outside, which never reorders.
    return true;
  }
}

function deviceRegion(): ParishRegionId | null {
  try {
    return loadedOnThisPage() ? null : regionOfTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  } catch {
    return null;
  }
}

const never = () => () => {};

/** The great land and its name as they go back, seen less while the other passes before them. */
const BEHIND: Keyframe[] = [{ opacity: 1 }, { opacity: 0.2, offset: 0.3 }, { opacity: 1 }];

/** How the reader left the lands, for as long as Purify is open: back from the guide, the page stands as it was. */
let left: readonly number[] | null = null;

/** How wide the longest word of the lands' names is, in its own size: lands.css gives each land the room for it. */
function longestWord(names: readonly string[]): CSSProperties {
  const words = names.flatMap((name) => name.split(/[\s-]+/));
  return { "--word": Math.max(...words.map((word) => emWidth(word, "sans") * (GEORGIAN.test(word) ? 1.06 : 1))).toFixed(2) } as CSSProperties;
}
/** Its letters are wider than those of the other scripts emWidth takes for one. */
const GEORGIAN = /\p{Script=Georgian}/u;

export type Land = { id: ParishRegionId; labelKey: string };

/**
 * The great land's name says whose directories stand under it. Where a land is tapped from so far down the page that the
 * name would stand over the screen, the page comes up to the whole of it.
 */
function keepInSight({ map, name }: { map: Box | null; name: Said | null }) {
  const roof = PAGE_SCROLL.band().top + CLEAR_PX;
  if (!map || !name || name.box.top >= roof) return;
  PAGE_SCROLL.go(window.scrollY + map.top - roof, canGlide() ? "smooth" : "instant");
}

/** `children` are the lands' directories, in the lands' own order; `foot` is the line said of each list. */
export function ParishLands({ lands, foot, children }: { lands: readonly Land[]; foot: ReactNode; children: readonly ReactNode[] }) {
  const { t } = useTranslate();
  const root = useRef<HTMLDivElement>(null);
  // The server's answer is the page's own order, and a hydration keeps it.
  const first = useSyncExternalStore(never, deviceRegion, () => null);
  const own = regionOrder(lands.map((l) => l.id), first);
  const [moved, setMoved] = useState(left);
  /** Which land stands in each place: the first place is the great one. */
  const places = moved ?? own;

  function bringNear(place: number) {
    const next = traded(places, place);
    const find = (what: string) => root.current?.querySelector<HTMLElement>(what) ?? null;
    const parts = lands.map(({ id }) => ({ map: find(`[data-land="${id}"] .land-map`), name: find(`[data-land="${id}"] .land-name`) }));
    const card = () => find(".land-list:not([hidden])");
    const stand = () => ({ lands: parts.map(({ map, name }) => ({ map: boxOf(map), name: saidOf(name) })), card: boxOf(card()) });
    const was = stand();
    softTick();
    flushSync(() => {
      left = next;
      setMoved(next);
    });
    // A shorter list may end the page over where the reader stands, and a browser then takes the page up to its new end in
    // one step. It is taken up here, before the lands are measured, so that way is part of their glide.
    endKeepLength();
    if (window.scrollY > PAGE_SCROLL.foot()) PAGE_SCROLL.go(PAGE_SCROLL.foot(), "instant");
    const now = stand();
    // Asked here, before anything moves: a question asked between two movements has the whole page laid out again.
    const rows = [...(root.current?.querySelectorAll(".land-list:not([hidden]) :is(li, .land-foot)") ?? [])].filter((row) => row.getBoundingClientRect().top < window.innerHeight * 1.5);
    keepInSight(now.lands[next[0]]);
    if (!canGlide()) return;
    parts.forEach(({ map, name }, i) => {
      const [from, to] = [was.lands[i], now.lands[i]];
      if (map && from.map && to.map) bring(map, setBack(from.map, to.map), GLIDE_MS);
      if (!name || !to.name) return;
      // A name that breaks otherwise in its new place comes in there: two breaks of one name are never drawn over each other.
      if (from.name && from.name.lines === to.name.lines) bring(name, setWordsBack(from.name, to.name), GLIDE_MS);
      else come(name, 180, 120);
    });
    for (const el of Object.values(parts[places[0]])) el?.animate(BEHIND, { duration: GLIDE_MS, easing: "linear" });
    const list = card();
    if (list && was.card && now.card) bring(list, `translateY(${was.card.top - now.card.top}px)`, GLIDE_MS);
    // The card stays, and what stands on it changes: its rows come, those too that the page brings up as it follows.
    for (const row of rows) come(row, 220);
  }

  return (
    <div ref={root} className="lands" style={longestWord(lands.map((l) => t(l.labelKey)))}>
      {own.map((i) => {
        const { id, labelKey } = lands[i];
        const place = places.indexOf(i);
        const open = place === 0;
        return (
          <Fragment key={id}>
            <h2 className="land" data-land={id} data-place={place}>
              <button type="button" className={open ? undefined : "tap-press"} aria-expanded={open} aria-disabled={open || undefined} aria-controls={`land-${id}`} onClick={open ? undefined : () => bringNear(place)}>
                <LandMap id={id} />
                <span id={`parishes-${id}`} className="land-name">
                  {t(labelKey)}
                </span>
              </button>
            </h2>
            {/* Named from its land, so each list is a landmark a screen reader can jump to, in the reader's language. */}
            <section id={`land-${id}`} aria-labelledby={`parishes-${id}`} hidden={!open} className="land-list">
              {children[i]}
              <p className="ui-caption land-foot">{foot}</p>
            </section>
          </Fragment>
        );
      })}
    </div>
  );
}

/** A picture that does not come leaves the land flat. An iPhone would draw its broken-picture mark over it. */
function flat(e: SyntheticEvent<SVGImageElement>) {
  e.currentTarget.style.display = "none";
}

/** One land from above: its coast in the look's own colour, and its mountains over it (scripts/maps/build_parish_lands.py). */
function LandMap({ id }: { id: ParishRegionId }) {
  const { width, height } = LAND_BOX;
  return (
    <span aria-hidden className="land-map">
      <svg viewBox={`0 0 ${width} ${height}`}>
        <clipPath id={`coast-${id}`}>
          <path clipRule="evenodd" d={LAND_SHAPES[id]} />
        </clipPath>
        <path fillRule="evenodd" d={LAND_SHAPES[id]} />
        <image href={`/art/lands/${id}.v1.webp`} width={width} height={height} clipPath={`url(#coast-${id})`} onError={flat} />
      </svg>
    </span>
  );
}

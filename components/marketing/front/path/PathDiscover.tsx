"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type FocusEvent, type PointerEvent } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { PATH_DISCOVER, PATH_OWN_FACE, PATH_ROW, PATH_WALL } from "@/lib/marketing/frontPath";
import type { PathSaint } from "@/lib/marketing/frontPath.server";
import { SAINT_FACES, coverFile, smallPicture } from "@/lib/today/saintFaces";
import { scrollBehavior } from "@/lib/ui/motion";
import { Held, PathHead, PathLink, Said } from "./bits";
import { ENGLISH, IN_PLACE, LABEL, QUIET, comes } from "./look";
import { PathThing, PathWords } from "./PathStage";
import { useTurn } from "./useTurn";

/** A pointer that only passes over a picture on its way does not turn the words. */
const MEANT_MS = 90;

/** The one named: smaller than what the piece says, and white, as what is in hand is. */
const NAME = "font-sans text-[17px] font-medium leading-[1.35] text-paper lg:text-[20px] lg:tracking-[-0.01em]";

/** In a phone's row: to its middle, whole. */
const toMiddle = (face: Element) => face.scrollIntoView({ inline: "center", block: "nearest", behavior: scrollBehavior() });

/**
 * Discover: the saints, by their faces. On a computer a wall of their icons, whose columns pass each other a little with
 * the scroll (path.css); on a phone one row to swipe. Under the words, or under the row, the one in hand is named. That one
 * is open: a click, or a second tap, is their page.
 */
export function PathDiscover({ index, long, saints }: { index: number; long: boolean; saints: readonly PathSaint[] }) {
  const { t } = useTranslate();
  const [at, setAt] = useState(0);
  const turn = useTurn(at);
  const who = saints[turn.shown];
  const meant = useRef(0);
  const wall = useRef<HTMLDivElement>(null);
  /** The one a tap asked for, while the row brings them to its middle. */
  const asked = useRef(-1);

  // The two with the most to say hold the place's height.
  const longest = useMemo(() => [...saints].sort((a, b) => b.name.length + b.line.length - a.name.length - a.line.length).slice(0, 2), [saints]);

  // On a phone: whoever stands nearest the row's middle. The first and the last never reach it, so near either end it is
  // looked for as much nearer that end.
  useEffect(() => {
    const row = wall.current;
    if (!row) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const reach = row.scrollWidth - row.clientWidth;
      if (reach <= 0) return;
      const box = row.getBoundingClientRect();
      const look = getComputedStyle(row);
      const faces = Array.from(row.querySelectorAll<HTMLElement>("[data-saint]")).filter((face) => face.offsetWidth);
      const edge = parseFloat(look.paddingInlineStart) + faces[0].offsetWidth / 2;
      const moved = Math.abs(row.scrollLeft);
      const along = Math.max(Math.min(box.width / 2, edge + moved), box.width - edge - (reach - moved));
      const middle = look.direction === "rtl" ? box.right - along : box.left + along;
      let nearest = Infinity;
      let who = 0;
      for (const face of faces) {
        const r = face.getBoundingClientRect();
        const gap = Math.abs(r.left + r.width / 2 - middle);
        if (gap < nearest) [nearest, who] = [gap, Number(face.dataset.saint)];
      }
      if (asked.current < 0) setAt(who);
      else if (asked.current === who) asked.current = -1;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    row.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      row.removeEventListener("scroll", onScroll);
    };
  }, []);

  // On a touch screen the first tap on a face only says who it is. The site takes every tap on a link for a visitor
  // leaving: it dims the link until its page comes (lib/nav/going.ts), and on a phone it may ask about the app first
  // (AppNudge). So this tap is taken on the window, before the site hears of it.
  useEffect(() => {
    const named = (e: MouseEvent) => {
      const face = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-saint]") : null;
      if (!face || face.hasAttribute("data-on") || !wall.current?.contains(face)) return;
      // A key's press, or a screen reader's, has already been told whose it is: it opens at once (detail 0).
      if (e.detail === 0 || !window.matchMedia("(hover: none)").matches) return;
      e.preventDefault();
      e.stopPropagation();
      const who = Number(face.dataset.saint);
      setAt(who);
      asked.current = who;
      toMiddle(face);
    };
    window.addEventListener("click", named, true);
    return () => window.removeEventListener("click", named, true);
  }, []);

  const over = (who: number) => (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(meant.current);
    meant.current = window.setTimeout(() => setAt(who), MEANT_MS);
  };

  // Reached by the keyboard. A finger's own focus comes before its tap, and must not count as one.
  const focused = (who: number) => (e: FocusEvent<HTMLAnchorElement>) => {
    if (!e.currentTarget.matches(":focus-visible")) return;
    setAt(who);
    asked.current = who;
    // The browser brings a face only as far as the row's edge, and half of its ring would be cut there.
    if (wall.current && getComputedStyle(wall.current).overflowX === "auto") toMiddle(e.currentTarget);
  };

  return (
    <section aria-labelledby="path-discover" className="path-piece path-faces">
      <PathWords index={index}>
        <PathHead id="path-discover" word={t("home.path.discover")} long={long}>
          <span {...ENGLISH} className={cn(IN_PLACE, "block")}>
            {PATH_DISCOVER.line}
          </span>
        </PathHead>
        <p {...ENGLISH} {...comes(2)} className={cn(QUIET, IN_PLACE, "mt-6 max-w-[34em] text-pretty")}>
          {PATH_DISCOVER.says}
        </p>
        <Held {...comes(3)} className="path-who" lines={longest.map((s) => [{ set: NAME, words: s.name }, { set: LABEL, words: s.line }])}>
          <p {...ENGLISH} className={IN_PLACE}>
            <Said turn={turn} by={who.slug}>
              <span className={cn(NAME, "block")}>{who.name}</span>
              <span className={cn(LABEL, "mt-1 block")}>{who.line}</span>
            </Said>
          </p>
        </Held>
        <div {...comes(3)} className="path-foot">
          <PathLink href="/saints">{t("calendar.browseAllSaints")}</PathLink>
        </div>
      </PathWords>
      <PathThing wide>
        <div
          ref={wall}
          onPointerDown={() => {
            asked.current = -1;
          }}
          onPointerLeave={() => window.clearTimeout(meant.current)}
          className="path-wall"
        >
          {PATH_WALL.map((column, c) => (
            <ul key={c} className="path-column">
              {column.map((slug) => {
                const who = saints.findIndex((s) => s.slug === slug);
                const place = (PATH_ROW as readonly string[]).indexOf(slug);
                const file = PATH_OWN_FACE[slug] ?? coverFile(slug);
                return (
                  <li key={slug} data-comes="face" data-wall={place < 0 || undefined} style={{ "--place": place } as CSSProperties}>
                    <Link
                      href={`/saints/${slug}`}
                      prefetch={false}
                      data-saint={who}
                      data-on={who === at || undefined}
                      onPointerEnter={over(who)}
                      onFocus={focused(who)}
                      {...ENGLISH}
                      aria-label={saints[who]?.name}
                      className="path-saint"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- its two sizes are already the site's own (smallPicture) */}
                      <img
                        src={smallPicture(file, 256)}
                        srcSet={`${smallPicture(file, 256)} 256w, ${smallPicture(file, 384)} 384w`}
                        sizes="(min-width: 1024px) 180px, 168px"
                        width={600}
                        height={750}
                        loading="lazy"
                        decoding="async"
                        alt=""
                        style={{ objectPosition: `50% ${SAINT_FACES[slug] ?? 30}%` }}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </PathThing>
    </section>
  );
}

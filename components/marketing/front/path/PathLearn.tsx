"use client";

import { useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { PATH_CHURCH } from "@/lib/marketing/frontPath";
import type { PathPictures } from "@/lib/marketing/frontPath.server";
import { Held, PathHead, PathLink, Said } from "./bits";
import { ENGLISH, IN_PLACE, QUIET, comes, headSize } from "./look";
import { PathThing, PathWords } from "./PathStage";
import { useNear } from "./useNear";
import { useTurn } from "./useTurn";

/** How wide a picture stands, for the browser to choose its file by. */
const SIZES = "(min-width: 1024px) 600px, (min-width: 640px) 45vw, calc(100vw - 40px)";
/** The words wait for a picture still on its way, this long at most. */
const PICTURE_MS = 1200;

/**
 * Learn: three lines on the Church, turned with one button, each with a sentence out of the library, its picture, and the
 * page that tells the rest (lib/marketing/frontPath.ts, PATH_CHURCH). The picture changes as the words do and with them:
 * it goes into the night, and the next comes out of it, so that no face is ever laid over another (path.css, .path-icon).
 */
export function PathLearn({ index, long, alts }: { index: number; long: boolean; alts: PathPictures }) {
  const { t } = useTranslate();
  const frame = useRef<HTMLDivElement>(null);
  const near = useNear(frame);
  /** The one asked for last; the one the words tell; and the one whose picture stands there. */
  const asked = useRef(0);
  const [told, setTold] = useState(0);
  const [seen, setSeen] = useState(0);
  /** How far the visitor has turned. A picture is fetched one turn ahead, once the piece is near. */
  const [far, setFar] = useState(0);
  const turn = useTurn(told);
  const { key, line, says, href, opens } = PATH_CHURCH[turn.shown];

  // A picture comes in whole, never before it can be drawn. One that does not come leaves the last where it is.
  const next = () => {
    const to = (asked.current + 1) % PATH_CHURCH.length;
    asked.current = to;
    setFar((n) => Math.max(n, to));
    const tell = () => {
      if (asked.current === to) setTold(to);
    };
    const show = () => {
      if (asked.current === to) setSeen(to);
      tell();
    };
    const picture = frame.current?.querySelectorAll("img")[to];
    if (!picture) return tell();
    window.setTimeout(tell, PICTURE_MS);
    void picture.decode().then(show, tell);
  };

  return (
    <section aria-labelledby="path-learn" className="path-piece path-learn">
      <PathWords index={index}>
        <Held className="path-first" lines={PATH_CHURCH.map((c) => [{ set: headSize(long), words: t("home.path.learn") }, { set: headSize(long), words: c.line }, { set: cn(QUIET, "mt-4 max-w-[34em] text-pretty"), words: c.says }])}>
          <PathHead id="path-learn" word={t("home.path.learn")} long={long}>
            <span aria-live="polite" {...ENGLISH} className={IN_PLACE}>
              <Said turn={turn} by={key}>
                {line}
              </Said>
            </span>
          </PathHead>
          <p aria-live="polite" {...ENGLISH} {...comes(2)} className={cn(QUIET, IN_PLACE, "mt-6 max-w-[34em] text-pretty")}>
            <Said turn={turn} by={key}>
              {says}
            </Said>
          </p>
        </Held>
        <div {...comes(3)} className="path-foot">
          <button
            type="button"
            onClick={next}
            className="tap-press inline-flex min-h-11 items-center rounded-pill px-5 font-sans text-[15px] font-medium text-paper ring-1 ring-inset ring-paper/25 transition-colors hover:bg-paper/[0.08] motion-reduce:transition-none"
          >
            {t("common.next")}
          </button>
          <Said turn={turn} by={key}>
            <PathLink href={href}>{t(opens)}</PathLink>
          </Said>
        </div>
      </PathWords>
      <PathThing>
        <div ref={frame} {...comes(0, "icon")} className="path-icons">
          {PATH_CHURCH.map(({ key, picture, wide }, i) =>
            i && !(near && i <= far + 1) ? null : (
              <picture key={key} className="contents">
                <source type="image/avif" srcSet={`/front/${picture}.v1.avif 640w, /front/${picture}-2x.v1.avif ${wide}w`} sizes={SIZES} />
                <img
                  src={`/front/${picture}.v1.webp`}
                  srcSet={`/front/${picture}.v1.webp 640w, /front/${picture}-2x.v1.webp ${wide}w`}
                  sizes={SIZES}
                  width={1290}
                  height={1359}
                  loading={i ? "eager" : "lazy"}
                  fetchPriority={i ? "low" : undefined}
                  decoding="async"
                  {...ENGLISH}
                  alt={alts[picture]}
                  data-shown={i === seen || undefined}
                  className="path-icon"
                />
              </picture>
            ),
          )}
        </div>
      </PathThing>
    </section>
  );
}

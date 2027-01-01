"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { AvailabilityLine, useChantPlay } from "@/components/chants/ChantPlay";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Pause } from "@/components/ui/icons/Pause";
import { Play } from "@/components/ui/icons/Play";
import { cn } from "@/lib/cn";
import { captionsFor, loadTiming } from "@/lib/chants/media";
import { chantTitleKey } from "@/lib/chants/names";
import { useChantPlayback } from "@/lib/chants/play";
import type { ChantTiming } from "@/lib/chants/types";
import { textDir } from "@/lib/i18n/textDir";
import { PATH_CHANT } from "@/lib/marketing/frontPath";
import type { PathChant } from "@/lib/marketing/frontPath.server";
import { lineAt, wordAt, wordsOf } from "@/lib/player/captions";
import { clockNow, subscribeClock, useSungLines } from "@/lib/player/clock";
import { Held, PathHead, PathLink, Said } from "./bits";
import { ENGLISH, LABEL, comes, headSize } from "./look";
import { PathThing, PathWords } from "./PathStage";
import { useNear } from "./useNear";
import { useTurn } from "./useTurn";

/** How wide the picture stands, for the browser to choose its file by. */
const SIZES = "(min-width: 1024px) 55vw, 110vw";
const AS_SUNG = { view: "original", en: false } as const;
/** The next words begin to come this long before their first note, so they stand there when the voice begins. */
const AHEAD_S = 0.4;
const never = () => () => {};

/**
 * Sing: a chant that plays at a tap, its words following it in the heading's own place. The psalm's lines come two by two,
 * a half of a verse and its Alleluia, and each word lights as it is sung (the chant's own timing file). Nothing sounds
 * by itself. The round button stands under the words it lights; on a phone, on the picture's foot. Where the recording
 * may not play here (PATH_CHANT.plays) the same button opens the chant's page.
 */
export function PathSing({ index, long, chant, alt }: { index: number; long: boolean; chant: PathChant; alt: string }) {
  const { t } = useTranslate();
  const title = t(chantTitleKey(chant.key));
  const href = `/chants/${chant.slug}`;
  const couplets = useMemo(() => coupletsOf(chant), [chant]);
  // The longest of them hold the place's height, so nothing under them moves as they are sung.
  const longest = useMemo(() => [...couplets].sort((a, b) => b.join(" ").length - a.join(" ").length).slice(0, 3), [couplets]);
  const picture = useRef<HTMLDivElement>(null);
  // Whether the recording may play is asked for as the piece comes near, not as the page opens. The picture says when: on
  // a computer the words of every piece stand in one place.
  const near = useNear(picture);

  return (
    <section aria-labelledby="path-sing" className="path-piece path-sing">
      <PathWords index={index}>
        <Held lines={longest.map((couplet) => [t("home.path.sing"), ...couplet].map((words) => ({ set: headSize(long), words })))}>
          <PathHead id="path-sing" word={t("home.path.sing")} long={long}>
            <SungWords couplets={couplets} chant={chant} />
          </PathHead>
        </Held>
        <div {...comes(2)} className="path-foot">
          <div className="path-play">
            {PATH_CHANT.plays && near ? (
              <PlayRound chant={chant} title={title} />
            ) : (
              <Link href={href} aria-label={`${t("prayers.play")}, ${title}`} className={ROUND}>
                <Play size={24} centered />
              </Link>
            )}
            <p className="font-sans">
              <Link href={href} prefetch={false} className="relative -my-2 inline-flex min-h-11 items-center text-[15px] font-medium text-paper transition-colors hover:text-paper/70 motion-reduce:transition-none">
                {title}
              </Link>
              {chant.variant.performer ? <span className={cn(LABEL, "-mt-2 block")}>{t("chants.sungBy", { name: chant.variant.performer })}</span> : null}
            </p>
          </div>
          <PathLink href="/chants">{t("chants.row.all")}</PathLink>
        </div>
      </PathWords>
      <PathThing wide>
        <div ref={picture} {...comes(0, "dark")} className="path-chanters">
          <picture className="contents">
            <source type="image/avif" sizes={SIZES} srcSet="/front/chanters.v2.avif 1024w, /front/chanters-2x.v2.avif 1840w" />
            <img src="/front/chanters.v2.webp" sizes={SIZES} srcSet="/front/chanters.v2.webp 1024w, /front/chanters-2x.v2.webp 1840w" width={1024} height={765} loading="lazy" decoding="async" {...ENGLISH} alt={alt} className="block h-auto w-full max-w-none" />
          </picture>
        </div>
      </PathThing>
    </section>
  );
}

const ROUND =
  "tap-press grid size-16 shrink-0 place-items-center rounded-full bg-paper text-night transition-opacity motion-reduce:transition-none disabled:opacity-40";

/** The chant's lines two by two, as they are sung: a half of a verse, and its Alleluia. */
function coupletsOf(chant: PathChant): string[][] {
  const out: string[][] = [];
  for (let i = 0; i < chant.lines.length; i += 2) out.push(chant.lines.slice(i, i + 2).map((l) => l.text));
  return out;
}

/** The couplet being sung, its words lit as they come; before the first tap, the first at rest. */
function SungWords({ chant, couplets }: { chant: PathChant; couplets: readonly string[][] }) {
  const { variant, lines } = chant;
  const { loaded } = useChantPlayback(variant);
  const [timing, setTiming] = useState<ChantTiming | null>(null);
  useEffect(() => {
    if (!loaded || !variant.timing) return;
    let here = true;
    void loadTiming(variant.timing).then((found) => {
      if (here) setTiming(found);
    });
    return () => {
      here = false;
    };
  }, [loaded, variant.timing]);

  const source = useMemo(() => captionsFor(lines, timing, AS_SUNG), [lines, timing]);
  const sung = useSungLines(source, variant.audio.durationSec, loaded);
  const live = loaded && sung.timed;
  const word = useSyncExternalStore(
    live ? subscribeClock : never,
    () => (live && sung.current >= 0 ? wordAt(sung.lines[sung.current].words, clockNow()) : -1),
    () => -1,
  );

  // Two lines to a couplet. The one on show stays when the singing pauses or ends.
  const ahead = useSyncExternalStore(
    live ? subscribeClock : never,
    () => (live ? lineAt(sung.lines, clockNow(), AHEAD_S) : -1),
    () => -1,
  );
  const [last, setLast] = useState(0);
  const now = ahead >= 0 ? Math.floor(ahead / 2) : last;
  if (now !== last) setLast(now);
  const turn = useTurn(now);
  const c = turn.shown;

  return (
    <Said turn={turn} by={c}>
      {couplets[c].map((text, half) => {
        const at = c * 2 + half;
        const litTo = !live ? -1 : c < now || at < sung.current ? Infinity : at === sung.current ? word : -1;
        return (
          <span key={half} lang={variant.language} dir={textDir(variant.language)} className="block rtl:text-right">
            {wordsOf(text).map((w, i) => (
              <span key={i} className={cn("transition-colors duration-200 motion-reduce:transition-none", i <= litTo && "text-paper")}>
                {/* A line of its own each: the space is for whoever hears them, and for a search engine. */}
                {i || half ? ` ${w}` : w}
              </span>
            ))}
          </span>
        );
      })}
    </Said>
  );
}

function PlayRound({ chant, title }: { chant: PathChant; title: string }) {
  const { t } = useTranslate();
  const { variant, lines } = chant;
  const [timing, setTiming] = useState<ChantTiming | undefined>();
  const { availability, playing, toggle } = useChantPlay({ slug: chant.slug, title, variant, lines, timing, coverSrc: chant.cover, open: false });
  const can = playing || availability === "playable";
  // The words' times are asked for as a hand comes to the button, so the first word lights with the first note.
  const ready = () => {
    if (variant.timing && !timing) void loadTiming(variant.timing).then((found) => found && setTiming(found));
  };
  return (
    <>
      <button
        type="button"
        onPointerEnter={ready}
        onFocus={ready}
        onClick={toggle}
        disabled={!can}
        aria-busy={availability === "checking" || undefined}
        aria-label={`${t(playing ? "prayers.pause" : "prayers.play")}, ${title}`}
        className={ROUND}
      >
        {playing ? <Pause size={24} /> : <Play size={24} centered />}
      </button>
      {can || availability === "checking" ? null : <AvailabilityLine availability={availability} className="absolute" />}
    </>
  );
}

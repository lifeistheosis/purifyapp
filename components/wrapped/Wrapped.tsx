"use client";

// The page of Purify Wrapped (N85). For a reader it plays at once, from the day it opens; before that it says when. In a
// build for Ven's own phone it is open, and asks first whose year to play: his own, or one of four made-up readers
// (lib/wrapped/madeUp.ts).
//
// The first stone falls while the year is put together, on the phone (lib/wrapped/gather.ts): nobody waits before an empty
// screen. Where the phone cannot reach it, the first time, Purify's own year is played, and their own is asked for again.

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useWrappedFilm } from "@/components/wrapped/WrappedFilm";
import { WrappedGift } from "@/components/wrapped/WrappedGift";
import { WrappedName } from "@/components/wrapped/WrappedName";
import { WrappedPlayer } from "@/components/wrapped/WrappedPlayer";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { TEST_BUILD } from "@/lib/build/testBuild";
import { readPaschaReckoning } from "@/lib/calendar/churchChoice";
import { readCalendarStyleDefault } from "@/lib/calendar/styleDefault";
import { goBack } from "@/lib/nav/goBack";
import { isNativeClient } from "@/lib/platform/native";
import { hasMarble } from "@/lib/reader/keepsakes";
import { todayKey } from "@/lib/rhythm/dayKey";
import { cameByItself, markPlayed, todayPage } from "@/lib/wrapped/byItself";
import { isOpen } from "@/lib/wrapped/dates";
import { gather } from "@/lib/wrapped/gather";
import { MADE_UP, madeUp, type MadeUp } from "@/lib/wrapped/madeUp";
import { sayIn } from "@/lib/wrapped/say";
import { picturesOf } from "@/lib/wrapped/show";
import { storyOf, waiting, type InPurify, type Telling } from "@/lib/wrapped/story";
import { readWho } from "@/lib/wrapped/who";
import { yearOf } from "@/lib/wrapped/year";

type Whose = "you" | MadeUp;

const never = () => () => {};
/** How long the story takes to go (wrapped.css, data-closing). */
const LEAVES_MS = 260;

type Told = Pick<Telling, "year" | "away" | "who" | "pictures">;

type Props = {
  purify: InPurify;
  /** The icons that may leave the phone in a film (lib/wrapped/film/leaves.ts). */
  mayLeave: readonly string[];
};

async function own(t: (key: string) => string): Promise<Omit<Told, "pictures">> {
  const found = await gather(t);
  const who = readWho();
  if (found === "away") return { year: null, away: true, who };
  return { year: found && yearOf(found, { style: readCalendarStyleDefault(), pascha: readPaschaReckoning() }), who };
}

/** A reader's year, whole, with its pictures at hand. */
async function put(whose: Whose, t: (key: string) => string, mayLeave: readonly string[]): Promise<Told> {
  const one = whose === "you" ? await own(t) : madeUp[whose];
  return { ...one, pictures: await picturesOf(one.year, isNativeClient(), mayLeave) };
}

/** One reader's year, from the first stone to the last. */
function Year({ whose, purify, mayLeave, closing, onClose }: Props & { whose: Whose; closing: boolean; onClose: () => void }) {
  const { t, tn, locale } = useTranslate();
  const [told, setTold] = useState<Told | null>(null);
  const [turn, setTurn] = useState(0);
  // The look of 2026 was theirs before, or is since a moment ago: a film was saved or shared, or none could be made.
  const [had] = useState(() => whose === "you" && hasMarble());
  const [given, setGiven] = useState<"film" | "filmless" | null>(null);
  useEffect(() => {
    let gone = false;
    void put(whose, t, mayLeave).then((found) => {
      if (!gone) setTold(found);
    });
    return () => {
      gone = true;
      setTold(null);
    };
  }, [whose, mayLeave, turn, t]);
  const say = useMemo(() => sayIn({ t, tn, locale }), [t, tn, locale]);
  const plain = useMemo(() => told && storyOf({ ...told, purify }, say), [told, purify, say]);
  const film = useWrappedFilm({ story: plain, had, onOut: () => setGiven("film"), onNone: () => setGiven("filmless") });
  const { picture } = film;
  const story = useMemo(
    () => (told && (had || given || picture) ? storyOf({ ...told, purify, gift: had || !!given, filmless: given === "filmless", picture }, say) : (plain ?? waiting(say))),
    [told, plain, had, given, picture, purify, say],
  );
  return (
    <WrappedPlayer
      story={story}
      whole={!!told}
      closing={closing}
      onClose={onClose}
      rests={film.makes}
      onScene={(id, place) => id === "film" && film.begin(place)}
      more={{
        film,
        gift: {
          end: (
            <div className="wrapped-end">
              <WrappedGift days={told?.year?.days ?? null} gives={whose === "you"} onWorn={onClose} />
            </div>
          ),
        },
        last: told?.away
          ? {
              end: (
                <div className="wrapped-end">
                  <button type="button" className="ui-full" onClick={() => setTurn((n) => n + 1)}>
                    {t("error.tryAgain")}
                  </button>
                </div>
              ),
            }
          : undefined,
      }}
    />
  );
}

export function Wrapped({ purify, mayLeave }: Props) {
  const { t } = useTranslate();
  const router = useRouter();
  // The day is the reader's own, and the page was made on another: not known until it is on their screen.
  const open = useSyncExternalStore(never, () => isOpen(todayKey()), () => null);
  // By itself it is their own that plays, at once, and Today that it came over.
  const [byItself] = useState(cameByItself);
  const [whose, setWhose] = useState<Whose | null>(TEST_BUILD && !byItself ? null : "you");
  // Played from Settings first, it does not come by itself any more. (In a build for Ven's own phone it still does.)
  useEffect(() => {
    if (open && !TEST_BUILD) markPlayed();
  }, [open]);
  const [closing, setClosing] = useState(false);
  // Back to where they were: the page's own way out. Only the list of made-up readers lies under the story.
  const leave = useCallback(() => {
    if (TEST_BUILD && !byItself) setClosing(true);
    else goBack(router, byItself ? todayPage() : "/account");
  }, [router, byItself]);
  useEffect(() => {
    if (!closing) return;
    const done = window.setTimeout(() => {
      setWhose(null);
      setClosing(false);
    }, LEAVES_MS);
    return () => window.clearTimeout(done);
  }, [closing]);

  return (
    <>
      <section className="min-h-screen bg-night px-5 pb-32 pt-8" aria-labelledby="wrapped-whose">
        {TEST_BUILD ? (
          <div className="mx-auto w-full max-w-[560px]">
            <h1 id="wrapped-whose" className="ui-heading">
              {t("wrappedNew.try.head")}
            </h1>
            <ul className="ui-group mt-4">
              {(["you", ...MADE_UP] as const).map((w) => (
                <li key={w}>
                  <button type="button" className="ui-row" onClick={() => setWhose(w)}>
                    <span className="ui-words">
                      {/* These lines are in English alone, and say so. */}
                      <span>
                        <span lang="en" dir="ltr">
                          {t(`wrappedNew.try.${w}`)}
                        </span>
                      </span>
                      <small>
                        <span lang="en" dir="ltr">
                          {t(`wrappedNew.try.${w}Hint`)}
                        </span>
                      </small>
                    </span>
                    <ChevronRight size={16} aria-hidden className="rtl:-scale-x-100" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : open === false ? (
          <div className="mx-auto w-full max-w-[560px]">
            <h1 id="wrapped-whose" className="ui-heading">
              <WrappedName />
            </h1>
            <p className="ui-line mt-2">{t("wrappedNew.opens")}</p>
          </div>
        ) : null}
      </section>
      {whose && open ? <Year key={whose} whose={whose} purify={purify} mayLeave={mayLeave} closing={closing} onClose={leave} /> : null}
    </>
  );
}

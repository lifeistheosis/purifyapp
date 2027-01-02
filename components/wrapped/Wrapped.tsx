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
import { WrappedGift } from "@/components/wrapped/WrappedGift";
import { WrappedPlayer } from "@/components/wrapped/WrappedPlayer";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { TEST_BUILD } from "@/lib/build/testBuild";
import { readPaschaReckoning } from "@/lib/calendar/churchChoice";
import { readCalendarStyleDefault } from "@/lib/calendar/styleDefault";
import { goBack } from "@/lib/nav/goBack";
import { isNativeClient } from "@/lib/platform/native";
import { todayKey } from "@/lib/rhythm/dayKey";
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
/** How long the story takes to go (wrapped.css, data-leaves). */
const LEAVES_MS = 260;

type Told = Omit<Telling, "purify">;

async function own(t: (key: string) => string): Promise<Omit<Told, "pictures">> {
  const found = await gather(t);
  const who = readWho();
  if (found === "away") return { year: null, away: true, who };
  return { year: found && yearOf(found, { style: readCalendarStyleDefault(), pascha: readPaschaReckoning() }), who };
}

/** A reader's year, whole, with its pictures at hand. */
async function put(whose: Whose, t: (key: string) => string): Promise<Told> {
  const one = whose === "you" ? await own(t) : madeUp[whose];
  return { ...one, pictures: await picturesOf(one.year, isNativeClient()) };
}

export function Wrapped({ purify }: { purify: InPurify }) {
  const { t, tn, locale } = useTranslate();
  const router = useRouter();
  // The day is the reader's own, and the page was made on another: not known until it is on their screen.
  const open = useSyncExternalStore(never, () => isOpen(todayKey()), () => null);
  const [whose, setWhose] = useState<Whose | null>(TEST_BUILD ? null : "you");
  const [told, setTold] = useState<Told | null>(null);
  const [turn, setTurn] = useState(0);
  const [leaves, setLeaves] = useState(false);
  const leave = useCallback(() => setLeaves(true), []);
  useEffect(() => {
    if (!leaves) return;
    const done = window.setTimeout(() => {
      if (!TEST_BUILD) return goBack(router, "/account");
      setWhose(null);
      setLeaves(false);
    }, LEAVES_MS);
    return () => window.clearTimeout(done);
  }, [leaves, router]);
  useEffect(() => {
    if (!whose || !open) return;
    let gone = false;
    void put(whose, t).then((found) => {
      if (!gone) setTold(found);
    });
    return () => {
      gone = true;
      setTold(null);
    };
  }, [whose, open, turn, t]);
  const story = useMemo(() => {
    const say = sayIn({ t, tn, locale });
    return told ? storyOf({ ...told, purify }, say) : waiting(say);
  }, [told, purify, t, tn, locale]);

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
                      {t(`wrappedNew.try.${w}`)}
                      <small>{t(`wrappedNew.try.${w}Hint`)}</small>
                    </span>
                    <ChevronRight size={16} aria-hidden className="rtl:-scale-x-100" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : open === false ? (
          <p className="ui-line mx-auto w-full max-w-[560px]">{t("wrappedNew.opens")}</p>
        ) : null}
      </section>
      {whose && open ? (
        <WrappedPlayer
          key={whose}
          story={story}
          whole={!!told}
          leaves={leaves}
          onClose={leave}
          end={
            told?.away ? (
              <button type="button" className="ui-full" onClick={() => setTurn((n) => n + 1)}>
                {t("error.tryAgain")}
              </button>
            ) : told ? (
              <WrappedGift days={told.year?.days ?? null} gives={whose === "you"} onWorn={leave} />
            ) : null
          }
        />
      ) : null}
    </>
  );
}

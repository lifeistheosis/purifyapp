"use client";

// The page of Purify Wrapped (N85). For a reader it plays at once, from the day it opens; before that it says when. In a
// build for Ven's own phone it is open, and asks first whose year to play: his own, or one of four made-up readers
// (lib/wrapped/madeUp.ts).

import { useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { WrappedPlayer } from "@/components/wrapped/WrappedPlayer";
import { TEST_BUILD } from "@/lib/build/testBuild";
import { goBack } from "@/lib/nav/goBack";
import { todayKey } from "@/lib/rhythm/dayKey";
import { isOpen } from "@/lib/wrapped/dates";
import { MADE_UP, madeUp, type MadeUp } from "@/lib/wrapped/madeUp";
import { storyOf } from "@/lib/wrapped/story";

type Whose = "you" | MadeUp;

const never = () => () => {};

export function Wrapped() {
  const { t, tn } = useTranslate();
  const router = useRouter();
  // The day is the reader's own, and the page was made on another: not known until it is on their screen.
  const open = useSyncExternalStore(never, () => isOpen(todayKey()), () => null);
  const [whose, setWhose] = useState<Whose | null>(TEST_BUILD ? null : "you");
  const story = useMemo(() => {
    if (!whose || !open) return null;
    const { told, way } = whose === "you" ? madeUp.full : madeUp[whose];
    return storyOf(told, way, { t, tn });
  }, [whose, open, t, tn]);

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
      {story ? <WrappedPlayer key={whose} story={story} onClose={() => (TEST_BUILD ? setWhose(null) : goBack(router, "/account"))} /> : null}
    </>
  );
}

"use client";

import { useId } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { answerArt } from "@/lib/art/art";
import { cn } from "@/lib/cn";
import { useArt } from "@/lib/art/useArt";
import { ANSWER_PICTURES } from "@/lib/onboarding/pictures";
import { INTENTS, type Intent } from "@/lib/onboarding/space";

import { PrimaryButton } from "./PrimaryButton";

/**
 * "What are you looking for?" (1.8): the owner's pick B of round 14, picture
 * cards numbered in tap order, "one screen of many: the onboarding can have
 * as many steps as it needs" (Homebase/boards/purify-master/variants/
 * 14-onboarding.png and .html, his word of 2026-10-27).
 *
 *   - The question and its line, then the answers two across, each a picture
 *     with its name along the foot.
 *   - Pick as many as fit. Each pick shows its number in the order it was
 *     tapped; a second tap takes it out and the numbers after it close up
 *     (lib/onboarding/space.ts, togglePick).
 *   - A picked card wears a ring of the page's ink, and its number on a disc
 *     of the same; nothing glows (his word, 2026-12-26). One not picked rests
 *     a shade dimmer. The motion and the ring are app/globals.css, "What are you
 *     looking for?".
 *   - "Continue with 3" holds the foot of the screen, and the cards pass
 *     under it. With nothing picked it reads Continue and waits, as the one
 *     answer it replaces waited for a tap.
 *
 * Every answer the mockup has, since the owner's "add everything we left
 * out" (2026-10-28): its eight, its "The services" being the app's "The
 * Liturgy", and the app's other three after them, eleven in all
 * (lib/onboarding/space.ts, INTENTS). So the cards are the mockup's short
 * strips, 112 px tall, not the 4:5 cards four answers had room for; an odd
 * last one runs the width of the screen. The line each answer has under its
 * name (onboard.intent.*Sub) is not drawn, as the design draws none; a screen
 * reader says it after the name.
 */
export function LookingFor({
  picks,
  onToggle,
  onContinue,
  roomy = false,
}: {
  /** The answers picked, in the order they were tapped. */
  picks: readonly Intent[];
  onToggle: (intent: Intent) => void;
  onContinue: () => void;
  /** Three across on a computer, so the eleven and Continue are one look (the first steps; ./first/FirstSteps.tsx). */
  roomy?: boolean;
}) {
  const { t } = useTranslate();
  const id = useId();
  // Silver Night's pictures on the answers where it is on (2.0, lib/art/useArt.ts).
  const artOn = useArt();
  const count = picks.length;

  return (
    <div className="flex flex-1 flex-col md:flex-none">
      <h2
        id={`${id}q`}
        className="onboard-step-in text-balance text-[26px] leading-[1.15] text-paper"
        style={{ animationDelay: "70ms" }}
      >
        {t("onboard.intent.lookingFor")}
      </h2>
      <p
        className="onboard-step-in mt-2 font-sans text-ui leading-[1.45] text-paper/60"
        style={{ animationDelay: "130ms" }}
      >
        {t("onboard.intent.lookingForSub")}
      </p>

      <ul aria-labelledby={`${id}q`} className={cn("mt-6 grid grid-cols-2 gap-2.5", roomy && "md:grid-cols-3")}>
        {INTENTS.map((intent, i) => {
          // Its place in the order tapped, from 1; 0 when it is not picked.
          const n = picks.indexOf(intent) + 1;
          // In Silver Night, the place's own picture where it has one, the old one in grayscale where none is made yet (2.0, lib/art/art.ts).
          const art = artOn ? answerArt(intent) : null;
          const picture = art ? { ...ANSWER_PICTURES[intent], src: art.webp, focus: art.focus ?? "50% 45%" } : ANSWER_PICTURES[intent];
          // An odd last card runs across both columns.
          const wide = i === INTENTS.length - 1 && INTENTS.length % 2 === 1;
          return (
            <li key={intent} className={wide ? "col-span-2" : undefined}>
              <button
                type="button"
                aria-pressed={n > 0}
                aria-describedby={`${id}${intent}`}
                onClick={() => onToggle(intent)}
                className="ob-pick ob-rise relative block h-28 w-full overflow-hidden rounded-2xl bg-night-soft text-start"
                style={{ animationDelay: `${300 + Math.min(i, 7) * 50}ms` }}
              >
                {/* Whole over the card's ground, or not yet at all (build 85, note 52). */}
                <ArrivingImage
                  src={picture.src}
                  decoding="async"
                  draggable={false}
                  className={cn("absolute inset-0 h-full w-full object-cover", artOn && !art && "art-gray")}
                  style={{ objectPosition: picture.focus }}
                />
                {/* The page's own ground, so on Parchment it is a wash of paper with the ink on it. */}
                <span aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent from-30% to-night/90 pointer-events-none" />
                {/* A name of two lines climbs above the fade's dark foot, where the picture
                    shows through: "The Fathers' writings" read 3.2:1 on Light and 4.2:1 on
                    Candlelight by the pixels (round 2's before export, 2026-11-13). So it
                    stands in the house's halo of the page's own ground at its letters. */}
                <span className="words-halo absolute inset-x-3 bottom-2.5 font-sans text-ui font-semibold leading-[1.2] text-paper">
                  {t(`onboard.intent.${intent}`)}
                </span>
                {n > 0 ? (
                  // Keyed by the number, so it drops in again when the order closes up.
                  <span
                    key={n}
                    className="ob-pick-n ob-pop absolute end-2 top-2 grid size-[26px] place-items-center rounded-full bg-accent font-sans text-detail font-bold text-on"
                  >
                    {n}
                  </span>
                ) : null}
              </button>
              <span id={`${id}${intent}`} hidden>
                {t(`onboard.intent.${intent}Sub`)}
              </span>
            </li>
          );
        })}
      </ul>

      {/* The way on, held at the foot of a phone over a fade of the page's
          ground. A computer's window has the room: there it follows the cards. */}
      <div className="ob-foot pointer-events-none sticky z-10 -mx-6 mt-auto bg-gradient-to-b from-transparent to-night to-45% px-6 pt-10 md:static md:mx-0 md:mt-8 md:bg-none md:p-0">
        <div className="pointer-events-auto">
          <PrimaryButton onClick={onContinue} disabled={count === 0}>
            {count ? t("onboard.intent.continueWith", { count }) : t("onboard.continue")}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}

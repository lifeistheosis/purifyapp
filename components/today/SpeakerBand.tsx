"use client";

import Link from "next/link";
import { useState } from "react";

import { SourceLine } from "@/components/citations/SourceLine";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Cross } from "@/components/ui/icons/Cross";
import type { ShownCite } from "@/lib/citations/cite";
import { cn } from "@/lib/cn";
import { getLocale } from "@/lib/i18n/locales";
import { avifFor } from "@/lib/media/streamed";
import type { QuoteFace } from "@/lib/share/verseCard";
import { BAND_PORTRAIT, bandPoint, faceRows, standsOn } from "@/lib/today/saintFaces";

import { FacePortrait } from "./FacePortrait";
import { ShareMark } from "./SaintWindow";

/** Words this long are set a step smaller, as his window set them, so a long saying does not make a tower of the band. */
export const LONG_WORDS = 90;

type Props = {
  /** "Today's Saint", "From the Desert Fathers". */
  eyebrow: string;
  /** The saint's name under the eyebrow; his page, which a tap anywhere on the band opens. */
  name?: { text: string; href: string } | null;
  /** The words as they are set: the saint's in quotation marks, a saying as it stands. */
  words: string;
  /** Who said them, under the words, where the band does not name him above. */
  who?: string | null;
  /** The line every quotation wears, opening the words where they stand. */
  cite: ShownCite | null;
  /** Where `who` opens, for a verse, whose name is its place. */
  whoHref?: string;
  /** His face, or null for the cross. */
  face: QuoteFace | null;
  /** Share as a picture. */
  onShare: () => void;
  /** Names the share button for the export walk. */
  shareMark: "data-saint-share" | "data-saying-share";
} & { [attribute: `data-${string}`]: string | undefined };

/**
 * A quote standing with its speaker (1.8, round 3 r3-21, the owner's pick A,
 * "The face beside the words", his "Let's do A, the face beside the word."
 * of 2026-10-31; BUILD-80-NOTES 64). Today's saint's words and the Desert
 * Fathers' saying share it: the words whole in Lora, the speaker's portrait
 * beside them on the side he looks from (lib/today/saintFaces.ts, standsOn),
 * the source line that opens the words where they stand, and the share mark
 * that makes the picture. A speaker with no face the app may show keeps the
 * band, with the cross where he would stand and the words across it,
 * never a stand-in face.
 *
 * The quote is a card worth sharing, as the owner asks of every quote: Share
 * as a picture at its corner, and the tap to its source on the source line.
 * Where the band names a saint, a tap anywhere else on it opens his page, as
 * the band did before it had words, by the link on his name reaching over the
 * band (.today-band-link in app/globals.css); a saying asks nothing more, as
 * its card never did.
 *
 * Drawn in the palette's own tokens, so every palette re-inks it, on one flat
 * ground: the soft light behind the words and round the cross came off in 2.1
 * ("No spotlight, no glow", .claude/rules/design.md).
 */
export function SpeakerBand({ eyebrow, name, words, who, whoHref, cite, face, onShare, shareMark, ...attributes }: Props) {
  const { t, locale } = useTranslate();
  // His picture could not be had at all: the band takes its form for no face.
  const [faceless, setFaceless] = useState(false);
  const shown = face && !faceless ? face : null;
  const side = shown ? standsOn(shown.looks, getLocale(locale).dir === "rtl") : null;
  const long = words.length > LONG_WORDS;
  // The place is the link, and the printed edition stands there: here the line says whose, which work and where in it.
  const source: ShownCite | null = cite?.kind === "father" ? { ...cite, edition: undefined } : (cite ?? null);

  return (
    <article
      {...attributes}
      data-face={side ?? "none"}
      // The band is placed by the face, not by the line: the portrait stands on
      // the side the speaker looks from in every language (standsOn), so the
      // mirror check of scripts/mock-check.mjs is told why it does not turn.
      data-mock-allow="mirror"
      data-mock-why="the portrait stands on the side the speaker looks from, in every language (lib/today/saintFaces.ts, standsOn)"
      className="ui-card today-band relative isolate p-0 text-start"
      style={side ? { minHeight: BAND_PORTRAIT.minHeight } : undefined}
    >
      {shown && side ? (
        <FacePortrait
          key={shown.src}
          face={{
            src: shown.src,
            avif: avifFor(shown.src),
            point: bandPoint(shown.src, shown.point),
            rows: faceRows(shown.src),
            fallback: shown.fallback ? { src: shown.fallback.src, point: shown.fallback.point } : null,
          }}
          side={side}
          onGone={() => setFaceless(true)}
        />
      ) : null}

      <div
        // A word wider than its column, in large letters, breaks: it never runs onto his face or off the card.
        className={cn("break-words", side === "right" ? "mr-auto w-[60%] py-5 pl-5 pr-3" : side === "left" ? "ml-auto w-[57%] py-5 pl-1 pr-5" : "p-5")}
      >
        {side ? (
          <span className="ui-line block">{eyebrow}</span>
        ) : (
          <span className="flex items-center gap-[9px] pe-10">
            <span aria-hidden data-band-cross="" className="inline-flex text-paper">
              <Cross size={20} />
            </span>
            <span className="ui-line">{eyebrow}</span>
          </span>
        )}
        {name ? (
          <Link href={name.href} lang="en" dir="ltr" className="today-band-link ui-heading -mb-[11px] -mt-[9px] block pb-[11px] pt-[11px]">
            {name.text}
          </Link>
        ) : null}
        <blockquote
          lang="en" dir="ltr"
          data-band-words=""
          className={cn(
            "text-paper",
            long ? "font-serif text-body leading-[1.45]" : "font-serif text-[20px] leading-[1.4]",
            side ? "mt-2" : "mt-2.5 pe-5",
          )}
        >
          {words}
        </blockquote>
        {who ? (
          // The Father's name as the saying's source prints it, in English in every language, and said so: in Arabic it
          // ran from right to left and a screen reader read it as Arabic (the app walk, on a day of St Antony's).
          <p lang="en" dir="ltr" className="mt-3 font-sans text-ui font-semibold leading-[1.35] text-paper">
            {whoHref ? (
              <Link href={whoHref} className="tap-press hit-44 relative z-[1] inline-block">
                {who}
                <span aria-hidden className="relative top-[0.05em] text-[1.5em] font-normal leading-[0] text-paper/60">{"\u00a0\u203a"}</span>
              </Link>
            ) : (
              who
            )}
          </p>
        ) : null}
        {source ? <SourceLine cite={source} className={cn("relative z-[1] text-detail", who ? "mt-0.5" : "mt-3", side === "left" && "pr-8")} /> : null}
      </div>

      <button
        type="button"
        onClick={onShare}
        aria-label={t("today.verse.shareAsPicture")}
        aria-haspopup="dialog"
        data-saint-share={shareMark === "data-saint-share" ? "" : undefined}
        data-saying-share={shareMark === "data-saying-share" ? "" : undefined}
        // Over his portrait when he stands on that side; else on the card, as every button on a card is.
        data-over={side === "right" ? "" : undefined}
        data-mock-allow={side === "right" ? "palette" : undefined}
        data-mock-why={side === "right" ? "the design's own button over a picture: half black and white on every look" : undefined}
        className={cn(
          "tap-press ui-icon hit-44 absolute z-[1] size-[30px]",
          side !== "right" && "bg-fill",
          side ? "bottom-2.5 right-2.5" : "end-2.5 top-2.5",
        )}
      >
        <ShareMark size={15} />
      </button>
    </article>
  );
}

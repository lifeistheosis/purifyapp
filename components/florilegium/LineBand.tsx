"use client";

// A gathered line in the form Today shows it ("the face beside the word": components/today/SpeakerBand.tsx): he who said it
// at the side he looks from, his words in the middle, his name and his work at the foot. One form for the first page's deck
// and for a gathering, so a line is known again wherever it stands.
//
// A line with no picture large enough to stand so (an icon of 315 pixels is soft at that size), and any line in letters a
// quarter larger or more, takes the whole width for its words, and who said it stands small at the foot.

import Link from "next/link";
import { useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { FacePortrait } from "@/components/today/FacePortrait";
import { cn } from "@/lib/cn";
import type { FlorilegiumItem, FlorilegiumItemInput } from "@/lib/florilegium/florilegium";
import type { SourcePicture } from "@/lib/florilegium/pictures";
import { getLocale } from "@/lib/i18n/locales";
import { textDir } from "@/lib/i18n/textDir";
import { withFullStop } from "@/lib/saints/fullStop";
import { standsOn } from "@/lib/today/saintFaces";
import { onPhoneLetters } from "@/lib/ui/phoneLetters";

import { SourceMark } from "./Cover";

/** Words longer than this are set a step smaller, as on Today. */
export const LONG_WORDS = 90;

// Read from where it is written (lib/ui/phoneTextSize.ts), never as a computed style: every card asks, and each asking would
// have the whole page's styles worked out anew while it opens.
const letters = () => Number(document.documentElement.style.getPropertyValue("--letters")) || 1;

/** Whether the phone's letters are so large that two things no longer stand side by side. */
export function useLargeLetters(): boolean {
  return useSyncExternalStore(
    onPhoneLetters,
    () => letters() >= 1.25,
    () => false,
  );
}

/** Who said it and where: the two lines a source is, for a Father and for a verse. */
export const sourceOf = (item: FlorilegiumItem | FlorilegiumItemInput): { name: string; work: string | null } =>
  item.kind === "scripture" ? { name: item.reference, work: null } : { name: withFullStop(item.author), work: item.work ?? null };

/** How the words of a line are told to the browser: a verse in whatever language it was kept, a Father in the library's English. */
export function wordsSaid(item: FlorilegiumItem | FlorilegiumItemInput, textLang?: string): { lang?: string; dir: "auto" | "ltr" | "rtl" } {
  if (textLang) return { lang: textLang, dir: textDir(textLang) };
  return item.kind === "father" ? { lang: "en", dir: "ltr" } : { dir: "auto" };
}

/** The words themselves: the reading face, upright. Folded, they end in the soft fade every fold in the app ends in (useFolds measures it). */
export function LineWords({ item, fold, textLang, wide = false, className }: { item: FlorilegiumItem | FlorilegiumItemInput; fold?: number; textLang?: string; wide?: boolean; className?: string }) {
  const long = item.text.length > LONG_WORDS;
  const lead = long ? (wide ? 1.6 : 1.45) : 1.4;
  return (
    <blockquote
      {...wordsSaid(item, textLang)}
      data-card-words={fold ? "" : undefined}
      className={cn("text-ink", long ? "font-serif text-body" : "font-serif text-[20px]", fold && "post-fold", className)}
      style={{ lineHeight: lead, ...(fold ? { "--fold-lines": fold, "--fold-lead": lead } : {}) } as CSSProperties}
    >
      {item.text}
    </blockquote>
  );
}

/** The arrow of a source that opens: it follows the last word, on whichever line that is, as on Today's card. */
export function Leads() {
  return (
    <span aria-hidden className="relative top-[0.05em] text-[1.5em] font-normal leading-[0] text-quiet">
      {"\u00a0\u203a"}
    </span>
  );
}

/** Who said it, and the way to where the words stand, when they have a place in the app. */
export function SourceLink({ href, children }: { href?: string | null; children: ReactNode }) {
  return href ? (
    <Link href={href} data-line-source="" className="tap-press hit-44 relative z-[1] inline-block max-w-full">
      {children}
    </Link>
  ) : (
    children
  );
}

export function LineBand({
  item,
  picture,
  small = false,
  faceLater = false,
  eyebrow,
  fold,
  textLang,
  href,
  tools,
}: {
  item: FlorilegiumItem | FlorilegiumItemInput;
  picture: SourcePicture | null;
  /** His face small at the foot, whatever picture there is of him: it stands large on the page already, or his words are long. */
  small?: boolean;
  /** Its place is kept and his face is not drawn yet: the card is not on the screen. */
  faceLater?: boolean;
  /** The quiet line over the words: the gathering they are kept in. */
  eyebrow?: ReactNode;
  /** The most lines the words take, where the card stands beside others. */
  fold?: number;
  textLang?: string;
  /** Where the words stand, when they have a place in the app: who said it opens it. */
  href?: string | null;
  /** What stands at the card's foot, at its end: over the picture, or beside the source. */
  tools: (over: boolean) => ReactNode;
}) {
  const { locale } = useTranslate();
  const large = useLargeLetters();
  const [faceless, setFaceless] = useState(false);
  const face = picture && !small && !faceless && !large && standsLarge(picture) ? picture : null;
  const side = face ? standsOn(face.looks, getLocale(locale).dir === "rtl") : null;
  const { name, work } = sourceOf(item);
  const said = item.kind === "father" ? wordsSaid(item, textLang) : ({ dir: "auto" } as const);
  const lines = (
    <span className="grid min-w-0 gap-px">
      <span {...said} className="font-sans text-ui font-semibold leading-[1.3] text-ink">
        {name}
        {href && !work ? <Leads /> : null}
      </span>
      {work ? (
        <span {...said} className="font-sans text-caption leading-[1.35] text-quiet">
          {work}
          {href ? <Leads /> : null}
        </span>
      ) : null}
    </span>
  );
  const who = <SourceLink href={href}>{lines}</SourceLink>;

  return (
    <div
      data-line-band={side ?? "none"}
      // His face stands on the side he looks from in every language, so the card does not turn with the page.
      data-mock-allow="mirror"
      data-mock-why="the portrait stands on the side the speaker looks from, in every language (lib/today/saintFaces.ts, standsOn)"
      className={cn("relative flex min-h-full flex-1", side && "min-h-[216px]")}
    >
      {face && side && !faceLater ? (
        <FacePortrait
          key={face.key}
          face={{ src: face.src, avif: face.avif, point: face.point, fallback: face.fallback && item.kind === "father" ? { src: face.fallback.src, point: face.fallback.point } : null }}
          side={side}
          onGone={() => setFaceless(true)}
        />
      ) : null}
      <div className={cn("flex min-w-0 flex-col break-words", side === "right" ? "mr-auto w-[60%] py-5 pl-5 pr-3" : side === "left" ? "ml-auto w-[57%] py-5 pl-1 pr-5" : "w-full p-5")}>
        {eyebrow ? <p className="ui-line mb-2">{eyebrow}</p> : null}
        <LineWords item={item} fold={fold} textLang={textLang} wide={!side} />
        {side ? (
          <div className={cn("mt-auto pt-4", side === "left" && "pr-9")}>{who}</div>
        ) : (
          <div className="mt-auto flex items-center gap-3 pt-4">
            <SourceMark picture={picture} book={item.kind === "scripture"} />
            <div className="min-w-0 flex-1">{who}</div>
            {tools(false)}
          </div>
        )}
      </div>
      {/* Always in the one corner, on the picture or beside his name. */}
      {side ? <div className="absolute bottom-2 right-2 z-[1] flex">{tools(side === "right")}</div> : null}
    </div>
  );
}

/** What a button over a picture says of itself: the house's dark plate (app/pieces.css), the same in every look. */
export const overPicture = (over: boolean) =>
  over ? { "data-over": "", "data-mock-allow": "palette", "data-mock-why": "the dark plate of a button over a picture, the same in every look" } : {};

/** A picture that is sharp at a card's height: the portraits and the books' covers. The carried icons are 250 to 575 pixels wide, and stand small. */
export function standsLarge(picture: SourcePicture): boolean {
  return picture.src.includes("/covers/");
}

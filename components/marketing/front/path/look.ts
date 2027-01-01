import type { CSSProperties } from "react";

import { cn } from "@/lib/cn";

/** The first piece under the opening, by its heading: where the opening's round arrow leads (OpeningArrow.tsx). */
export const FIRST_PIECE = "path-apostles";

/** The windows on which the words of every piece share one place, once the script has taken over (PathStage.tsx; path.css). */
export const SHARED_PLACE = "(min-width: 1024px) and (min-height: 600px)";

/** What comes in on its own as the visitor reaches it, and how (path.css, "What comes"). Words, unless it is said. */
export type Comes = "words" | "verse" | "face" | "side" | "icon" | "dark" | "name" | "kin" | "foot";

/**
 * Marks what comes in as the visitor reaches it (PathNight.tsx). `beat` is its turn among the words of a piece, which on a
 * computer come one after another as their thing does (path.css, .path-words).
 */
export const comes = (beat = 0, as: Comes = "words") => ({ "data-comes": as, style: { "--beat": beat } as CSSProperties });

/** A quiet line under a heading: one, at the reading size. */
export const QUIET = "font-sans text-[15px] leading-[1.55] text-paper/70 lg:text-[16px]";
/** What a thing is, beside it. */
export const LABEL = "font-sans text-[13px] leading-[1.4] text-paper/70";

/** The size a piece's heading is set in. A few languages need a smaller one, as in the title. */
export const headSize = (long: boolean) =>
  cn(
    long
      ? "text-[min(28px,7.5vw)] md:text-[36px] xl:[@media(min-height:760px)]:text-[42px]"
      : "text-[min(32px,8.5vw)] md:text-[40px] xl:[@media(min-height:760px)]:text-[48px]",
    "font-sans font-semibold text-balance leading-[1.1] tracking-[-0.03em] [hyphens:manual] [overflow-wrap:break-word] rtl:leading-[1.3] rtl:tracking-normal",
  );

/** Words that stand in English in every language, as his priest has yet to read them: said as English, and set at the page's own side. */
export const ENGLISH = { lang: "en", dir: "ltr" } as const;
export const IN_PLACE = "rtl:text-right";

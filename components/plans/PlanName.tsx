import { Fragment, type CSSProperties } from "react";

import { emWidth } from "@/lib/reading/coverText";

/** How much wider than measured a word is drawn: the name's weight, and Georgian's letters (emWidth takes every script but Latin for one). */
const HEAVIER = 1.06;
const GEORGIAN = /\p{Script=Georgian}/u;
const wide = (word: string) => emWidth(word, "sans") * (GEORGIAN.test(word) ? 1.15 : HEAVIER);

/** A word up to this wide (in ems) stands whole in the narrowest card at 15px, and the name may be that small for it. */
const NEARLY = 6.8;

/**
 * A plan's name is as large as its longest word allows (`--word`, in the name's own size), down to a row's size: plans.css,
 * .pl-name. In the narrowest cards, a tile on a phone 320 wide, a word a little wider than that makes it a step smaller still.
 */
export function planName(name: string): CSSProperties {
  const longest = Math.max(...name.split(/\s+/).map(wide));
  return { "--word": +longest.toFixed(2), ...(longest <= NEARLY ? { "--least": "15px" } : {}) } as CSSProperties;
}

/** A space between two words, where the line may end. */
const SPACE = " ";

/**
 * The name's words, each a piece of its own (plans.css, .pl-word): a long one goes down to a line of its own whole, and is
 * parted only where it is wider than a whole line ("Weihnachts-fasten" beside its picture on a small phone).
 */
export function PlanName({ name }: { name: string }) {
  return name.split(SPACE).map((word, i) => (
    <Fragment key={i}>
      {i ? SPACE : null}
      {wide(word) > 5 ? <span className="pl-word">{word}</span> : word}
    </Fragment>
  ));
}

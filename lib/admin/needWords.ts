import { MOMENTS, type Moment } from "@/lib/drop/kit";

import { stepTitle } from "./releasePath";

/**
 * What needs him, in the words his email and his phone say it in (N53, docs/plans/update-notes/notes.md: "revamped
 * owner email designs and content context").
 *
 * The board keeps a title for each of its tasks ("2.1 drop: with the store submissions"), which is how a row of a
 * table reads and not how a person is asked. Here the thing is named first, as the app names it, then what is to be
 * done with it, as its own page of the panel says it, and where: "Purify 2.1", "Store texts, then submit both builds",
 * on Releases. What he wrote himself stays in his own words.
 *
 * Pure: the board's line in, words out.
 */

/** A thing on the board: its title, "today" or "since Jan 1" (null for a run), and the rule that put it there. */
export type BoardNeed = { text: string; when: string | null; rule?: string | null };

/** The panel's page where it is done. The row wears that page's own sign (public/email/row-<tab>.png). */
export type NeedTab = "drop" | "eikon-box" | "calendar" | "orders" | "messages";

export type Need = { name: string; line: string; tab: NeedTab };

const STEP = /^drop:(\d+(?:\.\d+)+):m:([a-z]+)$/;
const UPDATE = /^release:\d+(?:\.\d+)+$/;
const BOX = /^eikon-(open|create)(?::|$)/;

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const since = (line: string, when: string | null) => (when && when !== "today" ? `${line} · ${when}` : line);

export function needWords(n: BoardNeed): Need {
  const rule = n.rule ?? "";

  const step = STEP.exec(rule);
  if (step && (MOMENTS as readonly string[]).includes(step[2])) {
    // The name has said the version, so its step does not say it again.
    const does = stepTitle(step[2] as Moment, step[1]).replace(`${step[1]} `, "");
    return { name: `Purify ${step[1]}`, line: since(does, n.when), tab: "drop" };
  }
  if (UPDATE.test(rule)) return { name: n.text, line: n.when === "today" ? "Planned for today" : since("Planned", n.when), tab: "drop" };

  const box = BOX.exec(rule);
  if (box) {
    // Months missed are said once, "The EIKON Box drop: not opened for 2 months" (planner.ts, runsOf).
    const missed = n.when === null ? n.text.split(": ")[1] : undefined;
    const line = missed ? (box[1] === "create" ? `The next drop: ${missed}` : cap(missed)) : n.text.replace(" EIKON Box", "");
    return { name: "The EIKON Box", line: since(line, n.when), tab: "eikon-box" };
  }

  return { name: n.text, line: n.when ? cap(n.when) : "", tab: "calendar" };
}

/** A name inside a sentence: "the EIKON Box", "a refund request", and his own words and Purify's name as they stand. */
export const inSentence = (name: string): string => name.replace(/^(The|A|An) /, (w) => w.toLowerCase());

/** One thing in one breath, for a line on his phone: "Purify 2.1 (store texts, then submit both builds)". */
export function needInOneLine(n: BoardNeed): string {
  const { name, line } = needWords(n);
  const does = line && line !== "Today" ? line.charAt(0).toLowerCase() + line.slice(1) : "";
  return does ? `${inSentence(name)} (${does})` : inSentence(name);
}

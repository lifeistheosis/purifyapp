// How somebody who is asked for is said on a row and on their page (2.1, N46). Pure, so that the board, a profile's list and
// the page itself say the same.

import { KIND_LABEL, type CampaignKind, type ForWhom } from "./model";
import type { Person } from "./boardList";
import { dayText, setIn, standingLabel } from "./words";

type T = (key: string, replacements?: Record<string, string | number>) => string;
type Tn = (key: string, count: number, replacements?: Record<string, string | number>) => string;

/** "For Maria". One of July's has a title and no name, and is called by it. */
export function calledFor(name: string | null, title: string, t: T): string {
  return name ? setIn(t("prayNew.for"), { name }) : title;
}

/** What is asked: "An illness", or "Memory eternal" for the reposed. Nothing for what its asker put under no head. */
export function needSaid(forWhom: ForWhom, kind: CampaignKind | null, t: T): string {
  if (forWhom === "departed") return t("shop.memoryEternal");
  return kind && kind !== "other" ? t(KIND_LABEL[kind]) : "";
}

export function untilSaid(day: string | null, t: T, locale: string): string {
  const date = dayText(day, locale);
  return date ? t("prayers.diptychs.wallUntil", { date }) : "";
}

/** The quiet line of a row, each fact by itself. */
export function personFacts(p: Person, t: T, locale: string): string[] {
  const until = untilSaid(p.until, t, locale);
  const says = (): string[] => {
    switch (p.standing) {
      case "waiting":
        return [t("campaigns.waiting")];
      case "own":
        return [t("prayNew.yours"), until];
      case "over":
        return [t("prayNew.yours"), t((p.closed && standingLabel(p.closed)) || "campaigns.ended")];
      case "carried":
        return [t("community.wallInMyPrayers"), until];
      case "asked":
        // Only where the server says that nobody has (docs/plans/update-notes/community/pray/, counting).
        return [p.circle ?? "", needSaid(p.forWhom, p.kind, t), p.prayed === 0 ? t("prayNew.first") : until];
    }
  };
  return says().filter(Boolean);
}

/** "86 people have prayed. Someone just prayed." Nothing where no count is said, and never a zero. */
export function prayedSaid(c: { prayed?: number | null; just_prayed?: boolean }, tn: Tn, t: T): string {
  if (!c.prayed) return "";
  const many = tn("prayNew.prayed", c.prayed);
  return c.just_prayed ? `${many} ${t("prayNew.just")}` : many;
}

import type { ComposeKind } from "./compose";
import type { FeedFilter } from "./halves";

/**
 * Ask a Priest only while there is a priest to ask (2.1, the fifty, 32, his
 * yes of 2026-12-14): the tab promised an answer that might never come, in
 * the most trusted part of the app. It opens with the first person the team
 * verifies (his yes of 2026-12-23, "yes build it like this": until then it
 * waited for one of them to have answered somewhere first, so the first
 * priest found no door), and while none is verified the tab and the page's
 * own door to ask stand aside. While that is not known (a phone off line, the
 * website without its table) they stay, as they were.
 *
 * Who answers is still said only of those who do: the verified clergy who
 * answered in Community in the last thirty days, counted once each.
 */
export const CLERGY_ACTIVE_DAYS = 30;

/** What the website says of its verified clergy (app/api/community/clergy): counts alone, null when not known. */
export type ClergyHere = {
  /** Answered in the last thirty days. */
  active: number | null;
  /** Verified, whether or not they have answered yet. */
  verified: number | null;
};

/** The clergy who answered, each once, from the replies read (their writer's id). */
export function activeClergy(rows: readonly { user_id?: unknown }[] | null | undefined): number {
  return new Set((rows ?? []).map((r) => r.user_id).filter((id): id is string => typeof id === "string" && id.length > 0)).size;
}

/** The answer, read safely: each a whole number, or null when it says nothing usable. */
export function clergyHereOf(body: unknown): ClergyHere {
  const n = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v >= 0 ? v : null);
  const b = (body ?? {}) as { active?: unknown; verified?: unknown };
  return { active: n(b.active), verified: n(b.verified) };
}

/** Whether Ask a Priest stands: shut only when it is known that no one is verified and no one has answered. */
export function askStands(here: ClergyHere | null | undefined): boolean {
  if (!here || (here.active === null && here.verified === null)) return true;
  return (here.active ?? 0) > 0 || (here.verified ?? 0) > 0;
}

/** The tabs drawn. */
export function tabsWithClergy(tabs: readonly FeedFilter[], stands: boolean): FeedFilter[] {
  return stands ? [...tabs] : tabs.filter((tab) => tab !== "questions");
}

/** The kinds the compose page offers. */
export function kindsWithClergy(kinds: readonly ComposeKind[], stands: boolean): ComposeKind[] {
  return stands ? [...kinds] : kinds.filter((kind) => kind !== "question");
}

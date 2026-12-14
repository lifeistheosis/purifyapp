import type { ComposeKind } from "./compose";
import type { FeedFilter } from "./halves";

/**
 * Ask a Priest only while a verified priest answers (2.1, the fifty, 32, his
 * yes of 2026-12-14): the tab promised an answer that might never come, in
 * the most trusted part of the app. The verified clergy who answered in
 * Community in the last thirty days are counted once each
 * (app/api/community/clergy). While none has, the tab and the page's own
 * door to ask stand aside; while the count is not known (a phone off line,
 * the website without its table) they stay, as they were.
 */
export const CLERGY_ACTIVE_DAYS = 30;

/** The clergy who answered, each once, from the replies read (their writer's id). */
export function activeClergy(rows: readonly { user_id?: unknown }[] | null | undefined): number {
  return new Set((rows ?? []).map((r) => r.user_id).filter((id): id is string => typeof id === "string" && id.length > 0)).size;
}

/** The answer's count, read safely: a whole number, or null when the answer says nothing usable. */
export function clergyCountOf(body: unknown): number | null {
  const n = (body as { active?: unknown } | null)?.active;
  return typeof n === "number" && Number.isInteger(n) && n >= 0 ? n : null;
}

/** The tabs drawn: Ask a Priest leaves only when it is known that no clergy answer. */
export function tabsWithClergy(tabs: readonly FeedFilter[], active: number | null): FeedFilter[] {
  return active === 0 ? tabs.filter((tab) => tab !== "questions") : [...tabs];
}

/** The kinds the compose page offers: a question leaves only when it is known that no clergy answer. */
export function kindsWithClergy(kinds: readonly ComposeKind[], active: number | null): ComposeKind[] {
  return active === 0 ? kinds.filter((kind) => kind !== "question") : [...kinds];
}

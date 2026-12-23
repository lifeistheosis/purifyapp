// The news that the team verified this reader as clergy (his word, 2026-12-23: "whenever I accept them ... they get a
// notification or they get a pop-up explaining what their account now is available to do", then "yes build it like
// this"; docs/plans/v2.1/priest-welcome/README.md).
//
// It is their own row of clergy_verifications, read with the inbox the bell already asks for
// (app/api/community/notifications, ./clergyNewsRead.ts), so nobody else's phone asks for anything more. From it come
// the welcome that opens once (components/community/ClergyWelcomeHost.tsx) and the bell's line, which stays and opens
// the welcome again (components/nav/bell/BellRows.tsx).
//
// "Once" is kept as what a reader swiped out of the bell is kept (lib/notifications/removed.ts): on the device, and
// with their account in notification_removals, so a welcome closed on a computer does not open again on the phone.
//
// Pure: no React, no storage, no network.

import { HISTORY_DAYS, type FeedItem } from "@/lib/notifications/feed";
import { isClergyRank, type ClergyMark, type ClergyRank } from "@/lib/profile/clergy";

export type ClergyNews = {
  /** Null on a seal granted before the rank was recorded. */
  rank: ClergyRank | null;
  parish: string | null;
  jurisdiction: string | null;
  /** When the team accepted them, or null when it was not written down. */
  at: string | null;
  /** They have closed their welcome, on this device or another. */
  welcomed: boolean;
};

const words = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);

/** The website's answer, read safely: null unless it says they are verified. */
export function clergyNewsOf(v: unknown): ClergyNews | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const n = v as Record<string, unknown>;
  const at = words(n.at);
  return {
    rank: isClergyRank(n.rank) ? n.rank : null,
    parish: words(n.parish),
    jurisdiction: words(n.jurisdiction),
    at: at && Number.isFinite(Date.parse(at)) ? at : null,
    welcomed: n.welcomed === true,
  };
}

/** What their seal says. */
export function clergyMarkOf(news: Pick<ClergyNews, "rank">): ClergyMark {
  return news.rank ?? "clergy";
}

/** Where they serve, as their profile says it: the parish or monastery, then the jurisdiction. */
export function clergyServes(news: Pick<ClergyNews, "parish" | "jurisdiction">): string[] {
  return [news.parish, news.jurisdiction].filter((s): s is string => s !== null);
}

// Both are named by the account, because a device's own list is one list for everyone who signs in on it: two priests
// who share a computer are each welcomed.

/** The bell's line. */
export function clergyRowKey(owner: string): string {
  return `clergy:${owner}`;
}

/** The welcome, once closed. It names no row of the bell, so nothing there is hidden by it. */
export function clergyWelcomeKey(owner: string): string {
  return `clergy-welcome:${owner}`;
}

/** The bell's line, on the day they were accepted; new until the welcome has been closed. */
export function clergyItems(news: ClergyNews | null, owner: string | null): FeedItem[] {
  if (!news || !owner || !news.at) return [];
  return [{ key: clergyRowKey(owner), kind: "clergy", at: news.at, href: null, fresh: !news.welcomed, title: clergyMarkOf(news) }];
}

/** Whether that line is new to them and stands in the bell now: not swiped out of it, nor older than the bell keeps. */
export function clergyRowNew(news: ClergyNews | null, owner: string | null, removed: ReadonlySet<string>, now = Date.now()): boolean {
  const [row] = clergyItems(news, owner);
  return Boolean(row?.fresh) && !removed.has(row.key) && now - Date.parse(row.at) < HISTORY_DAYS * 86_400_000;
}

/** Where the welcome never opens by itself: the team's own pages, a sign-in, a payment. Nor over a prayer, below. */
const NOT_ON = ["/admin", "/owner", "/signin", "/signup", "/signout", "/forgot", "/reset", "/set-password", "/auth", "/email", "/premium", "/shop/cart", "/shop/checkout"];

export function welcomeMayOpenOn(pathname: string): boolean {
  if (NOT_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return false;
  // /prayers/today is the website's Today on a computer, not a prayer.
  return !/^\/prayers\/(?!today\/?$)[^/]/.test(pathname);
}

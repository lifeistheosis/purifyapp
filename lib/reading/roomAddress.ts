/**
 * The Library's two faces under one address: its front page, and its list (the search, or a See all), which is the same
 * page with a question after it (/reading/?length=under20). How one turns into the other and back is here, apart from
 * React, so it can be tested with a stubbed window (lib/reading/__tests__/roomAddress.test.ts); what is drawn is
 * components/reading/ReadingRoom.tsx.
 *
 * A list opened over the front page is a step forward, so one Back closes it. Until January 2027 the search wrote its step
 * with the router's own state on it, which the router takes for its own and tells nobody of: Back took the address home and
 * the search stood there still, and the next Back left the Library (found in Android 127, and so since 122). Now the router
 * hears every such step, and the room reads each from the router alone (useSearchParams): a listener of its own beside the
 * router's came before it or after it as the page happened to have been put together.
 */

/** What a list's address may ask for. */
const ASKS = ["q", "theme", "author", "era", "length", "tradition"] as const;

/** Whether an address shows the list. */
export function isList(search: string): boolean {
  const params = new URLSearchParams(search);
  return ASKS.some((k) => params.has(k));
}

/** An address's question as the router gives it, so two can be compared. */
export const plain = (search: string): string => new URLSearchParams(search).toString();

/** The mark of a step the Library took itself, and how far down its front page stood as it did. */
const MARK = "purifyLibrary";
type Step = { top: number };
type Room = Pick<Window, "location" | "history">;

/** The list opens over the front page. Its state is its own and never the router's, so the router hears of it too. */
export function stepInto(search: string, top: number, win: Room = window): void {
  win.history.pushState({ [MARK]: { top } satisfies Step }, "", `${win.location.pathname}?${search}`);
}

/** The list asks for something else (a word typed, a filter): the same step with another address, which nobody need hear of. */
export function rewrite(search: string, win: Room = window): void {
  win.history.replaceState(win.history.state, "", `${win.location.pathname}?${search}`);
}

/** The step this page stands on, where the Library took it; null for a list opened by its address. */
export function stepHere(win: Room = window): Step | null {
  const step = (win.history.state as Record<string, Step> | null)?.[MARK];
  return step && typeof step.top === "number" ? step : null;
}

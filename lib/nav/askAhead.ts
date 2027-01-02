/**
 * What a page reads from the server, asked at the tap that opens it (2.1, note 44).
 *
 * A page asks in its first effect: after its code was found, run and drawn. On an older phone that is half a second after
 * the tap, and the server's answer was waited for on top of it. So Community came in empty, stood grey, and was drawn a
 * second time with its posts. But the tap already says which page is coming: a page leaves its question here, the tap asks
 * it (lib/nav/going.ts), and the page takes the answer when it is drawn, often with its first frame.
 *
 * The question is left by the page's own code, which the apps run ahead of the tap (lib/nav/readyAhead.ts), so the frame
 * round every page carries none of it. And only a tap asks: nothing is read from the server for a page nobody opened.
 */
/** `search` is the tapped address's query, where it names what is opened: one post of Community. */
type Ask = (search: string) => void;
const questions = new Map<string, Ask>();

const named = (pathname: string): string => pathname.replace(/\/+$/, "") || "/";

/** A page's own code says what its opening asks. */
export function askAtTheTap(pathname: string, ask: Ask): void {
  questions.set(named(pathname), ask);
}

/** A link to this page was tapped, and the reader is on the way to it. */
export function askAhead({ pathname, search }: { pathname: string; search: string }): void {
  questions.get(named(pathname))?.(search);
}

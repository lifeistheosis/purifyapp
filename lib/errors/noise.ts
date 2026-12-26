/**
 * Errors the errors list leaves out, because they say nothing about Purify's
 * own code (readers' errors of 2026-12-01 to 2026-12-08, exported from the
 * admin's errors view). Each kind is named with why; anything else is
 * reported. lib/errors/__tests__/noise.test.ts holds each filter to the
 * messages it was made for, and to real errors that must still get through.
 *
 * Pure: no window.
 */

export type NoiseInput = { message?: string; name?: string };

const KINDS: { why: string; test: (m: string, name: string) => boolean }[] = [
  // A request the page itself cancelled on its way elsewhere.
  { why: "cancelled request", test: (_m, name) => name === "AbortError" },
  // The browser's own notice, harmless.
  { why: "ResizeObserver notice", test: (m) => /^ResizeObserver loop/.test(m) },
  // A script from another origin, whose error the browser hides from us.
  { why: "cross-origin script", test: (m) => m === "Script error." || m === "Script error" },
  // A View Transition the browser aborted: the page went to the background,
  // the screen changed size, it could not picture the page, or the new page
  // took longer than the four seconds it waits. The change itself still
  // happened. React's own route transitions raise it too, with the browser's
  // newer wording that React does not yet recognise.
  {
    why: "aborted view transition",
    test: (m) =>
      /Transition was aborted because of (invalid state|timeout in DOM update)/i.test(m) ||
      /view transition was skipped/i.test(m) ||
      /Skipping view transition/i.test(m),
  },
  // A crypto-wallet browser extension touching window.ethereum on every page.
  { why: "wallet extension", test: (m) => /\bwindow\.ethereum\b/.test(m) },
  // Link-scanning crawlers (Outlook's Safe Links and the like) calling into
  // a page that is not theirs.
  { why: "link scanner", test: (m) => /^Object Not Found Matching Id:\d+, MethodName:\w+, ParamCount:\d+/.test(m) },
  // A plain network failure: the connection dropped or the reader is
  // offline. Not a fault in the page, and the page says so where it matters.
  {
    why: "network dropped",
    test: (m) =>
      /^(TypeError: )?(Failed to fetch|Load failed|NetworkError when attempting to fetch resource\.?|The network connection was lost\.?|The Internet connection appears to be offline\.?)$/.test(
        m.trim(),
      ),
  },
];

/** Why an error is left out of the errors list, or null when it is reported. */
export function noiseKind({ message, name }: NoiseInput): string | null {
  const m = typeof message === "string" ? message : "";
  const n = typeof name === "string" ? name : "";
  for (const k of KINDS) if (k.test(m, n)) return k.why;
  return null;
}

/** Whether an error is left out of the errors list. */
export function isNoise(input: NoiseInput): boolean {
  return noiseKind(input) !== null;
}

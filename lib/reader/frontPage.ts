/**
 * The website's front page wears its own default palette, whatever a reader has chosen (2.0, his word of
 * 2026-12-06, after 2026 Christmas painted it white and green for him: "ensure the web design default is on
 * default color for when users go to see it").
 *
 * A reader's palette is the app's palette (components/theme/AppThemeController.tsx): it follows them to every
 * page they read. The front page is not one of them. It is the website's own design, the page a visitor is
 * shown, so it stands in the default palette for everyone, and a reader's own comes back the moment they open
 * any other page. Its look's picture already stood down there (app/globals.css, [data-no-room]).
 *
 * The apps' "/" is Today, a reader's page, and keeps the reader's palette. The shells load the export from
 * localhost with no port (https://localhost on Android, capacitor://localhost on iOS, and the export walks'
 * own shell, scripts/lib/shell-server.mjs); a local server has a port, and is the website.
 *
 * Held by lib/reader/__tests__/frontPageDefault.test.ts, which runs the pre-paint script itself.
 */

export type Where = { pathname: string; hostname: string; port: string };

/** True on the website's front page, where the default palette is worn. */
export function wearsDefaultPalette(where: Where): boolean {
  const shell = where.hostname === "localhost" && where.port === "";
  return !shell && (where.pathname === "/" || where.pathname === "");
}

/**
 * The same rule as an expression over `location`, for the pre-paint script (lib/reader/prepaint.ts), which
 * runs before anything is drawn and so cannot import this module. Where there is no location at all (the
 * tests' own stand-in pages), it is not the front page.
 */
export const DEFAULT_PALETTE_HERE =
  "typeof location!=='undefined'&&(location.pathname==='/'||location.pathname==='')&&!(location.hostname==='localhost'&&location.port==='')";

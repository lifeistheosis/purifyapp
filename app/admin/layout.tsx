import { headers } from "next/headers";
import { NONCE_HEADER } from "@/lib/security/headers";
import { ADMIN_FACES } from "./fonts/google";
import "./admin-theme.css";

// The panel's two faces, the same pair the SSM board is set in, and its markers' face. Loaded here
// and not in app/layout.tsx so that only /admin routes carry them: a reader
// never downloads a font the reader app does not use, and the native export
// never bundles one, because scripts/native-build.mjs stashes this tree.
//
// Inter since 2026-12-02, the SSM board's own face now (his word: its design 1:1); Plex Mono stays
// for the figures and handles, as on the board. `subsets` names what is PRELOADED; the other scripts
// a face covers (Greek and Cyrillic, which a customer's name can be in) still get their @font-face
// rule and load on first use.
//
// The markers, drawn in one ink: the tabs use emoji as markers (a category in the shop pickers, a
// stage in Fulfillment, a kind of task on the week's board), and on a panel with no hue a row of them
// read louder than the status beside it. Noto Emoji is the outline cut of the same set, so each
// marker takes the colour and the weight of the text it sits in. It is applied to markers only, by
// components/admin/Mark.tsx and the .adm-mark class, and is not in the panel's font stack: an emoji
// someone typed, or one in copy about to be sent, stays as written. preload: false, since most admin
// screens show no marker, and its file is cut into ranges.
//
// All three are kept in the project and set by next/font/local with Google's own rules, so a build
// never asks Google for them (his word, 2026-12-16: "Fix the fonts"): app/admin/fonts/google,
// written by scripts/fonts/google-fonts.mjs, where each face's options are.

// The family names, handed to admin-theme.css as custom properties on :root.
//
// On :root rather than as next/font's `variable` class on a wrapper here,
// for the reason the theme attribute lives on <html>: the Modal, the Select
// menu and the phone's navigation sheet are portalled to <body>. Each carries
// .adm, but none sits inside anything this layout renders, so a variable set
// on a wrapper would reach the shell and miss every dialog.
//
// A string built at module scope from the faces' own family lists (each face, then its fallback),
// never from a request.
const ADM_FONT_VARS =
  ":root{" +
  `--adm-font-sans:${ADMIN_FACES.sans};` +
  `--adm-font-mono:${ADMIN_FACES.mono};` +
  `--adm-font-emoji:${ADMIN_FACES.emoji}` +
  "}";

// Owns three things for every page under /admin: the theme stylesheet, the
// fonts it is set in, and the attribute that picks which of its two palettes
// is live.
//
// The stylesheet import moved here from app/admin/page.tsx so that the theme
// covers /admin/preview and /admin/shell-preview too. The auth gate in
// page.tsx is untouched.
//
// force-dynamic because of headers() below. Unlike app/layout.tsx this needs
// no IS_STATIC_EXPORT guard: scripts/native-build.mjs stashes the whole
// app/admin tree out of the native export, so this file only ever exists in
// a web build, where a request and a nonce always exist.
export const dynamic = "force-dynamic";

// Sets the admin palette before the first paint. Kept as a string literal so
// nothing here depends on bundling order, and deliberately tiny: it runs
// ahead of the shell markup on every cold load.
//
// The OS preference is read here and only here, and only when the operator
// has not chosen. Doing it as a CSS @media block instead would need a third
// override table so that an explicit dark choice could still beat a light OS
// setting, which is three times the palette surface for no gain.
//
// The try/catch matters: storage can be blocked, and a blocked storage API
// must fall back to a theme rather than throw before anything has rendered.
// With JS off the admin renders dark, which is the historical look.
const ADM_THEME_PREPAINT = [
  "(function(){try{",
  "var d=document.documentElement,v=null;",
  "try{v=localStorage.getItem('purify.admin.theme')}catch(e){}",
  "if(v!=='light'&&v!=='dark'){",
  "v=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches)?'light':'dark';}",
  "d.setAttribute('data-adm-theme',v);",
  "}catch(e){}})();",
].join("");

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Per-request CSP nonce, set by proxy.ts. lib/security/headers.ts builds
  // script-src with 'strict-dynamic', so an inline script without the nonce
  // would be reported today and blocked the moment the policy stops being
  // Report-Only.
  const nonce = (await headers()).get(NONCE_HEADER) ?? undefined;

  return (
    <>
      {/* No nonce: lib/security/headers.ts allows inline styles outright
          (style-src 'unsafe-inline'), which every style attribute in the
          panel already depends on. */}
      <style>{ADM_FONT_VARS}</style>
      {/* suppressHydrationWarning for the reason app/layout.tsx gives beside
          its own pre-paint scripts: a browser hides the nonce attribute once
          it has parsed the tag, so React finds nonce="" where it rendered a
          value and reports a mismatch on every admin page in development. */}
      <script
        nonce={nonce}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: ADM_THEME_PREPAINT }}
      />
      {/* Not a reader's room: a look's picture and its foot stand down here (app/globals.css,
          [data-no-room]; his word of 2026-12-06, "the Christmas theme is clashing with the admin panel"). */}
      <span hidden data-no-room="" />
      {children}
    </>
  );
}

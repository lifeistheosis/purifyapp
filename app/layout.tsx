import type { Metadata, Viewport } from "next";
import {
 Cardo,
 DM_Sans,
 DM_Serif_Display,
 Lora,
 Noto_Naskh_Arabic,
 Noto_Sans,
 Noto_Sans_Arabic,
 Noto_Sans_Devanagari,
 Noto_Sans_Georgian,
 Noto_Serif,
 Noto_Serif_Georgian,
} from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";
import { RootFrame } from "@/components/layout/RootFrame";
import { ACCOUNTS_PREPAINT } from "@/lib/accounts/ownership";
import { THEME_PREPAINT } from "@/lib/reader/prepaint";
import { DESKTOP_HOME_PREPAINT } from "@/lib/desktop/homeRedirect";
import { MOTION_PREPAINT } from "@/lib/ui/motionPrepaint";
import { STORE_PREPAINT } from "@/lib/platform/storePrepaint";
import { STREAK_PREPAINT } from "@/lib/streak/streakPrepaint";
import { PLUS_PREPAINT } from "@/lib/entitlements/plusPrepaint";
import { BIBLE_PREPAINT } from "@/lib/bible/firstTime";
import { doorPrepaint } from "@/lib/campaigns/doorPrepaint";
import { LANGUAGE_PREPAINT } from "@/lib/i18n/languagePrepaint";
import { serverOpening } from "@/lib/campaigns/opening";
import { bankHasQuestions } from "@/lib/catechism/bank";
import { SITE_URL } from "@/lib/site";
import { getServerLocale } from "@/lib/i18n/server";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n/locales";
import { NONCE_HEADER } from "@/lib/security/headers";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { isTestWeb } from "@/lib/testWeb";
import { ART_LIVE } from "@/lib/art/art";

const dmSans = DM_Sans({
 variable: "--font-dm-sans",
 subsets: ["latin", "latin-ext"],
 display: "swap",
});

const dmSerif = DM_Serif_Display({
 variable: "--font-dm-serif",
 subsets: ["latin", "latin-ext"],
 weight: "400",
 display: "swap",
});

const lora = Lora({
 variable: "--font-lora",
 subsets: ["latin", "latin-ext"],
 display: "swap",
 // Variable font, pulls 400 / 500 / 600 / 700 + italics.
});

// Beta 2.3 language patch: per-script fallbacks for the 21-locale UI.
// latin-ext above covers Turkish, Polish, Hungarian, Romanian diacritics.
// Everything below is preload: false on purpose: next/font still emits
// @font-face rules with unicode-range, so browsers download a script's
// files only when a page actually renders that script. Latin-script
// visitors pay nothing; the Android export bundles them all for offline.
const notoSansX = Noto_Sans({
 variable: "--font-noto-sans-x",
 subsets: ["cyrillic", "cyrillic-ext", "greek"],
 display: "swap",
 preload: false,
});

const notoSerifX = Noto_Serif({
 variable: "--font-noto-serif-x",
 subsets: ["cyrillic", "cyrillic-ext", "greek"],
 display: "swap",
 preload: false,
});

const notoSansArabic = Noto_Sans_Arabic({
 variable: "--font-noto-sans-arabic",
 subsets: ["arabic"],
 display: "swap",
 preload: false,
});

// Naskh (not Nastaliq) for Arabic and Urdu prose: Nastaliq's tall line
// boxes break the reader layout and its files are several times larger.
const notoNaskh = Noto_Naskh_Arabic({
 variable: "--font-noto-naskh",
 subsets: ["arabic"],
 display: "swap",
 preload: false,
});

const notoSansGeorgian = Noto_Sans_Georgian({
 variable: "--font-noto-sans-georgian",
 subsets: ["georgian"],
 display: "swap",
 preload: false,
});

const notoSerifGeorgian = Noto_Serif_Georgian({
 variable: "--font-noto-serif-georgian",
 subsets: ["georgian"],
 display: "swap",
 preload: false,
});

const notoSansDevanagari = Noto_Sans_Devanagari({
 variable: "--font-noto-sans-devanagari",
 subsets: ["devanagari"],
 display: "swap",
 preload: false,
});

// Cardo: a serif designed for biblical scholarship, covers polytonic Greek
// (U+1F00 to 1FFF) and Hebrew. Used only for the interlinear column.
//
// preload: false since 1.9. Left to its default it was preloaded on every
// page of the website and at every start of the apps: 9 files, 108 KB, for a
// column most readers never open (the optimization audit of 2026-11-10,
// docs/1.9-build/notes/optimization-fable.md, item 2). Its @font-face rules
// are still written, so the files are fetched the first time Greek is drawn
// in it, and `swap` shows the fallback face until they arrive.
const cardo = Cardo({
 variable: "--font-greek",
 // Hebrew from 1.9: the Old Testament's Hebrew stands under the Greek in the
 // same face (lib/bible/hebrewText.ts). Its files too are fetched only when
 // Hebrew is drawn (each subset's unicode-range).
 subsets: ["latin", "greek", "greek-ext", "hebrew"],
 weight: ["400", "700"],
 style: ["normal", "italic"],
 display: "swap",
 preload: false,
});

// The website's head: what a search engine, a link preview and a home-screen
// install read. The apps get APP_METADATA below.
const WEBSITE_METADATA: Metadata = {
 metadataBase: new URL(SITE_URL),
 title: {
 default: "Purify, Orthodox prayer, calendar, and Scripture",
 // The test web says so in every tab's title (lib/testWeb/rules.ts).
 template: isTestWeb() ? "%s | Purify test web" : "%s | Purify",
 },
 // And no search engine lists it.
 ...(isTestWeb() ? { robots: { index: false, follow: false } } : {}),
 description:
 "Daily prayer, the saint of the day, fasting status, and the Septuagint plus KJV with patristic commentary.",
 // Manifest is now generated by app/manifest.ts (typed, with shortcuts +
 // maskable icons). Next routes /manifest.webmanifest to that handler.
 manifest: "/manifest.webmanifest",
 appleWebApp: {
 capable: true,
 statusBarStyle: "black-translucent",
 title: "Purify",
 },
 applicationName: "Purify",
 keywords: [
 "Orthodox",
 "prayer",
 "Bible",
 "Septuagint",
 "patristic",
 "saints",
 "fasting",
 "calendar",
 "Jesus Prayer",
 ],
 authors: [{ name: "Purify Team" }],
 // Every page names itself (the arbiter's word of 2026-11-13, from build 95
 // note 15): its own address as its canonical and its og:url, "./" being
 // read against the page's own path, and its own title and description,
 // which Open Graph and X take from the page when nothing here names them.
 // Until then this handed "/" and "Purify" down to every page that set none
 // of its own, so nearly every page told a search engine it was a copy of
 // the home page, and unfolded as the home page where its link was pasted.
 openGraph: {
 type: "website",
 siteName: "Purify",
 url: "./",
 locale: "en_US",
 },
 twitter: {
 card: "summary_large_image",
 },
 alternates: {
 canonical: "./",
 },
};

// The apps' head. Nothing above is read inside an app: no crawler sees it,
// no link is unfurled from it, and an app is not installed from a manifest.
// But a page's head is written into its payload, twice, so in the export
// the website's thirty tags were about 2.7 KB on each of 1,916 pages, some
// 10 MB of the bundle. An app's page needs its title and nothing else.
// metadataBase stays so a page that names a path of its own still resolves.
const APP_METADATA: Metadata = {
 metadataBase: new URL(SITE_URL),
 title: WEBSITE_METADATA.title,
};

export const metadata: Metadata = IS_STATIC_EXPORT ? APP_METADATA : WEBSITE_METADATA;

export const viewport: Viewport = {
 themeColor: "#101013",
 colorScheme: "dark",
 // viewport-fit=cover lets the page extend under iOS notch / home-indicator,
 // and the new safe-area utilities in globals.css (.safe-pb / .safe-bottom)
 // keep the bottom tab bar from sitting under the home indicator on phones.
 viewportFit: "cover",
};

// Sets the palette before the first paint. The script and its allowlist of
// ids live in lib/reader/prepaint.ts, a pure module with no imports, so the
// string still depends on nothing else's bundling order and a unit test can
// hold the allowlist against READING_THEMES. The try/catch inside it matters
// because a blocked storage API must fall back to the default palette rather
// than throw before the app has rendered anything at all.

export default async function RootLayout({
 children,
}: Readonly<{
 children: React.ReactNode;
}>) {
 const localeCode = await getServerLocale();
 const localeRecord = getLocale(localeCode);
 // English rides in the client bundle (see MessagesProvider); passing it
 // here would serialize ~135 KB into every prerendered page twice. Only
 // non-English web requests (always dynamic, never exported) send their
 // catalog over the wire.
 const messages =
   localeCode === "en" ? undefined : getMessages(localeCode);
 // Per-request CSP nonce, set by middleware. The pre-paint theme script
 // below carries it, so strict-dynamic accepts that one inline script.
 // Skipped in the native static export (no request headers, and no CSP or
 // middleware there) so the root layout, and thus every page, can still be
 // statically rendered.
 const nonce = IS_STATIC_EXPORT
   ? undefined
   : (await headers()).get(NONCE_HEADER) ?? undefined;
 return (
 <html
 lang={localeCode}
 dir={localeRecord.dir}
 // Pointer until the reader reaches for the page with the keyboard
 // (components/ui/InputModality.tsx): a field a page focuses by itself, before
 // any touch, shows the quiet edge, not the keyboard's ring (build 89 note 11;
 // the campaigns chat's item 11, the page for a new post at its own address).
 data-input="pointer"
 // Silver Night, once lit (2.0, lib/art/art.ts): written here so no picture shows
 // in colour before the page wakes; components/art/ArtRoot.tsx keeps it for Testers mode.
 data-art={ART_LIVE ? "" : undefined}
 // The pre-paint scripts below set data-reading-mode (and, under /admin,
 // data-adm-theme) on this element before React hydrates, which is the
 // whole point of running them early. React sees attributes on <html> that
 // its server output did not have and warns. This is the documented escape
 // hatch for exactly that pattern, and it reaches this element's own
 // attributes only, never its subtree.
 suppressHydrationWarning
 className={`${dmSans.variable} ${dmSerif.variable} ${lora.variable} ${cardo.variable} ${notoSansX.variable} ${notoSerifX.variable} ${notoSansArabic.variable} ${notoNaskh.variable} ${notoSansGeorgian.variable} ${notoSerifGeorgian.variable} ${notoSansDevanagari.variable} h-full antialiased`}
 >
 <body className="min-h-full flex flex-col">
 {/* Every pre-paint script carries suppressHydrationWarning: browsers hide a
     nonce from the page once it has been checked, so React reads nonce=""
     where the server wrote the value and warns about a difference that is
     the browser doing its job. */}
 {/* Whose things the device holds, before anything reads them: the
     account signed in, if another account's things are here, gets its own
     (lib/accounts/ownership.ts, the account switcher, 2.0). First, as the
     palette and the streak below read what moves with an account. */}
 <script
 nonce={nonce}
 suppressHydrationWarning
 dangerouslySetInnerHTML={{ __html: ACCOUNTS_PREPAINT }}
 />
 {/* Pre-paint. The palette lives in localStorage, which the server
     cannot read, so without this the first paint is always the default
     palette and a reader on Candlelight or Parchment gets a flash of
     the wrong one on every cold load. Runs before the body renders and
     is deliberately tiny and dependency-free. Carries the CSP nonce;
     the Android export has no nonce and needs none. */}
 <script
 nonce={nonce}
 suppressHydrationWarning
 dangerouslySetInnerHTML={{ __html: THEME_PREPAINT }}
 />
 {/* The desktop app opens on Today, not on the marketing front page,
     before either paints. Does nothing outside the desktop app; see
     lib/desktop/homeRedirect.ts. */}
 <script
 nonce={nonce}
 suppressHydrationWarning
 dangerouslySetInnerHTML={{ __html: DESKTOP_HOME_PREPAINT }}
 />
 {/* Motion, before anything animates: sets data-motion on <html>, which
     every reduced-motion escape in globals.css keys to. The phone apps
     keep their motion unless the device is slow, the Windows app has a
     toggle, a browser follows its own setting. lib/ui/motionPrepaint.ts. */}
 <script
 nonce={nonce}
 suppressHydrationWarning
 dangerouslySetInnerHTML={{ __html: MOTION_PREPAINT }}
 />
 {/* The visitor's store, before the front page paints its ask: sets
     data-store on <html> on a phone or tablet in a browser, so the page
     shows one store's button from the first frame instead of two and then
     rearranging. lib/platform/storePrepaint.ts. */}
 <script
 nonce={nonce}
 suppressHydrationWarning
 dangerouslySetInnerHTML={{ __html: STORE_PREPAINT }}
 />
 {/* A kept day on this device, before Today paints: sets data-kept on
     <html>, so the rope's row holds its height only for a reader who has a
     rope to draw (no zero as a first sight, 1.9). lib/streak/streakPrepaint.ts. */}
 <script
 nonce={nonce}
 suppressHydrationWarning
 dangerouslySetInnerHTML={{ __html: STREAK_PREPAINT }}
 />
 {/* A reader's Plus, before the bars paint: sets data-holds-plus on <html>
     when the tier this device keeps is Plus or Pro, so no Plus pill stands in
     the first frame for a reader who holds it (2.1, his report of
     2026-12-11). lib/entitlements/plusPrepaint.ts. */}
 <script
 nonce={nonce}
 suppressHydrationWarning
 dangerouslySetInnerHTML={{ __html: PLUS_PREPAINT }}
 />
 {/* What the Bible's first-time words this device has shown, before a chapter paints: sets
     data-bible-hint-seen and data-bible-intro-seen on <html>, so "Before you read" and the line on
     the red verse numbers stand the first time alone and are never drawn and then taken away (2.1,
     his yes of 2026-12-14). lib/bible/firstTime.ts. */}
 <script
 nonce={nonce}
 suppressHydrationWarning
 dangerouslySetInnerHTML={{ __html: BIBLE_PREPAINT }}
 />
 {/* The reader's language, before the launch slate paints: sets lang and
     dir on <html> from the language this device last applied, else from the
     device's own, so the slate's sky is drawn the reader's way from the first
     frame and never turns under it (Updates 82). The apps only: the website's
     server writes the reader's language on <html> itself.
     lib/i18n/languagePrepaint.ts. */}
 {IS_STATIC_EXPORT ? (
 <script
 nonce={nonce}
 suppressHydrationWarning
 dangerouslySetInnerHTML={{ __html: LANGUAGE_PREPAINT }}
 />
 ) : null}
 {/* The door to Pray together, before Community paints: sets
     data-pray-door on <html> where the device already knows campaigns are
     not open for this reader, so the switch's place is not held and then
     closed under the page. The website writes its own position in (the
     apps' server may stand ahead of their build, so they read only what it
     told them last time). lib/campaigns/doorPrepaint.ts. */}
 <script
 nonce={nonce}
 suppressHydrationWarning
 dangerouslySetInnerHTML={{ __html: doorPrepaint(!IS_STATIC_EXPORT && serverOpening() === "testers") }}
 />
 {/* Everything mounted around the page is one client component, on purpose:
     each client component rendered from here is named in EVERY page's
     payload, on a line of its own. See components/layout/RootFrame.tsx,
     which also says why each of them lives at the root. */}
 <RootFrame
 locale={localeCode}
 messages={messages}
 catechismAvailable={bankHasQuestions()}
 >
 {children}
 </RootFrame>
 </body>
 </html>
 );
}

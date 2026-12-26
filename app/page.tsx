import Link from "next/link";
import Image from "next/image";
import { DesktopInstallCTA } from "@/components/pwa/DesktopInstallCTA";
import { AppNav } from "@/components/nav/AppNav";
import { Footer } from "@/components/layout/Footer";
import { HeroChristIcon } from "@/components/marketing/HeroChristIcon";
import { WhatsNewChip } from "@/components/marketing/WhatsNewChip";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { latestPatch } from "@/lib/changelog";
import { toldVersion } from "@/lib/whatsNew/opens";
import { MadeOfStrip } from "@/components/marketing/MadeOfStrip";
import { AppsSection } from "@/components/marketing/AppsSection";
import { PhoneHome } from "@/components/marketing/phoneHome/PhoneHome";
import { HomeSectionScroller } from "@/components/marketing/HomeSectionScroller";
import { TodayMobileV3 } from "@/components/today/TodayMobileV3";
import { MobileTabBar } from "@/components/nav/MobileTabBar";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";
import { getServerLocale } from "@/lib/i18n/server";
import { getMessages, t } from "@/lib/i18n";
import { numberToWordsCapitalized } from "@/lib/i18n/numberWords";
import { SAINTS } from "@/lib/saints/saints";
import { WebOnly, NativeOnly } from "@/components/platform/PlatformGate";
import { LaunchLanguageGate } from "@/components/i18n/LaunchLanguageGate";
import { LaunchFrame } from "@/components/native/LaunchFrame";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { OPEN_AT_FIRST_PAINT } from "@/lib/platform/launchFrame";
import { getStoreProof } from "@/lib/marketing/storeRatingsLive";
import { shownCite } from "@/lib/citations/shown";
import { FRONT_VERSE, FRONT_VERSE_CITE } from "@/lib/marketing/frontVerse";
import { appJsonLd } from "@/lib/seo/jsonld";

// Single source of truth for the saints corpus size: derive it from the
// data so the home copy can never drift from what /saints actually renders.
const SAINT_COUNT = SAINTS.length;

// The verse held on black, and the line under it that says where it
// stands (1.8, lib/marketing/frontVerse.ts).
const FRONT_VERSE_LINE = shownCite(FRONT_VERSE_CITE);

// ISR so the live home-page surface (Today card, daily wisdom, season
// banner, paschal greeting) refreshes daily without a redeploy.
export const revalidate = 3600;

// Four pillars, equal billing, Scripture, Saints, Calendar, Prayer.
const features = [
 {
 title: "Read with the Fathers",
 body: "The Septuagint and the King James, the Greek beside the English, with the Fathers verse by verse across twenty-three books: Chrysostom on the Gospels and Epistles, Augustine on every psalm, Basil on the six days.",
 },
 {
 title: "Lives of the saints",
 body: `${numberToWordsCapitalized(SAINT_COUNT, "en")} profiles, with their writings to read in full, from Chrysostom and Athanasius to the Theotokos and the desert fathers.`,
 },
 {
 title: "The Sacred Calendar",
 body: "Every day of the Church's year, the saint and the fast, in the New and Old (Julian) reckoning. The whole menologion at a glance.",
 },
 {
 title: "Prayer that breathes",
 body: "The Morning and Evening Rules, the Jesus Prayer, and the prayers that have carried Christians for sixteen centuries.",
 },
];

const featuresDe = [
 {
 title: "Mit den Vätern lesen",
 body: "Die Septuaginta und die King-James-Bibel, das Griechische neben dem Englischen, mit dem heiligen Johannes Chrysostomus Vers für Vers über vierzehn Bücher des Neuen Testaments.",
 },
 {
 title: "Leben der Heiligen",
 body: `${numberToWordsCapitalized(SAINT_COUNT, "de")} Profile, mit ihren Schriften, ganz zu lesen, vom heiligen Chrysostomus und Athanasius bis zur Gottesgebärerin und den Wüstenvätern.`,
 },
 {
 title: "Der heilige Kalender",
 body: "Jeder Tag des Kirchenjahres, der Heilige und das Fasten, in der Neuen und Alten (Julianischen) Reckonung. Das ganze Menologion auf einen Blick.",
 },
 {
 title: "Gebet, das atmet",
 body: "Die Morgen- und Abendregel, das Jesusgebet und die Gebete, die die Christen seit sechzehn Jahrhunderten getragen haben.",
 },
];

// Two per pillar, Scripture, Saints, Calendar, Prayer.
const categories: { label: string; href: string }[] = [
 { label: "The Gospel of John", href: "/bible/john/1" },
 { label: "The Psalter", href: "/bible/psalms/1" },
 { label: "Lives of saints", href: "/saints" },
 { label: "St. John Chrysostom", href: "/saints/john-chrysostom" },
 { label: "The Sacred Calendar", href: "/calendar" },
 { label: "Today", href: "/prayers/today" },
 { label: "Morning prayers", href: "/prayers/morning" },
 { label: "The Jesus Prayer", href: "/prayers/learning/jesus-prayer" },
];

const categoriesDe: { label: string; href: string }[] = [
 { label: "Das Evangelium nach Johannes", href: "/bible/john/1" },
 { label: "Der Psalter", href: "/bible/psalms/1" },
 { label: "Leben der Heiligen", href: "/saints" },
 { label: "Hl. Johannes Chrysostomus", href: "/saints/john-chrysostom" },
 { label: "Der heilige Kalender", href: "/calendar" },
 { label: "Heute", href: "/prayers/today" },
 { label: "Morgengebete", href: "/prayers/morning" },
 { label: "Das Jesusgebet", href: "/prayers/learning/jesus-prayer" },
];

const challenges: {
 eyebrow: string;
 title: string;
 body: string;
 href: string;
}[] = [
 {
 eyebrow: "Sixteen centuries of reading",
 title: "Read the Gospel with Chrysostom",
 body: "Open the Gospel of John and the eighty-eight homilies of St. John Chrysostom read along with you, verse by verse, in the study rail.",
 href: "/bible/john/1",
 },
 {
 eyebrow: "40-day journey",
 title: "Great Lent with the Fathers",
 body: "Walk the great fast with the saints who shaped its services. Each Sunday names a Father; each week names a theme.",
 href: "/calendar",
 },
 {
 eyebrow: "The prayer of the heart",
 title: "Learn the Jesus Prayer",
 body: "A short prayer that has carried Orthodox Christians for sixteen centuries. Pray it in the breath; the bringing-back is half the work.",
 href: "/prayers/learning/jesus-prayer",
 },
];

const challengesDe: {
 eyebrow: string;
 title: string;
 body: string;
 href: string;
}[] = [
 {
 eyebrow: "Sechzehn Jahrhunderte des Lesens",
 title: "Das Evangelium mit Chrysostomus lesen",
 body: "Schlag das Evangelium nach Johannes auf, und die achtundachtzig Homilien des heiligen Johannes Chrysostomus lesen mit dir, Vers für Vers, in der Studienspalte.",
 href: "/bible/john/1",
 },
 {
 eyebrow: "Vierzigtägige Reise",
 title: "Die große Fastenzeit mit den Vätern",
 body: "Geh das große Fasten mit den Heiligen, die seine Gottesdienste geprägt haben. Jeder Sonntag nennt einen Vater; jede Woche nennt ein Thema.",
 href: "/calendar",
 },
 {
 eyebrow: "Das Gebet des Herzens",
 title: "Lerne das Jesusgebet",
 body: "Ein kurzes Gebet, das orthodoxe Christen seit sechzehn Jahrhunderten getragen hat. Bete es im Atem; das Zurückbringen ist die halbe Arbeit.",
 href: "/prayers/learning/jesus-prayer",
 },
];

// Each section: full viewport min-height, snap-aligned, flex-centered.
// pt offsets the 72px sticky navbar so content centers in the visible area.
// Padding tightened ~20% as part of the v6.1.1 home polish (less shouty).
const sectionBase =
 "snap-start min-h-[calc(100svh-72px)] md:[min-height:100dvh] flex items-center px-5 md:px-8 pt-8 md:pt-14 pb-8 md:pb-10";

// Every section below is the computer's (768px and up). A phone has its own
// front page since 1.8 (components/marketing/phoneHome), remade at the
// owner's word of 2026-10-17, and these are hidden there.
const desktopOnly = "max-md:hidden";

export default async function Home() {
 // The stores' ratings and the chosen reviews, for both front pages: Apple's
 // read live, Google Play's from the Admin, kept in memory between visits
 // (lib/marketing/storeRatingsLive.ts). Not in the apps' export, which has
 // no server and leaves the website's front page out.
 const proof = IS_STATIC_EXPORT ? null : await getStoreProof();
 const locale = await getServerLocale();
 const isDe = locale === "de";
 const m = getMessages(locale);
 const homeFeatures = isDe ? featuresDe : features;
 // One custom illustration per pillar, keyed by index to homeFeatures:
 // Scripture (Fathers/LXX-KJV), saints, calendar, prayer.
 const featureIcons = [
 { src: "/fathers_widget_v2.png", alt: "" },
 { src: "/saint_widget_v2.png", alt: "" },
 { src: "/calendar_widget_v2.png", alt: "" },
 { src: "/pray_widget_v3.png", alt: "" },
 ];
 const homeCategories = isDe ? categoriesDe : categories;
 const homeChallenges = isDe ? challengesDe : challenges;
 return (
 <>
 {/* This document is the front door's. Inside the apps the shell hands it
 over for EVERY address, so when the app comes up on some other address
 this mark is how it knows the screen it drew is not the one that was
 asked for (lib/nav/entry.ts, read by NativeBridge). On the website an
 inner address gets its own page, which has no such mark. */}
 <span hidden data-front-door="" />
 {/* Open almost at once (1.6), on the horizon (1.8): the intro the apps
    paint before any of their code has run, and the script that lifts the
    logo screen onto it. In the apps' export only.
    lib/platform/launchFrame.ts says why, what it costs, and how to take it
    out. */}
 {IS_STATIC_EXPORT && OPEN_AT_FIRST_PAINT ? <LaunchFrame /> : null}
 {/* NATIVE app shell: the Today hero + bottom tab bar. Absent from the
 web (mobile or desktop), which gets the marketing site below. */}
 <NativeOnly>
 {/* Held until the language the app opens in is known, so the first screen
    is drawn once and in that language. Until 1.6 it was drawn in English
    and drawn again a moment later, with the splash already lifted. The
    gate renders a fragment, so the two below stay siblings. See
    lib/i18n/launchLanguage.ts. */}
 <LaunchLanguageGate>
 {/* safe-pt, as the (app) frame's <main> has (1.7): Today wears the tab
    bar every tab wears (MobileHeader), which pins at the top on scroll,
    pads itself past the status bar, and cancels this padding with a
    negative margin at rest (.tab-topbar in globals.css). Without safe-pt
    here that cancel would pull the bar under the status bar. */}
 {/* data-route-content: the target of the route-exit fade. It has to be
    a SIBLING of MobileTabBar, never an ancestor, so the bar does not fade
    with the content and the selected tab answers a tap immediately. See
    lib/ui/routeTransition.ts. */}
 <div data-route-content className="flex-1 safe-pt safe-pb">
 <TodayMobileV3 />
 </div>
 <MobileTabBar />
 </LaunchLanguageGate>
 </NativeOnly>

 {/* WEB (mobile + desktop): the responsive marketing home.

    Left out of the apps' export altogether (1.6). WebOnly unmounts it
    inside the shell, but only after the phone has been handed all of
    it: this document is the ONE the apps ever load, and it carried the
    whole website front page for the phone to read, draw behind the
    splash, fetch five pictures for, and then throw away in favour of
    Today. The export is opened by the two shells and by nothing else
    (the Windows app loads the website), so there it is simply not
    rendered. scripts/export-walk.mjs holds this. */}
 {IS_STATIC_EXPORT || !proof ? null : (
 <WebOnly>
 {/* Not a reader's room: a look's picture and its foot stand down on the website's front page
     (app/globals.css, [data-no-room]; his word of 2026-12-06, "the front page on web should have no
     artifacts on the bottom from the theme"). The apps' Today, above, keeps its own. */}
 <span hidden data-no-room="" />
 {/* Purify is an app, said where a search engine reads it (his note 39). */}
 {!IS_STATIC_EXPORT && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd(t(m, "home.heroSubtitle"))) }} />}
 {/* The website's one bar, the same on every page (his word, 2026-12-02; components/nav/AppNav.tsx). */}
 <AppNav />
 <main className="flex-1">
 {/* PHONE (under 768px): its own front page, one story read top to
 bottom, with nothing snapping (1.8). Hidden from 768px. */}
 <PhoneHome ratings={proof.ratings} reviews={proof.reviews} />

 {/* HERO. Black-and-white surface (the older blue twilight was
 swapped out for a pure dark register on the v6.1.1 polish);
 the right column now holds a still typographic accent rather
 than a phone-shaped card. */}
 <section className={`${sectionBase} ${desktopOnly} relative overflow-hidden`}>
 {/* The hero's own ground. */}
 <div
 aria-hidden
 className="lm-hero pointer-events-none absolute inset-0 hidden md:block"
 style={{
 background: [
 // Soft white halo behind the heading, quiet, candle-like.
 "radial-gradient(ellipse 75% 60% at 25% 30%, rgba(255, 255, 255, 0.05) 0%, transparent 65%)",
 // A second, fainter halo near the right column.
 "radial-gradient(ellipse 55% 45% at 80% 70%, rgba(255, 255, 255, 0.03) 0%, transparent 70%)",
 // Pure dark base, true black at the corners settling into night.
 "linear-gradient(180deg, #050505 0%, #0a0a0c 55%, #121214 100%)",
 ].join(", "),
 }}
 />
 {/* Off-canvas cross. Bled off the right edge of the viewport and
 layered behind the copy; clipped by the section's overflow-hidden.
 It used to appear only from xl (1280px), so an iPad, landscape or
 portrait, never showed it (reported 2026-09-27). From md it is
 smaller and further off the edge, and faint where it sits behind
 the heading; from xl it is the full piece, as before. Phones keep
 the plain hero. */}
 <div className="hidden md:block absolute top-1/2 right-0 -translate-y-1/2 translate-x-[30%] opacity-35 lg:translate-x-[12%] lg:opacity-70 xl:-translate-x-[4%] xl:opacity-100 pointer-events-none">
 <HeroChristIcon />
 </div>
 <div className="mx-auto max-w-[1240px] w-full relative z-10">
 <div className="text-paper max-w-[620px]">
 {/* The release chip is for returning readers. */}
 <div className="hidden md:block">
 <WhatsNewChip version={toldVersion()} tagline={latestPatch()?.title ?? "What's new"} />
 </div>
 {/* The page's one <h1> is the phone's (PhoneHero), the page a search engine reads: this document holds both, and
     the same heading stood in it twice (his note 39). Here it is a heading to a screen reader, and looks as it did. */}
 <div
 role="heading"
 aria-level={1}
 data-hero-heading=""
 style={{ animationDelay: "240ms", fontFamily: "var(--font-heading)" }}
 className="hero-copy-in text-heading md:text-display-sm lg:text-display font-bold leading-[1.05] tracking-[-0.025em]"
 >
 {t(m, "home.heroH1")}
 </div>
 <p
 style={{ animationDelay: "340ms" }}
 className="hero-copy-in font-sans text-ui md:text-ui text-paper/85 mt-6 max-w-[520px]"
 >
 {t(m, "home.heroSubtitle")}
 </p>
 {/* "See today" goes through `trailing` rather than sitting here as a
 sibling. The CTA is a column, button over install line, so a sibling in
 a centered row was centered against both and sat below the middle of
 the button. Passed in, it shares a row with the button alone. */}
 <div style={{ animationDelay: "440ms" }} className="hero-copy-in mt-10 hidden md:block">
 <DesktopInstallCTA
 variant="inverse"
 trailing={
 <Link
 href="/calendar"
 className="font-sans text-ui font-medium text-paper/80 hover:text-paper transition-colors"
 >
 {t(m, "home.seeToday")}
 </Link>
 }
 >
 {t(m, "nav.openPurify")}
 </DesktopInstallCTA>
 </div>
 </div>
 </div>
 </section>

 {/* FEATURES */}
 <section className={`${sectionBase} ${desktopOnly} md:bg-night`}>
 <div className="mx-auto max-w-[1240px] w-full">
 <div className="text-center max-w-[720px] mx-auto mb-7 md:mb-16">
 <p className="font-sans text-caption font-semibold text-paper/60 mb-4">
 {isDe ? "Warum Purify" : "Why Purify"}
 </p>
 <h2 className="font-sans text-title md:text-display-sm lg:text-display font-bold text-paper tracking-[-0.025em] leading-[1.05]">
 {isDe
 ? "Vier Säulen, ein stiller Ort."
 : "Four pillars, one quiet place."}
 </h2>
 </div>
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-6 md:gap-10">
 {homeFeatures.map((f, i) => {
 const icon = featureIcons[i] ?? featureIcons[0];
 return (
 <div key={f.title} className="text-center">
 <div className="mx-auto mb-4 h-18 w-18 flex items-center justify-center md:mb-6 md:h-48 md:w-48">
 <Image
 src={icon.src}
 alt={icon.alt}
 width={192}
 height={192}
 className="lm-invert h-18 w-18 object-contain md:h-48 md:w-48"
 />
 </div>
 <h3 className="font-sans text-lede font-semibold text-paper md:mb-3">
 {f.title}
 </h3>
 <p className="font-sans text-ui text-paper/70 leading-[1.55] md:max-w-[300px] md:mx-auto">
 {f.body}
 </p>
 </div>
 );
 })}
 </div>
 </div>
 </section>

 {/* THE APPS. Purify on iPhone and Android: both stores, their ratings,
     and the app rising into view with the scroll. */}
 <AppsSection className={`${sectionBase} ${desktopOnly}`} ratings={proof.ratings} reviews={proof.reviews} />

 {/* SCRIPTURE: one verse held on white, like a page of the Bible open on
            the table (his word, 2026-11-28: "make this places background white
            rather than black"). The palette's own paper, with its night for the
            ink; Light and every look set it on their own second ground instead
            (lm-band, app/globals.css), where the page is already light or its own. */}
 <section className={`${sectionBase} ${desktopOnly} bg-paper text-night text-center lm-band`}>
 <div className="mx-auto max-w-[820px] w-full">
 <p lang="en" dir="ltr" className="font-serif text-title md:text-display-sm leading-[1.15] tracking-[-0.01em]">
 {`“${FRONT_VERSE.en}”`}
 </p>
 {/* 44 tall to the touch (it was 20, the line's own height), its words
     where they stood: the box starts 12px higher and centres them. */}
 <Link
 href="/bible/nahum/1#v7"
 className="lm-ink-gold mt-4 inline-flex min-h-11 items-center font-sans text-caption font-semibold text-night/70 hover:text-night transition-colors underline-offset-4 hover:underline"
 >
 {/* The verse and its Bible, as every quotation of Scripture in the
     app names them (1.8, lib/marketing/frontVerse.ts). */}
 {FRONT_VERSE_LINE?.kind === "scripture"
 ? `${t(m, `bible.books.${FRONT_VERSE_LINE.book}`)} ${FRONT_VERSE_LINE.reference}, ${t(m, FRONT_VERSE_LINE.translation === "kjv" ? "reading.collection.kjv" : "reading.collection.brenton")}`
 : "Nahum 1:7"}
 </Link>
 </div>
 </section>

 {/* CATEGORIES */}
 <section className={`${sectionBase} ${desktopOnly} bg-night`}>
 <div className="mx-auto max-w-[1240px] w-full">
 <div className="mb-12">
 <p className="font-sans text-caption font-semibold text-paper/60 mb-4">
 {isDe ? "Wo anfangen" : "Where to begin"}
 </p>
 <h2 className="font-sans text-title md:text-display-sm lg:text-display font-bold text-paper tracking-[-0.025em] leading-[1.05]">
 {isDe ? "Fang an, wo du stehst." : "Begin where you stand."}
 </h2>
 </div>
 <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
 {homeCategories.map((c) => (
 <Link
 key={c.label}
 href={c.href}
 className="block rounded-pill border border-paper/15 bg-paper/[0.04] px-5 py-4 font-sans text-ui font-medium text-paper text-center hover:bg-paper/10 hover:border-paper/30 transition-colors duration-150"
 >
 {c.label}
 </Link>
 ))}
 </div>
 </div>
 </section>

 {/* CHALLENGES */}
 <section className={`${sectionBase} ${desktopOnly} bg-night-soft`}>
 <div className="mx-auto max-w-[1240px] w-full">
 <div className="mb-12">
 <p className="font-sans text-caption font-semibold text-paper/60 mb-4">
 {isDe ? "Wege zu gehen" : "Paths to walk"}
 </p>
 <h2 className="font-sans text-title md:text-display-sm lg:text-display font-bold text-paper tracking-[-0.025em] leading-[1.05]">
 {isDe
 ? "Wo möchtest du anfangen?"
 : "Where would you like to begin?"}
 </h2>
 </div>
 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
 {homeChallenges.map((ch) => (
 <Link
 key={ch.title}
 href={ch.href}
 className="lm-card group block rounded-[28px] p-8 ring-1 ring-inset ring-paper/10 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.5)] transition-transform motion-reduce:transition-none duration-200 hover:-translate-y-0.5"
 style={{
 background:
 "radial-gradient(115% 90% at 88% 8%, rgba(255,255,255,0.06) 0%, transparent 55%), linear-gradient(155deg, #26262b 0%, #1a1a1d 60%, #151518 100%)",
 }}
 >
 <p className="font-sans text-caption font-semibold text-gold/85 mb-4">
 {ch.eyebrow}
 </p>
 <h3 className="font-sans text-lede md:text-lede font-semibold text-paper mb-3">
 {ch.title}
 </h3>
 <p className="font-sans text-ui text-paper/65 leading-[1.6] mb-5">
 {ch.body}
 </p>
 <span className="inline-flex items-center gap-1 font-sans text-detail font-medium text-paper/75 group-hover:text-gold transition-colors">
 {isDe ? "Anfangen" : "Begin"}
 <ChevronRight size={14} aria-hidden className="shrink-0 rtl:-scale-x-100" />
 </span>
 </Link>
 ))}
 </div>
 </div>
 </section>

 {/* What we are made of */}
 <MadeOfStrip className={desktopOnly} />

 {/* FINAL CTA. */}
 <section className={`${sectionBase} ${desktopOnly} bg-night`}>
 <div className="mx-auto max-w-[1100px] w-full">
 <h2 className="font-sans text-heading md:text-display lg:text-display-lg font-bold text-paper leading-[1.02] tracking-[-0.03em]">
 {isDe ? "Purify öffnen." : "Open Purify."}
 </h2>
 <p className="mt-5 font-serif text-ui md:text-lede text-paper/75 leading-[1.6] max-w-[640px]">
 {isDe
 ? "Fang an, wo du stehst, bei einem Gebet, beim Heiligen des Tages, bei einem Vers des Evangeliums."
 : "Begin where you stand, at a prayer, at the saint of the day, at a verse of the Gospel."}
 </p>
 <div className="mt-10">
 <DesktopInstallCTA variant="inverse" className="text-body" offerInstall={false}>
 {isDe ? "Purify öffnen" : "Open Purify"}
 </DesktopInstallCTA>
 </div>
 </div>
 </section>
 </main>
 <Footer />
 {/* One-tap "next section" control; advances the full-viewport home
 panels one at a time and flips to back-to-top at the end. */}
 <HomeSectionScroller />
 </WebOnly>
 )}
 {/* PWA install prompt: web-only behavior, self-hides inside the app. */}
 <InstallPrompt />
 </>
 );
}

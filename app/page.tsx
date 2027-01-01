import { AppNav } from "@/components/nav/AppNav";
import { Footer } from "@/components/layout/Footer";
import { FrontOpening } from "@/components/marketing/front/FrontOpening";
import { OpeningArrow } from "@/components/marketing/front/OpeningArrow";
import { FrontPath } from "@/components/marketing/front/path/FrontPath";
import { TodayMobileV3 } from "@/components/today/TodayMobileV3";
import { MobileTabBar } from "@/components/nav/MobileTabBar";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";
import { getServerLocale } from "@/lib/i18n/server";
import { getMessages, t } from "@/lib/i18n";
import { WebOnly, NativeOnly } from "@/components/platform/PlatformGate";
import { LaunchLanguageGate } from "@/components/i18n/LaunchLanguageGate";
import { LaunchFrame } from "@/components/native/LaunchFrame";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { OPEN_AT_FIRST_PAINT } from "@/lib/platform/launchFrame";
import { getStoreProof } from "@/lib/marketing/storeRatingsLive";
import { appJsonLd } from "@/lib/seo/jsonld";

// ISR so the live home-page surface (Today card, daily wisdom, season
// banner, paschal greeting) refreshes daily without a redeploy.
export const revalidate = 3600;

export default async function Home() {
 // The stores' ratings and the chosen reviews, for both front pages: Apple's
 // read live, Google Play's from the Admin, kept in memory between visits
 // (lib/marketing/storeRatingsLive.ts). Not in the apps' export, which has
 // no server and leaves the website's front page out.
 const proof = IS_STATIC_EXPORT ? null : await getStoreProof();
 const locale = await getServerLocale();
 const m = getMessages(locale);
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
 {/* The page keeps the colors it was drawn in, with its bar and its foot, while the app's pages wear the looks'
     (app/pieces.css, [data-front-page]). It makes no box of its own. */}
 <div data-front-page="" className="contents">
 {/* Purify is an app, said where a search engine reads it (his note 39). */}
 {!IS_STATIC_EXPORT && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd(t(m, "home.heroSubtitle"))) }} />}
 {/* The website's one bar, the same on every page (his word, 2026-12-02; components/nav/AppNav.tsx). */}
 <AppNav />
 <main className="flex-1">
 {/* The first screen, the same on a phone and on a computer: one great picture, one line, one
     button, and the day under them (2.1). */}
 <div>
 <FrontOpening messages={m} locale={locale} />
 <OpeningArrow />
 </div>

 {/* Under it, each of the five words the title says opens onto the real thing, and a visitor uses it
     here (2.1). */}
 <FrontPath messages={m} locale={locale} ratings={proof.ratings} reviews={proof.reviews} />
 </main>
 <Footer />
 </div>
 </WebOnly>
 )}
 {/* PWA install prompt: web-only behavior, self-hides inside the app. */}
 <InstallPrompt />
 </>
 );
}

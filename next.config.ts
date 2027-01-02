import { readdirSync } from "node:fs";
import { join } from "node:path";

import type { NextConfig } from "next";

// Static security headers applied to every response. The dynamic
// Content-Security-Policy (with per-request nonce) is attached in
// middleware.ts instead, since it needs a fresh value per render.
const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
];

// PICTURES ARE THE EXCEPTION to the resource policy above.
//
// "same-origin" tells a browser to show a response on purifyapp.net and
// nowhere else. That is right for a page or an API answer and wrong for a
// picture, because an email is read on somebody else's site. Found 2026-10-06
// when the owner opened the welcome email in Resend's preview and the cross
// at the top was a broken image. Asked for from another site in a real
// browser, the cross, both pictures of the 1.5 letter and the optimizer's
// output were all refused with ERR_BLOCKED_BY_RESPONSE.NotSameOrigin, while
// every one of them answered 200 to curl. So a 200 says nothing here: the
// file arrives and the browser declines to draw it.
//
// Gmail fetches pictures through its own servers, which is why it went
// unseen; a mail app that loads them straight from here did not show them.
// The apps are another origin as well (https://localhost on Android,
// capacitor://localhost on iPhone), and they ask the optimizer for Google
// account pictures (lib/community/avatarSrc.ts).
//
// Everything these two rules match is public already: a picture file under
// public/, and /_next/image, which serves only those and the remote hosts in
// `images` below, fetched with no reader's cookies. Pages, data and the API
// keep "same-origin". lib/email/__tests__/picturesShowElsewhere.test.ts holds
// every picture an email can carry to this.
const pictureHeaders = [
  { key: "Cross-Origin-Resource-Policy", value: "cross-origin" },
];
// HOW LONG A PICTURE IS KEPT (1.9, the optimization audit's item 7a).
//
// Next serves a file under public/ with "max-age=0", so Cloudflare went back
// to Render for every picture on every request (cf-cache-status: REVALIDATED,
// about a quarter of a second for a 40 KB icon, measured 2026-11-10) and a
// browser kept one for the four hours Cloudflare adds by itself.
//
// A picture whose name carries a version (john-chrysostom.v2.jpg) never
// changes under that name: a new picture gets a new name. So it is kept for a
// year. Any other picture is kept for a day, the life a cover already has, so
// one replaced under its old name is everywhere within a day.
//
// The folders the apps stream (covers, history, the shop's photos) keep their
// own day below, whatever their names: the rule after wins, and a day is what
// lets a picture taken off the website leave the apps (see streamedMediaHeaders).
//
// A saint's icon is named here by its own file, read from the folder as the
// site is built. A name that is not there is the route's to answer
// (app/(app)/saints/icons/[file]/route.ts).
const pictureKeptADay = [{ key: "Cache-Control", value: "public, max-age=86400" }];
const pictureKeptAYear = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
const PICTURE_FILE = "/:picture((?!saints/)[^%]*\\.(?:png|jpg|jpeg|webp|gif|avif|svg|ico))";
const VERSIONED_PICTURE_FILE = "/:picture((?!saints/)[^%]*\\.v\\d+\\.(?:png|jpg|jpeg|webp|gif|avif))";

function iconsKept() {
  const there = readdirSync(join(process.cwd(), "public/saints/icons")).filter((file) => /^[a-z0-9.-]+\.(?:png|jpg|jpeg|webp)$/.test(file));
  // Eighty names to a rule: Next takes none longer than 4,096 letters.
  const rules = (files: string[], headers: typeof pictureKeptADay) =>
    Array.from({ length: Math.ceil(files.length / 80) }, (_, i) => ({
      source: `/saints/icons/:file(${files.slice(i * 80, (i + 1) * 80).map((file) => file.replaceAll(".", "\\.")).join("|")})`,
      headers,
    }));
  const versioned = there.filter((file) => /\.v\d+\.[a-z]+$/.test(file));
  return [...rules(there.filter((file) => !versioned.includes(file)), pictureKeptADay), ...rules(versioned, pictureKeptAYear)];
}

const PICTURE_SOURCES = [
  "/:picture(.*\\.(?:png|jpg|jpeg|webp|gif|avif|svg|ico))",
  "/_next/image",
];

// CHANT MEDIA is the other exception (1.7). The Anthem's recordings, live.json
// and the old timing files the builds through 86 still read live under
// /audio/chants/ on the website alone: the apps' export leaves them out
// (scripts/native-build.mjs) and the apps ask the website for them
// (lib/chants/media.ts). The apps are another origin (https://localhost,
// capacitor://localhost), so without these the browser in the app refuses a
// recording the server answered 200 for, as it refused the email pictures
// above. The audio element needs the resource policy; live.json and the old
// timing files are read with fetch() and need the CORS header. All of it is
// public and served with no reader's cookies. (The timing files this build
// reads ride in the app, app/chant-timing: note 78.)
//
// live.json is the takedown list: kept fresh for minutes, not a day, so a
// pulled recording stops quickly everywhere. The rule after the general one
// wins for the key both set.
//
// The read-aloud covers (1.7, lib/readAloud/covers.ts) take the same way and
// the same headers: /covers/ is set aside by the native build too, and the
// apps ask the website for it (lib/media/streamed.ts lists every such
// folder). A day of cache, as for a chant, so a cover taken off the website
// is gone from the apps within a day; a new picture gets a new name
// (moses.v2.jpg), so a replacement never waits on it.
const streamedMediaHeaders = [
  { key: "Cross-Origin-Resource-Policy", value: "cross-origin" },
  { key: "Access-Control-Allow-Origin", value: "*" },
  { key: "Cache-Control", value: "public, max-age=86400" },
];
const CHANT_MEDIA_SOURCE = "/audio/chants/:path*";
const CHANT_LIVE_LIST = "/audio/chants/live.json";
const READ_COVERS_SOURCE = "/covers/:path*";
// History's pictures (1.7, lib/history/media.ts): one for each event, on the
// website alone and asked for by the apps, under the same headers as a cover.
const HISTORY_MEDIA_SOURCE = "/history/media/:path*";
// The Bible read aloud (lib/readAloud/chapters.ts): every chapter's recording
// and timings, on the website alone and asked for by the apps. Its list of
// chapters grows as chapters are read, so the list is kept a short time.
const READ_ALOUD_SOURCE = "/audio/read/:path*";
// The shop's product photos (1.9, the full optimize): shown only with the
// catalog, which the apps fetch from the website anyway, so the apps ask the
// website for them too, under a cover's headers, and no longer carry them
// (about 5 MB of the export, scripts/native-build.mjs).
const SHOP_MEDIA_SOURCE = "/shop/media/:path*";
const READ_ALOUD_LIST = "/audio/read/index.json";
// The Bibles a reader downloads (1.9, lib/bible/downloads/): each book of each
// Bible a file, on the website alone, read by the website's reader and
// downloaded by the apps. A book file names its version (a hash of its words),
// so a day's cache is safe; a Bible's list is kept a short time, so a
// corrected Bible reaches a download within minutes.
const BIBLES_SOURCE = "/bibles/:path*";
const BIBLES_LIST = "/bibles/:bible/index.json";
// The other texts read aloud (1.9, lib/listen/recordings.ts): each
// recording's timings, small, on the website alone and asked for by the apps,
// and the list of what has a recording, which grows as his PC records and is
// kept a short time.
const LISTEN_SOURCE = "/audio/listen/:path*";
const LISTEN_LIST = "/audio/listen/index.json";
// Ambience's four newer sounds (2.1, lib/ambience/ambience.ts): on the website
// alone and asked for by the apps, under a chant's headers. The six the apps
// carry stand one folder up.
const AMBIENCE_WEB_SOURCE = "/audio/ambience/web/:path*";

// Native local-first build target. `BUILD_TARGET=android|ios next build` produces
// a fully static export (out/) that Capacitor bundles into the app, so it renders
// locally with no network. Android loads it from https://localhost and iOS from
// capacitor://localhost; both need the identical export, which is why one flag
// covers both. The default (web) build is unchanged: SSR, redirects, security
// headers, and image optimization stay on for purifyapp.net. redirects() and
// headers() need a server and are unsupported by output:export, so they are
// omitted in the native targets.
//
// This duplicates lib/platform/buildTarget.ts on purpose. next.config.ts is
// loaded outside the app's module graph and does not resolve the "@/" alias, so
// importing the helper here works until it abruptly does not. The two are held
// in step by lib/platform/__tests__/buildTarget.test.ts, which reads this file
// as text, the same trick lib/appUpdate/__tests__/release.test.ts uses on
// build.gradle.
const isNative =
  process.env.BUILD_TARGET === "android" || process.env.BUILD_TARGET === "ios";

// The switch that shows what waits for a priest's word is for an app on Ven's own phone alone (lib/build/testBuild.ts).
// A website is neither built nor started with it; `next dev` is, to look at such a page.
if (process.env.NEXT_PUBLIC_TEST_BUILD === "1" && !isNative && process.env.NODE_ENV === "production") {
  throw new Error("NEXT_PUBLIC_TEST_BUILD is for an app on Ven's own phone, never for the website.");
}

// From Next 16.3, `next dev` writes a managed block into AGENTS.md whenever it
// detects an AI coding agent (agentRules, on by default). AGENTS.md here is
// the project's own operating guide, and every chat on the branch runs
// `next dev`, so each would leave an edit to it that nobody asked for. Off;
// the guide already opens with the same direction to read Next's own docs.
const AGENT_RULES = { agentRules: false } as const;

const nextConfig: NextConfig = isNative
  ? {
      ...AGENT_RULES,
      output: "export",
      // Capacitor serves files from disk: trailing slashes give every route its
      // own index.html, and the image optimizer needs a server so pass through.
      trailingSlash: true,
      images: { unoptimized: true },
      // The export runs with app/api stashed (route handlers can't be exported),
      // so Next's generated route types reference now-absent modules. Type
      // safety is enforced separately (npm run typecheck) as the real gate;
      // skipping it here only avoids that stash artifact.
      typescript: { ignoreBuildErrors: true },
      // When this build was made, for lib/packs/store.ts: a content pack the
      // phone saved before this build was installed is older than what the
      // build carries, and is not put in front of it.
      env: { NEXT_PUBLIC_PURIFY_BUILT_AT: new Date().toISOString() },
      // Route changes are pictured (components/nav/RouteTransition.tsx) with
      // no flag: from Next 16.3 view transitions need no configuration, and
      // 16.4 no longer accepts experimental.viewTransition (its upgrade guide).
    }
  : {
      ...AGENT_RULES,
      // BUILD MEMORY, not build speed.
      //
      // Render killed the 1.3 deploy with "Ran out of memory (used over 8GB)".
      // Next spreads static generation across workers, and
      // node_modules/next/dist/build/index.js:370-377 (Next 16.4.6) shows the count comes
      // straight from this option. The default put seven workers on the box,
      // and each carries its own Next runtime plus whatever the pages import:
      // 1,895 static pages over a 124MB data/ tree and 5.2MB of message
      // catalogs. Seven copies of that is the 8GB.
      //
      // It built fine locally and in the Android CI job, which is why it was
      // not caught before the push: both have more headroom than the Render
      // builder does.
      //
      // memoryBasedWorkersCount is the option that sounds right and is not.
      // The same file enforces a floor of four workers under it, which can
      // still blow the cap.
      //
      // Two trades build minutes for a deploy that finishes. Raise it only
      // against a real Render build, never against a local one.
      experimental: { cpus: 2 },
      // VERSION SKEW (2.0; his word, 2026-11-29: "mid showcase it hits a wall
      // and then refreshes and fixes itself"). The website takes silent drops
      // several times an hour, and a page keeps the build it was loaded from.
      // With a deployment id Next tells the server which build a move between
      // pages comes from, and on a mismatch loads the page whole instead of
      // piecing the new build's parts into the old (node_modules/next/dist/
      // docs/01-app/02-guides/self-hosting.md, "Version Skew"). Render sets
      // RENDER_GIT_COMMIT when it builds and when it runs; a local build has
      // none and is as before. A part that still does not come is
      // lib/errors/staleBuild.ts's. Not in the apps' export: one build each.
      ...(process.env.RENDER_GIT_COMMIT ? { deploymentId: process.env.RENDER_GIT_COMMIT } : {}),
      async redirects() {
        return [
          { source: "/prayer", destination: "/prayers", permanent: true },
          { source: "/scripture", destination: "/bible", permanent: true },
          // v3.4: the Jesus Prayer counter page was retired in favor of the
          // learning lesson. Old bookmarks land on the lesson that teaches
          // the prayer itself.
          {
            source: "/prayers/jesus-prayer",
            destination: "/prayers/learning/jesus-prayer",
            permanent: true,
          },
          // 1.6: the digital prayer rope came down on the owner's decision of
          // 2026-10-10, and old links landed on Prayers. 2.1: the rope is back
          // (his yes of 2026-12-19) at /prayers/prayer-rope, a new address,
          // since browsers keep the old permanent redirect; old links go there.
          { source: "/prayers/rope", destination: "/prayers/prayer-rope", permanent: true },
          // 1.7: the Prayer Rope Anthem is the first chant of Chants, on the
          // one page every chant has. (The Kitchen's old links, /kitchen and
          // /trapeza, are not sent anywhere: they show the not-found page,
          // the owner's word of 2026-10-16.)
          { source: "/prayers/anthem", destination: "/chants/prayer-rope-anthem", permanent: true },
          // 2.1 (the fifty, 3, his yes of 2026-12-14): every Plus link has opened /pricing since the
          // minimalist batch's item 7, and search results still sent readers to the older page.
          { source: "/premium", destination: "/pricing", permanent: true },
          // 2.1: a page of St Nektarios's that Google still held and the website had not (Search Console, 2026-12-24).
          {
            source: "/saints/nektarios-of-aegina/apolytikion-and-the-rule-of-life",
            destination: "/saints/nektarios-of-aegina",
            permanent: true,
          },
          // 2.1: Apologetics' short answer on the canon became the full study in Doctrine.
          { source: "/apologetics/the-canon-of-scripture", destination: "/theology/the-canon-of-scripture", permanent: true },
          // 2.1 (the fifty, 2): Today and You are tabs in the apps, so readers type these on the
          // website. Not permanent: one Today (the fifty, 46) may give /today a page of its own.
          { source: "/today", destination: "/prayers/today", permanent: false },
          { source: "/you", destination: "/account", permanent: false },
          // 2.1 (his note 5 of 2026-12-23): About tells a reader, in every language, to write through /contact, and the
          // address answered 404. The form's own is /support/contact.
          { source: "/contact", destination: "/support/contact", permanent: true },
          // 2.1 (note N81): "Become a language editor" still said that Purify is in English and German, and nothing
          // has led to it since every language opened. Who reads a language well can write to us. Not permanent:
          // a page for them may stand here again (N82), and browsers keep a permanent one.
          { source: "/language-editor", destination: "/support/contact", permanent: false },
          // 2.2 (N16): the one long timeline of Orthodox History became a page for each age. What its filter and its
          // side wrote into the address still opens the same age and the same event. The age of one event is the event.
          { source: "/history", has: [{ type: "query", key: "e", value: "(?<event>[a-z0-9-]+)" }], destination: "/history/:event", permanent: false },
          { source: "/history", has: [{ type: "query", key: "era", value: "(?<age>[a-z-]+)" }], destination: "/history/ages/:age", permanent: false },
          { source: "/history/ages/global-missions", destination: "/history/alaska-mission", permanent: false },
        ];
      },
      async headers() {
        return [
          { source: "/:path*", headers: securityHeaders },
          // After the rule above on purpose: when two rules set the same key
          // on one path, the later one wins (Next's headers guide).
          ...PICTURE_SOURCES.map((source) => ({ source, headers: pictureHeaders })),
          { source: PICTURE_FILE, headers: pictureKeptADay },
          { source: VERSIONED_PICTURE_FILE, headers: pictureKeptAYear },
          ...iconsKept(),
          { source: CHANT_MEDIA_SOURCE, headers: streamedMediaHeaders },
          { source: CHANT_LIVE_LIST, headers: [{ key: "Cache-Control", value: "public, max-age=300" }] },
          { source: READ_COVERS_SOURCE, headers: streamedMediaHeaders },
          { source: HISTORY_MEDIA_SOURCE, headers: streamedMediaHeaders },
          { source: READ_ALOUD_SOURCE, headers: streamedMediaHeaders },
          { source: SHOP_MEDIA_SOURCE, headers: streamedMediaHeaders },
          { source: READ_ALOUD_LIST, headers: [{ key: "Cache-Control", value: "public, max-age=300" }] },
          { source: BIBLES_SOURCE, headers: streamedMediaHeaders },
          { source: BIBLES_LIST, headers: [{ key: "Cache-Control", value: "public, max-age=300" }] },
          { source: LISTEN_SOURCE, headers: streamedMediaHeaders },
          { source: AMBIENCE_WEB_SOURCE, headers: streamedMediaHeaders },
          { source: LISTEN_LIST, headers: [{ key: "Cache-Control", value: "public, max-age=300" }] },
        ];
      },
      // Supplier product photos for dropshipped shop listings live on Temu's
      // CDN. next/image proxies them through /_next/image (same-origin), so the
      // CSP img-src 'self' still covers them. These are placeholders until real
      // repackaged-product photos replace them. Admin-uploaded product photos
      // live in the public shop-media bucket on the Supabase project host.
      images: {
        remotePatterns: [
          { protocol: "https", hostname: "img.kwcdn.com" },
          { protocol: "https", hostname: "aimg.kwcdn.com" },
          { protocol: "https", hostname: "avbqyvjgcrucjwevwixt.supabase.co" },
          // Google account pictures, and only those: the Android app cannot
          // load them from Google itself (lib/community/avatarSrc.ts), so
          // they are served through this optimizer from our own domain.
          { protocol: "https", hostname: "lh3.googleusercontent.com", pathname: "/a/**", search: "" },
          { protocol: "https", hostname: "lh3.googleusercontent.com", pathname: "/a-/**", search: "" },
        ],
      },
    };

export default nextConfig;

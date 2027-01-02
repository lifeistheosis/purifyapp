// Orchestrates the local-first build for BOTH native platforms:
//   1. stash app/api out of the tree (route handlers can't live in a static
//      export; they stay on the remote website and are called over the network
//      for auth / billing / sync / content-updates / licensed Bible),
//   2. run the Next static export (BUILD_TARGET=android|ios → output:'export'),
//   3. ALWAYS restore app/api, even if the build fails or is STOPPED: in a
//      finally, on a stop signal, and, for a build that was killed outright,
//      on the next build's entry (scripts/lib/export-stash.mjs),
//   4. while the on-device content layer is switched on, and it is off since
//      1.6 (lib/content/enabled.ts): emit TS registries + build the content
//      package into out/content.
//
// Usage: node scripts/native-build.mjs --platform android|ios [--test-web]
//        (npm run build:android / npm run build:ios)
//
// The export itself is IDENTICAL for the two platforms. Everything that differs
// is downstream in Capacitor: Android serves the bundle from https://localhost,
// iOS from capacitor://localhost. The platform is threaded through only so
// BUILD_TARGET is accurate, because lib/platform/buildTarget.ts derives
// IS_STATIC_EXPORT from it and app code branches on that.
//
// BOTH platforms write to the SAME out/ directory, and step 0 below wipes it.
// Never run the two concurrently in one checkout: the second wipe lands in the
// middle of the first build. In CI they are separate jobs on separate runners,
// so this only bites locally.
//
// The website build (npm run build) is untouched: app/api is only moved for the
// duration of the export and restored immediately after.

import { execSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { appBuildProblems } from "../lib/testWeb/rules.ts";
import { exportStash, killGroup } from "./lib/export-stash.mjs";
import { asksOnceIn } from "./lib/asks-once.mjs";
import { notLiveYet } from "./lib/not-live.mjs";
import { blankPrepaintIn } from "./lib/prepaint-words.mjs";
import { leaveOutUnshown } from "./lib/unshown-pictures.mjs";
import { pruneWaitingIcons } from "./lib/waiting-icons.mjs";

const PLATFORMS = ["android", "ios"];

function parsePlatform(argv) {
  const i = argv.indexOf("--platform");
  const value = i >= 0 ? argv[i + 1] : undefined;
  if (!value) {
    console.error(
      `✗ --platform is required (one of: ${PLATFORMS.join(", ")})\n` +
        "  e.g. node scripts/native-build.mjs --platform ios",
    );
    process.exit(1);
  }
  if (!PLATFORMS.includes(value)) {
    console.error(
      `✗ unknown platform "${value}" (expected one of: ${PLATFORMS.join(", ")})`,
    );
    process.exit(1);
  }
  return value;
}

const PLATFORM = parsePlatform(process.argv.slice(2));
const LABEL = PLATFORM === "ios" ? "iOS" : "Android";

// Which website the build talks to (lib/testWeb/rules.ts). A build for the
// stores talks to purifyapp.net, the main web, and never says it is the test
// web; `--test-web` makes a build for the test web, with its own database and
// address, which never goes to a store (the Android workflow makes only an
// APK of it, under its own release). Checked before anything is touched.
const TEST_WEB = process.argv.slice(2).includes("--test-web");
{
  const problems = appBuildProblems(process.env, { testWeb: TEST_WEB });
  if (problems.length) {
    console.error(`✗ ${TEST_WEB ? "test web" : "store"} build refused:\n  - ${problems.join("\n  - ")}`);
    process.exit(1);
  }
  // Its address is not printed: this repository's Actions logs are public.
  if (TEST_WEB) console.log("▶ building for the test web, never for a store");
}

const ROOT = process.cwd();
const STASH_DIR = path.join(ROOT, ".native-export-stash");

// A build for Ven's own phone, never for a store (lib/build/testBuild.ts; docs/plans/update-notes/all-in.md). It
// carries every picture and sound the live website does not have yet, so that it shows them and asks nobody for them.
// The list is read here, before the streamed folders are set aside below.
const TEST_BUILD = process.env.NEXT_PUBLIC_TEST_BUILD === "1";
const CARRIED_TOO = TEST_BUILD ? notLiveYet(ROOT) : [];
if (TEST_BUILD) console.log(`▶ building for Ven's own phone, never for a store: ${CARRIED_TOO.length} file(s) the website does not have yet go along`);
{
  const spaced = CARRIED_TOO.find((file) => file.includes(" "));
  if (spaced) {
    console.error(`✗ a file's name may hold no space: ${spaced}`);
    process.exit(1);
  }
}

// Trees excluded from the static export and restored afterwards. Mostly route
// trees; public/admin-audio at the end is an asset folder, for the reason
// given there.
//   - app/api: 31 route handlers — can't be exported; stay remote (auth,
//     billing, sync, content-updates, licensed Bible) and are called over HTTP.
//   - campaigns/[id], florilegium/[id]: runtime-only ids (a campaign stub and
//     user collections) with no static param set, so output:export can't
//     pre-render them. They render client-side from the local DB in a later
//     milestone; excluding them here keeps the website source untouched.
const STASH_PATHS = [
  ["app", "api"],
  ["app", "(app)", "campaigns", "[id]"],
  ["app", "(app)", "florilegium", "[id]"],
  // A retired slot: "Become a language editor", whose address leads to the
  // contact page since 2.1 (next.config.ts). The slot stays, empty, so every
  // entry after it keeps its place (lib/build/__tests__/stashOrder.test.ts).
  null,
  // The admin dashboard: no useful static form in the bundle (force-dynamic,
  // online-only, not part of the app).
  //
  // bible/multi used to be stashed here as "purely query-driven". That was the
  // cause of an Android beta bug reported 2026-07-26: the search bar pushes to
  // /bible/multi?q= for a multi-reference query, the route was absent from the
  // bundle, and the shell dropped the user on Today with their query lost. A
  // ?q= route is perfectly exportable as a static shell whose client child
  // reads useSearchParams, which is what /campaigns/detail already does, so it
  // now ships. Do not re-stash it.
  ["app", "admin"],
  // The owner dashboard. As of v4 its content lives inside the admin shell as
  // three tabs behind an Operations | Owner switch, and this tree holds a
  // redirect to it plus the standalone preview.
  //
  // It must STAY on this list, and the reason is stronger now than before.
  // app/owner/page.tsx is force-dynamic and calls redirect(). Under
  // output:'export' that redirect is baked into the static bundle rather than
  // failing loudly, which is the exact trap this entry has always guarded
  // against. Removing it would ship a native app whose owner route silently
  // bounces to a page the export does not contain.
  ["app", "owner"],
  // The shop (EIKON marketplace) now ships in the app: its pages are client
  // components that fetch live from the /api/shop/catalog routes and read the
  // buyer's own orders/messages via the Supabase client (Shop v2, Beta 1.9).
  // Only the SELLER CONSOLE stays web-only — it's a merchant surface, still
  // force-dynamic with server reads, and merchants manage listings from a
  // browser, so there is no useful offline form to bundle.
  ["app", "(app)", "shop", "seller"],
  // Support ticket form: force-dynamic (signed-in prefill + ticket writes),
  // network-only like the shop it shipped with. The static /support page
  // stays in the bundle; only the contact form is web-only.
  ["app", "(app)", "support", "contact"],
  // NOT A ROUTE. The admin panel's sound effects, and the only entry here that
  // is an asset folder rather than a page tree.
  //
  // public/ is copied wholesale into the export, so anything left in it ships
  // to every reader whether or not a single line of shipped code references
  // it. That is the objection lib/admin/clickSample.ts answers by inlining a
  // 1.2KB WAV as base64. It is the right answer at 1.2KB and the wrong one at
  // 56KB: base64 inflates by a third, lands in a JS module, and cannot be
  // cached separately or replaced without a deploy.
  //
  // So the register stays a real file and this line is what keeps it out of
  // the reader's download. app/admin is stashed two entries above, so nothing
  // in the bundle can reach it anyway.
  ["public", "admin-audio"],
  // The investor overview at /invest: two route handlers and the page they
  // serve. Shared by link on the website only, nothing for the app to carry.
  // Appended rather than grouped with the routes above, because a killed build
  // is recovered by slot index and inserting would renumber every slot after it.
  ["app", "invest"],
  // A profile's shareable page, /u/<handle>: read on the server at request
  // time so a pasted link carries a preview card. Inside the apps a profile
  // opens over Community instead (/community#@handle). Appended, not grouped,
  // for the same slot-index reason as the entry above.
  ["app", "(app)", "u"],
  // FILES, not trees, and the website's alone: the picture a pasted link
  // shows, with its caption, and what a crawler reads. Nothing in an app
  // opens any of them. The picture is the largest single file at the
  // export's root, and because Next finds it by its name it also wrote six
  // tags into every page's head. Appended, for the slot-index reason above.
  ["app", "opengraph-image.png"],
  ["app", "opengraph-image.alt.txt"],
  ["app", "sitemap.ts"],
  ["app", "robots.ts"],
  ["app", "llms.txt"],
  // ASSET FOLDERS the apps read from the website, not from the bundle (1.7).
  // The Kitchen's own recipe photos: the Kitchen left the apps in 1.7, and
  // only the website still shows them (the admin's Kitchen moderation); the
  // 1.6 apps carry their own copies. About 3.7 MB packed of a bundle at its
  // 85 MB ceiling.
  ["public", "kitchen-photos"],
  // The Prayer Rope Anthem's recordings, the old timing files kept for the
  // builds through 86, and live.json, the list that can pull a recording from
  // every installed app with one edit (lib/chants/media.ts reads them from
  // SITE_URL in the apps). Chant audio streams; it never ships inside the
  // app. The timing files the app reads ride in it since note 78
  // (app/chant-timing). Appended, for the slot-index reason above.
  ["public", "audio", "chants"],
  // The read-aloud covers: an icon of each book's saint or prophet, about
  // 160 KB each (lib/readAloud/covers.ts). The apps ask the website for them
  // the way they ask for a chant (lib/media/streamed.ts), and with no signal
  // show the bundled manuscript plate instead. Appended, for the slot-index
  // reason above.
  ["public", "covers"],
  // History's pictures, one for each event (1.7, the owner's note 20: "it
  // needs ... photos"), on the website alone: the apps ask for them the way
  // they ask for a cover (lib/history/media.ts), and with no signal an event
  // page simply has no picture. The sixteen pictures of 1.6 were in the
  // bundle, about 4.3 MB of it. The seven Ecumenical Councils' pictures come
  // back as the AVIF alone, about 0.82 MB (carryCovers, below; 2026-11-11),
  // so the councils and their pages keep their pictures with no signal.
  // Appended, for the slot-index reason above.
  ["public", "history", "media"],
  // The Bible read aloud (lib/readAloud/chapters.ts): every chapter as a
  // recording with its verse timings, about 86 hours of audio when all of it is
  // read, so it was never going to fit a bundle at its ceiling. The apps ask the
  // website for each chapter as it is played, and for index.json, the list of
  // chapters that have one. John 1, the only chapter before, was about 2.5 MB of
  // the bundle. Appended, for the slot-index reason above.
  ["public", "audio", "read"],
  // The shop's product photos (1.9, the full optimize: the owner's "do
  // everything you can that's safe"), 26 of them, about 5 MB that the
  // download carried too, since a photo does not compress. They are shown
  // only with the shop's catalog, which comes from the website, and the apps
  // ask the website for them (lib/media/streamed.ts; the catalog, a piece's
  // photo and the cart make the address the website's). Appended, for the
  // slot-index reason above.
  ["public", "shop", "media"],
  // The Bibles a reader downloads (1.9, the owner's word of 2026-11-07:
  // "make it so that the user picks to download the selected Bible they pick
  // ... instead of the app including all of them downloaded already"): one
  // file for each book of each Bible, about 8 MB a Bible, on the website
  // alone. The apps download a Bible's books when the reader asks for it
  // (lib/bible/downloads/), and carry only the list of what can be downloaded
  // (data/bibles/catalog.json). Appended, for the slot-index reason above.
  ["public", "bibles"],
  // A shared journal page, /p/<id> (1.9, docs/1.9-build/JOURNAL.md, step 3):
  // read on the server at request time so a pasted link carries its preview,
  // as /u is. The apps open the link on the website. Appended, for the
  // slot-index reason above.
  ["app", "(app)", "p"],
  // The website's server-error hook (admin A10, lib/errors/store.ts). The
  // apps have no server, and the hook needs the service role, which a
  // bundle must never carry. Appended, for the slot-index reason above (it
  // and the next stood mid-list until Fable's release check 1, L1).
  ["instrumentation.ts"],
  // The chant takedown list's route (admin A7): the website serves it, with
  // the admin's switches applied; the apps ask the website for it, as they
  // asked for the file it replaced. Appended, for the slot-index reason above.
  ["app", "audio"],
  // The investor overview's own fonts (143): Lora and DM Sans, served from
  // our site so the page fetches nothing from Google. Web only, like the page
  // (app/invest, above). Appended, for the slot-index reason above.
  ["public", "invest"],
  // The route that answers a missing icon file with a 404 (1.9,
  // app/(app)/saints/icons/[file]/route.ts): a missing file on the website
  // fell through to a work's page and answered 200. The apps carry the
  // icons and have no server to answer with. Appended, for the slot-index
  // reason above.
  ["app", "(app)", "saints", "icons"],
  // The other texts read aloud (1.9, lib/listen/recordings.ts): each
  // recording's timings and the list of what has one, on the website alone.
  // The apps carry only the list as it stood at the build
  // (data/listen/index.json) and ask the website for the rest, so a text
  // recorded after a build is heard in it. Appended, for the slot-index
  // reason above.
  ["public", "audio", "listen"],
  // Giving a year of Plus (2.0, the Christmas gift): paid on the web, which the
  // app stores do not allow inside the apps, and rendered per request for the
  // day's choices. Opening a gift (/gift/card) stays in the apps.
  ["app", "(app)", "give"],
  // A retired slot. It held the line of Constantinople's bishops back to
  // Christ (docs/plans/v2.0/apostolic-succession.md), the website's alone
  // until the apps carried it: they do from 2.0, at his word of 2026-12-05
  // ("yes this next build include everything and also include the lineage").
  // The slot stays, empty, so every entry after it keeps its place
  // (scripts/lib/export-stash.mjs; lib/build/__tests__/stashOrder.test.ts).
  null,
  // The cities' own grounds for the Step by step journey on an event's page
  // (2.0, docs/plans/v2.0/history-journey.md), the website's until 2.1, as the
  // journey was: the apps carry the journey from 2.1 (docs/plans/v2.1/SCOPE.md,
  // B1), and its ground with it (36 KB). The slot stays, empty, so every entry
  // after it keeps its place.
  null,
  // The cities' reliefs for the journey's Plus look (2.0, the same plan): the
  // land's relief and the sea's depth in greys, as pictures, the website's
  // until 2.1 as the journey was; carried from 2.1 with it (151 KB). The slot
  // stays, empty, for the same reason.
  null,
  // An email's /go/ link (lib/links/go.ts, 2026-12-19): a redirect on the
  // website, a route handler with no static form. The apps claim /go/ from 2.1
  // and open the page themselves (lib/native/appLinks.ts). Appended, for the
  // slot-index reason above.
  ["app", "go"],
  // The picture the website's front page opens on (2.1,
  // components/marketing/front/): the apps open on Today and never show it.
  // Appended, for the slot-index reason above.
  ["public", "front"],
  // Nine pictures only the website's front page shows (its app section and its
  // pillars: components/marketing/, app/page.tsx), which the export does not
  // render: about 0.6 MB, given to the services' icons (2.1,
  // docs/plans/v2.1/pictures/README.md). Appended, for the reason above.
  ["public", "marketing"],
  ["public", "fathers_widget_v2.png"],
  ["public", "saint_widget_v2.png"],
  ["public", "pray_widget_v2.png"],
  ["public", "calendar_widget_v2.png"],
  // Christ's icon over the four Apostles on the website's front page (2.1,
  // components/marketing/front/path/PathApostles.tsx), which the export does
  // not render either: 0.22 MB in two files, all this folder holds. The folder
  // and not its files, since History's line is to be read from it on the
  // website (docs/plans/v2.1/suggestions/notes/72-orthodox-history/README.md).
  // Appended, for the reason above.
  ["public", "history", "line"],
  // Ambience's four newer sounds (2.1, N36, lib/ambience/ambience.ts): on the
  // website alone and asked for by the apps. The six older ones and every
  // sound's picture stay in the apps, so they are there with no signal.
  // Appended, for the reason above.
  ["public", "audio", "ambience", "web"],
  // The Churches' lines of bishops, and the files the apps read their men from (2.2, N17): his priest reads them first, so
  // they stand in a test build alone (WAITING_FOR_A_PRIEST below; lib/history/linesOpen.ts). An export refuses a page of
  // many addresses that has none of them, so a build for the stores sets both aside. Appended, for the reason above.
  ["app", "(app)", "history", "apostolic-succession", "[church]"],
  ["app", "history-data"],
];
// What a test build keeps in its place, and every other build sets aside.
const WAITING_FOR_A_PRIEST = STASH_PATHS.filter((parts) =>
  ["app/(app)/history/apostolic-succession/[church]", "app/history-data"].includes(parts?.join("/")),
);

// Setting them aside, putting them back, and what a stopped build left
// behind: scripts/lib/export-stash.mjs.
const stash = exportStash({ root: ROOT, dir: STASH_DIR, paths: STASH_PATHS, stays: TEST_BUILD ? WAITING_FOR_A_PRIEST : [] });

// ON ENTRY, before anything reads the tree: a build that was stopped midway
// (a kill, a closed terminal) never reached its `finally`, and left the
// website's files in the stash, where git shows them deleted. Put them back
// first, and say so. Never under a build that is still running: both write
// out/, and putting the trees back would break the other one's export.
{
  const left = stash.recover();
  if (left.state === "running") {
    console.error(
      `✗ another native build is running in this checkout (process ${left.pid}). Both write out/ and share the stash:\n` +
        "  wait for it to finish. If that process is not a build, delete .native-export-stash/owner.json and start again.",
    );
    process.exit(1);
  }
}

/**
 * `next build`, with the website's files set aside for as long as it runs and
 * put back however it ends: done, failed, or STOPPED. A stop signal
 * (Ctrl-C, a kill, a closed terminal) stops the build and its workers, which
 * would otherwise go on holding .next/lock, puts the files back and only then
 * exits. It runs as a child we can wait on, not execSync, because a handler
 * cannot run while execSync holds the process.
 */
async function buildWithTheWebsiteSetAside(cmd, extraEnv = {}) {
  const env = withBin({ ...process.env, ...extraEnv });
  let child = null;
  let stopped = null;
  const SIGNALS = { SIGINT: 2, SIGTERM: 15, SIGHUP: 1 };
  const onSignal = (signal) => {
    if (stopped) return;
    stopped = signal;
    console.log(`\n• ${signal}: stopping the export, then putting the website's files back`);
    if (child?.pid) {
      killGroup(child.pid, signal);
      // Workers that do not go on being asked are made to.
      setTimeout(() => killGroup(child.pid, "SIGKILL"), 8000).unref();
    }
  };
  for (const signal of Object.keys(SIGNALS)) process.on(signal, () => onSignal(signal));
  // Whatever else ends the process while the files are aside (an exception, an exit elsewhere).
  process.on("exit", () => stash.restoreAll());

  let code = 0;
  try {
    stash.stashAll();
    code = stopped
      ? 1
      : await new Promise((resolve, reject) => {
          // Its own group where there are groups, so a stop reaches `next` and every worker it started.
          child = spawn(cmd, { shell: true, stdio: ["ignore", "inherit", "inherit"], env, detached: process.platform !== "win32" });
          stash.ownBuild(child.pid);
          child.on("error", reject);
          child.on("exit", (exit, signal) => resolve(exit ?? (signal ? 1 : 0)));
        });
  } finally {
    stash.restoreAll();
  }
  if (stopped) {
    console.log("• the export was stopped; the website's files are back in place");
    process.exit(128 + SIGNALS[stopped]);
  }
  if (code !== 0) {
    console.error(`✗ ${cmd} failed (exit ${code})`);
    process.exit(code);
  }
}

/**
 * The one switch for the on-device content layer, read from the file the
 * apps read it from, so a build and the app it makes cannot disagree.
 */
function localContentEnabled() {
  const source = fs.readFileSync(path.join(ROOT, "lib", "content", "enabled.ts"), "utf8");
  const found = source.match(/^export const LOCAL_CONTENT_ENABLED = (true|false);\r?$/m);
  if (!found) throw new Error("lib/content/enabled.ts no longer says LOCAL_CONTENT_ENABLED = true or false on a line of its own");
  return found[1] === "true";
}

// The tools a step runs (`next` above all) live in node_modules/.bin. `npm run
// build:android` puts that folder on PATH; a bare `node scripts/native-build.mjs`
// does not, and the Android workflow has called it bare since 52a17faca, which
// left `next` not found (run 42881412873). So the folder goes first here, however
// the script was started.
const BIN = path.join(ROOT, "node_modules", ".bin");

function withBin(env) {
  const key = Object.keys(env).find((k) => k.toUpperCase() === "PATH") ?? "PATH";
  env[key] = [BIN, env[key]].filter(Boolean).join(path.delimiter);
  return env;
}
function run(cmd, extraEnv = {}) {
  execSync(cmd, { stdio: "inherit", env: withBin({ ...process.env, ...extraEnv }) });
}

// The bundler loads a code file with a script element it does not mark `async`. As a page opens, React looks for each
// file the page names as `script[async][src="..."]`, finds none marked, and puts in a second copy: eight for You on
// its first opening, each read again and run again, 49 ms at a phone's speed (build 116, slowed four times, 2.1's
// reoptimization). So the runtime marks its own. The ready-ahead does too (lib/nav/readyAhead.ts).
function markLoadedChunks(dir) {
  const chunks = path.join(dir, "_next", "static", "chunks");
  let marked = 0;
  for (const name of fs.readdirSync(chunks)) {
    if (!name.startsWith("turbopack-") || !name.endsWith(".js")) continue;
    const file = path.join(chunks, name);
    const was = fs.readFileSync(file, "utf8");
    const now = was.replace(/\b(\w+)=document\.createElement\("script"\);\1\.crossOrigin=/g, (_, el) => {
      marked += 1;
      return `${el}=document.createElement("script");${el}.async=!0,${el}.crossOrigin=`;
    });
    if (now !== was) fs.writeFileSync(file, now);
  }
  // A new Next may write its loader another way: say so, rather than ship every file twice again in silence.
  if (!marked) throw new Error("markLoadedChunks: the bundler's loader was not found in turbopack-*.js, so every page would load its code twice");
  console.log(`• marked the bundler's own script elements async (${marked} place), so a page's code is loaded once`);
}

// Prune the RSC prefetch payload duplicate that `next build` emits per route.
// For every statically-exported route Next writes `index.txt` (the full-route
// flight payload the client router fetches for soft navigation) AND a
// byte-identical `__next._full.txt` beside it — the `/_full` segment key is a
// build-time server-cache artifact that the client segment cache NEVER requests
// in output:'export' mode (the string "_full" appears nowhere in
// next/dist/client). So `__next._full.txt` is dead weight that ships in the
// APK: ~1,750 files, ~247 MB on the current content set. index.txt is
// load-bearing and left untouched. Next regenerates `_full` on every build, so
// this must run each build, not once.
//
// NOTE: this comment used to also claim "every other segment file is
// load-bearing". That was measured and found to be wrong; see
// pruneSegmentCache below for the evidence.
function pruneFullPayloadDuplicates(dir) {
  let files = 0;
  let bytes = 0;
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, entry.name);
      if (entry.isDirectory()) {
        walk(p);
      } else if (entry.isFile() && entry.name === "__next._full.txt") {
        bytes += fs.statSync(p).size;
        fs.rmSync(p);
        files += 1;
      }
    }
  };
  if (fs.existsSync(dir)) walk(dir);
  console.log(
    `• pruned ${files} __next._full.txt duplicate(s), reclaimed ${(bytes / 1048576).toFixed(1)} MB`,
  );
}

// Prune Next 16's client segment cache (`__next.!<b64-route-group>` entries).
// These exist to let the router prefetch individual layout/page SEGMENTS so a
// navigation can start before the full route payload arrives. That is a
// latency optimisation for a network. This app is bundled into the APK and
// served from https://localhost, so there is no latency to hide, and they cost
// 194.3 MB of a 816.8 MB export (23.8%).
//
// Two distinct kinds, measured on the 2026-07-25 export:
//
//   nested `__next.!<key>/...` directory trees — 97.3 MB, 6,720 files.
//     These CANNOT BE SERVED AT ALL in output:'export'. The client requests a
//     flat, dot-joined name:
//        /bible/john/3/__next.!KGFwcCk.bible.$d$book.$d$chapter.__PAGE__.txt
//     but the export writes a nested path:
//        /bible/john/3/__next.!KGFwcCk/bible/$d$book/$d$chapter/__PAGE__.txt
//     No static host maps one onto the other, so these 404 in the app today.
//     Deleting them is a pure size win with no behaviour change whatsoever.
//
//   flat `__next.!<key>.txt` files — 96.9 MB, 1,751 files.
//     These ARE reachable and are what the router actually uses for segment
//     prefetch. Removing them makes the router fall back to the full-route
//     `index.txt`, which is already on disk beside every page.
//
// Verified before enabling: the export was served with every `__next.!` request
// forced to 404, and client-side navigation still worked in all cases tried —
// same-route (/bible/john/3 -> /bible/john/2), into a dynamic segment
// (/saints -> /saints/theotokos), and across route trees
// (/saints/theotokos -> /bible -> /prayers). Soft navigation, correct titles,
// content rendered. The only loss is prefetch warmth, which buys nothing off a
// local disk.
//
// Next regenerates these every build, so this runs each build.
function pruneSegmentCache(dir) {
  let nestedFiles = 0;
  let nestedBytes = 0;
  let flatFiles = 0;
  let flatBytes = 0;

  const measure = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, entry.name);
      if (entry.isDirectory()) measure(p);
      else if (entry.isFile()) {
        nestedBytes += fs.statSync(p).size;
        nestedFiles += 1;
      }
    }
  };

  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, entry.name);
      if (entry.isDirectory()) {
        if (entry.name.startsWith("__next.!")) {
          measure(p);
          fs.rmSync(p, { recursive: true, force: true });
        } else {
          walk(p);
        }
      } else if (
        entry.isFile() &&
        entry.name.startsWith("__next.!") &&
        entry.name.endsWith(".txt")
      ) {
        flatBytes += fs.statSync(p).size;
        fs.rmSync(p);
        flatFiles += 1;
      }
    }
  };

  if (fs.existsSync(dir)) walk(dir);
  const mb = (b) => (b / 1048576).toFixed(1);
  console.log(
    `• pruned segment cache: ${nestedFiles} unreachable file(s) in ` +
      `${mb(nestedBytes)} MB of nested trees + ${flatFiles} prefetch file(s) ` +
      `at ${mb(flatBytes)} MB, reclaimed ${mb(nestedBytes + flatBytes)} MB`,
  );
}

// Prune the three router files every page still carried beside its index.txt:
// __next._index.txt, __next._tree.txt and __next._head.txt.
//
// They are the first step of a prefetch: the router reads a page's tree, then
// asks for the segment files the tree names. Those segment files have been
// gone since pruneSegmentCache above, so in the apps the first step only ever
// led to a row of 404s, and a tapped link read the page's index.txt as it
// always had. Measured on the 1.9 export (2026-11-10,
// docs/1.9-build/notes/optimization-fable.md, item 1): 6,528 files, 23.4 MB on
// disk, 7.0 MB packed, a tenth of what a phone downloads. __next._index.txt
// was the same file, byte for byte, in all 2,176 pages.
//
// The router is written for a prefetch that fails: a tree that does not
// answer marks the route rejected for ten seconds
// (next/dist/client/components/segment-cache/cache.js, the `!response.ok`
// branch that calls rejectRouteCacheEntry), and a navigation to a rejected
// route asks for the whole page, which is index.txt.
//
// Verified before enabling, the way the two prunes above were: the export
// served as the shells serve it with all three refused, and twelve screens
// reached by the router (Today, Bible, John 1, Saints, a saint, Prayers,
// Reading, Settings, Discover, Chants, Community, the shop). All arrived, no
// page error. A cold start asked the bundle for 70 files where it had asked
// for 124, because a refused tree ends the prefetch before the segment files
// are asked for.
//
// Before they go, John 1's layout and head files are copied to
// .release-logs/router-files/, where section 21 of scripts/export-walk.mjs
// reads them: what every page's layout names and what its head carries is
// still written into every index.txt, so that check keeps its meaning.
//
// Next writes these every build, so this runs each build.
const ROUTER_FILES = ["__next._index.txt", "__next._tree.txt", "__next._head.txt"];

function pruneRouterFiles(dir) {
  const sample = path.join(ROOT, ".release-logs", "router-files");
  fs.rmSync(sample, { recursive: true, force: true });
  fs.mkdirSync(sample, { recursive: true });
  for (const name of ROUTER_FILES) {
    const from = path.join(dir, "bible", "john", "1", name);
    if (fs.existsSync(from)) fs.copyFileSync(from, path.join(sample, name));
  }
  let files = 0;
  let bytes = 0;
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== "_next") walk(p);
      } else if (entry.isFile() && ROUTER_FILES.includes(entry.name)) {
        bytes += fs.statSync(p).size;
        fs.rmSync(p);
        files += 1;
      }
    }
  };
  if (fs.existsSync(dir)) walk(dir);
  console.log(
    `• pruned ${files} router file(s) that only led to pruned segment files, reclaimed ${(bytes / 1048576).toFixed(1)} MB`,
  );
}

// Prune every page's own document, keeping the front door's.
//
// The export writes an index.html for every route: 1,923 of them on the
// 1.5.2 content set, 219 MB of a 564 MB bundle. The phones open exactly one.
//
// Neither shell ever serves the others. Capacitor answers any address with no
// file extension with the ROOT index.html, on both platforms:
//
//   Android  WebViewLocalServer.handleLocalRequest:
//              if (path.equals("/") ||
//                  (!request.getUrl().getLastPathSegment().contains(".") && html5mode))
//                startPath = this.basePath + "/index.html";
//            html5mode defaults to true (CapConfig) and nothing here unsets it.
//   iOS      CapacitorRouter.route(for:):
//              if pathUrl.pathExtension.isEmpty { return basePath + "/index.html" }
//            and the app installs no router of its own.
//
// The repo learned this the hard way before it was measured: Apple rejected
// 1.0 build 12 because a hard navigation to /account/profile came back as the
// Today page (components/auth/OAuthButtons.tsx), and a product published after
// a build "silently landed the reader on Today" (lib/shop/productHref.ts).
// Every inner page is reached by a soft navigation, which reads the page's
// index.txt and never its index.html.
//
// Verified before enabling, on the 1.5.2 export served the way the shells
// serve it (the root document for every extensionless address) and with every
// other index.html refused: a cold start, then Bible, John 1, Prayers,
// Discover, Saints, a saint, a work, the shop and Community by tapping. One
// document was asked for, the front door's, and no page's own index.html was
// requested once. scripts/export-walk.mjs serves the bundle the same way now,
// so every release walks what the phones actually carry.
//
// What this does NOT change: a hard load of an inner address is handed the
// front door, before this and after it. That was always the shell, not these
// files. What the app then does about it is lib/nav/entry.ts: it asks the
// router for the screen the address names, where it used to sit on Today.
//
// 404.html is left where it is: it is a root file, not a page's document, and
// it weighs nothing. Next regenerates the documents every build, so this runs
// each build. docs/build/app-size.md has the measurements.
function prunePageDocuments(dir) {
  let files = 0;
  let bytes = 0;
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, entry.name);
      if (entry.isDirectory()) {
        walk(p);
      } else if (entry.isFile() && entry.name === "index.html" && d !== dir) {
        bytes += fs.statSync(p).size;
        fs.rmSync(p);
        files += 1;
      }
    }
  };
  if (!fs.existsSync(path.join(dir, "index.html"))) {
    // Never prune a tree with no front door: every address resolves to it.
    console.error("✗ out/index.html is missing: the shells open every address through it");
    process.exit(1);
  }
  walk(dir);
  console.log(
    `• pruned ${files} page document(s) the shells never serve, reclaimed ${(bytes / 1048576).toFixed(1)} MB`,
  );
}

// The release emails' pictures (1.7): public/whats-new/<release>/email.jpg,
// and a point's own, such as 1.5's email-profile.jpg. An email draws them
// from the website's address (lib/whatsNew/releaseEmail.ts, read only by the
// send route and the admin panel), and no screen in the apps shows one. So
// they stay in public/, where every letter already sent still asks for its
// own, and leave the export here, after Next has copied them in. Until 1.7,
// 1.5's two and 1.6's one rode in every app, about 135 KB of a bundle at its
// ceiling. The pills' pictures beside them are the apps' own, and stay.
// lib/email/__tests__/releaseEmail.test.ts holds every picture the letter
// names to this pattern.
const EMAIL_PICTURE = /^email[\w-]*\.jpe?g$/i;

function pruneEmailPictures(dir) {
  const root = path.join(dir, "whats-new");
  let files = 0;
  let bytes = 0;
  if (fs.existsSync(root)) {
    for (const release of fs.readdirSync(root, { withFileTypes: true })) {
      if (!release.isDirectory()) continue;
      for (const entry of fs.readdirSync(path.join(root, release.name), { withFileTypes: true })) {
        if (!entry.isFile() || !EMAIL_PICTURE.test(entry.name)) continue;
        const p = path.join(root, release.name, entry.name);
        bytes += fs.statSync(p).size;
        fs.rmSync(p);
        files += 1;
      }
    }
  }
  // The list letters' pictures (1.9, the design kit's look): the masthead's
  // cross, the forty nights of the Nativity Fast, and from build 95 the
  // retention look's night-card pictures (hero-*.jpg), the calendar's fast
  // marks, the feast's cross and the button's arrow, in public/email/. Only an
  // email draws them, from the website's address (lib/email/kitLetters.ts,
  // lib/email/retention/look.ts), so they leave the export too: those files by
  // name and nothing else, so the pages under /email/ (unsubscribe, change) stay.
  const letters = path.join(dir, "email");
  const drawn = path.join(ROOT, "public", "email");
  if (fs.existsSync(letters) && fs.existsSync(drawn)) {
    for (const name of fs.readdirSync(drawn)) {
      const p = path.join(letters, name);
      if (!/\.(?:png|jpe?g)$/i.test(name) || !fs.existsSync(p) || !fs.statSync(p).isFile()) continue;
      bytes += fs.statSync(p).size;
      fs.rmSync(p);
      files += 1;
    }
  }
  console.log(`• pruned ${files} email picture(s) the apps never show, reclaimed ${Math.round(bytes / 1024)} KB`);
}

// Post-export guard (Beta 2.3 language patch). The translated corpus in
// data/**/i18n and {id}.{locale}.json siblings is hundreds of MB and must
// NEVER ship in the APK (the app fetches translations from the live API).
// The export bakes English only and build-content-package skips locale
// files, so a hit here means a new leak path opened: fail loudly instead
// of silently shipping a bloated bundle onto a near-full disk.
// _next/ is exempt: the UI message catalogs are bundled there on purpose
// (tiny per-locale chunks the client loads when switching language).
const LOCALE_CODES = [
  "es", "ro", "el", "ru", "fr", "de", "sr", "uk", "it", "pt", "bg", "ar",
  "fil", "tr", "ka", "hu", "id", "ne", "pl", "ur",
];
const LOCALE_SIBLING_RE = new RegExp(`\\.(${LOCALE_CODES.join("|")})\\.json$`);
// The export's WEIGHT is no longer judged here. This function summed the raw
// bytes outside _next and warned over 0.6 GB (0.78 GB measured 2026-07-19,
// 0.52 GB at 1.5.1 once the commentary, the Greek and the cross-references
// became files instead of props, each time plus 15%). That budget, the
// packed size and the ceilings that can stop a build live in
// lib/build/exportSize.ts now, and scripts/export-size.mjs runs them last.

function guardExportAgainstI18nLeaks(dir) {
  const leaks = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "_next") continue;
        if (entry.name === "i18n") {
          leaks.push(path.relative(dir, p));
          continue;
        }
        walk(p);
      } else if (LOCALE_SIBLING_RE.test(entry.name)) {
        leaks.push(path.relative(dir, p));
      }
    }
  };
  if (fs.existsSync(dir)) walk(dir);
  if (leaks.length > 0) {
    console.error(
      `✗ i18n content leaked into the export (${leaks.length} path(s)):\n` +
        leaks.slice(0, 20).map((l) => `    ${l}`).join("\n"),
    );
    process.exit(1);
  }
  console.log("• i18n leak guard: no translated content in the export");
}

// Two exported paths that differ only in case are two files on Linux and ONE
// file on a case-insensitive filesystem. The Android export is produced on
// ubuntu-latest; the iOS export is produced on a macOS runner, where the volume
// is case-insensitive by default. So a collision that is invisible on Android
// silently drops a page from the iOS bundle, and the failure surfaces to a
// reader as a route that 404s inside the app.
//
// Cheaper to assert than to debug from a crash report, and it runs on both
// platforms so Android catches the collision before iOS ever ships it.
function guardExportAgainstCaseCollisions(dir) {
  const seen = new Map(); // lowercased path -> first real path
  const collisions = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, e.name);
      const rel = path.relative(dir, full);
      const key = rel.toLowerCase();
      const prior = seen.get(key);
      if (prior && prior !== rel) collisions.push([prior, rel]);
      else seen.set(key, rel);
      if (e.isDirectory()) walk(full);
    }
  };
  if (!fs.existsSync(dir)) return;
  walk(dir);
  if (collisions.length > 0) {
    console.error(
      `✗ ${collisions.length} exported path(s) differ only in case, which collide on a\n` +
        "  case-insensitive filesystem (the macOS runner that builds the IPA):\n" +
        collisions
          .slice(0, 20)
          .map(([a, b]) => `    ${a}\n    ${b}`)
          .join("\n"),
    );
    process.exit(1);
  }
  console.log("• case-collision guard: no exported paths collide");
}

// First, before anything is wiped: the calendar reads the profiled saints from
// data/calendar/profiled-saints.json, which a script writes from the registry
// (lib/saints/brief.ts). A profile added since that script last ran would be
// missing from its own feast day, in the app and in the widget table emitted
// below from the same file. The unit tests say so too, but a build does not
// run them, and this is the build that goes to the stores.
run("node --experimental-strip-types scripts/emit-saint-briefs.mjs --check", { NEXT_PUBLIC_TEST_BUILD: "" });
// A build for Ven's own phone also shows the saints' pictures that wait for somebody who knows icons (`waits`,
// lib/saints/saints.ts). For that build alone the file is written with them, and it is put back as the build ends.
if (TEST_BUILD) {
  const briefs = path.join(ROOT, "data", "calendar", "profiled-saints.json");
  const was = fs.readFileSync(briefs);
  process.on("exit", () => fs.writeFileSync(briefs, was));
  run("node --experimental-strip-types scripts/emit-saint-briefs.mjs");
}

// Start from a clean export. `next build` writes into out/ but does not delete
// stale files from routes that no longer exist, so out/ silently accumulates
// months of removed content across builds and ships it in the APK. Wipe it so
// only the current content set is bundled.
fs.rmSync(path.join(ROOT, "out"), { recursive: true, force: true });

// And from a clean compile. `next build` keeps Turbopack's compiled modules on
// disk (.next/cache/turbopack) and reuses them, and in a checkout that has built
// before they can be stale: on 2026-12-18 an export cut at 22:28 from the
// branch's head carried a stylesheet older than 17:40, its JavaScript current
// but app/globals.css as it stood hours before (two rules taken out of the
// source at 19:47 and 20:16 still in it, three added at 17:40, 17:47 and 22:16
// missing; the cache's folder was first written at 00:52). A walk of such an
// export walks styles that are not the code's. The store workflows build from
// a fresh checkout with no such folder, and the website's stylesheet matched
// main's source; a local export, the gate's among them, now starts with none.
fs.rmSync(path.join(ROOT, ".next", "cache", "turbopack"), { recursive: true, force: true });

// The home screen widget's day table, emitted BEFORE the export so Next copies
// it out of public/ into out/ like any other static asset. That is what makes
// it readable offline inside the bundle.
//
// It has to be prebaked: the commemoration and the fast come from
// lib/calendar/orthodox.ts, and a WidgetKit extension is Swift while an
// AppWidgetProvider is Kotlin. Neither can run it, and porting the paschalion
// into two more languages is how three copies of it start to disagree. See
// lib/widget/dayTable.ts.
//
// --import registers the "@/" resolver, because orthodox.ts uses path aliases
// that plain Node does not know. See scripts/lib/alias-hooks.mjs.
run(
  "node --experimental-strip-types --import ./scripts/lib/register-alias.mjs " +
    "scripts/emit-widget-data.mjs",
);

await buildWithTheWebsiteSetAside("next build", { BUILD_TARGET: PLATFORM, NEXT_PUBLIC_CARRIED_TOO: CARRIED_TOO.join(" ") });

// The covers the apps carry as well as the website (1.9, build 90 note 5): the
// pictures new since the website's last deploy, which the live site cannot
// serve yet. public/covers is set aside above like every streamed folder; these
// few, each JPEG and the AVIF a cover offers first, are copied back into the
// export, where the apps draw them from their own files (lib/media/carried.ts).
function carryCovers(dir) {
  const { covers, jpegOnly, historyAvif } = JSON.parse(fs.readFileSync(path.join(ROOT, "lib", "media", "carriedCovers.json"), "utf8"));
  let files = 0;
  let bytes = 0;
  // A cover as the AVIF it offers first, alone (2.1, the owner's yes of
  // 2026-12-09 to docs/plans/v2.1/size.md, fix 3: its JPEG beside it was 2.7 MB
  // of an export over its ceiling; the JPEG is the website's, behind it); the
  // read-aloud covers, which the player draws as a plain JPEG, as the JPEG
  // alone; and the seven Ecumenical Councils' pictures from History's folder,
  // as the AVIF alone (2026-11-11), which the councils draw first with the
  // website's JPEG behind it.
  for (const file of [...covers.map((jpg) => jpg.replace(/\.jpg$/, ".avif")), ...jpegOnly, ...historyAvif, ...CARRIED_TOO]) {
    const to = path.join(dir, file);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(ROOT, "public", file), to);
    files += 1;
    bytes += fs.statSync(to).size;
  }
  console.log(`• carried ${files} picture file(s) the apps draw from their own files, ${(bytes / 1048576).toFixed(2)} MB`);
}
carryCovers(path.join(ROOT, "out"));

// The content package: the app's text as one file, for the on-device store.
// It is written into the export only while that layer is switched on, and
// it is off: no screen reads the store, and the package was 32.7 MB in
// every install and a freeze on every first open (lib/content/enabled.ts).
// The builder and its check are kept and still run by `npm run build:content`.
if (localContentEnabled()) {
  run("node --experimental-strip-types scripts/emit-registries.mjs");
  run("node scripts/build-content-package.mjs --out out/content");
  // Integrity gate: fail the build if the generated package doesn't verify.
  run("node scripts/verify-package.mjs out/content/content-package.json");
} else {
  console.log("• content package: not shipped, the on-device content layer is off (lib/content/enabled.ts)");
}

// Trim the redundant RSC prefetch duplicates now that the export is complete
// (after the content package + its integrity gate, so nothing downstream reads
// the pruned files).
markLoadedChunks(path.join(ROOT, "out"));
pruneFullPayloadDuplicates(path.join(ROOT, "out"));
pruneSegmentCache(path.join(ROOT, "out"));
pruneRouterFiles(path.join(ROOT, "out"));
prunePageDocuments(path.join(ROOT, "out"));
pruneEmailPictures(path.join(ROOT, "out"));
if (!TEST_BUILD) {
  const { files, bytes } = pruneWaitingIcons(path.join(ROOT, "out"), fs.readFileSync(path.join(ROOT, "lib", "saints", "saints.ts"), "utf8"));
  console.log(`• left out ${files} saints' picture(s) that wait for somebody who knows icons, reclaimed ${Math.round(bytes / 1024)} KB`);
}

// The pictures no screen of the app shows (the app's weight, January 2): each is looked for by name first, in all the
// export says and in the widgets' own code, and one that is asked for stops the build (scripts/lib/unshown-pictures.mjs).
{
  const phones = [path.join(ROOT, "ios", "App"), path.join(ROOT, "android", "app", "src", "main", "java"), path.join(ROOT, "android", "app", "src", "main", "res")];
  const { files, bytes } = leaveOutUnshown(path.join(ROOT, "out"), phones);
  console.log(`• left out ${files} picture(s) no screen of the app shows, reclaimed ${Math.round(bytes / 1024)} KB`);
}

// The pre-paint scripts' words, in the front door alone (2.1). app/layout.tsx
// draws eight small scripts into every page's head, and every inner page's
// index.txt carried their words in full, where nothing runs them: React never
// runs a script it draws, and in the apps every screen but the front door is
// reached by the router. 2,519 payloads, 7.5 MB packed and 18.9 MB on disk on
// the 2026-12-09 export, which stood over its 85 MB ceiling. Each inner page
// keeps the tags and loses the words; the front door's document and payload
// keep everything, so the scripts run once, as the app opens, as before.
// Verified before enabling, the way the prunes above were: the export walked
// as the shells serve it, every section (docs/plans/v2.1/size.md). Section 21
// of scripts/export-walk.mjs holds it. The rules: scripts/lib/prepaint-words.mjs.
{
  const done = blankPrepaintIn(path.join(ROOT, "out"));
  console.log(
    `• kept the pre-paint scripts' words in the front door alone: ${done.inline + done.texts} script(s) in ${done.pages} page payload(s), reclaimed ${(done.bytes / 1048576).toFixed(1)} MB`,
  );
  for (const miss of done.missed.slice(0, 5)) console.warn(`⚠ a pre-paint script's words were not found as written, so left: ${miss}`);
}

// Android's web view is made shorter for the keyboard, and each @media rule on the window's height then had the whole
// page styled again. There those rules ask a mark the first script sets, which a keyboard does not change (2.1). The
// why, the numbers and the rules: scripts/lib/asks-once.mjs.
if (PLATFORM === "android") {
  const { asks, sheets } = asksOnceIn(path.join(ROOT, "out"));
  console.log(`• the window's height is asked as the app opens, not as the reader types: ${asks.length} question(s) in ${sheets} sheet(s)`);
}

// Last: nothing after this may write into out/.
guardExportAgainstI18nLeaks(path.join(ROOT, "out"));
guardExportAgainstCaseCollisions(path.join(ROOT, "out"));
// The weight: everything, on disk and packed, with _next shown on its own so
// a language file's growth is seen. It stops the build over a ceiling once one
// is set (lib/build/exportSize.ts). It reads out/ and writes only to
// .release-logs/.
run("node --experimental-strip-types scripts/export-size.mjs out --guard", { BUILD_TARGET: PLATFORM });

console.log(`\n✓ ${LABEL} local bundle ready: out/${localContentEnabled() ? " (UI) + out/content/ (data)" : ""}`);

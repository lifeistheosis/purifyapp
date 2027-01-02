# How Purify ships a release

The same steps every time. One tool does the mechanical half, one checklist
holds the rest, and the unit tests refuse a release that skipped a step.
Written 2026-10-04, with 1.5.

## The short version

```
node scripts/release.mjs new 1.6      # start docs/plans/v1.6/ with the checklist and the blank note
# write the note in docs/plans/v1.6/
node scripts/release.mjs note 1.6     # the note goes into entries.json, patches.json and the checklist
node scripts/release.mjs bump 1.6     # the six version identifiers move together
node scripts/languages.mjs            # how complete each language is now, and what moved since the last release
node scripts/release-pictures.mjs 1.6 # the screenshots listed in docs/plans/v1.6/pictures.json
node scripts/release.mjs email        # the release email, written as pages to open and read
node scripts/drop.mjs new 1.6         # the drop: every word that tells people, in one checked file
node scripts/release.mjs board        # the drop's board message into board.json, before the store builds
node scripts/release.mjs back         # the way back: the commit on origin/main the push will replace
node scripts/release.mjs check        # says what is ready and what is not
```

Then the gates, the push, the stores and the announcements, in the order of
`docs/plans/v<version>/RELEASE.md`. Tick that file as you go; it is the record
of the release. Straight after the push:

```
node scripts/release.mjs live         # waits for the new deploy, then asks purifyapp.net what it serves
```

It waits up to 20 minutes (`--wait <minutes>`) for `/sw.js` to carry this
branch's cache name, so it knows the new deploy is the one answering, and asks
nothing else until then. Then What's New must show the note's kind and the
release's name, every picture the highlights and the release email name must
answer as a picture (the email's must also let a mail app draw them), the main
pages must answer 200, a page that does not exist 404, and every redirect in
`next.config.ts` must go where it says. Everything it asks is read from the
branch, and it only ever reads the site. `--site <url>` points it elsewhere.

A release that is pushed and told to nobody is not finished. Telling people
is the drop, and it has its own tool and its own guide: `docs/DROP.md`. A
version the website takes before its day stays silent until that day.

## What lives where

| Thing | Where |
|---|---|
| This release's checklist | `docs/plans/v<version>/RELEASE.md` |
| What changed since the last note | `docs/plans/v<version>/since-<previous>.md` |
| The note as the owner's queue takes it | `docs/plans/v<version>/patch-note-<version>.json` |
| The long form | `docs/plans/v<version>/patch-long-<version>.json` |
| What the app and the website read | `data/changelog/entries.json`, with the `patch_notes` table over it |
| The release record | `data/changelog/patches.json` |
| The six categories accounted for | `data/changelog/checklists/<version>.json` |
| The headline and the picture at the top of What's New | `lib/whatsNew/highlights.ts`, `lib/whatsNew/banner.ts`, `public/whats-new/<version>/` |
| What the app outlines in red | `data/library/new.json`, written by `scripts/new-in-release.mjs` (docs/plans/v2.1/herald.md) |
| The release email's pictures and points | `lib/whatsNew/releaseEmail.ts`; the pictures are JPEGs beside the highlights, named `email*.jpg`, which the native build leaves out of the apps (`scripts/native-build.mjs`) |
| The screenshots to take, and how | `docs/plans/v<version>/pictures.json` |
| The release email, to read before it is sent | `.release-logs/email/`, written by `email`, never committed |
| The drop: every piece that goes out, and the order | `docs/plans/v<release>/drop.json`, written out as `drop.md` beside it |
| The kit the owner sends from | `.release-logs/drop/<release>/`, written by `node scripts/drop.mjs kit`, never committed |
| Notes that belong to no piece of the drop | `docs/plans/v<version>/announcements.md` |

## The rules the tool cannot hold

- **The note is true.** Every line names something a reader can use today.
  Anything gated on a switch, an env value, a job that is not running or a
  migration that has not run stays out (the ritual below, step 4). Take
  each claim from the code, not from page copy: page copy goes stale first.
- **The website and the apps do not move together.** A push to `main` is the
  website. The iPhone, iPad and Android apps carry a release only once their
  store builds are approved. Say so in the announcement, and post the "in the
  stores" message only when a store shows the version.
- **The update prompt moves last.** `androidVersionCode` and `iosBuildNumber`
  rise only after that store serves the build. Early is the dangerous
  direction: it prompts every reader to fetch a build that does not exist.
  They are raised on the website's host (`ANDROID_VERSION_CODE`,
  `IOS_BUILD_NUMBER`), which wins over the numbers in the file.
- **Pictures are real.** The highlights and the email's screenshots are
  taken from the live site (`node scripts/release-pictures.mjs <version>`
  reads `pictures.json` and takes them again whenever they are needed), and
  each is opened and looked at before it ships. Nothing is drawn in.
- **A picture of Community shows people.** It may show Purify's own account,
  and a reader who said yes. Never anyone else's name, picture, prayer
  request or words. If the only thing to picture is a reader's, there is no
  picture.
- **Every string in 21 languages.** A new key goes into every catalog in the
  same commit.
- **The email is a letter, not the changelog.** The release's name, one
  picture, a handful of points with emojis that go straight to what is new,
  one button to /whats-new. The points are written with the release, in
  `lib/whatsNew/releaseEmail.ts`, and each says only what the note says.
  Name what Community gained and what Plus adds. A release that writes none
  sends the note's blurb in their place.
- **The owner sends.** Emails, Discord posts and store submissions are drafted
  here and sent by the owner. An email the website itself sends goes out at his
  yes, by its switch.

## The board message the apps carry

The weekly "This week at Purify" message, in the bell (above the notes on
What's new until 2026-11-29, where it said again what the release says), lives in the
`board_messages` table, and the apps carry a copy, `data/changelog/board.json`,
which is what they show whenever the table cannot be reached. A store build
keeps the copy it was built with for as long as it is installed, and until
1.6 only a pull ever wrote the file: 1.6's builds would have carried a message
from 2026-09-08, five weeks old on release day.

So before the store builds, `node scripts/release.mjs board` writes the
release's own message, the drop's `board` piece, as the newest entry, dated by
the release's note. Running it again changes nothing, and it never writes
over another message in the same week unless told to (`--replace`).

**A message is told from its own date on**, by the Herald's clock (midnight in
New York; `lib/whatsNew/board.ts`, `boardIsDue`), in the file and in the table
alike. The apps before 2.0 ask the website for the newest one, and the website
takes a version days before its day: 2.1's would have told them "2.1 is here"
on December 29. When the day moves, `node scripts/herald.mjs day` moves the
message with it, and a release never has two.

`release.mjs check` says NO, and `npm run test:unit` fails, while the newest
message is more than 30 days older than the note.

At the announcement the owner posts the same message in Admin, Patch notes,
the board message, which puts it in the table. Then
`node scripts/patch-notes.mjs pull --apply` brings the table back into the
file, so the two agree.

## If it goes wrong

Before the push, `node scripts/release.mjs back` records the way back in the
release's checklist: `Way back: <sha> <subject>`, the commit on `origin/main`
that the push will replace. `check` says NO while the line is missing, or once
`origin/main` has moved past it. The section it sits in,
`docs/plans/v<version>/RELEASE.md`, "If it goes wrong", has the commands.

- **The website** goes back by a new commit on `main` that puts back that
  commit's files, pushed like any other. It is a deploy, so it is the owner's
  call, and it is never a force push.
- **The stores cannot go back.** Halt the staged rollout in Play Console and
  pause the phased release in App Store Connect, then ship a fixed build.
- **The update prompt** goes back: `androidVersionCode` and `iosBuildNumber`
  in `lib/appUpdate/release.ts` return to the last good build, so no installed
  app is sent to fetch the bad one.
- **A migration** is not undone by a revert. Going back from one is a new
  migration, signed off like any other.

## A patch (1.5.1)

A patch refines its release. It gets a note, a checklist and its six
categories accounted for, like any release, and the same gates. It does not
get pictures or an announcement of its own: the top of What's New keeps the
release's highlights and the release email stays the release's
(`featureRelease` in `lib/whatsNew/version.ts`). So for a patch, skip the
highlights line and the email lines of the checklist, and say so beside them.

## A page carries what it shows

Learned in 1.5.1, and worth a look before every release: a client
component's props are written into the page's HTML and again into the payload
the app reads between pages. Text handed over as a prop is in the app twice,
on every page that hands it over, whether a reader opens it or not. Bible
chapters were 462 MB of a 720 MB app that way. Text a reader has to ask for
(a commentary, the Greek, a long work) belongs in a static file the reader
fetches: `app/bible-data/`, `app/saints-data/`, `app/search-corpus.json`.
`scripts/native-build.mjs` prints the export's size at the end of every app
build and warns when it is over its budget. When the number jumps, look for
a new prop.

## Walking the app before it ships

The preview tool serves the main checkout, not a release branch, so a branch
cannot be walked that way. The apps can be: after `npm run build:android`,
`node scripts/export-walk.mjs` opens the export in a browser with every
request to `https://localhost` answered from `out/` and everything else
refused. That is how the apps run, and it is the app with no network. It
starts no server and exits 1 if a check fails. `node scripts/export-perf.mjs`
prints, for the main pages, how heavy each is to open and to scroll on a slow
phone. The website's side is checked on the live site right after the push
(`node scripts/release.mjs live`) and walked there, since nothing gates a
push anyway. That check also asks `/api/packs` the way a phone does, since
from 1.6 the apps take their chosen verses and the board message from it
between store builds (`docs/PACKS.md`).

**The gate's walks run at GitHub,** started by hand on the branch, for one named commit (since 2026-12-27; no helper branch):
`gh api -X POST repos/lifeistheosis/purifyapp/actions/workflows/gate-walks.yml/dispatches -f ref=<the branch> -f 'inputs[tree]=<commit>'`.
A test build's gate adds `-f 'inputs[test_build]=true'`: then it walks what he has, with what waits for a priest's word.

**A build is cut from that same commit,** while others go on pushing: "Android build" (`android-apk.yml`) and "iOS build
(signed)" (`ios-release.yml`) take it as `inputs[tree]`, its whole id, and the branch has to hold it. Left empty it is the
branch's head, as before. The run's page and the download's say "Built from commit ...": GitHub's own line on a run is the
branch's head, and the small id beside a download is its first day's.

**A build for Ven's own phone** is the same two workflows with `inputs[test_build]=true` (Android: one APK and no AAB; the
iPhone: TestFlight alone). It shows what waits for a priest's word, and carries the pictures the website does not have yet
(`lib/build/testBuild.ts`). Without it, a build that is published or uploaded is refused while the tree holds new words in
English alone or such pictures: `node scripts/store-ready.mjs` says what waits.

## The iPhone keeps its texts packed

An iPhone keeps every file of an app open, where Android keeps them packed. So from 2.1 the iPhone build packs its own
texts (`.json`, `.txt`, `.js`, `.css`, `.svg`) with Brotli after `npx cap sync ios` (`scripts/ios-pack.mjs`), and
`ios/App/App/PackedRouter.swift` opens each as a page asks for it. A file that is there plain is given as it is, so an app
that was not packed works as before, and one that cannot be opened fails as a missing file does. Android's build and the
website know nothing of it.

- **The switch** is `pack` in "iOS build (signed)" (`ios-release.yml`).
- **The proof** is the same workflow with `proof` on. It builds nothing for a store, signs and sends nothing, and leaves the
  ios-release download as it is. Our own Swift is asked for every file of the bundle and each answer is compared with the
  plain one (`scripts/ios-pack-proof/files.sh`); then the app opens in Apple's simulator, its web view asks for every file,
  48 at a time, and four screens are photographed (`simulator.sh`, the run's `simulator` download).
  Run it again whenever the packing, the router or Capacitor changes:
  `gh api -X POST repos/lifeistheosis/purifyapp/actions/workflows/ios-release.yml/dispatches -f ref=<the branch> -F 'inputs[proof]=true' -F 'inputs[upload]=false'`
- **A build's number** is the run's own unless it is given, and a proof takes a run too: give `inputs[build_number]`.
- **A file read by native code** (a widget's table, a plugin's) must stay plain: name it in `ios-pack.mjs`.

## The Android app is shrunk

Since 2026-10-04 the Android release build runs R8 (`minifyEnabled true` in
`android/app/build.gradle`): the Java and Kotlin code is stripped of what
nothing reaches and the rest is renamed. Play asked for it, with "DEX code
optimization is below our threshold. Obfuscation (3%)", and says a category
under 25% "may impact your visibility and publishing capabilities". Play
reads the numbers out of the bundle itself, so the warning can only clear
once a build made this way has been uploaded.

It adds one way for a release to break that no gate here can see. R8 cannot
follow code that is reached by name: a plugin class named in a JSON file, a
method JavaScript calls, a field the database's C library reads. A rule in
`android/app/proguard-rules.pro` protects each, and the libraries ship most
of their own. A rule that is missing does not fail the build and does not
show in the export walk, which is the website's half of the app. It shows on
a phone, as a crash or a button that does nothing.

So, whenever `proguard-rules.pro`, a Capacitor plugin or a native dependency
changes, and on the first build after R8 was turned on:

1. Run "Android build" with local-first checked. If R8 names a class it
   cannot find, the run stops there and its log lists each one with the
   `-dontwarn` line to add; they go at the foot of `proguard-rules.pro`.
2. Install `app-release.apk` from the `android-release` release on a phone.
   Not the debug APK, which is not shrunk and proves nothing here.
3. Open it and use what lives in native code. Search for a word, save a
   highlight, close the app and open it again to see the highlight kept:
   that is the on-device database, which opens at every start. Then sign in
   with Google, open the Plus screen (RevenueCat), turn on reminders, share
   a verse, and put the day widget on the home screen. Turn the phone
   sideways: the app stays upright. A tablet or an unfolded foldable, if one
   is at hand, turns (MainActivity, `holdPortraitOnPhones`).
4. Only then does `app-release.aab` go to Play.

**Optimized from 2.1** (the owner's word of 2026-12-10, "ensure we follow
this FULLY", on Play's DEX code optimization card: Optimization 0%,
obfuscation and shrinking 56%). R8 had never optimized: RevenueCat's Amazon
Appstore module ships `-dontoptimize` in its own keep rules, which switches
optimizing off for the whole app (the bundle's `r8.json`:
`isOptimizationsEnabled` false). The app sells through Google Play alone, so
that module is left out (`configurations.configureEach`, app/build.gradle),
resources are shrunk with the code (`shrinkResources true`,
`android.r8.optimizedResourceShrinking`, `res/raw/keep.xml` for the three
found by name), and renamed classes are repackaged (`-repackageclasses`).
Measured on a local build of the release bundle: optimizing, obfuscation and
shrinking each about 40%, over Play's 25% minimum (Play may show an app under
it less from February 2027), and the code 11.3 MB where Play measured 14.4
for 2.0. The build is made with AGP 9.0.1 on Gradle 9.1 (Play's card: "Upgrade to AGP
version 9.0"), whose R8 filters the global options any library puts in its
keep rules; two switches in `gradle.properties` (`android.builtInKotlin=false`,
`android.newDsl=false`) keep the Capacitor plugins building until they move to
AGP 9's own Kotlin and DSL, and safe-area's one old default file is patched
(`patches/`). `lib/build/__tests__/androidOptimization.test.ts` holds the
settings.
R8 now changes code it never changed before (inlining, merging classes), so
the first build made this way gets the whole walk above, and with it: Plus
bought or restored (RevenueCat), Google and Apple sign-in, a reminder
arriving, the Listen controls on the lock screen, a Bible download's notice,
and every widget.

**The sign-in plugin, narrowed in 2.1** (his "sure" of 2026-12-10).
`@capgo/capacitor-social-login` ships keep rules that froze five whole
libraries (OkHttp, Play services' sign-in, Credential Manager, the Facebook
SDK, custom tabs): about 1,950 classes R8 could neither remove nor rename,
and Play's measures count every one against the app. Its `cap sync` hook also
writes the plugin's own `gradle.properties`, which outranks
`android/gradle.properties` for that module, and nothing had told it Facebook
was off, so the whole Facebook SDK (802 classes) shipped in every Android
build until 2.1, though that file said off. The advertising-ID permission the
SDK brings was stripped in the manifest all along, so Play's "No" held. Now
`capacitor.config.ts` (`plugins.SocialLogin.providers`) turns Facebook and X
off at the source, and `patches/@capgo+capacitor-social-login+8.3.29.patch`
keeps only the plugin's own classes, Capacitor, two small token libraries,
the Play services provider that Credential Manager loads by name (Google's
documented rule), and the twelve classes the plugin itself looks up with
`Class.forName`. Those are `-keep`, never `-keepnames`: `-keepnames` let R8
delete one it had inlined away. Each library keeps the rest of what it finds
by name in its own rules. Measured on the release bundle: optimizing,
obfuscation and shrinking each about 49% (from about 40%), the code 8.4 MB in
one file (from 11.1), no Facebook class and no Facebook line in the manifest.
On Android only Google sign-in rides on this (Apple's sheet is iOS only), and
a class R8 renames or removes does not fail the build, it fails at the
button: Google sign-in in the phone walk is the proof.

The debug build is not shrunk, so `npx cap run android` behaves as before.
A crash from a shrunk build arrives in Play already turned back into real
names: the mapping file rides inside the AAB.

The shrunk build also clears Play's card on 1.7, "Your app uses deprecated
APIs or parameters for edge-to-edge" (`Window.setStatusBarColor`,
`setNavigationBarColor`, `getStatusBarColor`, from
`com.google.androidbrowserhelper.trusted`). That library comes with the
social login plugin, which only imports it and never calls it, and it ships
no keep rules, so R8 removes all of it. Do not add a keep rule for it. Read
the card again in Play Console once the first shrunk build is uploaded.

## What refuses a release

- `lib/appUpdate/__tests__/release.test.ts`: the six identifiers out of step.
- `lib/whatsNew/__tests__/updateHierarchy.test.ts`: a category neither shipped
  nor skipped with a reason.
- `lib/whatsNew/__tests__/notesAgree.test.ts`: the two note files naming
  different releases or days.
- `lib/whatsNew/__tests__/highlights.test.ts`: highlights still naming the
  last release, a missing string, a picture of the wrong size.
- `lib/email/__tests__/releaseEmail.test.ts`: a release email the send route
  would refuse, or whose picture is missing or is not a JPEG. 1.5's would
  have been refused for the word "streak", and nothing said so until then.
- `lib/drop/__tests__/currentDrop.test.ts`: a drop that says what no note
  says, names something switched off, runs past a store's limit, or records a
  send before its moment. `dropRules.test.ts` beside it plants one fault at a
  time and makes sure each rule catches its own.
- `lib/whatsNew/__tests__/board.test.ts`: a board message more than 30 days
  older than the current release's note, which every store build would carry.
- `lib/i18n/__tests__/languageCompletion.test.ts`: a version whose languages
  were not counted (`node scripts/languages.mjs`, which writes `docs/languages.md`), or
  a translation in the app that the count does not know.
- `lib/release/__tests__/`: the release tool's own rules for `board`, `back`
  and `live`, each fault planted one at a time.
- `node scripts/release.mjs check`: the versions, the note, the checklist and
  the pictures in one read, plus the draft, the announcements, whether the
  release has a drop, whether the board the apps carry is current, uncommitted
  files, commits on `origin/main` this branch does not have, and the way back.

## When something is not ready

A planned feature waits for the next release. A fault, or something he asked
for in his notes on the build, does not: the day moves instead
(`.claude/rules/release.md`, "A release ships finished"). A release is cut on
what is true today, and
the board (`docs/plans/v<version>/MASTER.md`) says what moved and where to.

## The ritual, step by step

Moved whole from `AGENTS.md` on 2026-12-25. The tools and the checklist above carry these steps out, and they still hold
when the work is done by hand.

**Start here: `docs/RELEASE.md`.** From 1.5 a release is a checklist and a tool. `node scripts/release.mjs new <version>` starts `docs/plans/v<version>/` with that release's checklist (`RELEASE.md`, copied from `docs/release/TEMPLATE.md`); `note` and `bump` do steps 1 and 1b below mechanically; `email` writes the release email as pages to read before it is sent; `board` writes the release's board message into `data/changelog/board.json` before the store builds, since the apps carry that file; `back` records the way back, the `origin/main` commit the push replaces; `check` says what is ready and what is not; `live`, after the push, waits for the new deploy and asks purifyapp.net what it serves. `node scripts/release-pictures.mjs <version>` takes the release's screenshots from the live site. The steps below are the rules those tools and that checklist carry out, and they still hold when the work is done by hand.

**A release is not finished until people have been told: `docs/DROP.md`.** The drop is one file per release, `docs/plans/v<release>/drop.json`, holding every piece that goes out (the stores' texts, Discord, the board, the letter, a notification, the captions) and the steps between them, in the order they happen. `node scripts/drop.mjs new | draft | kit | status` drafts it from the release's points, checks it and writes the kit the owner sends from; `note`, `served`, `sent`, `phone` (the walk on a real phone, before a store text can be marked sent; `docs/PHONE-WALK.md`) and `numbers` (his readout of the week's SQL) record what happened, in his words. `drop.mjs days` lists the coming drop days on the Church's calendar and `day` sets one. Content the apps take from the website between store builds (the chosen verses, the board message) needs no release at all: `docs/PACKS.md`. Every point names the note line it comes from, and `npm run test:unit` refuses a drop that says what no note says, names something dark, or runs past a place's limit. It never sends: the owner sends. He works from it in the admin panel (Reach, Drop): every piece to copy and mark, a day for each moment (kept in `admin_tasks`, so it is on the Calendar), the cards, and the release email's own send card. A new release's `drop.json` has to be named in `lib/drop/current.ts` for the tab to show it; a test fails until it is.

1. Bump all **six** version identifiers: `lib/whatsNew/version.ts`, `public/sw.js` CACHE_VERSION, `android/app/build.gradle` versionName, **`MARKETING_VERSION` (four times: the app and, from 1.6, the widget extension, each in Debug and Release) in `ios/App/App.xcodeproj/project.pbxproj`**, and a new entry in `data/changelog/patches.json` **and** `data/changelog/entries.json`. The entries file is the committed fallback and the native bundle; the live copy is the `patch_notes` table, edited from `/admin?tab=patch-notes`. When the table is in use, write the note there and run `node scripts/patch-notes.mjs pull --apply` so the file matches production; a note that is only in the table is not in the app. Proposed edits go through `node scripts/patch-notes.mjs propose --file draft.json --apply` and wait in the admin queue for the owner to accept, never straight into the table. The weekly board message (in the bell; it left the top of What's new on 2026-11-29) works the same way: `board_messages` table, `data/changelog/board.json` as fallback and native bundle, edited from the same admin tab, pulled by the same command.
   1a. **After each store's build is live**, and not before, set `androidVersionCode` / `iosBuildNumber` in `lib/appUpdate/release.ts` to the number that store is actually serving (both CI jobs derive theirs from their own workflow run number). That value is what tells installed apps a newer build exists. Setting it early prompts every reader to fetch a build that does not exist yet; leaving it behind is harmless, so late is the safe direction. `0` means "prompt nobody", which is the correct resting state for an unreleased branch. The two move independently: whichever store approves first can start prompting. iOS additionally needs the real Adam ID in `iosStoreUrl`, and the test refuses to let `iosBuildNumber` rise while the placeholder is there. `lib/appUpdate/__tests__/release.test.ts` holds `versionName` in step with build.gradle **and** project.pbxproj; iOS spent the whole Beta 2 series stuck at 1.0 precisely because it was in nobody's list.
   1b. **Account for the Update Hierarchy (from 1.4).** Every release covers the six categories in `docs/UPDATE-HIERARCHY.md`: file each note line under its category (the admin editor has a picker per line), then add `data/changelog/checklists/<version>.json` marking each category `shipped` or `skipped` with a reason. `lib/whatsNew/__tests__/updateHierarchy.test.ts` refuses the bump otherwise. Reasons are for the repo, never shown to readers. `public/sw.js` CACHE_VERSION is now held by `release.test.ts` too.
2. Verify: typecheck, unit tests, `npm run build:android` **and** `npm run build:ios` export cleanly (the two native gates; same `out/`, so run them one after the other), web `npm run build` when server code changed, and a browser walk of the changed flows.
   2a. **The Android release build is shrunk by R8 (since 2026-10-04), and a wrong keep rule fails on a phone, not in the build.** After a change to `android/app/proguard-rules.pro`, to a Capacitor plugin or to any native dependency, the release APK (`app-release.apk`, never the debug one, which is not shrunk) is installed and walked on a device before the AAB goes to Play. The walk and the reason for each rule are in `docs/RELEASE.md`, "The Android app is shrunk", and in the rules file itself.
3. Commit on a branch. **Pushing to `main` IS the deploy**, and nothing gates it: `ci.yml` triggers on `pull_request` only, deliberately (its own header records that the owner asked three times for it not to fire on every push, because each run is billed). This line used to say the opposite, that CI runs on `main` only, which is how a plan came to offer "open a PR and let CI run first" as though it gated production. It does not. Verification happens locally before the push, and a PR is an opt in when a checked merge is wanted. Note also that CI cannot catch everything a deploy can: 1.3 passed locally and in the Android job, then died on Render with "Ran out of memory (used over 8GB)", because a GitHub runner has more headroom than the Render builder. See `experimental.cpus` in `next.config.ts`. **Pushing `origin main` deploys the website via Render**, so treat the merge as a production action. AAB: GitHub Actions "Android build" on main with local-first CHECKED (browser, `lifeistheosis` login). IPA: "iOS build (signed)", same place; see `docs/IOS_BUILD_SETUP.md`.
4. Patch notes may not claim features that are dark in production (anything gated on an unapplied migration or unset env).

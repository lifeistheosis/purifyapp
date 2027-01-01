# Purify <version>: release checklist

Copied from `docs/release/TEMPLATE.md` by `node scripts/release.mjs new <version>`.
Tick each line as it is done. The order matters: nothing is pushed until
section 4 is green, and nothing is announced until section 6 is seen live.
How each step works is in `docs/RELEASE.md`.

## 1. Freeze the scope

- [ ] `node scripts/herald.mjs day <the day>`: the one day the whole update opens on, by itself (`docs/HERALD.md`).
- [ ] `node scripts/herald.mjs find`, and each new thing it lists has its line in the note or its reason.
- [ ] `since-<previous>.md` lists every change readers can see since the last
      note, each with its commit and whether it is live, gated, or waits for
      the store builds.
- [ ] Everything gated off (a switch, an env value, a job that is not running)
      is marked. It does not go in the note.
- [ ] What is not ready is named, with the release it moves to.

## 2. The note

- [ ] `docs/release/OWED.md` read: every line under "Owed" is in the note, in
      Purify's voice, and is moved to "Said" with this version. Those are
      promises (the privacy page's, mostly) and the note is where they are kept.
- [ ] `patch-note-<version>.json`, in the one form (docs/UPDATE-HIERARCHY.md,
      "The form of a note"): New as rows that open the thing, In the library,
      Better, Fixed. From Purify to readers, leading with what they get. New
      words in all 21 languages.
- [ ] `patch-long-<version>.json`: the intro and the sections.
- [ ] `node scripts/release.mjs note <version>`, which also writes what the app
      outlines in red (`data/library/new.json`); after more is added to the
      library, `node scripts/new-in-release.mjs` again.
- [ ] A reason written in `data/changelog/checklists/<version>.json` for every
      skipped category.
- [ ] The headline at the top of What's New: `lib/whatsNew/highlights.ts`, its
      two strings in all 21 languages, and the release's picture
      (`lib/whatsNew/banner.ts`).
- [ ] Sent to the owner's queue:
      `node scripts/patch-notes.mjs propose --file docs/plans/v<version>/patch-note-<version>.json --apply`
- [ ] The owner accepted it in `/admin?tab=patch-notes`. Until then the
      website shows the file's own note from its day (lib/whatsNew/notes.ts), and Admin,
      Email has no release email to send. Then
      `node scripts/patch-notes.mjs pull --apply`.

## 3. The versions

- [ ] The minimum every update keeps is met (CLAUDE.md, "A minimum for every update": 10 saints, 2 chants,
      2 history stories, 2 prayers new since the last store build): the bump's test refuses it otherwise, and the
      day moves. The counter is on the admin's Strategy, Next update.
- [ ] `node scripts/release.mjs bump <version>`
- [ ] `node scripts/languages.mjs`, straight after the bump and once all the words are
      in: how complete each of the 21 languages is (`docs/languages.md`), and
      what moved since the last release. Commit both files it writes. A
      language that fell is named to the owner, with what it lacks.
- [ ] `androidVersionCode` and `iosBuildNumber` in `lib/appUpdate/release.ts`
      left as they were.

## 4. The gates

All green on the commit that will be pushed.

- [ ] `node scripts/release.mjs back`: the commit on `origin/main` this push
      will replace, written under "If it goes wrong" at the end of this file.
- [ ] `node scripts/herald.mjs`: every line ok.
- [ ] `node scripts/release.mjs check`
- [ ] `npm run typecheck`
- [ ] `npm run test:unit`
- [ ] `npm run lint`
- [ ] `npm run build:android`
- [ ] `node scripts/export-walk.mjs`, on that export before `out/` is removed:
      the app with no network, at a phone's size and a computer's. Every
      check passes. `node scripts/export-perf.mjs` beside it when a page's
      weight changed.
- [ ] `node scripts/herald-walk.mjs`, on that export too: silent the evening before the day, all of it on the day, once.
- [ ] `npm run build:ios` (after the Android one, never beside it)
- [ ] `npm run build`
- [ ] A browser walk of what changed, at a phone's width and a computer's.

## 5. The words that go out

Drafted now, sent later. The owner sends every one. How a drop works is in
`docs/DROP.md`.

- [ ] The drop, `drop.json`: `node scripts/drop.mjs new <version>`, what may
      not be said yet under `never`, then `node scripts/drop.mjs draft`, which
      takes its points from the note and writes Google Play's text in every
      language, and every piece read and tuned. A patch has none: it is added to its
      release's, or gets a line for the stores in `announcements.md`.
- [ ] `node scripts/drop.mjs kit`: the check passes with no piece left without
      words, `drop.md` is written, and the kit is published for the owner.
- [ ] `node scripts/release.mjs board`, before the store builds: the drop's
      board message becomes the newest entry of `data/changelog/board.json`,
      which the apps carry for as long as they are installed. The same message
      goes into the `board_messages` table at the announcement (section 8),
      and is then pulled, so the two agree.
- [ ] The release email, in `lib/whatsNew/releaseEmail.ts`: its picture (a
      JPEG in `public/whats-new/<version>/`), one line, at most ten points
      that go straight to what is new, each with an emoji, and one closing
      line. Every point is something the note already says.
- [ ] Screenshots under the points that need one, listed in `pictures.json`
      and taken by `node scripts/release-pictures.mjs <version>`. Each one
      opened and looked at. A picture of Community shows Purify's own account
      or a reader who said yes, and nobody else.
- [ ] `node scripts/release.mjs email`, and `release-night.html` opened and
      read to the end.
- [ ] The cards, and a video if the release has one: made and tracked in the
      purify-ads repo (`ssm/`), and named by the drop's `cards` and `video`
      pieces.

## 6. The push

- [ ] The owner said go.
- [ ] `git fetch origin`, rebase on `origin/main`, `node scripts/release.mjs back`
      again, and section 4's check again.
- [ ] Push `main`. That is the deploy.
- [ ] `node scripts/release.mjs live`: it waits for the new deploy, then asks
      purifyapp.net for the note, every picture, the main pages, a page that
      does not exist and the redirects. Every line ok.
- [ ] The build id on purifyapp.net changed.
- [ ] `node scripts/chants/probe-live.mjs`: every build already in readers'
      hands can still read the chant list and reach each recording, asked as
      each app's origin. Every line ok. A fail here is a chant that stopped
      for readers who have not updated: put the website back
      (`scripts/chants/store-builds.json` says what each build asks for).
- [ ] `/whats-new` shows the note and the highlights; the footer shows
      <version>. The note shows only once the owner has accepted it.
- [ ] The Supabase check on the commit is green, if the push carried a
      migration.
- [ ] The deletes the privacy page promises run (error reports after 14
      days, searches that found nothing after 90; `lib/ops/prune.ts`). They
      ride Render's cron call to `/api/cron/hourly-goals` with `CRON_SECRET`.
      Once the `app_errors` and `search_misses` tables exist, read one run's
      answer in Render (the cron job `purifyapp`, Logs). Its
      `maintenance.pruneReports`, or that entry's `last` on a run that
      skipped them, says `"ok":true` and a number for each table (rows
      deleted; 0 is fine). `"absent"`: that table's SQL has not run.
      `"last":null`: not run since the server started; read the next run.
      A 503 or a 403 (curl says error 22), or no run at all: the cron is not
      calling with the secret, so nothing is deleted and no prayer reminder
      is sent either.

## 7. The stores (the owner)

- [ ] If the note or the weekly board was edited in Admin after the push:
      `node scripts/patch-notes.mjs pull --apply`, commit, push. The apps
      carry the files, never the tables, so an edit that is only in Admin is
      not in the build.
- [ ] GitHub Actions, "Android build", on `main`, local-first checked.
- [ ] GitHub Actions, "iOS build (signed)".
- [ ] Submitted to Google Play and to the App Store.
- [ ] After a store is serving the build, and never before: its number
      raised on the website's host (`ANDROID_VERSION_CODE`,
      `IOS_BUILD_NUMBER`, Render's environment). The host's number wins over
      the one in `lib/appUpdate/release.ts`, which does nothing while the
      host holds one. Each store on its own day.
- [ ] The same build added to `data/release/live-apps.json` (its commit and
      its two numbers), committed and pushed, so that the next push is held
      to it. Before or after the number: until it is there, the update
      pop-up names this release (`lib/appUpdate/release.ts`, aheadOfRecord).

## 8. Afterwards

`node scripts/drop.mjs status` says where every piece of the drop stands.
Each line below is recorded there as it happens (`note`, `served`, `sent`),
in the owner's words.

- [ ] The Discord announcement posted.
- [ ] The board message posted in Admin, Patch notes, the board message: the
      drop's `board` piece, the words `data/changelog/board.json` already
      carries. Then `node scripts/patch-notes.mjs pull --apply` and a commit,
      so the file and the table agree.
- [ ] When a store approves: the "in the stores" post for that store.
- [ ] The release email sent from Admin, Email, in place of that week's
      Sunday email. Before a store has the build it describes things a reader
      in the app cannot open yet, so when to send is the owner's call.
- [ ] The release written into `docs/audit/continuation-ledger.md`.
- [ ] `node scripts/release.mjs new <next version>` for what comes next.

## If it goes wrong

Way back: not recorded yet (node scripts/release.mjs back)

The line above is the commit on `origin/main` that this push replaces.
`node scripts/release.mjs back` writes it before the push and again after
every rebase, and `node scripts/release.mjs check` says NO while it is
missing or `origin/main` has moved past it.

- **The website goes back by a new commit.** One commit on `main` that puts
  back the files of the Way back commit, pushed like any other. That push is
  a deploy, so it is the owner's call. Never a force push: it rewrites `main`
  under everyone who has it, and the record of what was live goes with it.

      git fetch origin
      git switch -c way-back origin/main
      git restore --source=<sha> --staged --worktree -- .
      git commit -m "Back to <sha>, the website before <version>"
      git push origin way-back:main

  `<sha>` is the one on the Way back line. Run it at the root of a checkout
  with nothing uncommitted. The fault is then fixed on a branch, and the
  release goes out again with a way back of its own.
- **The stores cannot go back.** A build a store has served stays on every
  phone that took it, and neither store will serve an older one again. Stop
  it reaching more phones: in Play Console, halt the staged rollout; in App
  Store Connect, pause the phased release. A fixed build then goes through
  review like any other.
- **The update prompt goes back.** `androidVersionCode` and `iosBuildNumber`
  in `lib/appUpdate/release.ts` go back to the last good build's numbers, or
  to 0, so no installed app is sent to fetch the bad build. If
  `ANDROID_VERSION_CODE` or `IOS_BUILD_NUMBER` is set on Render, it goes back
  too: it overrides the file.
- **A migration does not go back with the files.** One that reached
  production stays applied after a revert, and going back from it is a new
  migration, with the owner's sign-off on its SQL (AGENTS.md).
  `node scripts/release.mjs back` says whether this push carries one.

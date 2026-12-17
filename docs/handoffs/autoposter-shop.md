# Baton: the autoposter, the poster extension and the shop, a chat of its own (2026-12-17)

His word (2026-12-17): "remember this chat is for the autoposter and extension work (shop work too)". This chat
(session_01VuYTwZW2xxjfUsQkLPvNRK) holds three things, and only these three:

1. **The autoposter:** the SSM board's posting at board.purifyapp.net, in purify-ads (branch `ssm-online`): Posts
   (`ssm/board-posts.js`), the count (`ssm/board-count.js`), Settings (`ssm/skin/settings.js`, `settings.css`), the
   rest of the board's skin (`ssm/skin/`), the board's server (`ssm/server/`), and the gate that publishes the page
   (`ssm/live/publish.mjs`, its walks in `ssm/live/walks/`, what each holds in `ssm/live/POSTS-INTENT.md`).
2. **The poster extension:** the Chrome extension that posts from his Chrome (purify-ads `ssm/extension/`, its
   README), its pairing with the board and its updates.
3. **The shop:** purifyapp's shop (`lib/shop/`, `components/shop/`, `app/api/shop/`, the admin's Shop tab and
   `app/api/admin/shop/`), its money path and its migrations; the variants first (`docs/plans/v2.1/shop-variants.md`).

**Read first:** `CLAUDE.md`, `docs/NOW.md`, this baton; for the board, purify-ads `ssm/live/POSTS-INTENT.md`.

## How it works

- **purify-ads:** `git pull --rebase -q origin ssm-online` before every push. A push redeploys the board's server
  (20 to 60 seconds of 502), so first look that no post is going out (`/api/db`: no extjobs `leased` or `sharing`
  with `until` still ahead). The board's page goes live only through the gate: `node ssm/live/publish.mjs` runs the
  server tests and every walk on the page it builds and publishes only when all pass; a new skin file is added to
  its SKINS (`ssm/live/skin-into-live.mjs`) and to its check list.
- **purifyapp:** the one branch, `ccr-07896cf2-bo0afd` (CLAUDE.md, "One branch"); a change goes to main (the website)
  alone, on main's own code in a worktree, at his word only (`PURIFY_ALLOW_MAIN=1`), then main is merged back. A
  migration's SQL waits for his yes. Every push to main is held to the store apps (`scripts/apps-compat.mjs`).
- **Designs:** drawn from the board's or the app's own parts, held to `checkMock`, phone first, with a reason for each
  choice, and nothing designed ships without his yes (CLAUDE.md).

## Not this chat's

Releases and their drops (the 2.1 chat, `docs/handoffs/v2.1.md`; the drop kit's words, `docs/roles/ssm-board.md`),
the app's other screens, and his money (the LLC chat).

## Where it stands (2026-12-17)

- **Settings** on the board, live since 2026-12-16 (page 30fc2e69e907): one page for the accounts, his Chrome's Pair
  and Update, notifications, the pace and times, the count and Motion.
- **His other laptop** (poster 1.2.6): Update the poster in Chrome's toolbar, then the board's Settings, Your
  Chrome, Pair. Pairing it makes it the Chrome that posts.
- **Variants** live on the website since 2026-12-16 (`abe57df44`); call 4, which product gets types first, is his.
- **The fonts** kept in the project, live since 2026-12-17 (`9c0ef8e69`), so no website build asks Google.
- **The editor's Settings** (his Sound editor; the Sound editor chat's area, built here at his word, 2026-12-17, "Build
  it" to its drawing): a gear beside the menu's button with Preview (what plays, Auto/1080p/720p/480p, the full film,
  Add), Sound (Input, Output with Test) and Recording (the recorder's window moved in; the arrow beside Record opens it
  at Sound). Live on the board since 2026-12-17 (purify-ads `21d7720`, `083f22f`); his PC takes it with its next
  update. Sizes are real copies of the full film (`tools/ssm-local/film-copies.mjs`); no 60 fps, since the films are
  made at 24 or 30. Records: purify-ads `tools/ssm-local/README.md` (Settings) and `ssm/server/README.md`.
- **Poster 1.9.3** (his word, 2026-12-17: "make this show in the same window not a seperate window ... this posting
  animation should astay on my screen", and "Ship it" to its drawing): the Posting screen is a card at the foot of
  the page he is looking at (`ssm/extension/card.js`, `posting.html?card=1`), following him from tab to tab; the only
  window of the poster's own is the run's, minimized. It runs on every site for this (it reads nothing of a page).
  Pushed at his word ("do the push") as purify-ads `e4a590f`, 2026-12-17 16:03 UTC; the board offers it as the
  latest poster, and his Chrome (on 1.9.2) takes it with Update (Settings, Your Chrome). Proof: `extension-card.e2e.mjs`
  19 of 19, `extension.e2e.mjs` 38 of 38, `extension-social.e2e.mjs` 27 of 27 (the card in the page in sight, never in
  a run's window), `extension-youtube.e2e.mjs` 11 of 11, `extension-hidden.e2e.mjs` 12 of 12. The Chrome end-to-ends pair from Settings now.
- **The board's disk is nearly full:** 105 MB free of 1,946 MB on 2026-12-17, under the 300 MB it keeps for posting,
  so no full film or preview copy can go up. 546 MB is the Nigeria film's full film of its old 14:52 cut, which the
  12:28 cut does not use; the 12:28 cut's full film is not on the board. His calls: a bigger disk on Render, or that
  old film moved off (nothing is deleted without his word), and where the 12:28 full film is.
- **Open on this chat's list:** the Accounts revamp (a channel page for each platform, every post tracked; plan and
  drawings for his yes), YouTube Shorts from his Chrome, the board's daily cards, photo slideshow posts, and his
  account steps for X and Threads.

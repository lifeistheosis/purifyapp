# Baton: the autoposter, the poster extension and the shop, a chat of its own (2026-12-17)

His word (2026-12-17): "remember this chat is for the autoposter and extension work (shop work too)". This chat
(session_01VuYTwZW2xxjfUsQkLPvNRK) holds three things, and only these three:

1. **The autoposter:** the SSM board's posting at board.purifyapp.net, in purify-ads (branch `ssm-online`): Posts
   (`ssm/board-posts.js`), the count (`ssm/board-count.js`), Settings (`ssm/skin/settings.js`, `settings.css`), the
   rest of the board's skin (`ssm/skin/`), the board's server (`ssm/server/`), and the gate that publishes the page
   (`ssm/live/publish.mjs`, its walks in `ssm/live/walks/`, what each holds in `ssm/live/POSTS-INTENT.md`).
2. **The poster extension:** the Chrome extension that posts from his Chrome (purify-ads `ssm/extension/`, its
   README), its pairing with the board and its updates.
3. **The content and video it posts** (his word, 2026-12-17: "the SSM auto poster is going to be about the content
   and video generation and autoposting on the extension").

**The shop moved** (his word, 2026-12-17: "you will be working on the eikon shop more directively"): it is the EIKON
shop chat's (session_01VuYTwdaausMGwfmRDYZdV3), baton `docs/handoffs/eikon-shop.md`. Hand it any shop work.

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
- **The storage keeper** (his word, 2026-12-17: "why are we hitting limits? can you ensure this process always stays
  optimized?", then "built it and cleanse impurities"): purify-ads `ssm/server/keeper.mjs`, daily at 4:10 am New York
  and early when under 400 MB free. It never touches his takes, originals, named files or archives; it compresses old
  page versions, clears sent posts' copies (remade when needed) and moves unnamed files to a 14-day trash. First run,
  read first and each file matched on the old claude.ai board: the disk went from 114 to 365 MB free; the trash lets go
  of 369 MB more on 2026-12-31. Settings, Board, Storage shows it. Record: purify-ads `ssm/server/README.md`.
- **1080p of the Nigeria film on the board** (his asks, 2026-12-17: "render the 1080p version", then "Start the rebuild"):
  done. The 12:28's renderer was taken back from the closed chat's record, its 36 inputs fetched again (the VOA videos,
  one byte-identical; the 12 short clips cut to match the board's copy frame by frame; the NPR photos matched; the
  music from the board's sound pack), and the film rendered in the old chunks at 1920 by 1080: 96.9% of its frames match
  the old 640 by 360 copy closely (median 44.6 dB). Chapter 5's three 2012 Patriarchate photos could not be fetched (its
  site loops for cloud machines), so at his word three photos of the Metropolis of Nigeria's 2021 liturgy replace them,
  credited (his yes: "Keep the replacements"). It is the Editor's full film now (281 MB; the board 579 MB free). Its
  1080p preview copy needed room, so at his word ("Empty the trash now") the keeper's
  trash was emptied early (82 entries, 369 MB; `POST /api/keeper/purge`, key only, read first with `&dry=1`): the board
  went to 948 MB free and made the 1080p copy (240 MB; 708 MB free after). His word, "make it live": the live
  editor plays it on its own (Auto), checked in a browser: "Playing 1080p · 24 fps", full film 1080p. Read first, the trash turned out to hold `trash/docs.jsonl`, the log of
  every document taken off the board, which the keeper had indexed as trash and would have emptied on Dec 31; it is now
  never indexed or emptied (purify-ads `5840fa9`, tested). Record
  and scripts: purify-ads branch `keep/nigeria-film2`, `nigeria/film2-v6/rebuild/RESULT.md`.
- **Never again** (his word, 2026-12-17: "look at our other chats. ensure this never happens again"): CLAUDE.md,
  "Nothing lives only in a chat's machine". Built: the Stop hook `scripts/keep-check.mjs` (11 tests), which names what
  a machine would lose and holds the turn's end once; the board tells his phone when a cut comes in as its light copy
  alone (purify-ads `67337a8`, 5 tests); the Fable prompt `ssm/prompts/fable-purify-layers.md` taken back word for word
  from the closed chat's record and pushed, with a note of what was lost and its "never push" line set to his new word
  (the chat "Fable purify layers" was blocked waiting for it); this chat's three old local branches saved to
  `keep/autoposter/*`. Lost for good with that machine: the Nigeria folder (renderer, reels, edits, the 12:28 full
  film), its step log `handoff.md`, and the layer system (`src/layers/`, `ssm/styles/layers/`). GitHub release files
  are refused to chats, so big media has no home beyond the board's 2 GB disk: a bigger Render disk is his call.
- **Live captions in the editor** (his word, 2026-12-17: an overlay so captions are never re-rendered, shown while he
  records, in the same caption style at the bottom; then "like a scroll ... the previous text and ... the text that's
  gonna come ... caption form and it's wide ... time it good"): live (purify-ads `8e39735`). The script's lines over
  the picture in the film's own caption (Inter, #F0F0F0 on black boxes joined row to row), above the player's bar;
  three in view (said, being said, next), scrolling up as each line comes 0.35 s before its voice; in long pauses
  (the interviews) they step aside and the coming line returns early, unlit. While he records the Script panel stays
  shut (each thing once). Settings, Preview, Captions turns them off. Checked on the live Nigeria film; the walk
  `ssm/live/walks/editor-captions.walk.mjs` (36 checks) runs on every publish. Not yet on the phone's editor. On a
  small window they take more of the picture, since they never go under 14 px. His yes to the design, seen live
  with its reasons the same day: "Keep captions".
- **The editor's Settings window, wide enough** (his picture from his PC, 2026-12-17: "fix the design on this. its
  not wide enough"): live (purify-ads `7d6e2c6`). His long Windows device names ran past the window's edge (names
  cut, Test out of sight, a sideways scrollbar). Now 460 wide (was 380), nothing grows past it, a longer name ends
  in an ellipsis, and an open list names the chosen device once. Checked live with his device names; the walk holds
  it (eight checks with his names, which failed on the old window).
- **The Nigeria film's reel** (his word, 2026-12-18: "turn the edit into reel form. ill add the audios just cut the
  high retention parts"): on the board's Editor as its own video, `nigeria-reel` ("The Deadliest Place to Be a
  Christian, the reel"), 65 s at 1080 by 1920 with its full film. Five parts of the 12:28 (the hook and her name, the
  count, Owo and Dapchi, the cold open's montage to "So why here?"), every cut between script lines, checked frame by
  frame. The film whole across the width in the middle (a crop would cut its names, places and numbers), its title above
  in DM Sans inside the Reels safe window, on the film's own dark ground. No sound laid: a silent voice to record over,
  the ten kept lines retimed for Script and the live captions, Chandelier in its Instrumentals. The film has no recorded
  narration yet (its voice is a silent placeholder), so he records both. Record and scripts: purify-ads
  `keep/nigeria-film2`, `nigeria/film2-v6/reel/`. **Made full screen the same day** at his word ("Make it full
  screen"): 27 shots split at the film's own cuts; photos and footage cropped 9:16 onto their subject (steady pans on
  two), the dark title and number screens kept whole and larger on the film's own dark, her name and Owo and Dapchi
  set again in DM Sans at the film's times, the title over the opening shot only. Same Editor video (its lines and
  pack unchanged); the first version kept as its own board file and carded in the Vault (`v-nigeria-reel-band`).
  Waits for his yes to the full-screen design. **His voice-over laid on it** the same day ("add my voice over from the
  project"): his chosen takes on the film's edit, mixed as Export mixes them, heard word by word to find his pauses
  (his reading and words differ from the script's plan); the parts now follow his reading (70 s, a J-cut into Owo), his
  close over the montage ends it ("as I sit on this computer in a western country ... why would the devil choose
  here?"), his film-only line after it is left out. His voice is the reel's voice on the Editor, his thirteen sentences
  its script lines; the silent full-screen cut is kept as its own board file. The clip with his voice was sent in the chat.
  **Tightened** the same evening ("there's also a small little section in the video where there's just space, empty
  space ... cut it and make it smooth"): 65.75 s. The near-empty dot screen after her photo and his 3.4 s pause after
  "Samuel." are cut; the count's picture now runs 1.67 s ahead under his voice, so it climbs on "4,849". The 70 s cut
  is kept as its own board file (`ngr-fsv70-master-7aedc1a68e9b9c81`); `reel/upload-tight.sh`.
- **Three more Nigeria reels** (his word the same evening: "So I think that style is good. What you should do is make
  multiple reels."): `nigeria-reel-leah` (Dapchi to "still held", her mother and father in their own words),
  `nigeria-reel-owo` (Pentecost 2022 to the children's names on the memorial wall, "Memory eternal.") and
  `nigeria-reel-kurmin` (the raid of 6 August 2020, then the men who guard the village, Waisiza and Nuhu in their own
  words), each its own video on the board's Editor, his voice as its voice and the interviews on its Effects row. Leah
  is on the board whole; Owo and Kurmin went up once there was room. The board's 2 GB disk had 303 MB free (it keeps
  300 free), so at his word ("Delete 2 old copies") reel 1's silent full-screen cut and its 70 s cut were deleted
  for good (72 MB; both made again from `reel/` any time). The board was left at 307 MB free: the next full film will
  need room again, and a bigger board disk is the lasting fix (his Render setting). The clips were sent in the chat. Built from the film's own VOA footage, cut 9:16 at full height (its witness chapters are letterboxed)
  and graded with the film's own sums; purify-ads `keep/nigeria-film2`, `nigeria/film2-v6/reels/` (its README says how).
  His whole voice-over is heard word by word in `reel/out/vo/heard-all.txt` (not in git; `vo-mix.mjs 748` and
  `hear.py` remake it). Two more stories wait for his word: Christmas Eve in Bokkos and the Yelwata night; "none of
  this is new" (Stephen to Perpetua to Leah).
- **Suggestions funnel into the chats that exist** (his word, 2026-12-18; CLAUDE.md): this chat makes no Suggested task
  cards. Something found outside its work goes by `send_message` to the lane's chat or to the overseer.
- **Open on this chat's list:** the Accounts revamp (a channel page for each platform, every post tracked; plan and
  drawings for his yes), YouTube Shorts from his Chrome, the board's daily cards, photo slideshow posts, and his
  account steps for X and Threads.

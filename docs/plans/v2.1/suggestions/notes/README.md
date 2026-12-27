# His notes, drawn for his yes

His notes of December 2026 that belong to the whole app, in the order the overseer set (`docs/plans/his-notes/all-in-2026-12-25.md`, "To draw or prepare now"). A drawing is not a build: no code here is on the branch as app code, and nothing is built before his yes and before 2.1's final build is cut.

| Note | Folder | Stands at |
|---|---|---|
| 15, the front page | `15-front-page/` | one great picture, his church in the mist: "perfect", 2026-12-26, and drawn again the same day with first words that change by turns, the welcome behind a tap and the wrong fasts left out. **Yes, 2026-12-26, and live since that day.** What came before it is in `kept/` |
| 26, a new reader's first steps | `26-first-steps/` | yes, 2026-12-26, its light taken out since, and its first step on the front page's church ("The church", the same day): round 2 of `../../desktop/`. Nothing waits for him |
| 31, the profile on a computer, and on a phone | `31-profile-computer/` | yes to both, 2026-12-26: round 1 of `../../desktop/`. The page's name is still to be placed, and he sees that first |
| 49, Pray Together | `49-pray-together/` | yes to all three, 2026-12-26, its light taken out since: round 3 of `../../desktop/` |
| 54, the profile's ten pieces and their tiles | `54-profile-pieces/` | answered, 2026-12-26. The tiles, the star and the lilies go in, after note 31. He said no to seven of the eight drawn again, and maybe to the Paschal light, his words awaited: no third round, the app keeps the eight it has until he shows a look he likes. The second round is in `kept/` |
| 64, the rest of the front page | `64-front-page-rest/` | yes to `held.patch`, 2026-12-26, 18:32 UTC. The same evening he tried it with the reveals and the three lines on the Church (`reveals.patch`), and asked for changes. The next round was drawn, each part more than one way (`versions/`). **His yes to the whole of it, December 27, 03:16 UTC:** four Apostles with their icons, the chalice, the sentence under "Discover.", one phone, the church. A builder under Updates makes it now (`docs/plans/v2.1/desktop/front-page/`). It goes up after his priest's word, at his "put it live" |
| 65, the apps' bottom bar | `65-bottom-bar/` | A picked, 2026-12-26, 22:44 UTC, "but ensure its sized optimally": sized, and he has its picture. Into the apps' next version after 2.1. B and C are kept in `kept/` |
| 66, Discover's boxes | `66-discover-boxes/` | **his pick: B, on a phone and on a computer** (December 27, 02:37 UTC). A builder under Updates makes it (`../../desktop/discover/`). A and C go to the Vault |
| 67, the notifications on a computer | `67-notifications-computer/` | **yes, December 27, 01:36 UTC,** and built (`../../desktop/notifications/`): round 2 |
| 71 to 73, Orthodox History, the line to Christ, a patriarch's own page | `72-orthodox-history/` | all drawn, 2026-12-27: the page over the twelve Churches, History's front, one Church's line, a patriarch's page. **He saw them on December 27, and his word at 04:23 UTC was "just keep the line clear early on".** So the line is drawn again: one bishop after another, on one thin line from Christ. It waits for his second look, one ask |
| 74 and 75, Walkthroughs with Job, Theology on a computer | `75-theology-computer/` | all three drawn and checked, 2026-12-27: Theology on a computer with the frame for the other old pages, Walking with Job on a phone and a computer, and the door that opens him. For the Overseer to look at, then two asks for him |
| 21, looks of the player and of Today | `21-looks/` | **Today's first screen in three looks, drawn 2026-12-27:** pictures to judge, for the Overseer and then his pick. The look he takes is built out and checked. The player's looks come with 2.2, Listen |
| 32, "My saint is not here" | `32-saint-not-here/` | yes, 2026-12-26: to build after December 29, over note 31. Its one new column waits for his typed yes |

**All of them together**, in the order they are built (26, 31, 32, 54, 49, then 64 with both its patches), on `7054aee51`, tried on December 26, 21:35 UTC: no clash, no type error. Before note 64 was drawn, on `4f7332b37`, 34 unit tests failed of 18,822: eleven follow note 31, seventeen note 49, four note 26, and two are the pages that are only for looking. Each is named in its note's README, "For the build".

## How a drawing is made

1. **Read first:** the note's row in `all-in-2026-12-25.md`, his own words where it points, `.claude/rules/design.md`, and what stands today.
2. **A copy to draw in**, outside the repository, so the branch never holds the change: `git worktree add --detach <folder> origin/ccr-07896cf2-bo0afd`, its own `node_modules`, and the website's dev server on a port of its own with placeholder Supabase settings. A page of the app is seen as the app sees it with the kind `app` (`shoot.mjs`). A page of a signed-in reader is seen by a made-up one (`reader.mjs`).
3. **Change the app's own components**, and only what is proposed. A piece that no page shows on its own gets a page under `app/draft/` that hands the real component made-up rows.
4. **Pictures:** `shoot.mjs` (780 by 1688 for a phone, 2880 by 1800 for a computer, any palette), `strip.mjs` (several phones side by side), and `webp-film.mjs` for what moves: one picture that plays by itself on his page (how it is used: `15-front-page/film.mjs`). The before is taken from the same code without the change, at the same width, so the top bar stands still.
5. **Check:** `check.mjs` runs `checkMock` on the seven palettes a reader can wear, the words on pictures measured by their pixels. Its by-eye list is answered in the note's own README. Then by eye at 360 by 640, 390 by 844, 412 by 915, 768, 1024 and 1440 wide, in Light and in Arabic.
6. **Save** in the note's folder: `README.md` (what, why, what each choice does for the reader, the risk), `held.patch`, the pictures, and any script of its own. Cut the patch against the commit the copy began on, lay it on the branch's newest with `git apply --3way`, and cut it again from there. Cut straight against the newest, it undoes whatever others changed in the same files meanwhile.
7. **On his page**, as one ask (`docs/plans/underseers/README.md`, "How an ask carries them"). What he should feel in his hand goes with it as a private page he scrolls and taps himself, made from the built one (`64-front-page-rest/make-page.mjs`): it is what he answers soonest.

Readers, names and numbers in a drawing are made up: the repository is public.

# For the last checker of 2.1

You built none of it and you mend nothing. Two questions, one page of answers: **may builds 121 (Android) and 42 (the iPhone) be cut from the named commit, and may the website take the same commit?** The commit stands in `README.md` beside this page.

**The website's answer comes first, by itself.** The live website opens its pages slowly since December 27, and this commit mends it. Begin with part 8, and with it part 5 as a phone's browser and a computer show it on the website's own build. (The bottom bar is the apps' alone: `NativeOnly` in `components/layout/AppFrame.tsx`. The website has none.) Then write the website's yes or no at the top of `../gate-2-1-last.md`, push it, and send the Overseer one line. The apps come after, parts 1 to 7: their answer waits for the gate's run on the same commit (52169966404).

**Your map** is the last gate's own page, `../gate-final.md`, with its checks in `../gate-final/checks`. It said yes to `b52827f4b`. What passed there and has not changed since is not looked at again by hand: GitHub's 84 walks go over all of it on the named commit. Read each log to its end, not its colour.

## By hand, in this order

1. **Every changed line since `b52827f4b`,** tests included. Was a test loosened? The website's rounds each had a checker of their own (`../desktop/`): read what those could not see, which is the apps.
2. **The new look in the apps,** on both exports, opened as a phone opens them and by touch: Today (morning, evening, a feast with an icon and one without, the first opening and the second), Discover, the Bible's front page, a chapter's end, the profile, a new reader's first steps, Theology and Job, the notifications, the gift's box, the shop's front page. 360, 390, 820 and 1194 wide; English, German, Russian, Greek and Arabic; every palette and look; with no network; larger letters (1.3 and 1.5).
3. **The bottom bar and all that stands over it:** `../suggestions/notes/65-bottom-bar/README.md`, "For the build" and "As built". The player, the cart, Write, the toast, Undo, every sheet, a saint's web, the rope, the tour's own bar.
4. **The iPhone's packed texts.** Read `scripts/ios-pack.mjs` and `ios/App/App/PackedRouter.swift` as a stranger would. What happens with a full phone, a temporary folder emptied under it, two asks at once, a sound asked for in parts, an address with `..` or `%20` in it, an update over 2.0, a widget that reads the bundle? Read both proofs' logs (runs 52161007402 and 52165710323). Would you give it to every reader on an iPhone? Without it the build goes too: the switch is `pack`.
5. **What is promised.** The welcome, You, the page to sign up, Saved, the prayers on a computer: what is free and what is Plus, true in all 21 languages. The note of 2.1, line by line, on the build itself.
6. **Speed.** A reading tapped on Today, a tile of Discover, a book of the Bible: on a processor four times slower, the named commit beside `b52827f4b` and beside `14c55a0d4` (build 120, where the tap was slow).
7. **Edgar's notes on build 120,** if he wrote any: each has a test that fails on the code before.
8. **The website's build of the same commit** (first, see above): `node scripts/overseer/round.mjs docs/plans/v2.1/with-everything/website.json --at <folder>` puts its tree on `main`, then `node --no-warnings scripts/overseer/prove.mjs <folder>`, and `apps-answers.mjs` for the apps already in readers' hands. Beside `main` (`64789f652`), a reader of the website should see the quicker page, the true sentences, Saved's among them, the one word in Light, and nothing else. The whole difference: `git diff 64789f652 9495a1bd9 -- app components lib data public`.

## Your answer

One page, `../gate-2-1-last.md`: yes or no to each question first, then a table as the last gate's, then what was not checked, by name. A "no" says the file, the screen, what happened and what should have. One plain line to the Overseer, and the chat ends.

The numbers inside Android's store file (`r8.json`, each over 25) are read in 121 itself, by whoever cuts it.

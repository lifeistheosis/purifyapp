# 2.1's release cards

Six stills for a story (1080 by 1920), one for the release and five for what is new; `sheet.jpg` shows them side by side. Made on 2026-12-25 in the look he said yes to on 2026-12-02, and changed on 2026-12-26 at his word: "come with me on sunday. is honestly not that important as a major highlight. the rest is fine. and the prayers in modern english should show a unique design showcasing the new prayer version." **His yes to the look: December 28, 2026, 19:03 UTC, on his page.** A yes posts nothing: he posts them himself. No video is made of them.

- **The words** are the drop's own (`docs/plans/v2.1/drop.json`), shortened. They stand in `cards.json`, with each picture and what it shows.
- **The pictures** are the 2.1 app itself, never drawn over (`docs/plans/v2.1/email-pictures/README.md`), but for modern English, whose picture is the prayer. Taken again on December 29 from the final pair's commit (`af89e2bbc`), and each looked at.
- **The order** is by what stops a thumb: the release, Your Church, the rope, the saints, then modern English and the Calendar. A shorter story is the first four.
- **The foot** says purifyapp.net, where every reader has 2.1 on the day. The template's own foot, "Out now on iOS and Android", is true only once Apple serves 2.1 too: he wants both stores on January 1. Change `foot` in `cards.json` then.
- **The saints' card** has the word "New" first on the small line under each name, his yes of 2026-12-26, and six Prophets. No icon on it is held in Greece or Italy.
- **The Calendar's card** shows February 2027. In January four days stand whose fast waits for his priest's word (2, 3, 5 and 6), and the maker refuses a picture that shows one: so the card stays true whatever he answers.

To draw them: `node docs/brand/kit/cards/release-set.mjs 2.1 <folder>`. It refuses a card that leaves the safe area, whose words run over, or whose picture is missing.

After the final build, `node scripts/drop.mjs cards <folder>` puts small copies in the admin, under Drop. It writes app code, so not before.

## Modern English: the prayer is the picture

`card-modern-english.jpg` is the card at its full size. No screen of the app is in it, so it does not change on December 29.

| The choice | Why |
|---|---|
| The first sentence of the prayer after meals | Its first line alone gives thanks to Christ, which suits January 1, and anyone can follow it, Orthodox or not. In sixteen words it holds three kinds of change: Thee, Thou hast and Thy. Its modern words have had his yes since 2026-12-12. Not the Our Father or a psalm, whose old words people hold dearest |
| The new words large, each old word small right above the one that took its place | The new version is read first, and what changed is seen in the same look. Nothing is said twice |
| Nothing struck out, no arrow, no box | The old words are not thrown away: Traditional is what the app opens with, and Modern is a choice |
| One flat ground, with no light behind the words | "i dont like that glow/highlight design" (2026-12-26). The app's page of prayers had a soft light behind its words then, and so had the screen this card first showed. The prayer's own screen, since December 28, has none |
| As tall as the other cards' pictures | It is a design of its own and still one of the set |

The words are held to the app's files: a card whose old words are not a whole sentence of `data/prayers/`, or whose new ones are not that sentence in `data/prayers/modern/`, is refused. Both were read on purifyapp.net on 2026-12-26. "In every prayer" is true once the two new prayers have their modern words: after a no of his to those, the line changes.

## Set aside, and kept

In `kept/`, and in the Vault on the posts board. The set as it was, whole: commit `6f5dbad5`.

- **Come with me on Sunday** (`come-with-me-on-sunday.jpg`), made 2026-12-25, out 2026-12-26. The invitation stays in 2.1, and the card can go out before any Sunday: its picture (`invitation.jpg`) is taken again with that Sunday's date.
- **Modern English as a screen of the app** (`modern-english-screen.jpg`), the same two days: O Heavenly King in the morning prayers, with Modern chosen (`english.jpg`). For a post that shows where it is read in the app.

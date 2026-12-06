# The front page on a phone, drawn for his yes

His word, 2026-12-06, with a picture of purifyapp.net in his phone's browser: "can you revamp the front page design for mobile browser". This folder holds one drawing of it, made from the page's own components with the change applied in a separate copy of the code and served locally. Nothing of it is on the branch or the website until his yes.

- `before-after-first.jpg`: the first screen, the live page on the left, the draft on the right, Android Chrome at 412 wide.
- `before-after-closing.jpg`: the page's last section, the same two.
- `after-whole-page.jpg`: the whole draft page.
- `draft.patch`: the change, pictures included. `git apply docs/plans/v2.0/front-phone/draft.patch` puts it on the branch.
- `shots.mjs`: how the three pictures of the app were taken (build 111's export, f051c595, the Android shell, 390 by 844 at twice, Dark, a reader past the welcome and the tour, 6 December 2026). `draw.mjs`: how the drawing was made and checked.

## What the page showed, and where (each thing once)

The live page on a phone, top to bottom: the title and its line; the reader's own store as a button, that store's rating, and the other store as a link; a phone showing Today; the four pillars; both stores' ratings and the readers' reviews; "Take Purify with you" with the store button and the other store again; two phones, Today again and the Bible; the footer.

Three things stood twice: the rating (under the button, and again with the reviews), the phone showing Today (in the hero, and again at the close), and the store button (at the top, and at the close).

## Each choice, and why

1. **The phones show the app as it is in 2.0.** The live pictures were taken in September: a gold "Premium" pill (gold is out of the app, and the word is now Plus), a date of 26 September, and a tab bar with Shop and Community that the app no longer has. A visitor was shown an app they cannot download. The new pictures are build 111's own screens: Today on 6 December (the Nativity Fast, St Nicholas, Morning prayers), John 1 with the Fathers, and St Nicholas's page.
2. **The rating stands once,** with the readers' reviews and both stores' numbers, its fuller place (his rule of 2026-11-22). The button now stands alone under the title, and the phone rises into the first screen.
3. **Today stands once.** The closing pair shows the Bible and St Nicholas's page instead of Today a second time. The hero's phone now carries its own description for screen readers, which it left to the closing's copy before.
4. **The store button stays at the close,** the one repeat kept: a visitor who reads to the end needs the way in where they are. His to strike.
5. **The prayer pillar's icon without its rays.** It drew a burst of short beams around the praying hands, which his rule of 2026-11-08 bars. The hands, the rope and the cross are kept, centred again (`public/pray_widget_v3.png`; the computer's front page uses the same icon and takes it too).
6. **Faults the check found on the live page, mended:** "Get it on" on the white button read at 3.0 to 3.7 to 1 against the 4.5 the rule asks; the button's words and the rating pills did not mirror for Arabic. The drawn phones are named exceptions to the palette and mirroring rules, with their reason on them: a phone is dark on every palette, and is laid out as the English picture inside it.

Unchanged: the words (every line is an existing key but one, the new picture's description), the house's Lora headings, the store button's look, the phones' rise with the scroll, the footer.

## For his word

- **Headings in DM Sans?** Every heading on the website and in the app is Lora by one rule in app/globals.css, on purpose. His design rule asks for DM Sans in designs; the site is the product. Moving the front page alone would make it the one page unlike the rest: it is a choice for the whole site and app, or none.
- **The stores' own badges?** The button names the store with a plain phone mark, by an earlier choice (`components/marketing/storeBits.tsx`: the badges come with Apple's and Google's usage rules). Their official badges are what most apps show and what visitors recognise.

## The checks

checkMock on the draft at 412 wide, each section on all five palettes: the hero, the pillars, the reviews and the closing pass every rule (contrast, 44px, glyphs, palette, gold, stripes, mirroring, em dashes, rays, sparkle, pictures), with the drawn phones' two named exceptions listed. Before the build at his yes: the new description in the other 20 languages, the unit suite, the web build, and a look on a real phone.

## Built at his yes

His word, 2026-12-06: "yes and push live". `draft.patch` applied to the branch as drawn; the saint picture's description (`home.apps.phoneAltSaint`) written in the other 20 languages, each naming St Nicholas as that language's catalog already does (`shop.iconOfStNicholasGold`) and in the shape of its two sister lines. The typecheck, eslint on the changed files and the whole unit suite were run before the push, and the page was looked at on the main web after it. The two choices above (headings, the stores' badges) are still his, and nothing of either changed.

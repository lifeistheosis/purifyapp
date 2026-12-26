# The gift's box, drawn again

**His words.** December 26, 04:42 UTC, a Maybe to the gift's email: "that is actually our old animation of the box and font. lets redesign that animation". December 25: "sending a gift to them in terms of the premium, I wanted to actually show something visually ... I also want to test that out and make sure that system's fully set up and whatever they see actually looks good."

**Where it stands:** in work on December 26: a fresh look at it is under way, and its pictures come with the final version. It is a patch. None of it is in 2.1, on the website or in a store. No email was sent and no gift was made on a real account. At his yes it is built after December 29 together with the email, whose words want his typed yes besides (`../gift-email/README.md`).

- `opening.webp`: it moving. The email, the box, the opening, the card, and again. Filmed from the built app at 30 frames a second, so that any phone plays it in time; in the app it moves at 60.
- `strip.png`: the opening in seven stills.
- `gifts.png`: no line from the giver, a friend's gift, Pro, the longest line, a slow network, and one that did not open.
- `computer.png`; `languages.png` (German at 320 wide, Georgian at 360, Arabic at 412); `email.png`.

## What happens

1. **A box comes, tied with a red cord.** Under it: "A gift from Purify", or "A gift from" and the friend's name. One button, "Open your gift". The box itself opens it too, and the cross at the top puts it away for another day.
2. **From the tap** the bow is pulled, the knot gives, and the cord leaves over both edges, as one cord does. The gift is asked for in the same moment.
3. **The lid lifts,** you lean over the box, and the card inside comes up until it faces you.
4. **The card says** who gave it, what it is, until which day, the giver's own line, and "Nothing is charged for it, now or later." One button, "Continue".

It takes a second and a half from the tap. Another tap on the way goes straight to the card.

## Not a reliquary, and no Cross on it

The old box was a reliquary with the Cross on its front, and closed with a wax seal that had the Cross pressed in it: the seal broke in two as the box opened. A reliquary holds the relics of the saints, and a subscription does not come out of one. Nor is a Cross broken to open a box, or lifted off with a lid and set aside. So this is a real gift: a plain box tied with a cord, which is the app's own sign for a gift (`components/ui/icons/Gift.tsx`) made real. The cord goes round it once, since two would cross on the lid.

**Weighed and left:** a sealed letter (the email is one already); a folded parcel (it opens in many small steps, and nothing can be read meanwhile); a white card (of 2.1's note he said "its too bright"); the box seen straight from the front (flat, a drawing of a box and not a box); five boxes for five sizes of gift, as before (a small gift looked poorer than a large one).

## Why each choice

| Choice | Why, and what it does for them |
|---|---|
| Graphite outside, the Church's deep red within, a red cord | The app's own night, red and white. The red is first seen as the lid lifts, so the opening shows them something |
| Nothing stands behind it: no light, no embers, no shadow on the ground | "No spotlight, no glow." The box is seen by its own edges |
| No sound. One soft tick in the hand as the knot gives | Someone may open it in church. A phone with vibration off gives none |
| Only the giver's name stands under the closed box | There is something to open. The name then moves onto the card, so each thing stands once |
| What it is, the largest words on the card; then the day; then the giver's line in white | In the order a person asks: what is it, for how long, what did they say |
| The day comes from our server's answer to this very gift, never worked out in the app | For a reader who still has days left the true day is later than a guess. The lid waits for it |
| "Nothing is charged for it, now or later." | The one fear of a free thing in an app, answered on the card itself |
| One button at a time, always in the same place | Nothing to choose, and the thumb does not move |
| "Open your gift", never "Claim" | The words of the email and of the printed card. A claim is for a prize |
| Over the open box you still stand a little before it | Its far wall shows more than the near one, so it reads as a box and not as a picture's frame |
| Drawn in code | Sharp on every screen, nothing more to download, and its words are real words: read aloud, translated, as large as the reader's letters |
| Every word in the reader's language, all in the app's sans | The old one was in English for everyone, in serif letters |
| One box for every gift: ours, a friend's, the printed card's, Plus and Pro | One thing to know, and one thing to keep right |
| The printed card's box opens by itself | They have tapped "Open your gift" on that page a moment before |
| Less motion asked for: nothing moves, and the open box takes the closed one's place | His rule, and the reader's own setting |

**The email** keeps its words, its order and its button. The picture at its head is this same box, drawn from the app's own component (`docs/brand/kit/email/gift-art.mjs`), so what they open is what they were sent. One picture serves every gift, where there were five.

## When it does not go smoothly

- **A slow network:** the cord comes off and the lid waits. After a moment it says "Opening your gift".
- **No answer at all:** given up after 20 seconds. **A failure:** the cord is on it again, with "We could not open it just now. Please try again.", the button and the way out.
- **Opened already on another device:** the card shows all the same, with its true day.
- The card never shows days they do not have.

## Its size, and its risk

A middling piece: 53 files, of which 21 are the languages' word lists and six are pictures. No SQL and no new key. The old drawing, its five levels and its bell go (about 600 lines). The claim's address (`/api/gifts/claim`) answers a gift opened before with two more fields, which the apps already out ignore.

- **The apps already out keep the old box** until the reader updates. The email's button opens the website, so a reader who comes from the email sees the new one.
- **The two new lines** ("A gift from Purify", "Nothing is charged for it, now or later.") are in all 21 languages, and no speaker has read them in the other twenty.

## To build it

After the final build of December 29 is cut, at his yes: `git apply docs/plans/v2.1/gift-email/draft.patch`, then `git apply docs/plans/v2.1/gift-box/draft.patch`. Then every check of `docs/OPERATIONS.md`, "Done means proved", and a look by a chat that did not build it.

**For the Vault, on that day:** the old box and its bell. They are whole in git at `fa911ec4c` (`components/gifts/Reliquary.tsx`, `lib/gifts/presentation.ts`, `lib/gifts/chime.ts`), and seen in `../gift-email/strip.jpg`, screens 3 and 4. The five small pictures of it that the email's first drawing had are inside `../gift-email/draft.patch`.

## To draw it again

`draw.mjs` (the film, the stills and the mockup check), `walk.mjs` (every way a reader can take it) and `app.mjs` (the built app with a made-up reader and gift) each say how at their head. `moving.mjs` puts the film together. The email's own scripts beside `../gift-email/` find the new box as they found the old one.

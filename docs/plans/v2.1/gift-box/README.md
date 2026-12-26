# The gift's box, drawn again

**His words.** December 26, 04:42 UTC, a Maybe to the gift's email: "that is actually our old animation of the box and font. lets redesign that animation". December 25: "sending a gift to them in terms of the premium, I wanted to actually show something visually ... I also want to test that out and make sure that system's fully set up and whatever they see actually looks good."

**Where it stands:** drawn, and working in the built Android app. **He said yes on December 26, at 07:55 UTC,** typed in the Overseer's chat, to it and to the email's words: "yes to the gift email". It is a patch. None of it is in 2.1, on the website or in a store. No email was sent and no gift was made on a real account. It is built after December 29, together with the email (`../gift-email/README.md`).

- `opening.webp`: it moving. The email, the box, the opening, the card, and again. Filmed from the built app at 30 frames a second, so that any phone plays it in time; the app itself draws it at the screen's own rate, 60 on most phones.
- `strip.png`: the opening in seven stills.
- `gifts.png`: no line from the giver, a friend's gift, Pro, the longest line, a slow network, and one that did not open.
- `computer.png`; `languages.png` (German at 320 wide, Georgian at 360, Arabic at 412); `email.png`.

## What happens

1. **A box comes, tied with a red cord.** Under it: "A gift from Purify", or "A gift from" and the friend's name. One button, "Open your gift". The box itself opens it too, and the cross at the top puts it away for another day.
2. **From the tap** the bow is pulled, the knot gives, and the cord leaves over both edges, as one cord does. The gift is asked for in the same moment.
3. **The lid lifts,** you lean over the box, and the card inside comes up until it faces you.
4. **The card says** who gave it, what it is, until which day, the giver's own line, and "Nothing is charged for it, now or later." One button, "Continue".

It takes a second and a half from the tap. Another tap on the way goes straight to the card, and a hasty one where Continue comes never puts the card away unread.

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
| The giver's line stands a sentence to a line when it is two or three short ones | It is read as it was meant: "Thank you for your help." and then "God bless you." |
| One box for every gift: ours, a friend's, the printed card's, Plus and Pro | One thing to know, and one thing to keep right |
| The printed card's box opens by itself | They have tapped "Open your gift" on that page a moment before |
| That page has the box's own button and letters | It comes just before the box, and had a halo round its button and a serif title |
| Less motion asked for: nothing moves, and the open box takes the closed one's place | His rule, and the reader's own setting |

**The email** keeps its words, its order and its button. The picture at its head is this same box, drawn from the app's own component (`docs/brand/kit/email/gift-art.mjs`), so what they open is what they were sent. One picture serves every gift, where there were five.

## When it does not go smoothly

- **A slow network:** the cord comes off and the lid waits. After a moment it says "Opening your gift".
- **No answer at all:** given up after 20 seconds. **A failure:** the cord is on it again, with "We could not open it just now. Please try again.", the button and the way out. Room for those words is kept from the first, so nothing moves to make it.
- **The phone's largest letters, or a name of forty letters:** all of it stays on the card, which grows, and scrolls under its button if it must.
- **Opened already on another device:** the card shows all the same, with its true day.
- The card never shows days they do not have.

## Its size, and its risk

A middling piece: 53 files, of which 21 are the languages' word lists and six are pictures. No SQL and no new key. The old drawing, its five levels and its bell go (about 600 lines). The claim's address (`/api/gifts/claim`) answers a gift opened before with two more fields, which the apps already out ignore.

- **The apps already out keep the old box** until the reader updates. The email's button opens the website, so a reader who comes from the email sees the new one.
- **The two new lines** ("A gift from Purify", "Nothing is charged for it, now or later.") are in all 21 languages, and no speaker has read them in the other twenty. Nor has one read "until" and its day in Serbian and Georgian, which are written here because the month bends there and no phone bends it.

## What a fresh look found

A helper who had not seen the work judged it against `.claude/rules/design.md` on December 26. Its word was "Not yet": every rule held but one, and it had more to mend. All of it is mended.

| Found | Now |
|---|---|
| The button jumped as it was let go | It springs back as every button in the app does |
| A second tap on Continue could put the card away unread | Not in the first moments |
| The two ends of the bow were not as thick as each other, and left like stiff hooks | One cord everywhere, and it leaves as one |
| On a computer, in Light, a bright strip stood beside the box from top to foot | It goes dark with the box, on every palette |
| A long name, and the day in large letters, ran off the card | They part where they must |
| After a failure the button came back in one jump, and a keyboard lost its place | It comes with the cord, and the keyboard is still on it |
| Smaller: a sentence cut in two, walls all but as dark as the page, the month not bent in Serbian and Georgian, the halo on the printed card's page | Each put right |

## Checked, and not checked

On the final version, in the built Android app and with a made-up reader and gift:

- **Every frame of `opening.webp`,** at its full size, by eye.
- **The mockup check** (`draw.mjs check`), in 26 states, on every palette and look: the box closed, opened and failed, 320 to 1440 wide and on a phone's side, in English, German, Georgian, Portuguese and Arabic, with letters up to twice their size; and the printed card's page in four. What it asks to be judged by eye: it is the app's own component, from the built app; its one icon is the app's own cross; nothing on the card is locked, so Plus does not wear its lock there, and it is promised to no one; the sample words are plain thanks; two lines are new and the rest were in the app.
- **Every way to take it** (`walk.mjs`, 45 of 45): opened, left, hurried, a double tap, a slow network, a failure, no answer at all, a keyboard, less motion, and the printed card as far as Today. The email's own walk passes with this box too: it comes over Today by itself, one window at a time.
- **Its speed** (`walk.mjs real`): from the tap to rest 1.5 seconds and no late frame; on a processor four times slower 1.6 seconds and two.

On the branch as it stood that day (`37cbc673a`), with the email's patch and this one on it: types, lint, the whole unit suite (18,814 passed, none failed) and the website's build. In that built website the box came, opened and went on a phone and on a computer: over a page, over Today, and from the printed card. The boxes of the app and of the email are one drawing, and a test holds them together.

**Not checked:** an iPhone's own engine; a real phone, so its smoothness, the tick in the hand, the notch and Android's Back are proved by numbers and tests alone; a screen reader speaking it; real mail apps; a gift with no last day.

## Seen on the way, and left

None of it is this job's. Each is live today, or in 2.1.

- The gift that comes with an order: its page (`/gift`), `/give` and its thanks still have serif titles, and `/gift` a light behind its card. The sheet for what a reader has earned and the one for a saved streak still glow.
- A gift is marked as opened a moment before its days are written. Should the writing fail between the two, it must be given again by hand.
- On a phone that carries no Georgian or Nepali, dates elsewhere in the app stand in English. "Your plan" says "until" in Serbian and Georgian without bending the month.

## To build it

After the final build of December 29 is cut, at his yes: `git apply docs/plans/v2.1/gift-email/draft.patch`, then `git apply docs/plans/v2.1/gift-box/draft.patch`. Then every check of `docs/OPERATIONS.md`, "Done means proved", and a look by a chat that did not build it.

**For the Vault, on that day:** the old box and its bell. They are whole in git at `fa911ec4c` (`components/gifts/Reliquary.tsx`, `lib/gifts/presentation.ts`, `lib/gifts/chime.ts`), and seen in `../gift-email/strip.jpg`, screens 3 and 4. The five small pictures of it that the email's first drawing had are inside `../gift-email/draft.patch`.

## To draw it again

`draw.mjs` (the film, the stills and the mockup check), `walk.mjs` (every way a reader can take it) and `app.mjs` (the built app with a made-up reader and gift) each say how at their head. `moving.mjs` puts the film together. The email's own scripts beside `../gift-email/` find the new box as they found the old one.

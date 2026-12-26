# Gate 2.1-1: what it found, to be mended in the next test build

The gate runs after test build 112, by his word ("run the apk then do the checks"); each finding here is mended in
the next test build, with a test that fails on build 112's code, and named to him.

## 1. "Try again" with no connection changes nothing (tap walk, English, chunks 2 and 6)

`/campaigns/detail/`, `/campaigns/mine/`, `/campaigns/new/`, `/campaigns/rules/`, `/community/moderate/` (chunk 2),
`/shop/` and `/shop/ambassador/` (chunk 6): each
reads the main web, and with no network shows its error with a "Try again" button
(`components/campaigns/CampaignsClosed.tsx` and the other campaign screens, `askCampaignsAgain`;
`components/community/moderation/ModerationClient.tsx`). Tapped with the network still away, the retry fails at once
and the screen stands as it was: "the tap changed nothing". The walk is offline this gate (the chain's header says
why), which is how it came to light; a reader on a train meets the same dead button. To mend: the button says it is
trying while the request runs, and a retry that fails again says so in its line under the error.

## 2. Prayers' head on a phone: two lines under 4.5:1 on the warm palettes (guard walk, English, chunk 4)

On `/prayers/` at 390 by 844, the words over the head's picture (`/sections/prayers.v4.jpg`, under the shade
`prayers-hero-shade-top` in `components/mobile/PrayersHero.tsx`), measured on the pixels under their letters:

- the page's title "Prayers" in the header: 4.33:1 on Candlelight (Dark 5.76, Light 5.92, Black 6.61, Monastery 4.82,
  Councils 4.69, Cappadocian 4.65);
- the header's quiet "Plus" (`MobileHeader ... quietPlus`, 2.1's batch 6 for a reader without Plus): 3.56:1 on
  Candlelight, 3.91 on Monastery, 3.85 on Councils, 3.78 on Cappadocian (Dark 4.60).

The need is 4.5:1 on every palette (the pre-build gate's rule 2). To mend: the head's top shade darkens enough on
the warm palettes for both lines, or the quiet Plus takes the full ink; checked by the guard walk's own measure on
the mended export.

**Mended on the branch.** The quiet pill takes the plate the bar's round buttons and the silver pill stand on
(`data-pill-plate`, set for the held graphite and the quiet one alike, `components/nav/MobilePremiumButton.tsx`), and
the bar's name wears the close halo while the bar is clear over the picture, paper under the ink on Light
(`app/globals.css`, "the bar over the picture"). Measured with checkMock's own pixel measure on the branch's /prayers/
at 390 by 844 in the app's shell: before, the gate's own numbers exactly (4.33 and 3.56 on Candlelight); after,
"Prayers" 9.81:1 and "Plus" 7.86:1 at their least, on Candlelight. Held by `lib/ui/__tests__/wordsOnPictures.test.ts`,
which fails on build 112's code. The bar before and after, on Candlelight: `img/finding-2-before-after.png`.
The Arabic walk found the same on `/prayers/` (chunk 4): "الصلوات" 3.87:1 and "Plus" 3.90:1 on the four warm
palettes; on the mended branch 10.34:1 and 7.32:1 at their least.

## 3. Theology's councils: a card's ordinal and year under 4.5:1 on the warm palettes (guard walk, English, chunk 8)

On `/theology/`, the film of the seven councils (`CouncilFilm`, `components/theology/TheologyLibrary.tsx`): a card's
"II · 381", "V · 553" and "VII · 787" over its picture, with the card's fade alone under them, read 3.65:1 to 4.29:1
on Candlelight and under 4.5:1 on Monastery, Councils and Cappadocian.

**Mended on the branch.** Both lines of a card wear the house's halo (`.words-halo`), as a council's shelf in the
reading room already does. Measured the walk's way on the branch: every word on `/theology/` at 8.1:1 or more, none
under its need. Held by `lib/ui/__tests__/wordsOnPictures.test.ts` (its list of the words that wear it).

## 4. You in Arabic: the bar's name "أنت" at 3.46:1 on Light (guard walk, Arabic, chunk 1)

On `/account/` in Arabic, the bar's name over You's picture (the Ladder, `you.v2.jpg`) read 3.46:1 on Light.

**Mended on the branch by finding 2's mend**: the bar's name wears the close halo while the bar is clear over either
picture, paper under the ink on Light. Measured the walk's way on the branch: 8.91:1 on Light, none under its need.


## 5. Apologetics: a topic opens through a blank flash (motion walk, motion on, chunk 1)

On `/apologetics/`, tapping "On the canon of Scripture" draws nothing where the screen changes for 7 frames (267ms,
from 294ms after the tap; at most 4% of that part inked): the page switch is a flash, not a move, against his word
that every page switch is a transition. The other 209 controls of the chunk passed; the shorter blanks it lists for
the eye (one to four frames) are under the walk's line. To mend: find what the topic's page waits on before it
paints (its picture or its data), and let the house's move carry the page in.

The same in chunk 3: `/dictionary/` to the Akathists, 24 blank frames (433ms), and `/discover/` to You, 267ms; the
other 174 controls passed.

## 6. Chants: a line of Agni Parthene's words jumps as it opens (motion walk, motion on, chunk 2)

On `/chants/`, tapping "Agni Parthene" moves a line of its words ("τε") 31px in one frame, 152ms after the tap:
something above it changed size at once, so the words under a reader's eye jump. The other 131 controls of the chunk
passed. To mend: find what above the words takes its size late (a picture or a row without its height) and give it
its size from the first frame.

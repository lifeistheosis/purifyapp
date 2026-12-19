# How you feel, redrawn (2.1): drawn, for his yes

His word, 2026-12-19, with a screenshot of the Grief page: "revamped designs for the how you feel pages. better
incorporate icons and imagery and revamped clean simplistic design".

The eight pages are one page drawn eight times (`app/(app)/reading/collections/[slug]/page.tsx`,
`components/reading/CollectionView.tsx`): Love, Anger, Hatred, Fear and worry, Grief, Despondency, Envy and
Loneliness. Their doors on Reading's row "How you feel" already wear each feeling's icon (a saint known for that
struggle, `lib/reading/authorCovers.ts`, FEELING_COVERS); the pages wore no picture at all: a title, two lines, then
ten passages of large serif text between hairlines.

`held.patch` beside this file is the drawing's code, held until his yes. Nothing of it is on the branch.

## What changes, and why

1. **The feeling's icon leads its page.** The icon its door wears is carried into the page when the door is tapped,
   and becomes a band across the top under the clear bar, the feeling's name on its foot. It is the head the reading
   plans' pages have (`components/plans/PlanHead.tsx`: the same band, the same shade of the page's own ground, so the
   name reads on all five palettes), so it is a page the reader already knows. The band keeps the faces in the icon
   at every width (each icon's own `focusY`). For the reader: the picture they tapped is the page they arrive on, and
   the page has a face before it has words. With no signal in the apps the band is the house's plate with the cross.
2. **Each passage wears the face of who wrote it.** Beside each passage's line, in the round frame the app's
   quotations use (`components/theology/FatherFace.tsx`): the Father, or the writer of the Scripture book, as the
   Calendar's readings wear him (`lib/calendar/readingWriters.ts`: St Matthew, St John, St Paul, King Solomon and the
   rest). A book whose writer has no picture in the app (the Psalms, Sirach) wears the open book in the same round
   plate, never another saint's face over words that are not his. For the reader: they see who is speaking to them,
   and the page is easy to scan, a face at the end of each passage instead of a wall of text.
3. **Cleaner text, by his text standard.** One heading and one quiet line at the top; "10 passages" leaves the head,
   since the door already says it, and "The passages are in English for now" (other languages) joins the note at the
   foot. The hairlines between passages are gone: the space and the faces part them.
4. **The foot leads on.** After the books the Fathers' passages come from, the other seven feelings as the same doors
   the Reading page has, so a reader goes on to another feeling without going back.

Unchanged: every passage's words, its line (tap it and it opens where it stands), the reading face, the order the
passages are in, the note, and the books. No new words of ours, so nothing new for the clergy review; nothing about
Plus.

## The faces centred (the overseer's note, the same evening)

On the first stills St John's and St Paul's heads stood cut at the top of their rounds: their faces are a fifth
of the way down their portraits, and the round brought them 1.4 times closer about that point, so the face sat
high and the head ran out of the frame. Each face is now brought to the round's middle (lib/today/saintFaces.ts,
`centredFace`): the least zoom, from the house's 1.4 up to 2.4, that lets the face be moved to the middle both ways
with no edge of the picture coming inside the round (St John's portrait takes 2, St Paul's 1.92; St Matthew's and
most of the Fathers' stay at 1.4). The writers' icons the passages wear where no portrait is streamed (Isaiah,
Moses, Solomon) and St John Cassian's have their faces found by eye, beside the carried icons' others. Only these
pages ask for it (`FatherFace centred`); Theology's rounds are cut as before. `lib/today/__tests__/centredFace.test.ts`
holds both: the faces reach the middle, and no edge comes inside.

## Drawn (pictures beside this file)

From the app's own components on a production build of the branch with the patch: `grief-phone-before-after.jpg`
(today on the live site, left; drawn, right), `grief-faces.jpg`, `grief-foot.jpg`, `anger-phone.jpg` (another icon,
and the Psalms' plate) and `grief-computer-before-after.jpg`. checkMock passes on every place with pixels on
(contrast on the five palettes, 44px targets, rays, stripes, sparkle, em dashes, mirroring): phones at 390 and 360,
Arabic, and a computer at 1440.

## If he says yes

Build it on the branch from `held.patch`: the head's classes named for both pages (they are the plans' today), the
door's icon carried in and back (`lib/ui/routeMotion.ts`, `data-carry` and `data-carry-into`, walked in a film both
ways and with reduced motion), a test that every passage of the eight has a face or the plate and that no face is a
saint's over a book he did not write, the Android export, and the website at his word with the round's push.

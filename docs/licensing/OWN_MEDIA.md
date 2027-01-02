# Purify's own media

Pictures and recordings Purify made itself. Policy, matching
`icon-provenance.md` and `SECTION_MEDIA.md`: **an image ships only if its
source and rights basis are recorded.** For these the source is us, so the
record says who made it, when, and how it was changed.

| File | Where it shows | What it is | Made by | Date | Rights | Changes |
| --- | --- | --- | --- | --- | --- | --- |
| `public/learn/sign-of-the-cross-hand.v1.webp` | Learn to pray, The Sign of the Cross (`components/prayers/SignOfTheCrossFigure.tsx`) | A hand making the Sign of the Cross: the thumb's tip on the tips of the index and middle fingers, the ring and little fingers folded into the palm | The owner (Edgar), photographing his own hand for this figure | 2026-10-18 | Purify's own; the owner gave it for this use | Cropped, mirrored to a right hand, cut from its background along a traced outline, black and white, wrist faded out |

## The four ways to pray (2.1, N25)

The four pictures under "Ways to pray" on Prayers (`lib/prayers/ways.ts`), 660 by 528, in black and white, so that they are
one set and take the colors of the reader's look (`components/ui/Print.tsx`). Each is a part of a picture of ours that the
app already carried, cut and made smaller, with nothing drawn into it.

| File | What it shows | Cut from, and where that is recorded |
| --- | --- | --- |
| `public/art/prayers/learn.v1.webp` | A hand making the sign of the cross | `public/learn/sign-of-the-cross-hand.v1.webp`, above |
| `public/art/prayers/rope.v1.webp` | A monk at prayer, his prayer rope in his hands | `public/today/morning-wide.v2.webp` at 250,150, 760 by 608; its drawing is `docs/brand/art/mist/picked/onboarding-quiet.jpg` (`SECTION_MEDIA.md`, "Silver Night") |
| `public/art/prayers/chants.v1.webp` | Chanters at their stand | `public/art/chants.v2.webp` at 34,0, 956 by 765 (the same) |
| `public/art/prayers/hours.v1.webp` | A church in the mist, under a full moon | `public/art/parish.v2.webp` at 144,40, 880 by 704 (the same) |

Two of the four open a page with their picture at its head (`components/prayers/ways/WayHead.tsx`). The Hours show the whole
drawing, `public/art/parish.v2.webp`. Learn to pray has the hand cut once more, wider and sharper:
`public/art/prayers/learn-wide.v1.webp`, 1200 by 675, from the same file as the small one and framed like it.

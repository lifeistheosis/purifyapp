---
paths:
  - "docs/plans/promo-edits/**"
  - "docs/plans/long-form.md"
  - "docs/brand/kit/editor/**"
  - "docs/brand/kit/cards/**"
  - "lib/marketing/**"
  - "lib/drop/**"
---

# Edits, posts and videos

`.claude/rules/design.md` holds here too. Check with him before a video is rendered or a set of variants is made.

**The heritage list, always.** No picture in `lib/marketing/heritagePictures.ts` goes into a card, a post, a video, a store picture, an advert or merchandise, nor does a screen that shows one. They are held in Greece and Italy, whose laws can ask a fee, however old the work. It stands until he lifts it.

## Promo edits

An edit is an unpaid post on Purify's own accounts.

- **Edits need not be public domain**, picture or sound. He knows a post can be taken down or muted for it. This is for edits alone: the app's own content stays public domain. A paid advert is not an edit: its pictures need a licence or permission, so ask him before one is made.
- **Every beat carries a cut**, chosen for what it shows, never a rotation through pictures. A reference he gives is copied in its full style.
- An edit is delivered with its sound in it.
- Nothing in an icon is redrawn. A figure may be cut out and moved whole.
- **No bounce.** Nothing pops and eases back: no zoom that lands, no pulse on the beat, no springing text, no overshoot. Movement is a cut, or a move at one steady speed.
- **No ghost trail** and no sideways smear between pictures. Use a dissolve through light, a smoke burn-through, a white frame or a clean cut. `lib/marketing/__tests__/noBounce.test.ts` holds both.
- **Depth makes an edit.** A still moves as a scene: a depth map made on this machine, near parts coming on faster than far ones, the far ones softer. How: `view3d` in `docs/plans/promo-edits/edit-6/edit.py`.
- **No flash limit in edits.** He accepts that TikTok may put a warning on one. The app and the website stay held to accessibility.

## Posts and cards

- **Captions in advertising are brief**: for a painting of an event, the year, the artwork's name and what is happening. Never "public domain", never a long credit. The app and the website keep full credits.
- **Posts in the picture editor's designs**, drawn by the app's own share renderer: a picture and the hook as title on every cover, art on every slide, no two alike in a row, no large first letter. How to run it: `docs/brand/kit/editor/README.md`; `draw.mjs` there refuses a post that breaks this.

## Long videos

**Long form: history as it happened.** In the look of edit 10's stills, which he called beautiful (`docs/plans/promo-edits/edit-10/STILLS.md`, "The look"), slow, with long holds. It says only what happened, from named sources, and gives the East's view in the East's own words, with no opinion of ours. The description links the page of the app where the story is. What still waits on him: `docs/plans/long-form.md`.

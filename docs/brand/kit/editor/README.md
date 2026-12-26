# Posts in the picture editor's designs

Every post's slides are drawn by the app's own picture editor (Share, the picture: `lib/share/drawVerseCard.ts`, `lib/share/verseCard.ts`), so a post looks like what a reader makes and shares in the app.

His words, 2026-12-15, in order:

- "use the designs we use on the photo editor on purify"
- "we dont need a first capitalization on every screen. and i need every screen to be different. to tell a unqirue story. with good designs"
- "always include a photo in the cover with a hook tittle"
- "make every photo has a image/art"
- and his yes to week one drawn this way: "Yes send all photos", and to it set for a phone: "Looks good"

## The rules the files hold

- **Every cover is a picture with the hook as its title** (`SCENE`, or `COVER_PLATE` where the app has only a small icon). `jobsOf` refuses a post that opens on anything else.
- **Every slide carries art.** The saint's own icon or painting, whole or a close detail of it, or a picture the app already has of the person or place the line names (St John for St Ignatius's teacher, the Three Holy Youths for Daniel's furnace); a picture that is not the saint says what it is in its quiet line. `jobsOf` refuses a slide with no picture.
- **Every screen different.** No two slides in a row share a design (`jobsOf` refuses it); a layout comes back in a long post only with other art. Each slide's design is chosen for its moment: fire only where the story has fire, the Seal only for words someone said.
- **No large first letter.** The editor's Page sets one; the posts' copy of the editor does not (`draw.mjs`).
- **Set for a phone** (his word, 2026-12-15: "optimize all of them"). A post is seen at about a third of its size, so the small lines the editor sets for a shared picture (a source, a byline, the running head, the line under the words) are set larger; the Page's picture and words stand in the middle of the room below its head; and under a picture that stands above them, the words stand in the middle of the room the picture leaves. A standing picture also fills two fifths of the slide's height, or `draw.mjs` refuses it: a wide painting in a tall Story takes the Page instead (`story: { design: "PLATE" }` on its slide).
- **Every word in DM Sans.** The editor sets a saying's name in the reading serif; the posts point the serif at the sans.
- **Every picture sharp.** No picture is drawn past the editor's own limit (`MAX_ENLARGE`, 1.15); `draw.mjs` exits 1 if one is, or if a slide's picture is not drawn. A picture standing above the words (`SCENE`, `SCENE_LEFT`) fills at least four fifths of the width, or `draw.mjs` refuses it (his word, 2026-12-15, on two slides with a small picture over an empty field: "these are just terribly designed"); a small picture goes on the Page's plate instead. A cover that needs more than the app carries takes a larger copy of the same public-domain work (`pictures/`, with `pictures/SOURCES.md`).
- **The words are the story cards' own** (`docs/brand/kit/cards/saint-story.mjs`), never written here afresh. A painting of an event keeps its short caption: what happens, the artwork, the year.

## The designs

`designs.mjs` names them: `SCENE`, `SCENE_LEFT`, `BLEED`, `COVER_PLATE`, `PLATE`, `PLATE_CAPS`, `PLATE_FIRE`, `FACE`, `FIRE`, `SEAL`, `END`. All are the editor's own looks and layouts on its dark grounds, each with its picture; none is drawn by hand. The editor's light paper looks are not used (no parchment, his rule), nor its space horizon (no galaxy band).

## Making a week

1. Write the week's file in `weeks/`, one post per day, from the story cards' words.
2. `npm run build:android` once, so `out/` carries the app's fonts.
3. `node docs/brand/kit/editor/draw.mjs docs/brand/kit/editor/weeks/<date>.mjs <out dir>` draws every slide as a PNG, the post (1080 × 1350) and the Story (1080 × 1920).
4. Send him the slides as photos, a card a day with its caption, and a zip; he posts them himself.

The PNGs are not kept in the repository (a week is about 70 MB); the week's file redraws them.

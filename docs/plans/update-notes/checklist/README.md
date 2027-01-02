# His checklist: all 87 notes, before and after

Ven, January 2, 2027: "I want a literal visual checklist on every single update on what I sent and what got done ... show the before and after for all 80 something of them. If a photo isn't needed, if it's just new, then just add the new photo of the new implementation. The point here is that context gets washed away, especially when we do these big harness setups with the agents."

**Every picture is taken from a build itself,** never from a drawing and never on a chat's word. Before is Android 122, the app he had in his hand when he wrote the notes. After is the newest build. It is taken again with each build, and he gets it with it. Where nothing has changed yet the page says so.

## What each chat hands in

One file for each note, `<number>.json`, with the page's push. It says where the note is seen:

```json
{
  "shots": [
    { "say": "The page as it opens", "open": "/chants/" },
    { "say": "The player", "open": "/chants/agni-parthene/", "do": [["tap", "^play"], ["wait", 900]], "old": { "do": [["tap", "^listen"]] } },
    { "say": "New: the year in stones", "open": "/wrapped/", "old": null }
  ]
}
```

| Field | What it says |
|---|---|
| `say` | A few plain words under the picture, to him |
| `open` | The address in the app, with its closing slash |
| `do` | What a finger does then, in order: `["tap", "a name"]` (the words on a button, a pattern; or `"css:#its-place"`), `["touch", "a name"]` (the same, with no wait after it: for a film that begins with the finger), `["at", x, y]`, `["hold", "a name"]` (and stays down), `["press", "a name"]` (a short touch that stays down), `["long", "a name"]` (a hold that lets go: a menu), `["down", 600]` (scroll to), `["end"]`, `["see", "css selector"]` or `["words", "what stands there"]` (bring it to the middle), `["top", "what stands there"]` (bring it under the bar), `["type", "words"]`, `["esc"]`, `["wait", 800]`, `["scene", "<its id>"]` (in Purify Wrapped: taps on until that scene has begun), `["until", "css selector", 150000]` (what takes its own time, such as a film being made: waits until it is there, and no longer than so many milliseconds) |
| `look`, `lang`, `letters`, `time`, `day` | Only when the note is about it: `"parchment"`, `"ar"`, `1.35`, `"19:30"`, `"2027-01-04"` |
| `reader` | `null` for somebody who is not signed in. Left out: a made-up reader of some months, with Plus (`"plus": false` without) |
| `store` | What the device keeps besides, by key |
| `shop` | `true` where Plus is sold: a stand-in for the phone's store answers with the plans, since a build with no store can only say that Plus is not available (`../own/checks/phone-store.mjs`; its options as an object) |
| `picture` | A picture the chat made itself, where the app cannot show the note: an email, a widget, his admin. Its place from `docs/plans/update-notes/`. The one before it: `"old": { "picture": "..." }`. Nobody's name, no count and no sum in it |
| `old` | The same place in Android 122, where its address or its taps were others. `null`: there was nothing before, so the new picture stands alone |

One to three pictures for a note: the ones in which he would see at once whether it is done. A motion is a row of moments (`"film": [0, 120, 240, 400]`, in milliseconds after the last thing done). A movement shorter than half a second is over before four photographs are taken: `"slow": 10` lets the page's own movements go ten times slower while it is filmed, and the moments stay those of the phone.

## How it is made

The Overseer's, after each build. About four minutes in all, never beside a build or a walk. The steps are those of the build's own commit (`CHECKLIST_SHOTS=<a folder with that commit's files>`), the words the newest ones:

```
L=docs/plans/update-notes/checklist ; W=<a folder outside the repository>
APP_OUT=<the new build's web folder> node $L/shoot.mjs --as after --to $W          # 2.6 minutes
APP_OUT=<Android 122's web folder> node $L/shoot.mjs --as before --to $W           # only for steps that changed
node $L/lay.mjs $W/look.jpg 860 12 $W/after/*.webp                                  # by eye, every one
node $L/page.mjs --out $W --extra $L/extra --shots $L --words $L/words.json --own <his three private notes> --to $W/page --old "Android 122" --new "Android <number>"
node $L/paper.mjs --page $W/page --to "$W/his 87 notes.pdf"
node $L/look-page.mjs $W/page $W/see
```

`all.json` holds the steps of every note no chat has handed in yet; a chat's own file wins. `words.json` holds what stands beside the pictures: his words (letter for letter from `../notes.md`), what came of it, what is left, and `"soon": true` where it stands on the branch and comes with the next build. `extra/` holds the pictures that no build can show. The state of each note comes from `../status.json`.

**The pictures of a build stay out of the repository:** a chant's page shows its singers' names. His page with them is private; the next version goes to the same address.

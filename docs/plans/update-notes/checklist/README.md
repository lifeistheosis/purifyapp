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
| `do` | What a finger does then, in order: `["tap", "a name"]` (the words on a button, a pattern), `["at", x, y]`, `["hold", "a name"]`, `["down", 600]` (scroll to), `["end"]`, `["see", "css selector"]` (bring it to the middle), `["wait", 800]` |
| `look`, `lang`, `letters`, `time`, `day` | Only when the note is about it: `"parchment"`, `"ar"`, `1.35`, `"19:30"`, `"2027-01-04"` |
| `reader` | `null` for somebody who is not signed in. Left out: a made-up reader of some months, with Plus (`"plus": false` without) |
| `store` | What the device keeps besides, by key |
| `old` | The same place in Android 122, where its address or its taps were others. `null`: there was nothing before, so the new picture stands alone |

One to three pictures for a note: the ones in which he would see at once whether it is done. A motion is a row of moments (`"film": [0, 120, 240, 400]`, in milliseconds after the last thing done).

## How it is made

`node docs/plans/update-notes/checklist/shoot.mjs` (the Overseer's). It opens both builds at his phone's size, as the phone opens them, with made-up readers and made-up answers, and lays the two beside each other.

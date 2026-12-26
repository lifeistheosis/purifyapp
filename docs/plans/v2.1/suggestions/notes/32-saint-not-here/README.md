# 32. "My saint is not here"

**His yes: 04:43 UTC on December 26, on his page.** Its one new column still waits for his typed yes in the Overseer's chat. Drawn 2026-12-26 on the app's own code at `c73c9454`, over note 31's approved profile; the change is `held.patch`, and none of it is on the branch as app code.

**The idea is the overseer's, not his words.** A reader whose patron saint we do not have searches for him and meets only "No saint by that name." The page ends there. The reader and the saint drawn are made up: St. Kyranna is a true new martyr whom Purify does not have yet.

| Picture | What it shows |
|---|---|
| `strip.jpg` | Today, the new row, the new screen, and the saint on the profile |
| `list.jpg` | The row at the foot of the whole list, after the saints found, and the list opened again later |
| `light-and-arabic.jpg` | The same in Light, and in Arabic |
| `small-phone.jpg` | The smallest phone with its keyboard up |
| `computer.jpg` | The same on a computer |

## Each choice and why

- **The row stands where the looking ends:** under "No saint by that name.", after the last saint found, and at the foot of the whole list. Nobody meets it before they have looked.
- **It is drawn as the saints' own rows are**, with a pen where the icon would be. It is one more row, not a notice.
- **What was typed goes along.** The name is already written when the screen opens, so most readers only tap Save.
- **A plain cross where the icon would be.** Never another saint's face, never a letter, and no light behind it.
- **The name is written in its own place**, under the cross, as it will stand on the profile. The reader sees the result while typing.
- **"Only you can see this."** stands once, by the name, where a reader would wonder.
- **"Added by you" stays under the name**, where a feast stands for our own saints. That is how Purify claims nothing.
- **One patron at a time.** Choosing a saint of ours later takes its place. A tap on the written one changes the name.
- **Never in the Community profile's editor.** What is chosen there is shown to others, so the row is not there.

**Left out, each on purpose**

- **Sending the name to us as a request.** Then "Only you can see this" would not be true. The Support page is already where a reader asks for a saint.
- **A feast day and a morning note.** We do not know the day, and a day guessed is a claim.
- **A photo of the reader's own icon.** It could come later, if he wants it.

**The risk is small:** a reader can write the name of someone the Church has not glorified. Only they see it, and it says who added it.

## Two things mended in the same sheet

- Note 31 put its long line about the feast's morning note over the search field, where it pushed "No saint by that name." half way down a phone. It stands under the field now and goes as the reader types.
- After a saint is chosen on the profile, "Saved." stuck to the line under it. The row itself shows the new saint, as the Church's row does, so the word is only read aloud. A save that fails still says so.

## Checked

- `checkMock` with pixels, on the seven palettes: the row, the screen and the profile at 390 and at 360; the whole list, its foot, the saints found and the list opened again at 390. All pass.
- Measured: the words over the rows start on the rows' own line; the close button does not move between the two pages; the screen's spaces are 1.5, 0.75 and 1.5 of the page's size.
- By eye at 360 by 640, 390 by 844, 412 by 915, 768, 1024 and 1440 wide, in Light and in Arabic. It mended three faults: Save was under a small phone's keyboard, the screen stood 5 px off the middle on a computer, and in Arabic a name in Latin letters hung on the wrong side.
- Types and lint: no errors. The unit tests of the profile, the languages and the widget: seven fail, and all seven fail on note 31 alone too (its own README names what follows its build).
- By eye, checkMock's list: every part is the app's own (the sheet, the search field, the name's field, the button, the plate); the pen is the house's; Plus is not in it.

**Not checked:** a real phone and its keyboard, the app's export, and the new words in the 20 other languages by a second reader.

## For the build

- **After note 31:** `held.patch` goes on over 31's. It was tried so on `09bfdf02`, and notes 26, 49 and 54 still go on after it.
- **New words:** `patron.notHere`, `patron.notHereNote`, `patron.onlyYou`, in the 21 catalogs. "Added by you", "Save", "Name" and "Back" are there already.
- **One new column, private:** the written name, up to 80 letters, on the account and never on the public profile. Its migration needs his own yes. `/api/profile/patron-saint` answers one more field, `own`, and takes it; the apps readers have now ignore it.
- **Where else the patron shows:** You (`lib/profile/myCard.ts`) and the My saint widget say the name with no feast. The Community editor saves its own choice and must not wipe the written one when none is chosen there.
- **Two posts he tagged wait with this note.** It answers half of what they ask: the saint can be their patron at once, by name. It does not add him to Saints, and no feast is kept with him; that waits on a Church's own list or a blessing (note 32's row).

`draw.mjs` takes every picture again, and `keyboard.mjs` draws the plain keyboard under them.

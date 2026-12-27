# 71, 72, 73. Orthodox History, the line to Christ, and a patriarch's own page

**State, December 27, 2026. In work, saved so that nothing is lost.** His word of that morning put the page over twelve Churches' lines first ("we're going to do all the canonical ones"). It is drawn, with History's own front; one patriarch's page is next. `held.patch` holds the code of all of it so far, and its pictures come with the next save (the `cut-*.py` scripts make them again). The pictures below are the line as it was first shown. Nothing is built before his yes, and no app code is on the branch.

## 1. The line: "From Christ to today"

| A phone | A computer |
|---|---|
| ![](line-phone.jpg) | ![](line-computer.jpg) |

Further down on a computer, then the end of it: `line-computer-middle.jpg`, `line-computer-end.jpg`.

**In one look:** Christ, large, and His call. Then the Apostle He called, then the men who followed, one after another, down to today. Who is a saint is seen before a word is read: he has his icon, or a large white name. The others stand between them, small and grey.

| What | Why | What it does for the reader |
|---|---|---|
| **Christ first, the largest.** His icon of Sinai, His name, "Follow me, and I will make you fishers of men." | His word: "some people might not know the apostles" | A newcomer starts with the One they know |
| **He stands apart from the line.** On a computer He stays at the left while all 268 go by. No number and no year stand by Him, and nothing calls a bishop His successor | He is not the first of a row of bishops. He is with them | Wherever you are in the line, you see whose it is. At the end Christ and today's Patriarch stand on one screen |
| **A new title, "From Christ to today".** The old one was "From Bartholomew back to Christ" | The line is turned, and a newcomer does not know Bartholomew, or takes him for the Apostle | Two words everyone knows, a beginning and an end |
| **The saints lead.** 24 icons, each large enough to see a face | "show all the saints, but also show all their icons" | Colour comes from the icons alone. The page has no other |
| **A saint with no icon keeps the same large name,** his years at the right. No frame, no empty box, no drawn face | No face is ever made up | Nothing looks broken or unfinished |
| **The men between, all of them, small,** in the list's own words. A phone runs them together with their years at the right; a computer sets them in columns | "nobody scrolls past a hundred names" | The last 99 take a screen and a half on a phone, where today they are the first 99 rows |
| **Every name is a door:** a saint to his page, every other man to his own (drawing 3) | "actually having their profiles" | One tap on any name answers "who was he?" |
| **No feast days and no ages in the line** | "November 30" says nothing by itself, and headings cut a line in pieces. Both stand on the men's own pages | One unbroken line |
| **His promise ends it:** "I am with you alway, even unto the end of the world." | A finish is a moment of its own | Nineteen centuries of names, and why they did not break off |
| **A computer has its own design,** a wall read across, four wide | The phone's column in a wide window wasted the width | The first screen shows Christ and four saints; the whole line is eight screens |

**Its new words,** each waiting for his yes: the title; the line under it ("Every bishop of Constantinople in turn, from the Apostle Andrew, whom Christ called, to Bartholomew today."); the promise, Matthew 28:20 in the King James Version, word for word; and History's row to it ("Every bishop of Constantinople, from the Apostle Andrew").

**For the clergy check:** the title; that Christ stands over the line and not in it; and His promise at its end, which He gave to the Eleven for the whole Church and not to one city's bishops. It stands apart from Bartholomew's name for that reason.

**The risk.** It is one city's line. The Russian Church has not been in communion with this Patriarch since 2018, and some readers will say so. The page claims only what the list says. The other nine lines (`docs/plans/v2.0/patriarchs-lineages.md`) are the real answer, and this design takes them as it is.

**Quick on a phone.** 268 rows are plain words, written once. A first visit loads six pictures, 286 KB, and the rest as the finger comes near. Today's page loads none of them so early, because it opens on names.

### Two faults found on today's page

Proved on the live site on December 27. The drawing mends both.

- **One face stands beside three men.** St. Alexander's icon also stands beside St. John IV the Faster and beside Paul IV, because the three share one page.
- **St. Nectarius's picture is not of him.** It is the Council of 381, as its own record says.

So 24 of the 62 have an icon of their own, not 26, and 38 have none. A lead for one more: St. Anatolios's icon is cut from a painted column at Staro Nagoričane that carries St. Gennadios too, the next saint in the line.

## His words

December 26, 22:48 UTC:

- "one of the major tasks I want done is listing all of the patriarchs, but actually having their profiles, because I noticed that we don't actually have all of their profiles."
- "I want to revamp the design in the Orthodox history. So the Orthodox history section, I want to revamp, like the UI"
- "I want to revamp the from Bartholomew back to Christ. I want to revamp that whole section, show all the saints, but also show all their icons. And revamp that."
- Of the same line, on the front page, that evening: "I think it would be better if you started it off with Jesus Christ and then it goes down all the way. because some people might not know the apostles."

## What stands there today

Seen on the live site that evening, signed out: `today.jpg` (History on a computer and a phone, then the line on both).

- **History** (`/history`): 42 events in 11 eras, one column 18,557 points long on a computer. The eras stand in a rail at the left. The right side is empty and asks the reader to choose an event. The line to Christ is one small row under the title.
- **The line** (`/history/apostolic-succession`): 268 bishops, one bare name under another, today's first. **The first saint is the 101st name**, so a reader passes a hundred names before the first icon. On a computer it is the phone's page in a wide window.
- **Counted** (`line-counted.json`, all 268 with their years, page and icon): 62 are marked as saints by the Patriarchate's list, and every one of them has a page. 26 of the 62 have an icon. 36 have none whose rights are known (`lib/saints/iconDebt.ts`). 205 men have no page at all.
- **The nine other lines** he asked for on December 5 were planned and never built: `docs/plans/v2.0/patriarchs-lineages.md`.

## What to draw

One look of each, not several. A phone first (390), then a computer (1440) with a design of its own that uses its width.

1. **History's front.** What a newcomer meets: in one look, two thousand years with a beginning and a today, and the way in. Pictures carry it. The line to Christ is one of its great doors, not a small row.
2. **The line.** Christ first and largest, then St. Andrew, then down to Bartholomew, as he chose for the front page: name that turn to him, with a new title. **The saints lead, each with his icon.** The others stay, every one, in the list's own words, but small and gathered between the saints, so nobody scrolls past a hundred names. Say how the 36 look for whom no icon is known.
3. **One patriarch's own page,** for a man who is not a saint, and for a saint without an icon: what is known, from where, who came before him and who after. It must look whole with three facts on it.

## What holds

- `.claude/rules/design.md`, all of it: everything in DM Sans, no glow, no dark box at the top, no parchment, each thing once, one top bar.
- **No face is ever drawn or made up.** An icon is a real one with its rights known, or there is none. The heritage list: `lib/marketing/heritagePictures.ts`.
- **A man who is not a saint gets his page in History, never among the saints.** Some of the 205 were condemned as heretics, Nestorius among them. Their page says so plainly, with the council that did it. `.claude/rules/content.md` and `docs/editorial-standards.md` bind every word, and the clergy check reads the first pages.
- The list is the Patriarchate's own and is not corrected. Where the Church honors a man it does not mark (Gregory V, hanged on Pascha in 1821, may be one), that is a question with its source, never an answer of ours.
- 268 rows and some sixty icons on one page: say how it stays quick on a phone (`docs/plans/v2.1/smooth.md`). A Bible-sized page has hurt the apps before (`AGENTS.md`).
- The front page draws the same line in small (`../64-front-page-rest/versions/`). The two must read as one work.

## After his yes

The design is built for the website. Then the lives, in batches of ten, oldest first, each from a named public-domain source, as the fifty saints of the line were written (`docs/plans/v2.0/lineage-saints.md`). Then the nine other lines. **It is the largest work on his list**, and most of it is reading, not design.

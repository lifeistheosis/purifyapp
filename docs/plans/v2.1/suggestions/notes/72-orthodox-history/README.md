# 71, 72, 73. Orthodox History, the line to Christ, and a patriarch's own page

**State, December 26, 2026, 23:30 UTC. To draw.** The brief is the Overseer's. Nothing is drawn, and nothing is built before his yes.

His words, December 26, 22:48 UTC:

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

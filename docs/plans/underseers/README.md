# One Overseer, an Underseer for each section, and their chats

**Where it stands:** the visualizer is made and waits on his yes. The system itself is not switched on, at his word: "before we actually create the system, I first want to make a visualizer".

## His words, 2026-12-25

"now we're going to have one overseer for the whole entire project. And now we're going to have overseers under those overseers for their own dedicated section. For example, Saint Additions is going to have its own dedicated overseer. And if that overseer for Saint Additions needs multiple chats running Saint Additions, it's going to do that. And then it all reports up the funnel ... Overseer is going to be what looks at the whole entire project ... Underseer is going to be the overseer, but for the particular sector."

"I first want to make a visualizer so I can easily track the work that's being done in each sector, to each chat, to then the overseer with the broader goals in mind."

"the underseer will have its own dedicated guardrails for each section ... the chats under the underseers will ... talk very briefly ... optimally to reduce token usage. And the system will be clean, simplified, and smooth."

## The visualizer

"Purify Overseer", on claude.ai, his alone: https://claude.ai/artifact/RdjEfoKS7trV7iRhZLKinC. Its source is `visualizer.html`, made from the kit (`docs/brand/design-kit.md`), and passes the kit's check at 360, 390, 412 and 1032 in all four of its states. Pictures: `phone.jpg` (today, and the example), `computer-example.jpg`.

| The choice | Why | What it does for him |
|---|---|---|
| A tree, with work going up it | He described a funnel: chat, Underseer, Overseer, goal | The whole system is one picture |
| The pipeline's rings and thin lines | He called that drawing "so beautiful" | It reads like the rest of his panel |
| Three looks for a ring: still, a light going round it, filled white | Quiet, at work, waits on him. No colour to learn | What needs him is found first |
| A chat's small ring in five parts | Planned, Built, Checked, Your yes, Live | How far each job is, without opening it |
| One line down the side on a phone, a fan on a computer | Nine names do not fit across a phone | All of it is read without pinching |
| One tap opens one thing | "too much information for me" (2026-12-06) | The page stays calm, the detail is there |
| The February goal shows its day and no figure | Private figures are told in the chat alone | Nothing private stands on a page |

### How it moves

His word, the same evening: "allow clean animations". Each movement says something, and nothing moves only to be seen.

| What moves | What it tells him |
|---|---|
| The tree grows out from the Overseer as the page opens (down the line on a phone) | Where everything hangs from |
| One light from each section at work, up its line to the goal; each ring answers as it passes | Who is working, and which way work goes |
| A ring that waits on him breathes, slowly | Look here first |
| A chat that starts or ends: its row comes or goes, the rest glide, and the lines stay fast to the rings | What changed since a moment ago |
| A report: one brighter light, once, from its section | Something was just finished |
| The tabs and the sheets slide from where they belong, and go back there | Where he is |
| On a computer, the thing under the pointer lights its way up | What it belongs to |

Filmed frame by frame and measured on a phone's size with the processor slowed four times: every step runs at 60 frames a second but the first moment of loading. Only position and opacity move, so a phone does it without work. A device that asks for less motion gets a still page, with a link at its foot to turn motion on there.

"See it with every section at work", at its foot, shows a made-up day, marked as one.

### How it stays true

The page holds no data. It reads its own small store, and changes by itself as a chat writes to it (`db_write`, slug `c77c21d8-f9fd-49be-b30b-65a11f41ab01`). Only his account can read or write it. A chat that says it is at work and has not written for an hour and a half is shown as "No word", so the page never calls a silent chat busy.

| Document | Holds | Written by |
|---|---|---|
| `chats/<short name>` | `section`, `name` (2 to 4 words), `doing` (one short line), `step` (0 to 5 done), `state` (`working`, `needs`, `open`, `done`), `at`, `link`, `order` | The chat: when it starts, at each step, when it ends |
| `sections/<id>` | `name`, `icon`, `holds`, `next`, `rules` (three short lines), `order` | Its Underseer |
| `asks/<short name>` | `section`, `title`, `say`, `by` (a day, if it has one), `order` | Its Underseer; deleted once he has answered |
| `goals/<id>` | `name`, `when`, `day`, `parts` (`t`, `done`, `who`, `by`), `order` | The Overseer |
| `board/overseer` | `doing`, `state`, `at`, `link` | The Overseer |
| `board/log` | `rows` (`at`, `section`, `say`), the newest 30 | Whoever finishes something |

No reader's name, no figure of money or accounts, no key.

## What to add to the overview, for his yes

He asked on 2026-12-25: "what else should we add to the Purify Overseer overview?" Six things, drawn with made-up work: `additions/computer.jpg`, `additions/phone.jpg`. The code is `additions/additions.patch`, on `visualizer.html`. The live page is as it was.

1. **Yes and No in "Needs you".** He is the slowest step, so a small answer is one tap, with an undo. Too big for a tap, and typed in the chat as now: the website, the stores, money, legal words, doctrine, and anything sent to readers. How a tap reaches the Overseer's chat is not tried yet, and needs one real tap from him.
2. **This week's limit,** top left: the share used, beside how much of the week has gone. He types it once a day, since no chat can read it.
3. **Live now,** top right: the version readers have, and the next one. "Is everything live?" is what he asks most.
4. **The next job** under a section at rest, where it said "Quiet".
5. **The effort of each chat**, by his rule of the same evening, and "No word, 52 min" for one that has gone quiet, so that a stuck chat is seen.
6. **Finished today,** in the line at the top: in a race, that is the score.

Left out: readers and money. The admin has them, and the page stays on one screen. Checked: the kit's check on three states at 360, 390, 412 and 1032 on every palette; the fit at seven widths from 360 to 1663. Still to build after his yes: the two sheets that open from the corners, saving an answer, and the real figures.

## The system, for his yes after the page

**What he is after,** 2026-12-25: "'all that i need' is not equivalent to 'how quick we get work done' ... this is a race to make the best most optimized app in our sector as quickly and safely as possible" on the plan he has. So the measure is finished, safe work in a week, never the least usage. (The leaner way suggested an hour before, two or three sections at a time, aimed at the wrong thing.)

### The race way, for his yes

Every chat draws on one weekly limit, so speed comes from two things: less used on each job, and none of the week left unused.

1. **Wide.** Every section with a job ready runs at once, each in its own folder. On 25 December that is seven: Updates, Theology, Saint Additions, Commentaries, Shop, Posts and Admin. Three of them (Commentaries, Shop, Admin) begin with a drawing for his yes. Several saints are split among helpers working side by side; how many can run at once is not tried yet.
2. **More from each job.** A fresh chat for each, the compaction limit below, and helpers inside a chat before separate chats. **Effort** (his word, 2026-12-25): the Overseer and every Underseer at max, always; a chat or helper under them medium to max by its job, on the scale in `docs/OPERATIONS.md`, "The shape".
3. **In step with the week.** He reads the share used at claude.ai, Settings, Usage (a chat cannot), and tells the Overseer once a day. Less used than the week has gone: open more. More: fewer.
4. **2.1 first, with a share kept back.** The week's limit starts again on January 1 at 3 AM in New York, so all before it, the final build of December 29 among it, comes out of this one week. The other sections pause before they could eat into that.
5. **What speed never touches:** the website by one push at his yes, a checker who did not build it, the whole pre-build gate, nothing on production without him. A release that breaks costs more time than it saved.
6. **He is the slowest step,** so "Needs you" is two short rounds a day.

### When a chat compacts, by section

His question, 2026-12-25: "when should chats auto compact optimally based off their sectors?" **For his yes: it changes his own word** of 2026-12-05, "stop auto compacting at 400k / autocompact at 1m". Today every chat fills to about 900,000 tokens first (`autoCompactWindow` in `.claude/settings.json`).

Measured by replaying the 626 real steps of the overseer's chat on 25 December at ten limits, with each kind of work's own size (what it must read back after a compaction, how fast it fills). Each figure is what the chat reads, against that section's best:

| Section | Best near | At 350k | At today's 900k | Why there |
|---|---|---|---|---|
| Overseer, or an Underseer waiting on helpers | 150k | 148% | 148% | It wakes after long pauses, and reads everything at full price each time |
| Shop, Admin, Suggestions, Company | 300k | 101% | 139% | Short jobs |
| Theology, Saint Additions | 350k | 100% | 130% | Exact words: a compaction too often puts a quote at risk |
| Commentaries, Posts | 400k | 102% | 117% | Long texts and pictures fill it fast |
| Updates | 500k | 102% | 118% | Code is dear to read back |

- **So one limit, 350k, serves every section that works**, within 2% of its best. As set: `"autoCompactWindow": 400000`, since a chat on the newest Opus compacts at 92% of the window less 20,000.
- **The Overseer starts a fresh chat instead,** each day or at about 200k. After a compaction the overseer's chat still began from about 212,000 tokens (its tools, skills and last messages are kept); a fresh one began from about 29,000. A low limit on that old chat would make it compact over and over, so the limit changes only as the Overseer moves to a fresh chat.
- **A fresh chat for each job is better than any limit.** The limit is a net under a job that runs long. Long contexts also lose accuracy (https://platform.claude.com/docs/en/build-with-claude/context-windows).
- **Never in the middle of** a final check, a migration, a push, a quotation or anything with money. Jobs are cut small enough to end first. After one, the rules are read again (`CLAUDE.md`, "Every job"), and a quotation is taken from its file, never from the summary.
- **Company:** its notes live only in its chat, and each compaction drops detail. They are to be kept somewhere private of his first.

It is a model built on one real day. Look at it again after a week of the new way.

**The fuller way, as first drawn:**

| Level | Who | Does | Tells |
|---|---|---|---|
| Overseer | His one main chat | Keeps the goals, sends each ask to its section, carries the one push | Him |
| Underseer | One for each section, Saint Additions among them | Runs its section by its own rules, splits a job among chats, reads their work | The Overseer, one line |
| Chat | As many as the job needs | One job, then closes | Its Underseer, one line |

**What changes:** `docs/OPERATIONS.md` ("The shape": one chat at a time becomes as many as the Underseer needs), each card in `docs/roles/` becomes its Underseer's own guardrails, Saint Additions gets a card of its own out of Theology's, and every chat under an Underseer speaks in one line.

**What stays strict:** his yes counts only in the chat that acts; the website moves by one push, at his yes; whoever builds a thing never checks it; everything is saved each turn.

**Day and night** (his question, the same evening: "will this system be live 24/7?"):

- **The page:** always. It changes by itself whenever a chat writes to it.
- **The chats:** at any hour, on Claude's machines, with his phone and computer off (https://code.claude.com/docs/en/claude-code-on-the-web). A chat works while it has a job, then rests until a message wakes it. So one that ends wakes its Underseer, which starts the next.
- **What stops them:** something that needs his yes, and his plan's usage limit, which every chat shares.
- **Suggested, for his yes:** one start on a schedule each morning, when the Overseer reads the board, starts what is ready and wakes what has gone silent. Not work without end: it would spend the limit on things nobody asked for.

**The risks, and what holds them:**

- **More chats use more.** An Underseer opens one only for a piece that stands alone, and an Underseer with nothing open closes too: its card and its hand-over are what last, not the chat.
- **Words change as they pass down.** His words travel whole, in quotes. A yes never travels.
- **Two chats in one file.** Each names its files before it starts, and its Underseer keeps them apart.

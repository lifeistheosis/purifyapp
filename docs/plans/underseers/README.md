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

## The system, for his yes after the page

| Level | Who | Does | Tells |
|---|---|---|---|
| Overseer | His one main chat | Keeps the goals, sends each ask to its section, carries the one push | Him |
| Underseer | One for each section, Saint Additions among them | Runs its section by its own rules, splits a job among chats, reads their work | The Overseer, one line |
| Chat | As many as the job needs | One job, then closes | Its Underseer, one line |

**What changes:** `docs/OPERATIONS.md` ("The shape": one chat at a time becomes as many as the Underseer needs), each card in `docs/roles/` becomes its Underseer's own guardrails, Saint Additions gets a card of its own out of Theology's, and every chat under an Underseer speaks in one line.

**What stays strict:** his yes counts only in the chat that acts; the website moves by one push, at his yes; whoever builds a thing never checks it; everything is saved each turn.

**The risks, and what holds them:**

- **More chats use more.** An Underseer opens one only for a piece that stands alone, and an Underseer with nothing open closes too: its card and its hand-over are what last, not the chat.
- **Words change as they pass down.** His words travel whole, in quotes. A yes never travels.
- **Two chats in one file.** Each names its files before it starts, and its Underseer keeps them apart.

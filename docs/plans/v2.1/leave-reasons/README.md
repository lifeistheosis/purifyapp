# Why members leave, counted: the drawing

**His yes to the drawing: 04:43 UTC on December 26, 2026, on his page.** The SQL of its one table still waits for his typed yes in the Overseer's chat. Note 8 of `../../his-notes.md`: the email that asks a leaving member why is live, and its answers are not counted. Asked whether they should be, he said yes (2026-12-25).

**Nothing is built.** The drawing is a patch in this folder, and the SQL of its one table stands beside it. Both land at his yes, after 2.1's final build is cut on December 29.

**What it does:** a member who turns Plus's renewal off gets our email "Would you tell us why?". Their reply lands in Messages. One tap there gives it its reason, and Money counts the reasons.

[`strip.jpg`](strip.jpg) is what he sees on his page: the reply, the tap, the bars and the SQL. [`computer.jpg`](computer.jpg) is Messages on a computer. Every person and figure in them is made up, and each says so.

## Why each choice

| Choice | Why | What it does for him |
|---|---|---|
| **Five reasons:** too expensive, not using it, something missing, just trying it, something else | Three are our email's own words. "Just trying it" comes from the question drawn for the app on December 11, which offers the same five | Few enough to choose without thinking. If the app's question is ever switched on, its answers join the same bars |
| **One tap, and no Save** | He is reading the reply anyway | Another tap changes it, the same tap again takes it back. The reader is sent nothing |
| **Over their words, not under them** | Their mail app quotes our whole letter under the reply, so below it would be a screen away | It is in sight as the reply opens |
| **Nothing is guessed** | Our quoted letter names every reason, so a machine looking for the words would find them all | Each count is his own reading |
| **On a reply to that email alone,** known by its subject | The email and the count share one line of code for it | Every other request looks as it does today |
| **The list says the reason,** or "Leaving" until it has one | The list already names what each request is about | He sees what is left without opening any |
| **The bars stand in Money, Members, under "Set to end"** | It is where he reads who is leaving | Who, then why, in one look |
| **"From 10 members' replies, since October 14"** | A figure says where it comes from. A member who writes twice counts once | He sees how many stand behind the bars |
| **"1 reply has no reason yet. Open it"** | A count that leaves someone out says so | One tap to the reply that is left |
| **What cannot be read says so** | It is never shown as none, or as 0 | He never decides on a hole |
| **Three over two, on every screen** | Five do not fit one line of a phone, and a fifth alone on a line looks forgotten | The same picture everywhere |
| **The chosen one is solid, with no light round it** | "No spotlight, no glow" (`.claude/rules/design.md`) | |

**Who may see it.** Only the accounts on the admin's own list. The bars hold counts alone: no name, no address and none of their words. A reader can read their own request, so the reason stands in a table of its own that only our server opens: no reader can see the word they were given. When a request is deleted, its reason goes with it.

## The SQL, in plain words

[`reasons.sql`](reasons.sql), the whole of it: one new table, with which reply, its reason, and when. Nothing that exists is read, changed or removed. **His yes to it is typed in the Overseer's chat, and it runs only with a website push, at his "put it live".** The way back is one line, and loses only the reasons.

If the code were live before the table: Messages opens as today, a tap says it was not kept, and Money says that the reasons could not be read.

## Tried, and not tried

**Tried,** with made-up people, and nothing sent to anyone:

- The real routes on the real SQL, in a database of its own (`rehearse.mjs`): "The whole way holds."
- The SQL (`prove.sh`): it runs twice, lets in the server alone, and a reader who reads their own request cannot read its reason.
- The screens (`draw.mjs check`): 360, 390, 412, 768 and 1440 wide, on every palette, with pixels. Each tap, a tap the server refuses, reasons that cannot be read, and the day before the first reply. The panel's own bars run from the left, as they do today: it is written in English alone.
- Typecheck, lint, the whole unit suite and the website's build, on the branch of 2026-12-26 (`fc5dd29e6`). The apps carry none of it.

**Only read in the code:** how a reply by email becomes a request, with its subject as the mail app wrote it (`app/api/email/resend-webhook/route.ts`).

**Not tried:** a real phone, and a real reply. A mail app that rewrites the subject makes an ordinary request of it, with no reasons to tap.

## Its size, and its risk

Fourteen files, six of them new, and one table. The website alone.

- **Few will answer, so the bars say little at first.** The line under the heading says how many stand behind them. While they are few, the words themselves tell more.
- **A gift does not hold a member who is leaving.** "Too expensive" invites one, and "Gift Plus" stands right there. Tried on the store's own route: when their paid time ends, the store writes its own last day over the gift, and its days are gone. So give it once their paid time is over. It is the fault told in `../gift-email/README.md`, "What does not work today", and mending it touches billing: a piece of its own.
- **The pictures leave out the panel's older soft light,** round the chosen part of a switch and the open request in the list. It is on the site today, and this patch does not take it off: it waits for his word (`../../../handoffs/admin.md`).

Seen, and not changed: on a phone the request's number stands twice, and Messages shows our whole letter quoted under a reply. Folding it would leave their words alone on the screen: small, and worth it.

## To build it

1. His yes to the drawing, on his page, and to the SQL, typed in the Overseer's chat.
2. `git apply docs/plans/v2.1/leave-reasons/draft.patch`. It goes on by itself, and before or after the gift's, Traffic's and the leaderboard's.
3. `reasons.sql` into `supabase/migrations/`, under that day's own stamp (`.claude/rules/data.md`). Until it stands there one test fails, as it should: `tablesInFolder.test.ts`, that no table is read which the folder does not make. With it there, it passed.
4. Every check of `docs/OPERATIONS.md`, "Done means proved", and a look by a chat that did not build it.

If the email's subject ever changes, keep the old words in `lib/support/leaving.ts` too, or the earlier replies fall out of the count.

`draw.mjs`, `rehearse.mjs` and `prove.sh` each say at their head how they are run. `sample.mjs` holds the made-up people.

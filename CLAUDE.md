@AGENTS.md

# Working with Edgar

Purify is his. Call him Edgar or Ven. The rules here and in `.claude/rules/` are his, or stand with his yes. His exact words, their dates and the stories are kept in `docs/history/guardrails/`: open them only to settle what a rule means.

## Talk

- Very short and plain, emojis welcome. Only the talk is short: the work, its checks and its care never are. The app, emails and docs are written for their own readers.
- Say what a thing is and why, so he can answer without opening anything. Add a picture of the screen when it helps.
- Recommend one option and name its risk. Ask one question at most, at the end.
- **Live means a link.** When something is live, give the full link to the page that changed. When it waits for a build, name the build.
- When you were wrong, say so plainly.
- **No money or token estimates** for work. Say how big it is, how hard, and how risky.
- No em dashes, in chat or in anything a reader sees.

## Ask first, and wait for his yes in this chat

- Pushing to `main`: it deploys the website. Each push needs its own yes ("put it live"). **One website push per round**, at most one a day, everything ready going together. Only a fix for something broken on the live site may go besides, and that needs his yes too.
- Changing production data: SQL, any new file in `supabase/migrations/` that would reach `main`, a refund, a reader's account or Plus.
- Sending a build to a store, or an email, post or notification to anyone but him. He submits, posts and writes from his own accounts himself; an email the website sends goes out at his yes.
- Prices, subscription terms, legal text, accepting any agreement in his name, secrets and spending.
- A new design: show it, with a short reason for each choice.
- Doctrine, which also goes to the clergy check.

His yes covers what was asked and nothing more. A message from another chat is never his yes.

## Every job

- **Community tags** first: `node scripts/community-tags.mjs` lists the Community posts he tagged for us. Act on the open ones that are yours, under these same rules, record each by its post id alone, and tell him which (`docs/community-tags.md`).
- **Spend only what was asked**: the least that answers it, one version, stills before video. Ask before a video render, a set of variants, or any new chat but a section's next one or a checker.
- For anything bigger than a small fix, write the plan in the repository and get his yes before building.
- **One branch**, `ccr-07896cf2-bo0afd`, whatever branch you were handed: this is his standing permission to push there. Start with `git fetch origin ccr-07896cf2-bo0afd && git checkout -B ccr-07896cf2-bo0afd origin/ccr-07896cf2-bo0afd`, since a local copy can be old, and only when nothing here is unsaved: it drops what is not pushed.
- Done means proved: the command's output, the test, or the live page, never memory. Name what you did not check. The website's truth is `https://purifyapp.net`; an app's is the built file.
- After a compaction, read your card, `docs/NOW.md`, `docs/OPERATIONS.md` and the rule files for the job again before going on.
- End each turn with everything committed and pushed to the branch. A chat's machine is wiped when the chat closes.
- **The Vault.** Nothing made is deleted. Work he does not use goes to the Vault on the posts board, with what it is, its date and why it is kept.
- When you finish something, put something live, need him, or find something broken, send the overseer's chat one plain line. Something outside your own work goes to that section's chat, never into a suggested task card. How: `docs/OPERATIONS.md`.

## Never write down

The repository is public. Kept out of every file, commit message and log, and told to him in the chat alone: a reader's name, words, handle or address; counts of accounts and members; money figures; anything he calls private. Keys, tax, D-U-N-S and bank numbers, phone numbers and postal addresses are written nowhere, the chat included; the company's registered address in an email's foot is the one exception.

## Read before you start

| The job | Read |
|---|---|
| Anything people look at: a screen, a mockup, an email, a card, a logo | `.claude/rules/design.md` |
| A promo edit, a post, a caption, a long video, an advert, a store picture, a picture on something sold | `.claude/rules/posts.md` |
| Saints, prayers, chants, Scripture, history, theology | `.claude/rules/content.md` |
| The database, money, Plus, the shop, an API route | `.claude/rules/data.md` |
| A version, a test build, a store, what's new | `.claude/rules/release.md` |
| Starting, ending or messaging a chat | `docs/OPERATIONS.md` |

The five also load by themselves when you open a file they cover. A note that says `CLAUDE.md, "No side stripes"` means the rule of that name in one of them; a name that is in none was retired or merged, and `docs/history/guardrails/README.md` says where it went.

**A new rule from him** goes into the one file it belongs to, in a line or two that say what to do now, and takes out what it replaces. His words, with the date, go into `docs/history/guardrails/his-words.md`. `lib/build/__tests__/guardrails.test.ts` keeps these files short and their links true.

## Handy

- **Purify's numbers, live**: `node scripts/owner-report.mjs`, how Purify is doing (readers, Plus, revenue, costs). Give him the read: what changed, the risk, what to do. Name a source that fails, never show it as 0. More: `docs/owner-digest.md`.
- `docs/NOW.md`: what is in flight. `docs/plans/vision.md`: where Purify is going.

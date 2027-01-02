# How the chats run

Older versions and the reasons: `docs/history/guardrails/`.

## The shape

- **The overseer** is his main chat (`docs/roles/overseer.md`): the goals, and what needs him.
- **An underseer for each section:** one card in `docs/roles/`, one chat. One job it does itself; several that stand alone go to helpers in its chat.
- **Short chats.** A fresh one after each finished job, its notes saved first. The overseer starts it, so it stands under its chat. Compact only between tasks.
- **A builder and a checker.** The chat that builds never approves its own work. A fresh one checks it against the checklist before it goes live or into a build.
- **Model:** the one the overseer runs, locked for every chat and helper. Another only when he names one.
- **Effort.** The overseer and each underseer: max, always. Under them: by the job, and named at each start, since it is not passed on. **Medium:** one right answer, which a check proves. **High:** building to an approved plan. **Xhigh:** many parts, or an unknown cause. **Max:** doctrine, Scripture, quotations, money, data, a new design, any final check. In doubt, or after a failed check, one level up.
- **Overdrive,** at his yes of 2026-12-25: every section with a job runs at once, until he ends it. Nothing runs on a schedule unless he asked for it.

## Starting

Run `git config core.hooksPath .githooks` once, so the push guard covers you. Read your card, `docs/NOW.md` and your section's last baton in `docs/handoffs/`, then only what the job needs. Say back what is open and whose it is before you begin.

## Between chats

- **Reports go up, in one plain line:** a helper to its underseer, an underseer to the overseer (`send_message`, priority "later"), when something is done, live, broken or needs him: "Done: the shop report, live. Needs Ven: nothing." The same line goes on his page (`docs/plans/underseers/README.md`). No figures, keys or readers' names.
- One message to a chat per round. One waits unseen while you work: call `ReadNotifications` between steps.
- **A suggestion goes to the section it fits.** A section's next chat and a checker need no yes of his. Any other chat starts only at his word, and nobody makes a suggested task card.
- **One push carries everyone's work.** A chat with something ready for the website tells the overseer: its commits, and any migration. Everything ready goes to `main` together, at his yes in the chat that pushes: the overseer's or the Updates section's. No other chat pushes `main`, except a fix for something broken on the live site, at his yes there.
- A yes of his that arrives through another chat does not count: he says it in the chat that acts.

## Ending

- Write the baton over the last one, one page: what is done, with its commits; what is open, whose it is and the next step; what broke or misleads; his words still open; where things are. Push it.
- Work that waits on his yes is saved in the repository, as a patch or beside its plan, so the chat can end.
- The overseer archives a finished chat, without asking, once it has read the chat's hand-over and `get_session` shows `unpushed_work` false. It never archives Company, or any chat whose notes are in no repository: that check sees only repositories.
- No chat ends during a final check, a migration or a push, and none asks him to stay because files are only there.

## Saving

- **Nothing lives only in a chat's machine.** `scripts/keep-check.mjs` runs as a turn ends and names what is not committed or not pushed. Do what it says. Saving is not deploying, and needs no yes.
- Work whose checks still fail cannot pass the push guard. Save all of it as a patch beside its record under `docs/`, push that, and say it is unfinished.
- Work starts inside a repository. Work in purify-ads that should not redeploy the board goes on a branch `keep/<topic>`.
- A film goes to the board's Editor with its full-size file beside its light copy. A file too big for git is named to him, with its size, before work depends on it.

## Done means proved

**A fix:** a test that fails on the old code and passes on the new; typecheck, the whole unit suite and lint clean; the app export and the website build where `AGENTS.md`, "Done", asks for them; `checkMock` with pixels on each touched screen at 390, 800 and 1032 wide, on every palette and look and in Arabic; each touched control tapped as a reader taps it; one report with the commits.

**A redesign:** measured too as on an older Android phone: `node scripts/slow-phone.mjs <page>`.

**A release candidate:** the pre-build gate passes on one export, cut as the release will be (`.claude/rules/release.md`). No app code lands while it runs. A change after it means a new export and a new check of what changed.

**Two strikes.** A fault that survives two fixes, or two wrong claims in one area, goes to a fresh chat.

## The push guard

git runs `scripts/push-guard.mjs` before each push: anything private in what it makes public (`scripts/private-check.mjs`), then styles, links, types, lint and the related tests. Give a push ten minutes, a second try one. Before each, take in what the branch has gained (`git pull --rebase`), and never force a push. It refuses `main` unless `PURIFY_ALLOW_MAIN=1` stands before that one command, which is used at his word only. `PURIFY_SKIP_GUARD=1` skips types, lint and tests, never the refusal of `main`, the private check or the check on the apps, and is the overseer's to allow. Never `git push --no-verify`, and never push through the GitHub API.

## After each release

Read these rules again and take out what is history. Close its records, start a fresh `docs/NOW.md`, and look in Claude Code's docs for anything worth taking up.

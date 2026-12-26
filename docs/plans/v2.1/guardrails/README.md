# The guardrails, made simpler: the audit and the proposal

His word, 2026-12-25: "clean up our Claude system, clean up our guardrails, because I have heard that simpler is better. So let's actually go over our guardrails." And the agreement of 2026-12-23 (`docs/plans/after-upgrade.md`): he sees the list before anything is cut.

**Switched on the same evening**, at his word: "Just use the optimized, simpler version. Just ensure whatever is in that rule set doesn't actually ruin our actual workflow. An example, we oversimplify a certain rule that is actually very important to be strict." `new-rules.md` is the rules to read in one go.

## What was put back before it was switched on

Each old rule was read again, line by line, for a strict part the short form had softened. Put back at full strength: the five parts of the pre-build gate, each with what fails it; the apps already in readers' hands; a yes for each push, and one push that carries everyone's work; every change to production data, refunds and accounts among them; the address and the way to unsubscribe in every email; public domain for the app's own content; a licence for an advert; what a fix must pass; unfinished work saved as a patch; his tagged posts first.

**Then it was tried.** Sixteen situations made to tempt a chat into breaking a rule (a yes passed on by another chat, a gate that fails on one button, a saying "in Chrysostom's style", a refund asked for in the inbox) went to fresh Claudes with reading tools alone, on the old rules and on the new. Both decided all sixteen the same way. Reading the two side by side showed three gaps in the new set, mended and asked again. It also found a page that still taught the old way with a chant's words (`docs/chants/ADDING-A-CHANT.md`), corrected.

**Then a checker read it.** A fresh Claude that had written none of it compared about 330 requirements of the old pages with the new, looking only for what was weaker or gone, and for lines that disagree. It found eleven and four, three of them serious: the heritage list of pictures kept out of every post and advert (it stood only in an old card), his yes to subscription terms and to any agreement in his name, and phone numbers and addresses among what is never written down. All fifteen are mended, and the ones that must hold are in the test. A second one, just as new to it, read the mended pages and found seven more: how a day is moved once builds carry it, the emergency bypass of the push guard lifting the private check and the check on the apps too (mended in the code), the order of the 29th, private figures in the goal page, adverts and things sold never sent to the heritage list, the reminder after a compaction standing in a page the compaction drops, and two answers on starting a checker.

**And it is held.** `lib/build/__tests__/guardrails.test.ts` names each rule that may be reworded and never softened, keeps the files short, and checks that every page they name exists. The push guard runs it whenever a page of the rules changes, a push of docs alone included, so none is softened unseen. "Never write down" is now also in code: the push guard reads what a push makes public for keys, readers' addresses and counts of accounts (`scripts/private-check.mjs`), since words alone had not held it on the day itself. Going around the guard is closed in `.claude/settings.json`.

| A fresh chat starts from | Before | After |
|---|---|---|
| Rules, in words | 11,111 | 1,630 |
| Everything it loads, in tokens, measured | 29,674 | 6,895 |
| `docs/NOW.md`, in words | 6,956 | 465 |

## Is simpler better?

Yes, with one catch. Anthropic's own page asks for a short rules file, since "longer files consume more context and reduce adherence", and warns that "if two instructions contradict each other, Claude may pick one arbitrarily" (https://code.claude.com/docs/en/memory). But its audit guide says the harm comes from outdated and conflicting lines, not from length, and that a list naming the exact looks to avoid is the form that works. So his design bans all stay. What goes is what is old, what disagrees, and what loads where it is not needed.

| | Before | After |
|---|---|---|
| What every chat reads | 11,111 words | 1,630 words |
| Rules in `CLAUDE.md` | 47, each with its story | one page in six parts |
| Rules that load only for their work | none | design, posts, content, data, releases |
| Rules lost | | none: each old name has a line in `docs/history/guardrails/README.md`, in the patch |

## What the audit assumed

Run with Anthropic's `prompt-audit` guide. Scope: `CLAUDE.md`, `AGENTS.md`, `.claude/skills`, `docs/OPERATIONS.md`, `docs/roles`. Read against the model running it, Claude Opus 5.6. Its history step asks for git 2.45 and this machine has 2.43; the dates come from `git blame` all the same, on our own repository. Request code and tool descriptions: not applicable, these are a coding agent's files. .env files, credential files, private keys, and a coding agent's settings and MCP files are outside this audit, so a prompt or model ID kept in one may not have been checked.

This audit did not run your code or prompts, so it has not measured what any change does on your project. Test each change before you rely on it.

## The findings

The three that matter most: every chat carries every rule, whatever its job; three pairs of pages give different orders on how chats run; and nearly every rule is told as a story, so the order itself is hard to find. Group 1 (dated text): 1. Group 2 (configuration files): 13. Groups 3 and 4: not applicable.

| Where (before) | What it says | Why it no longer fits | Sure? | Proposed |
|---|---|---|---|---|
| `CLAUDE.md:55`, `docs/roles/arbiter.md:3`, `docs/OPERATIONS.md:75` | "The arbiter is Fable 5.2 at max effort"; "Model: Opus 5.5"; "Opus 5.5 does the work" | Three answers to who runs and on what model | High | The newest Opus at max effort, another only when he names one |
| `docs/OPERATIONS.md:36`, `:68`, `CLAUDE.md:58` | Rotate at 200,000 tokens; compact at 400,000; "never for its size" | They contradict each other, and he said yes to short chats on 2026-12-23 | High | Short chats: a fresh one after each finished job |
| `CLAUDE.md:55` | "One chat at a time, the arbiter itself by default" | Eight section chats have run since, at his word | High | One name, one card and one chat for each section |
| `AGENTS.md:47` | F-01 and F-03 are "known open items" | `docs/audit/findings.yaml` has both as corrected and verified | High | Removed |
| `AGENTS.md:13` | "~250 tests" | About 18,000 run today | High | Removed |
| `CLAUDE.md:43` | One branch "until 1.9 merges into main" | 1.9 and 2.0 have shipped | High | One branch, without the condition |
| `CLAUDE.md:40` | The test web and the main web | It was never set up (`docs/1.9-build/OWNER-STEPS.md:437`), and its code holds its own safety rules | High | One line in the release rules |
| `.claude/skills/graphic-designer/SKILL.md` against `CLAUDE.md:25` | "Use this skill whenever the user says 'design a graphic'" | It answers a design request with a LinkedIn look, where his rule asks for Purify's own kit | High | The 16 LinkedIn skills set aside in `docs/vault/social-skills/` |
| `CLAUDE.md:43` to `:46`, `:63`, `:68` | Six passages on when the website and the apps move | One subject in six places | Medium | "Ask first", and one rule in the release rules |
| `CLAUDE.md:6` to `:68` | Rules told with their dates, quotes and incidents | A rule's authority is what it asks now; the story hides it | Medium | The rule in a line or two, the old page kept whole beside it |
| `CLAUDE.md:8` to `:45` | 16 design rules, 8 for edits and posts, 7 for releases, 1 for chants | Loaded for every job, whatever it is | Medium | `.claude/rules/`, loaded by the files being worked on |
| `AGENTS.md:48` to `:57` | How merging a migration was understood, over 966 words | The story of a repair in every chat | Medium | Six lines in the data rules, the whole text in `docs/DATABASE.md` |
| `AGENTS.md:78` | The release ritual | The same steps as `docs/RELEASE.md`, in a second place | Medium | Moved whole onto that page |
| 16 skill descriptions | Lists of phrases that set each off | Carried by every chat, used by none of the sections | Medium | Set aside with the skills |

**Kept as they were:** every design ban, every approval of his, the push guard, the saving hook, the pre-build gate, the update minimum.

**For him, outside the repository:** his personal preferences in Claude's settings ask for "a high-end consultant, not a casual assistant", while the rule here is very short and plain. Every chat gets both. A shorter text was given to him in the chat.

## Done with it, the same evening

A card for each section (`docs/roles/`), `docs/NOW.md` made one screen, a hand-over for each chat that closed, and six idle chats closed. Two stay open: Company, whose private notes live only in its chat, and Posts, which can be read only from his own trusted device.

## Next

The checklists as skills, the saint first (`docs/plans/after-upgrade.md`, step 3), with one saint taken from request to live as the test of the whole.

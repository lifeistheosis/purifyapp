# The guardrails, made simpler: the audit and the proposal

His word, 2026-12-25: "clean up our Claude system, clean up our guardrails, because I have heard that simpler is better. So let's actually go over our guardrails." And the agreement of 2026-12-23 (`docs/plans/after-upgrade.md`): he sees the list before anything is cut.

**Nothing here is switched on.** `proposed.patch` is the whole change, `new-rules.md` the new rules to read. At his yes: `git apply docs/plans/v2.1/guardrails/proposed.patch`, the unit suite, one commit.

## Is simpler better?

Yes, with one catch. Anthropic's own page asks for a short rules file, since "longer files consume more context and reduce adherence", and warns that "if two instructions contradict each other, Claude may pick one arbitrarily" (https://code.claude.com/docs/en/memory). But its audit guide says the harm comes from outdated and conflicting lines, not from length, and that a list naming the exact looks to avoid is the form that works. So his design bans all stay. What goes is what is old, what disagrees, and what loads where it is not needed.

| | Before | After |
|---|---|---|
| What every chat reads | 11,111 words | 1,389 words |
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

## After his yes

1. Apply the patch, run the whole suite, one commit.
2. A card for each section, and `docs/NOW.md` made one screen (`after-upgrade.md`, steps 2 and 6).
3. The checklists as skills, the saint first.
4. The eight idle section chats closed, once each shows nothing unpushed.
5. The first fresh chat is the test: one saint, from request to live.

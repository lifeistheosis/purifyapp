# The guardrails before 2026-12-25

On 2026-12-25 he asked for a simpler system: "clean up our guardrails, because I have heard that simpler is better." What every chat loads went from 11,100 words to about 1,600, and the rest loads only for its own kind of work. Nothing was thrown away.

- `CLAUDE-to-2026-12-25.md`, `AGENTS-to-2026-12-25.md` and `OPERATIONS-to-2026-12-25.md` are the old files, whole, with his words, their dates and the stories.
- `his-words.md` keeps his words on each rule added since.

## Where each old rule went

A comment or a page that names an old rule finds it here.

| The old name | Where it is now |
|---|---|
| Simplified mode; No money or token estimates; Live means a link | `CLAUDE.md`, "Talk" |
| One website push per round | `CLAUDE.md`, "Ask first" |
| Spend only what was asked; The Vault; One branch | `CLAUDE.md`, "Every job" |
| Community tags | `CLAUDE.md`, "Every job" |
| Purify's numbers, live | `CLAUDE.md`, "Handy" |
| Mockups are held to the app's guardrails; The motto: Jesus First, Nation Second; No red dots; No light rays; No side stripes; No sparkle star; No parchment in designs, and phone first; Designs: all in the app's sans, no galaxy band; The text design standard; Every page switch is a transition; A page arrives whole, and the tap is answered at once; Each thing once on a screen; One page for one thing; A finish is a moment of its own; Floating pills only where they belong; No box around a tapped field | `.claude/rules/design.md` |
| Edits need not be public domain; Captions in advertising: brief; Posts in the picture editor's designs; No bounce; No ghost trail; No flash limit in edits; Depth makes an edit; Long form: history as it happened | `.claude/rules/posts.md` |
| Chant words as sung, one to one | `.claude/rules/content.md` |
| A release ships finished: no point release for what was found before it; No test build reaches him until it passes the pre-build gate; A minimum for every update; The public key for an export, always; The Herald system | `.claude/rules/release.md` |
| The website runs 2.0 in silence; the apps drop in batches; The website takes each version as it is done; the apps take them together | `.claude/rules/release.md`, "The website and the apps move apart": two rules made one |
| Nothing lives only in a chat's machine; How the chats run; Every chat reports to the overseer; Suggestions funnel into the chats that exist | `docs/OPERATIONS.md` |
| The new system: Fable 5.2 arbiter, one chat, plan first; The test web and the main web | Retired, below |
| "Preferred loop: verify with commands, not memory"; "Definition of done" | `CLAUDE.md`, "Every job", and `AGENTS.md`, "Done" |
| "Stop conditions"; "The owner usually authorizes pushes per-session" | `CLAUDE.md`, "Ask first" |
| "An edit carries its audio"; "Every beat carries a cut" | `.claude/rules/posts.md` |
| "Editorial boundaries" | `.claude/rules/content.md` |
| "Money and data safeguards"; "Merging a migration to main runs DDL against prod"; "Merging a migration to main runs it against production" | `.claude/rules/data.md`; the commands and the story are in `docs/DATABASE.md` |
| "Release ritual" | `docs/RELEASE.md`, "The ritual, step by step" |
| "Architecture: the one gotcha that breaks everything"; "A page carries what it shows"; "Canonical commands" | `AGENTS.md` |

Short and plain talk is now the way always, not a mode he switches on.

## Retired

| The old rule | Why |
|---|---|
| The new system: Fable 5.2 arbiter, one chat, plan first | His yes of 2026-12-23 put short chats and one card per section in its place. Plan first stays (`CLAUDE.md`, "Every job") |
| A chat rotates for strain, never for its size; rotate at 200,000 tokens; compact once at 400,000 | Two pages gave three different answers. Short chats settle it |
| Fable only for design and adverts, Opus 5.5 for the work | Named models that have moved on. Now: the newest Opus at max effort, another only when he names one |
| The test web and the main web | It was never set up ("I won't make the test web"). Its code holds its own safety rules; one line is left in `.claude/rules/release.md` |
| "Until 1.9 merges into main", on the one branch | 1.9 and 2.0 have shipped. One branch stays, without the condition |
| A drop day only after the gate has passed | He now names the day first ("January 1st we fully go live on v2.1"). If the gate has not passed, the day moves |
| Known open items F-01 and F-03 | Both are fixed (`docs/audit/findings.yaml`) |

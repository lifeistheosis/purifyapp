# The SSM board, online on its own

His word (2026-12-09): "can you make the ssm board online rather than through an artifact or local?"; his pick on the card the same hour, **its own private site**; and then: "distinct and shown here but SEPERATE. so it shows up here and acts as a hyperlink, but the data is stored not on purifys public code and website." With it, the autoposter goes inside the board (`docs/plans/autopost.md`, his yes: "this is all fine").

This file holds the plan only, with no addresses and nothing of the board's own. **It now lives in the board's private repository** (purify-ads, `ssm/ONLINE.md`, branch `ssm-online`), where he let a chat write on 2026-12-09 ("you have my yes"); this copy stays as the pointer.

**Step 1 is done there** (`b998ed4`, 2026-12-09): the published page's thirteen hand-made parts are in `ssm/hand/`, put back in place on every build by `ssm/hand.mjs`, and the published page is kept whole in `ssm/live/2026-12-09/`.

**His word, 2026-12-09: "i didnt want the ssm on just the artifact. i want it live. with its own link. online. only available to me"**, and his picks: Render, always on, with a disk, at its own address. The board's own server is built in its repository (purify-ads `ssm/server/`, with `render.yaml` and his steps in its README); this site's part is the admin link's one-time pass (`lib/admin/ssmLink.ts`), signed with `SSM_LINK_SECRET` once the two services share it.

**Posts is on the board** (2026-12-09, purify-ads `23d7704`, at his word: "yes this is all fine. build and publish live"): each post of the week plan waits there for his yes, with its caption and its time, then stands in Up next until it goes up. Nothing is sent yet: each account says "Not connected" until its one-time setup (`docs/plans/autopost.md`).

## Today

- The board is one page written from the books in purify-ads `ssm/` (`node ssm/ssm.mjs board`: `board.mjs` writes it, `board-skin.mjs` dresses it, out comes `ssm/board.html`), published as a claude.ai artifact. Its daily numbers and his taps live in the artifact's store, its video previews in the artifact's assets.
- On his PC the same board runs from `tools/ssm-local/server.mjs` (localhost), with the Sound editor.
- The two have drifted: the online page carries edits made by hand since 2026-11-09 that the repository does not have (the repository's `board.html` has none of their "added by hand" marks, checked 2026-12-09).

## What it becomes

- **One board at its own private address** (for example board.purifyapp.net), on his phone or his PC, signed in with his email; nobody else gets in.
- **Shown in Purify's admin, kept apart (done, 2026-12-09):** the owner's switcher has "SSM board", which opens it through `/api/admin/ssm-board`; the address lives only in the server setting `SSM_BOARD_URL`, so it is in neither Purify's public code nor its pages' scripts.
- **One copy of everything:** the books in the board's own database, the videos and pictures in Cloudflare R2, the code in purify-ads (private). Nothing in Purify's public code or Purify's database.
- **Posts inside it:** the queue, each post as it will look, Approve, and the record of what went out; sent by the board's server at its time. Instagram first; TikTok to drafts and YouTube private until their audits pass (`docs/plans/autopost.md`).
- **The morning line** runs on the board's server each morning, not in a chat.
- **His PC keeps only what needs it:** rendering edits (Remotion, ffmpeg); it sends finished files up to the board.

## How

- A small server for the board: the PC's own server (`tools/ssm-local/server.mjs`), made to run online. The page already talks to it on the PC, so the page changes little.
- Data in a database of the board's own (a second free Supabase project, apart from Purify's, so Purify's quota is untouched).
- Files in an R2 bucket of the board's own.
- Sign-in with his email and a one-time code; the session in a secure cookie.
- Hosting on Render, a web service on the always-on plan (a monthly fee; Render shows it), from purify-ads.

## Order (each part shown to him before the next)

1. **Carry over** (major, some risk; first): read the live online board and bring its hand edits into `ssm/`, so nothing made online is lost.
2. **The board online as it is today**, behind the sign-in, reading only (major, some risk).
3. **Taps and edits saved online:** the artifact store's documents moved into the database (major).
4. **Posts:** the queue, Approve, Instagram (major); TikTok to drafts and YouTube private, both audits applied for (major).
5. **The morning line** on the server (small).
6. **The Sound editor online** (major, hard): the plan in `docs/handoffs/sound-editor-online.md`.
7. **The old artifact to the Vault**, read only: nothing made is deleted.

## His steps

- Allow a cloud chat to write to purify-ads, or the building goes through a chat on his PC.
- A Render web service in his account; the board's address (a subdomain of purifyapp.net needs one DNS record); an R2 bucket; the database.
- `SSM_BOARD_URL` on Purify's Render, so the switcher's link opens the board. Until the new site is up it can hold the board's present address.
- Each platform's one-time setup for posting (`docs/plans/autopost.md`).

## Risks

- **The hand edits:** the online page is their only copy since 2026-11-09, so step 1 comes first.
- **Security:** the board will hold the posting keys and unreleased work, so the sign-in must be strong. The present board's address is written in older files of this public repository; if that artifact is shared by link, anyone with the address can open it. Turning its sharing to private closes that now.
- **Hosting:** a monthly fee for the always-on plan.

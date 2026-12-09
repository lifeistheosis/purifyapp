# Autopost: Purify's posts, from his PC

His word (2026-12-09): "i need to setup a local atomatic autoposting system". His answers the same day: **TikTok, Instagram and YouTube Shorts**; **everything** ("stories, old unposted edits, highlights"); and **each post waits for his OK**.

Plan only. Nothing is built until his yes on the way to do it (below).

His yes the same day ("this is all fine"), with two asks: put it in the SSM board, and make the SSM board a website of its own rather than an artifact or a page on his PC. So the queue and the approval page move into the online board; that plan is in the board's own private repository (purify-ads, `ssm/`), since the board serves other profiles than Purify.

## What it is

- **A queue on his PC.** Each post is a file (a video or a picture) with its caption, the accounts it goes to and its time.
- **A page on his PC alone** (localhost, nothing on the website) that shows the queue: each post as it will look, its caption, where and when. One tap approves it; nothing goes out unseen (his choice). Approved posts go out at their time, each result is written down, and the file moves to Posted.
- **It runs from Windows Task Scheduler** every few minutes. It posts only while the PC is on and awake.
- **The three accounts' keys stay on his PC.** Never in this repository (which is public), never on the website.
- **Official ways only.** Each platform's own posting API. Never a bot that logs in and clicks: that breaks their rules and can lose the account.

## What each platform allows (read 2026-12-09)

| | Videos | Pictures and cards | Stories | Highlights | Before the platform approves the tool |
|---|---|---|---|---|---|
| **Instagram** | Reels | Posts and carousels | Yes, on a Business account | No: added by hand in the app | Should work on his own account at once: Meta lets an app in development use its own admins' accounts |
| **TikTok** | Yes | Photo posts | No | No | Posts can only be private, and the account must be private while posting. So until TikTok's audit passes, the tool sends each post to his TikTok drafts and he taps Post in TikTok |
| **YouTube Shorts** | Yes | No | No | No | Uploads are private until Google's audit passes; until then he sets each one public with a tap |

TikTok's audit and Google's audit ask what the tool does and how; each takes days to weeks, with no promise.

## Two ways to do it

- **A. Our own tool, on his PC (as he asked).** Nothing to pay for it, his files never leave his PC except to the platforms, full control. Instagram is fully automatic from the start; TikTok goes through drafts and YouTube stays private until their audits pass (both applied for at the start).
- **B. An approved scheduling service** (Buffer, Later, Metricool and the like). Already approved by TikTok and YouTube, so public posts on all three from day one, with its own approval queue. A monthly fee, and every file goes through its servers, so it is not local.

Recommended: **A**, Instagram first, with the two audits applied for at once and B kept as the fallback if an audit stalls. It keeps his files and keys on his PC and gives a working Instagram in the first step.

## What goes in it

- **Old unposted edits:** he names the folder they are in; each comes into the queue with a caption drafted for his OK. Edits keep his rules (no light rays, no sparkle, no bounce, a cut on every beat; pictures need not be public domain, and a post can be taken down or its sound muted at a rights holder's request, the risk he accepted on 2026-11-25).
- **Story cards** (the 2.0 cards and those after): Instagram Stories, and TikTok photo posts.
- **Highlights:** after a story goes out, he adds it to a highlight in Instagram; the API has no way to.
- **Captions:** short, in Purify's voice, no em dashes; a historical painting gets the brief caption of his rule of 2026-12-08 (year, the artwork's name, what is happening).
- **Later, not in the first step:** the saint of the day and the verse of the day as cards made from the app.

## His one-time setup (exact steps come with the build)

1. **Instagram:** Purify's account set to Business; a Meta developer app; he connects the account once.
2. **TikTok:** a TikTok developer app with the Content Posting API; he connects the account once; the audit applied for.
3. **YouTube:** a Google Cloud project with the YouTube Data API; he connects the channel once; the audit form sent.
4. **His PC:** the tool's folder and one Task Scheduler entry.

## His computer

His PC (the Homebase folder) is in his Remote Control list, but a cloud session cannot use it: the usual causes are an older Claude app on the PC, or the PC not letting cloud sessions run commands; the cause is not certain. So the tool is built and tested here (`tools/autopost/` in this repository, dry runs only, no real posts), and he installs it on the PC with one command, or a chat that runs on his PC does the install.

## Risks

- **Approvals:** public posting on TikTok and YouTube waits on their audits.
- **The PC must be on** at posting times; a post that misses its time goes at the next run.
- **Keys:** on his PC only. If the PC is lost or shared, each account's access is removed in that platform's settings.
- **Brand:** the approval step stays for every post.

## Order

1. His yes on A or B.
2. The tool: queue, the approval page, Instagram first, tested here with dry runs.
3. His Instagram setup, and one test post.
4. TikTok (to drafts) and YouTube (private), and both audits applied for.
5. The old edits into the queue, captioned, for his OK.

The approval page is built (2026-12-09): Posts on the SSM board, in the board's own repository (purify-ads `ssm/board-posts.mjs`). A yes is kept with its caption and time; the sender comes with each account's setup.

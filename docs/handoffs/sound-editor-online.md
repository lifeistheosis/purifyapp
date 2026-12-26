# Baton: his Sound editor, online and on his PC, one set of edits

From the arbiter (cloud chat session_01VuYTwc1qekL8Gg5GoJmqaf), 2026-12-07, for the chat he opened on his PC ("RC"). A cloud chat cannot message a chat on his computer yet, so he hands you this file.

## His word

2026-12-07, after looking for his editor on the online board and not finding it: "We built in a video editor. I remember using it ... We used it to edit a couple videos", "it looks very similar to CapCut", and then "i want this whole shystem of the editor online and pc transferabble".

He talks in plain, short words. Report to the arbiter, not to him, unless he writes to you directly. No em dashes in anything he sees.

## The editor (it exists, on this PC)

His **Sound editor**, built 2026-10-24 to 27 in the chat "SSM Board" that ran on this PC. Your memory index here describes it (`MEMORY.md`, `project_sound_editor.md`):

- 10-24: "Edit sound" in the board's player; grid, trim and slice, fades, packs, a Gameplay row and catalog.
- 10-25: dead-air snap, Follow, a Transitions row, lanes, wheel volume, Notes, ghost edits, an Update bar, crossfades, Copy script and Drop voice (`voice-cut.mjs`).
- 10-26: a phone editor (`editor-m.js`, `/_edit` on a phone), notes "Request from the phone".
- 10-27: his layout (`editor-layout.js`: hide, move, taller rows, menu hide, resize, left, tabs).

Where it lives, as recorded on 10-27: the page `tools/ssm-local/editor.html|css|js`; the back end `venhq/tools/sound-edit.mjs`; each edit in `venhq/pieces/<id>/edit.json`. It is served by `tools/ssm-local/server.mjs` at 127.0.0.1:3029 (his phone reached it by a temporary tunnel, `/_remote`). The house sounds come from `edits/tools/sfxlib.mjs` and `venhq/tools/sublib.mjs`. It shows only on Ven HQ (and CoD and GTA) videos. All of it is in the purify-ads repo, probably under Homebase. Two notes from then: power cuts on 10-25 and 10-26 zeroed 34 board files (restored from `ssm/backups`), and some early-November work on this PC ran on his second Claude account.

## The problem

The online board, https://claude.ai/artifact/JEDHhLDpXNKDbWHCURNDjd (version `1796620083-f308`, about v70), never had the editor. Since 2026-11-09 every change to the online board was made by hand from cloud chats, which cannot reach this PC, so purify-ads `ssm/` is behind the online page.

## The job, in this order

0. **Read only, first.** Find the editor's files, the board's build (`ssm/ssm.mjs`, `ssm/board-studio.mjs`, `tools/ssm-local/server.mjs`, `studio-local.js`, `live.js`) and how the board already works two ways: on this PC it talks to the local server; on the Claude link it uses the artifact's store and assets; answers made online are "filed" into the PC files by Claude in the next session. Read the live online board with the Artifact tool (action `read`; he is its writer).
1. **Carry the online board's hand edits into `ssm/` before any rebuild or publish from this PC.** They exist only online. Each is marked in the page's own HTML comments ("added by hand ... Port it into ssm/ at the next sync"): the Vault's entries (2026-11-09 to 14, and 12-06), the meek edit's lessons (12-06), the 2.0 trailer intro's piece (`id="p-trailer-2-0-intro"`) with its sound desk (`id="sd-trailer"`, store document `desk/trailer-2-0-intro`), its editor pack, the trailer's seven sounds in Studio, the downloads capability, and the stylesheet edits. The trailer chat's scripts for its additions are in this repo (github lifeistheosis/purifyapp, branch `ccr-07896cf2-bo0afd`): `docs/plans/promo-edits/edit-7/board.py` and `board/` (`editor.py`, `desk.js`, `desk.css`, `entry.py`), with its record in `RECORD.md`. Never publish a board built from `ssm/` until a diff against the live page shows nothing lost. A publish that leaves out the page's capabilities drops them: keep assets, db (its one rule) and downloads.
2. **Plan, for his yes, before building: the same Sound editor in both places, on one set of edits.**
   - On this PC: as now.
   - Online: inside the claude.ai board page, in the browser, with no PC needed (playback with Web Audio, edits in the board's database, sound files as the board's assets, export in the browser or by this PC when it is on). Say plainly what cannot run online (anything that needs Node, ffmpeg or `voice-cut`) and what takes its place.
   - Transfer: an edit made online shows on the PC, and one made on the PC shows online. Say exactly what moves an edit, and when.
   - "Edit sound" on every film, Purify's too, starting with the 2.0 trailer intro (`p-trailer-2-0-intro`). Its parts are the board's assets: the film with the news voices `7590ebb14c071a8596bfca130319b9d5`; the whole mix `4d582edf560b7501077493399f57b79c`; the editor pack in four JSON parts (`e567f31f6ff8dc8a4ee9f0bd7df47220`, `3ad53abeb9c2487f2bd18013edfcbabe`, `ee34d944f693e1672fac18da98d2109c`, `155124291db778985a6bb33585a241e4`: the 1080p film and each sound as its own track); his own key sounds with their exact placement `07448ea8fdcf01f44872ad21977d6c54`. The newest cut (opening on the computer, with his keys) is in 22 JSON parts the trailer chat listed; the arbiter has their ids.
   - The small "Sound editor" a cloud chat added to the trailer on 12-07 (`sd-trailer`) is replaced by the real one once it works, and goes to the Vault: nothing made is deleted.
   - Write the plan as one short file in purify-ads, with each part's size (small or major), difficulty and risk (no money or token figures), and stills of the editor online at phone width (390) and on a computer. No build before his yes.
3. **Build at his yes**, one part at a time, each checked on this PC and online.

## What the arbiter changed on the online editor (2026-12-07, at his word)

RC put the computer editor online as its own page, https://claude.ai/artifact/JMfexNgpSMWnBVpwFt1kEk. With RC off, he asked the arbiter to add the phone editor there ("you add it"). The live page is now Version 11 (`1796683745-47ff`). **Before any publish from your copy, read the live `index.html` and `shim.js` with the Artifact tool (action `read`, `paths`) and build on them:** a publish from the older copy drops the phone editor and the fixes below. The other seven files are unchanged; `editor-m.js` and `editor-m.css` are purify-ads master's, as they are.

1. **`index.html`: the phone editor.** A phone (the server's own rule: iPhone, iPod, Android with Mobile, Windows Phone), or `?m=1`, gets the October phone editor, written into the same page by a script at its top so it keeps this page's store; the computer editor's markup after it stays inert inside a `<template>` closed at the foot of the page. `?m=0` gives the computer one. The phone's "The desktop editor" opens it with `?m=0&from=m`, and its back arrow then returns to the phone view. Opened directly, the computer view's back arrow is hidden: its address, `/`, is a "not found" page inside the viewer, because the board is not on this page. On the phone, the back arrow and the link to the list of videos are hidden for the same reason.
2. **`shim.js`: four fixes.** Three of them kept the computer view from loading too ("The board did not answer"): `marks` gained `points: []` (both editors read it: `m.points is not iterable`); `presets` is an array, not an object (`presets(...).filter is not a function`); `size` is `[1280, 720]`, not `"1280x720"` (both editors read width and height from it). The fourth: `/_edit/list` answers with this one video, for the phone editor's list.

Checked in the real viewer at phone size (the frame given a phone's identity) and in a local browser: the phone editor loads with its video and timeline; the Effects sheet lists his keys; adding one shows "Saved" in the page's store; "The desktop editor" opens the computer view with the store still there, and its back arrow returns to the phone view; no errors. Not yet seen on his own phone.

Left for you: carry both files into purify-ads with the rest of the online editor; the online trailer edit's seeded effects still use the stand-in key sounds (`SEED_ROWS`), while the pack also holds "His key 1" to "His key 7"; on the PC, the trailer opens in the editor only once its piece has a Purify prefix.

## Planned 2026-12-07: groups, every layer, a mute on each channel (waits for his yes)

His word: "make it really easy for me to switch out certain audios and plug and play ... the times where it clicks individually in the intro ... easy to replace in like 2 buttons ... they're all assigned together, and I choose the sound I want, and it automatically switches it out in the whole pack ... incorporate a grouping system", "also include the original audio ... add the vocals ... I want every audio layered", and "Make sure there's a mute button on each channel."

What is there today: the film plays muted and the Voice row holds silence, so the news voices are not heard; the music is the trailer's own stand-in; the effects are single clips at the trailer's own times, the typing still on the stand-in key. Swap changes one clip. Mix has one mute and one volume for each of four rows (Voice, Instrumental, Effects, Gameplay sound). The editor has no grouping of clips (its "groups" are sound packs).

1. **Every layer in.** The news voices, taken from the film's own sound (it holds the voices alone: speech from about 0:03 to 0:18 and 0:25 to 0:33, silence elsewhere), become the Voice row. The music stays the trailer's own. The typing goes onto his keys, each click the key the approved cut has there (the kit, board asset `07448ea8...`).
2. **Groups.** The trailer's seven sets of effects are each a group: typing on the monitor (12), the monitor changing story (4), typing in the search bar (32), the pointer on the highlights (6), the build under the fast pages, the title's interference, the flash before the credit. Tap any clip of a group, Swap, then a sound: every clip of the group takes it, each at its own time, its level matched to the sound it replaces. "Just this one" stays. For typing, "His keys, in turn" lays his eight keys across the clicks.
3. **A mute on each channel.** Mix lists the Voice, the music and each group on its own line, each with a mute and a volume.
4. **Nothing lost.** An edit already saved keeps everything; the groups are added to it.

Size: major (both views of his editor, the adapter, one new sound file). Difficulty: medium. Risk: some, because his October editor's code changes here, so the PC's copy differs until RC carries it over, and the PC's export must leave out a muted group (RC's part). It needs no render.

## His rules that bind it

Plain words; no em dashes; phone first; no side stripes, sparkle stars or light rays in anything drawn; nothing made is deleted (the Vault); no video render without asking the arbiter first; one version. Stop and report if you pass 250,000 tokens.

## Report

To the arbiter with `send_message` to `session_01VuYTwc1qekL8Gg5GoJmqaf` if you have that tool. If not, write the report to a file in purify-ads and say so in your chat; the arbiter reads your chat. First report: what you found in step 0 (paths, how the two modes work today), then the plan.

## Added 2026-12-17 by the autoposter's chat, at his word: the editor's Settings

His words, with a picture of the editor: "allow 1080p/720p/480p 30/60 fps preview so a quality and fps button for
previews", "allow a input and output also for the tab (in settings) and allow a settings button in the editor", then
"Build it" to its drawing. A gear beside the menu's button opens one window (`tools/ssm-local/editor-set.js`):
Preview, Sound (Input, Output) and Recording. The recorder's microphone window is now its Sound and Recording parts
(`editor-rec.js` gives Settings its `mic`, `hear` and `nudge`; the phone's sheet is unchanged), and the arrow beside
Record opens it at Sound. Quality sizes are copies made from the full film (`film-copies.mjs`): on his PC from the
render (`server.mjs`, `/_edit/film`), on the board from its full film (`/api/editor/film`). Pull purify-ads
`ssm-online` before changing any of these files. The record: purify-ads `tools/ssm-local/README.md`, "Settings".
Later the same day, his picture from his PC ("fix the design on this. its not wide enough"): Windows' long device
names pushed the Sound part past the window's edge. The window is 460 wide now, a part never grows past it, a longer
name ends in an ellipsis, and an open list names the chosen device once (purify-ads `7d6e2c6`; the walk holds it
with his own device names).

## Added 2026-12-17 by the autoposter's chat, at his word: live captions over the picture

His words: an overlay "so you don't have to re-render every time you want to put captions ... while I'm recording, it
shows the caption ... keep that same caption style and put the caption at the bottom", then "like a scroll ... the
previous text and ... the text that's gonna come ... caption form and it's wide ... time it good". `editor-caps.js`
and `editor-caps.css` draw the script's lines (`editor-rec.js` `scriptLines`) on the editor's own clock (`editor.js`
`paintHead` calls `caps.at`), three in view; the recorder leaves the Script panel shut while they show (`capsOn`);
Settings, Preview has their switch (`ed.livecap`). Its names are `ed-livecap`: `#ed-caps` is the export's own
Captions on/off and was left as it was. The record: purify-ads `tools/ssm-local/README.md`, "Live captions".

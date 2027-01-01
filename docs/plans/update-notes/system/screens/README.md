# The system, for Ven

One set of rules for all 22 looks, shown on three screens. A yes here is a yes to the system. Each page still gets its own yes later.

| What changes | Why |
|---|---|
| **Every look is eleven colors, each with one job** (the page, a card, words, the full button and so on). Every screen takes its colors from there | No screen can be forgotten. Nothing stays black or cream in the wrong look |
| **A drawing wears the look's own colors.** In Light and the Garden looks the picture comes out of the page. Same files | The black block is gone, and the names stay easy to read |
| **The flowers and the garland stand at the end of each page, whole** | The shadow at the foot was there so your words could pass under them. Now no word lies under a flower |
| **One card, one row, one full button, one quiet button** | The app has 55 kinds of card and 39 of button today |
| **Every title in DM Sans.** Lora stays for what is read: Scripture, prayers, lives | Your own rule, kept everywhere |
| **Chosen is always the same:** filled, with a check. No glow | One look at a screen says what is on |

**What stays:** Today's first screen in Dark, Discover's wide pictures, the bottom bar and its five icons, the prayer's own screen in black. 2026 Christmas keeps its snow, its green and its red. Icons and paintings are never tinted.

**What you give up:** the flowers no longer stand on every screen, only at a page's end, at a chapter's head and in the look's tile. The paper of Roses goes from cream to a pale rose, since you want no cream.

## The pictures

Each at your phone's size, from the app itself, in Dark, Light and Roses.

| | |
|---|---|
| Today | `today.webp` |
| Discover | `discover.webp` |
| Settings, Reading mode | `reading-mode.webp` |
| Where the flowers and the garland stand | `todays-end.webp` |

For the slider on your page each has its before and its after apart: `slider/`.

**Apart from the system: are Discover's pictures too dark?** (N26) `discover-lighter.webp`. The recommendation: keep the drawings and lift their light. The same files, so no weight, and the black stays black.

## For the chats

`system.patch` is the drawing as code, on `dbd43f471`. To open it: `git worktree add ../sys dbd43f471`, `npm ci` and `git apply` there, then `node scripts/gate/export.mjs --platform android --allow-dirty`; the same without the patch is the "before" (`APP_TREE` and `APP_OUT` tell the tools where each one stands, `../checks/lib.mjs`). `flowers.mjs` and `fir.mjs` cut the plates again. The pictures: `../checks/pairs.mjs` and `../checks/pairs-sheet.mjs`; N26's: `../checks/lifted.mjs`. What was checked: `../README.md`.

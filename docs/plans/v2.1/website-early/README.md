# 2.1's website, early

**Where it stands: built, and being checked. Not ready to push yet** (06:55 UTC, December 26). Ven asked for it in the Overseer's chat: "can we make all the desktop changes live?" The website of 2.1 goes up as one commit in place of the one planned for December 29, and tells nothing of 2.1 before January 1. The Overseer pushes it at his typed "put it live". No migration. **The way back is `7d9bcae92`.**

## The tree, and how to make it again

`370bc8ea48b76caf2be20f656cf5cca708b0566d`, one commit on `main` at `7d9bcae92`. It is the branch at `0a87325e9` (Updates' word that its list is in) with five later commits, less the three patches of this folder. Made again from nothing on December 26, it is the same tree:

```
git fetch origin ccr-07896cf2-bo0afd main
W=$PWD/docs/plans/v2.1/website-early
git worktree add --detach ../early 0a87325e9 && cd ../early
git cherry-pick -n 0c92ecea3 c10175856 2bd4a64aa 01b4c2414 6a52929df
for p in keep-plus privacy-and-seen two-prayers; do git apply -R --index $W/$p.patch; done
git write-tree                                    # 370bc8ea48b76caf2be20f656cf5cca708b0566d
git commit-tree $(git write-tree) -p 7d9bcae92 -F $W/message.txt
```

| Commit | What it adds to `0a87325e9` |
|---|---|
| `0c92ecea3` | The footer's five places, at his yes of 05:54 UTC |
| `c10175856` | The footer's last line says 2.0 until January 1. It said 2.1 on every page |
| `2bd4a64aa` | Until January 1 What's New and the bell say 2.0's line in every language, not in English alone |
| `01b4c2414` | The calendar is never empty for a reader far from New York, and /pricing keeps "Sign in" when the shop does not answer |
| `6a52929df` | The test that the calendar's mend left red |

## Held back: each waits for his own typed yes

Each patch **puts its part back** in one step, on this tree or on `main` after it, alone or with the others, in any order: `git apply --index docs/plans/v2.1/website-early/<name>.patch`. All three together give back the branch's own files.

| Patch | What it is | When it is out |
|---|---|---|
| `two-prayers.patch` | The prayers after Communion and for the departed, with their rows in the prayer book, in search and in 2.1's own notes | Their two addresses answer "not found", as on today's site |
| `privacy-and-seen.patch` | The privacy page's new sentence, and the account's memory of which new things a reader has seen | Each device remembers for itself. **`startSeenSync` is not taken out alone:** a signed-in reader would then get no marks, no light on the bell and no tour on January 1. The patch puts `deviceAlone()` in its place |
| `keep-plus.patch` | Keep Plus: the pop-up, the plan screen's button, and the free week's plans on /pricing | A reader whose free week ends cannot buy before it does, as today |

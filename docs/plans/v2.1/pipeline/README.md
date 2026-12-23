# The pipeline, in the admin: the first version

His word, 2026-12-23: "can you build that first prototype of our pipeline system just to get it all ready? The visualizer for the pipeline. So, and also the checklist board, right? Every single thing that gets done goes in. This screen, we should be able to also see the releases, right? What's planned for the future. So I think this section would go also in our admin panel ... our admin panel right now has two sections. There's the operations and then there's the owner. I think we could revamp the names, right?"

**Drawn, for his yes. Not in his admin yet.** `app/admin/next-preview?page=pipeline`, from the admin's own parts, with the real jobs (`phone.jpg`, `computer.jpg`). `checkMock` passes on six states at phone size, with no sideways scroll and no page error. He was also sent it as one file to tap through.

## What it is

One list, `data/work/board.json`, seen three ways:

- **Now:** the seven steps on one line, each with how many jobs stand at it. A bright ring means something there waits on him. The page opens on what needs him; a step tapped shows its jobs, and a job opened shows its own checklist.
- **Checklist:** everything to do, and everything done with its day.
- **Roadmap:** the update that is out, the next one with what is left, the ones proposed, and what has no update yet.

**The new names.** Operations and Owner become three places named for what he does in each: **Run** (Home, Messages, Readers, Community, Shop, Money), **Build** (Pipeline, Releases, Services) and **Grow** (Traffic, Email, Strategy). They are the twelve sections of `../admin-sections.md`; the Pipeline takes the place of Content. The SSM board stays apart under them.

## Why it looks as it does

| The choice | Why | What it does for him |
|---|---|---|
| Opens on what needs him | He is the step most jobs wait at | The next thing to do is read first |
| A line of seven circles | A job moves one way, so the picture is a line and not a table | Where work piles up shows in one glance |
| A job stands at its true step, even when it waits on him | The first drawing put every waiting job at Your yes, and so called chants made that are not | The board never says a thing is done when it is not |
| Three places, by verb | "Operations" and "Owner" say who, not what | He picks by what he came to do |
| Each place lists its pages in the menu | A name alone has to be learned | He finds a page without opening three |
| Rows and hairlines, no cards, no colour | The admin's calm rules | It reads like the rest of the panel |
| One pass of light along the line as it opens | It shows the direction of travel, once | Then it is still; the panel's Motion control turns it off |

## How it stays true

Each chat moves its job in the same commit as the work. `lib/work/__tests__/board.test.ts` refuses a job with no day, a job in an update the roadmap does not name, a live job that still asks him for something, and any address, handle or sum of money, since the repository is public.

## Next, at his yes

1. The page goes into the admin, reading the list from the branch, so the board moves when a chat pushes and needs no website update.
2. The three names replace Operations and Owner; the old addresses keep working.
3. Strategy's roadmap and `data/release/roadmap.json` retire, since this holds them. Content's "Asked for next" feeds the Inbox.
4. After that: adding a job from his phone, which needs a table of its own and his yes to its SQL.

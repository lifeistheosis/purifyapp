# Making a post, liking, answering (note 45)

His words, December 29: "and a better community system. (i.e making post, liking, commenting, emoji reactions to a post, etc)". "Goes with Note N44. That one is the look and speed, and this one is how Community works." "The 'etc' leaves room for more."

With them, five finds of the check of Android 130 (`../../test-builds/check-130.md`): Back leaves the page under an open menu; an edit that was left is gone; an answer that was not sent is not said, or is thrown away; a like does nothing and says nothing while signed out; the three kinds are cut with larger letters.

## The way it goes, one and no variants

**Making a post**
1. The picture, the bar that folds and the foot go. The page is the writer's face and name with who will read it under them, and the words. So the words have the room over the keys, and who reads it stands where it is read first.
2. The three kinds are the one choice of the design, in fewer columns where larger letters need them.
3. Share a line: the line as the card it becomes, the words about it, and the lines gathered as rows with a tick.
4. **A post stands in the feed the moment it is sent.** The words never leave the page before the server has them; then the page goes down and the post is there, at its place, and comes in as a small moment of its own. A kind that the list does not show takes the reader to All.
5. **Words that were begun are never lost**: a post, an edit and an answer wait a week on the phone, under whose they are. The field in the feed shows the first of them in place of its question.

**Liking**: as quick as it is. The number turns as it changes. Signed out, a like and the candle say "Sign in to react", with the way there.

**Answering**: an answer that was not sent says so, also while the others are still on their way, and it is there again after the page was left.

**Back** on an Android closes an open menu, or the candle's tray, and then the page.

**Emoji reactions**: new, and they need a place in the database. Their face is built and is off. A tap is a like as it is today; held, the thumb opens a small row of faces in the candle's own manner. One for each reader and post, and each counts as a like, so the apps readers have go on working. The SQL waits in this folder for his typed yes.

## His note, line by line

| His words | Done |
|---|---|
| "a better community system" | **Yes, in the app.** What is written is sent, shown, kept and refused in plain sight: the parts below |
| "making post" | **Yes.** A page of its own with the words first. The post stands in the feed the moment it is sent. What was begun waits a week. What was refused says why, over the words, and keeps them |
| "liking" | **Yes.** At the tap, as before; the number turns now. Signed out it says what it takes, with the way there |
| "commenting" | **Yes.** An answer that did not go says "Not sent" with Try again and Discard, also while the others are still on their way, and is there again after the page, or the app, was left. What is being written waits too |
| "emoji reactions to a post" | **Not in this push.** Their face comes next, built and off: a reaction needs its own place in the database, and that is his typed yes |
| "The 'etc' leaves room for more." | Changing one's own post: a change that was left is kept, and says so. Back closes a menu first |
| "Today ... posts have a like count, a candle button and replies." | They stay, in the same row. The candle still shows no figure, by his rule |

## The five finds of Android 130

| | Find | Now |
|---|---|---|
| 1 | Back left the page with a post's or a reply's menu, or the candle's tray, open over it | It closes what is open, and goes no further (`components/community/BackCloses.tsx`) |
| 2 | A change closed with the X was gone, and nothing asked | It is kept and says so, and is there when the post is opened to be changed again, with Discard (`write/EditPost.tsx`) |
| 3 | An answer that was not sent left without a word, or was thrown away with its page | It stands in the thread as "Not sent", from before the thread has loaded until it is sent or given up (`lib/community/leftWords.ts`) |
| 4 | Signed out, a like and the candle did nothing and said nothing | "Sign in to react", with Sign in, and back to the same post after |
| 5 | In Arabic a shared English verse was set from the right | Mended before this page (`6911a9be4d`) |

And one found here: **Community opened from outside the app** (a notification, a link) drew itself twice, because a post's address gave the page's frame one piece more than the first screen of the app has. It was in the test builds since the new feed (N44). Mended in `components/nav/RouteTransition.tsx`, held by `lib/ui/__tests__/routeMark.test.ts`.

## Each choice, and why

| What | Why |
|---|---|
| A page over the feed, and not a page of the app | The feed stays as it is under it. So the post can be seen arriving where the reader left, and closing costs nothing |
| The name of the page is gone from its bar | The three kinds say what it is. The bar holds the way out and Post, which the keyboard never covers |
| Who will read it, under the writer's own name | It is the one thing to know before writing. It stood at the foot, under the keyboard |
| Title and words on the page's own ground, without boxes | His choice of December 6: "No box at all" |
| A shared line stands as the card it will be | What is sent is where the line is from, never its words. So the reader sees exactly what the others will |
| Nothing asks "Discard?" | Nothing is lost, so there is nothing to ask. One line says that it waits |
| The words leave the phone once, and stay on the page until the website has them | A post that failed after its page had gone was the old fault in another dress |

## How it is proved

- `checks/walk.mjs`: a finger at his phone's size on the app's own export, 83 steps in 14 parts: a post with the keyboard up, on Android's and on the iPhone's; kept through a close and through the app being closed; a question; a line; refused four ways; left while it is on its way; a change; an answer on a dead line; signed out; Back. `WORN=1/3` holds each state to the design's checker in a third of the 22 looks.
- `lib/community/__tests__/`: `compose`, `leftWords`, `newPost`, `taps`, and the thread's own.
- `scripts/export-walk.mjs`, section 47.

## What is not in it

- **The faces of the emoji reactions**, which come next, off.
- **A picture in a post**, or a poll: nobody asked for one, and a picture needs a moderator before it is seen.
- Nothing in the database, no address of the server and no answer of it has changed. The apps in readers' hands see no difference.

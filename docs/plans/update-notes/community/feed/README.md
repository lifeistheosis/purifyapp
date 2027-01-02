# Talk together, and one post on a page of its own (N44)

His note, December 29: **"full community section revamp. a cleaner, less laggy, minimal design"**. Built on January 2 by his word of that day ("everything into the build"). How it is measured: `../lag/README.md`. How it is proved: `checks/`, beside this file.

## What a reader sees

**The feed.** The page's name, the two halves, one field ("Start a discussion…"), one row of chips, then one group with Purify's own rows (the saint of the day, the announcements), then the readers' posts, each a flat card: a face, a name, the day, the words, and three marks.

**A post** has a page of its own. Its card opens into it, the face goes along, and Back folds it again with the feed exactly where it was. On it: the post whole, its replies on the page's own ground, and one field to answer in, held at the foot from the first frame.

## Each choice, and why

| What | Why |
|---|---|
| Each post is a card with air round it, its whole ground opening it | In Android 123 every post was a block between two lines, with its replies, its field and its menus inside it. Now the eye meets one person at a time, and the finger needs no small target |
| A post and its replies are a page of their own | It is what made the old feed long and slow: fifty posts that could each unfold a thread, a field and five dialogs. Nothing in the feed grows or moves any more, so nothing jumps under the thumb |
| A long post ends after six whole lines with "Read more", which is its page | One long post no longer fills two screens. A line is never cut through the middle |
| The saint of the day and the announcements are rows of one group | They were posts that filled the first screen between them, and a reader scrolled past them to find the first person talking. His word of December 5 holds ("should look unique and distinct from everyone else's messages"): they look like nothing else in the feed |
| One row of chips: All, Ask a Priest, Discussion, Following, Scripture, the Fathers, Prayer | There were two controls for one thing: tabs with a line under them, and a button with three lines that hid the rest. A tap on the chosen chip gives All back |
| The field to answer stands at the foot of the screen, over the tab bar and on the keyboard | It stood at the end of the thread, so a reader scrolled for it, and the page jumped as the keyboard came |
| A face stands whole the moment it is there | Faces faded in for a third of a second. Under a fast thumb that is a face half there: 10 of 158 pictures in the measure |
| What fails is said in one line over the foot of the screen | Each card had a red line of its own that made it taller |
| Two dialogs for the whole screen in place of five for each post | 250 pieces that stood in the page and did nothing |
| No blur, no glow, no gradient, no shadow on a card | The one design. And the blur alone cost a phone its frames |
| Answered by clergy: said in words on the card, and on the question's page what clergy answered stands first, in a card | The seal alone did not say what it was |
| The bell, the switch and the halves stay where they were | They are right, and readers know them |

## His note, line by line

| His words | Done |
|---|---|
| "full community section revamp" | **Talk together: yes**, the feed, one post, answering, changing and deleting, the filters, the quiet states, a group's thread, the moderators' row. **Pray together** is the next page (N46), **writing a post** the one after (N45), a reader's profile is with its own chat (N41) |
| "a cleaner … minimal design" | Yes. On the first screen of Android 123: two controls for the filters, the saint's post and an announcement, and no reader's post at all. Now: one row of chips, Purify's two rows in one group, and two readers' posts |
| "less laggy" | Yes, measured with the processor slowed: the table below |
| Seen on his picture: the wreath round a small face is cut flat at the top | It is open at its top on purpose, as a real laurel is, and it reads as cut. Whether it closes is decided with the profiles (N41), and the feed draws whatever they draw |
| Seen on his picture: tabs with a filter button | One row of chips |
| Seen on his picture: a Today's Saint post, then a pinned announcement | Two rows of one group |

## "Less laggy", in numbers

The same things done by a finger in two exports, turn about, the processor six times slower and every answer of the server 200 ms late; the middle of five rounds (`checks/speed.mjs`, January 2, 04:18 UTC). "There" is from the finger to the thing on the glass; "stood still" is the longest the screen stood with nothing new on it.

| What a finger does | There: Android 123 | There: now | Stood still |
|---|---|---|---|
| Opens Community from Discover (to its first post) | 934 ms | **779** | 248 > 180 |
| Opens a post with its replies | 1084 | **626** | 256 > 282 |
| Goes back to the feed | 365 | **281** | 113 > 157 |
| Ask a Priest | 212 | **176** | 95 > 70 |
| Back to All | 219 | **184** | 124 > 100 |
| Types a letter of an answer | 64 | **40** | 88 > 56 |
| A like | 102 | 101 | 59 > 48 |

Scrolled through fifty posts (`scripts/slow-phone.mjs`, the same slowness, the middle of four): **2 frames lost of 258**, where Android 123 loses 8 of 262; the page's own thread misses 42 of 263 against 63 of 266.

Opened after twelve quiet seconds in the app, as most readers open it: the page is in after 368 ms (366 in Android 123), its first post after **721** (1007). In the first seconds after a cold start, before its code is readied, the page itself comes in later than it did (703 against 444 in the worst of the measures, on a phone six times slower) and the first post still sooner.

**Where it comes from.** Nothing in a card unfolds, and the two dialogs stand once for the whole page. The first eight posts are drawn at once and the rest in idle moments; a post out of sight holds its room and is not laid out. All is put aside while a reader is at Ask a Priest, and not thrown away. A card is told only what is its own, so a like draws one card again and not fifty.

**The posts are asked for at the tap.** The page used to ask the server once it had been drawn, so a reader waited for the drawing and then for the answer. Now a tapped link asks at once (`lib/nav/askAhead.ts`, `lib/community/feedAsk.ts`), and in the apps the page's code is readied in the quiet after the start with the other main pages (`lib/nav/readyAhead.ts`). On a quick phone with a 250 ms server the first post is there after 0.31 s, 0.39 in Android 123.

**Tried, and taken out:** holding the page back until its posts are there, so that it comes in full. On a quick phone it then came in at 0.33 s and rested at 0.72, against 0.07 and 0.45 without. A tap is answered at once.

## What is not in it

- **Emoji reactions** want a place in the database, so his typed yes. Room is left for them in the row under a post. They come with N45, built and off.
- **The last posts kept on the phone**, so the feed is there at once when the app is opened: `../lag/step-7.patch` is ready, and waits for his yes to one line on the privacy page.
- Nothing in the database, no address of the server and no answer of it has changed. The apps in readers' hands see no difference.

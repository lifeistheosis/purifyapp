# Suggestions, round 11: Community (2026-12-19)

His ask: "next section, Community". Read on https://purifyapp.net/community at 390 px, signed out, as a new reader sees it, scrolled to the end of what loads. No still in the repository: the page is readers' own posts and names (this chat's rule). He was shown it in the chat.

## What is there now

- 49 posts load. **25 of them, about half, have no reply at all**, among them questions asked 1 to 11 days ago (a reader asking for help with a hard week, a newcomer asking how to come to the Church, a request for a saint already added on the website on December 13), two of them under Ask a Priest.
- A second reader asked about the prayer rope today, after the one he tagged on December 10.
- Every post and reply has Like, **Dislike**, and the Amen / Praying / Glory to God reaction.
- Already on the branch, not yet live: Ask a Priest shows only while a verified priest has answered in the last 30 days (`lib/community/clergyActive.ts`, the fifty, 32). Nothing to suggest there.

Ranked:

## 1. No question left without an answer

- **Now:** half the posts wait with no reply, some for over a week. A newcomer who asked and heard nothing may not ask again, and a new reader scrolling sees a room where nobody answers.
- **Change, two parts:**
  - **A queue for him in the admin:** "Waiting for an answer", the posts older than a day with no reply, oldest first, on the admin's Home beside the other things that need him (`lib/admin/attention.ts`), each one tap from its post.
  - **Answered as Purify:** he, or anyone he names, replies from the Purify account (it already posts the day's saint), with the page of the app that answers it where there is one (the saint's page, a Theology study, Learn to pray). Questions of doctrine and of a person's soul get the plain line that a priest is the one to ask, and the reader's own parish, never our own ruling (`docs/editorial-standards.md`).
- **Why:** the Community is where readers come back to talk; an answered question is the strongest reason to come back, and the trust of the whole app is read from it.
- Small to medium · easy · safe. The answers themselves are his, or his helpers'; this chat never writes to readers.

## 2. Take Dislike off

- **Now:** a reader's prayer request, a question or a testimony can be given a thumbs down. On a request for help, or a newcomer's first question, a Dislike reads as a rebuke from the room.
- **Change:** Like and the Amen / Praying / Glory to God reaction stay; Dislike goes from posts and replies. Reports to him for what is wrong (the ··· menu's Report) stay as they are.
- **Why:** a prayer community answers with "Amen", not with a score; it is the calmer, more trusted room the brand means, and it takes one control off every post.
- Small · easy · some risk: dislikes already given leave the count shown (nothing is deleted, `lib/community/reactions.ts` keeps the rows), and a reader who used it to signal "wrong" uses Report instead.

## 3. The prayer rope, asked for again

- **Now:** two readers in a month have asked (November 20 and today) for the digital prayer rope back (the post he tagged, and one today). He took it down on 2026-10-10; round 1, item 4 (his yes) points readers to the shop's ropes and the Jesus Prayer guide instead.
- **Change:** his call only, written here so it is seen: whether a simple counter comes back (count the prayers on a rope's knots, nothing kept but the day's count), or the answer stays the real rope and the guide. If it comes back, a design for his yes first.
- **Why:** it is the one feature readers have asked for by name twice.
- Small (a counter) · easy · safe either way.

## His answers

**2026-12-19, relayed by the overseer:** "yes to the answer queue and removing Dislike". Item 1 sent to the Admin chat, item 2 to the Updates chat. Item 3, the prayer rope, not taken up.

**Item 2, the Updates chat (2026-12-19):** already built on the branch, for 2.1, since 2026-12-14 (the fifty, 33, his yes that day, `eae28cda0`; `lib/community/__tests__/noDislike.test.ts`): no Dislike on a post or a reply, Report in the ··· menu, the server still taking a dislike from the 1.9 and 2.0 apps. The website still had it, since that batch never went to main. The website's change (its one file and its test) waits ready for the round's one push: `keep/round-next`, `dec2c04ff`, on main `4aa78b589`.

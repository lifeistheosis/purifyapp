# Safety before posting grows (N58)

January 1, 2027. First step: found out and tried, nothing built. Tried as a reader, as the one who is reported and as a moderator, on a house of made-up people (`docs/plans/v2.1/desktop/made-up-house/`), with the website's code of today and the app's own export.

## In one look

- **Most of it stands.** Report, Block and Mute work. Enough reports hide a post until somebody looks. Spam, and links from new accounts, wait. Listed words are masked. A moderator can take down, put back what was hidden, and clear a profile, from the phone. All of it is logged, and the writer of a post or a reply is told why.
- **Two things are missing that the stores ask for by name:** a way to stop a person who goes on, and Report on a review in the shop.
- **And one that decides the rest:** when a reader reports something, nobody is told. It waits until somebody opens the page.
- **The one way: three rounds** (part 4). The first changes only the server and the moderators' pages, so it also protects the phones already out, and it comes before posting grows.
- **Needs Ven, one at a time:** his yes on the SQL for two small tables, and his yes on a few lines of the Terms.

![What a reader sees signed out, a post's menu, and the moderators' page on a phone](today.webp)

*Left: signed out, a post has no Report. Middle: the menu of a post. Right: the moderators' page. The two cards are one profile, reported twice, and say "(no text)". The third shows only the post's title: its words are not there.*

## 1. What is there today

| Where a reader writes | Report | Block, Mute | A moderator can |
|---|---|---|---|
| A post | In its menu | In its menu | Take down, put back what was hidden, decide on masked words |
| A reply | In its menu | One step away, on the writer's sheet | The same |
| A profile: name, picture, banner, a few lines | On the sheet | On the sheet | Clear it, give a plain handle |
| A recipe and its reviews | On each | From the writer's posts only | In the team's panel |
| A journal page shared by link | On the page | No | In the team's panel |
| **A review of a piece, or of a store** | **None** | No | In the team's panel |
| A prayer campaign and its words (open to the team only, today) | With reasons to choose | As a post | Read before it is public, then as a post |

What also stands: a new account writes less an hour and its links wait; the same words sent by several accounts wait; words of danger are held for a person; a reader undoes a block or a mute under Security.

## 2. Held against the stores' own pages

Read on January 1, 2027.

**Apple**, [App Review Guidelines, 1.2](https://developer.apple.com/app-store/review/guidelines/) (last changed October 16, 2026). Where an app is turned down, Apple's reviewers write it out further. [A letter of November 2025](https://developer.apple.com/forums/thread/807358), as its developer gives it in Apple's forum, lists five things.

| Asked | Here | What closes it |
|---|---|---|
| "A method for filtering objectionable material from being posted to the app" | Yes, for words. No picture is checked | 4 and 10 below |
| "A mechanism to report offensive content and timely responses to concerns" | Report: yes, but for the shop's reviews. Timely: nobody is told | 2 and 6 |
| "The ability to block abusive users from the service" | One reader can block another. The team cannot stop a person | 1 |
| "Published contact information" | Yes: Support, and support@purifyapp.net in the Terms | |
| The letter: "act on objectionable content reports within 24 hours by removing the content and ejecting the user who provided the offending content" | Removing: yes. In 24 hours: by luck. Ejecting: no | 1 and 2 |
| The letter: terms that "make it clear that there is no tolerance for objectionable content or abusive users" | The Terms say what we may remove, and that an account may be limited or closed. They do not say what is not allowed | 9 |

**Google**, [User Generated Content](https://support.google.com/googleplay/android-developer/answer/9876937) and [its help page](https://support.google.com/googleplay/android-developer/answer/12923286).

| Asked | Here | What closes it |
|---|---|---|
| Accepting the terms "before users can create or upload UGC" | Yes, at sign-up, and it is kept | |
| Terms that define "objectionable content and behaviors" and forbid them | Partly, as above | 9 |
| Report for content and for users; action "in a timely manner" | As above | 1, 2 and 6 |
| "User reviews on eCommerce apps" count as such content | No Report there | 6 |
| Report and Block apart, each with a clear name | Yes | |

Google's [Child Safety Standards](https://support.google.com/googleplay/android-developer/answer/14747720) bind apps listed under Social or Dating. Purify is listed under Books & Reference. **It should stay there.**

**Beside the stores, for the lawyer who reads the Terms.** The European Union's [Digital Services Act](http://publications.europa.eu/resource/celex/32022R2065), Articles 14, 16 and 17, speaks to every service that keeps what people write, and its exception for small companies (Article 19) is written for another section. In short: the terms say how moderation works, anyone can report, also without an account, and a person whose words or account are limited is told why. The first two are 9 and 8 below; the third stands today for what is taken down. I am no lawyer: this is a question for one, not an answer.

## 3. What is missing, the most serious first

1. **A way to stop a person.** A moderator can take down what was written, and nothing more. *Build:* "Close to writing" for a day, a week or for good, on the moderator's card and in the team's panel. Every address that shows words or pictures to others asks one function first; orders, Support and reading go on as before. The person reads why, until when, and where to write if it is a mistake. It is logged and can be lifted. *Size:* medium. *Needs:* one table (who, until when, why, by whom, when lifted).
2. **Somebody is told at once.** *Build:* one notice to Ven's phone and to the moderators' phones for each thing reported or held, never one for each report, with no reader's words in it (`lib/admin/ownerAlert.ts` sends such notices for sales today). The morning brief says how many wait and since when. *Size:* small.
3. **The moderator sees the whole thing, once.** *Build:* one card for one thing, with the number of reports and their reasons; title and words; the picture and the banner; how many of this writer's posts were taken down lately; a way to the place; a reason to choose before anything is taken down; and ten seconds to take it back, as the team's panel has. Somebody whose profile is cleared is told why, as a post's writer is today. The panel groups them already (`lib/admin/communityQueue.ts`): both places should read from there. *Mend on the way:* for a profile reported only for its picture, the panel says "Nothing written on it." and offers no way to clear it. *Size:* medium.
4. **One list of words, asked everywhere.** *Build:* one function for every place where one reader's words reach another, masking and never refusing. A test walks the addresses, so that a new one cannot forget it. *Size:* small to medium.
5. **What is taken down is gone at the next look,** for everyone. *Build:* the feed's memory on the server is dropped by a removal, a hold and a restore, as a new post drops it today (`lib/community/feedMemo.ts`). *Size:* small.
6. **Report on every review in the shop.** *Size:* small. *Needs:* one table, as the recipes have one. Google names shop reviews, and our own notes for Apple name the gap (`docs/plans/v2.1/review-notes.md`).
7. **A reason with each report, and Block on a reply.** Today a report is one tap and says nothing, so the moderator guesses. *Build:* one small sheet with five or six reasons, the same everywhere; the prayer campaigns have one to begin from (`CampaignReportSheet.tsx`). "Pretends to be clergy" is one of them (N43). Block then works both ways. *Size:* medium.
8. **Report for somebody without an account.** *Build:* the same word in the same place opens a letter to Support with the post's address in it. It is read, and it counts for nothing in the hiding, so it cannot be misused. *Size:* small.
9. **The house rules, in plain words.** One short page: what is not allowed, what happens then, who looks. And the same list in the Terms. *Size:* small. *Needs:* his yes, and the lawyer's eye, for it is legal text.
10. **Pictures.** Readers add three kinds that others see: a profile's picture, its banner, and a photo of a dish. *Build:* the check that stands ready for prayer campaigns (`lib/campaigns/pictureCheck.ts`) asked for these three; and after a picture was cleared once, that account's next one waits for a person. *Size:* medium. *Needs:* his steps P1 to P3 (`docs/1.9-build/OWNER-STEPS.md`).

## 4. The one way

| Round | What | When |
|---|---|---|
| **1** | 1 to 5: the server and the moderators' pages | Before reactions, comments or anything else that makes posting grow (N45). It goes live with a push of the website and helps the phones already out |
| **2** | 6 to 9: in the app | With Community's new look (N44, N45), each shown to Ven first. 6 and 9 should be in the 2.1 that goes to the stores |
| **3** | 10: pictures | Before any new place for pictures |

**Why this way.** The app's own limits catch a machine. They do not catch one unkind person with patience, and that is who hurts a small community. Round 1's first two items are the answer to that person: somebody knows within minutes, and can end it.

**The risk.** A person closed by mistake: so it is told, dated, lifted with one tap, and "for good" is the team's alone. Too many notices: so one for each thing, and none at night but for words of danger. And a tool is only as quick as whoever holds it: **Ven should not be the only one.** One more trusted moderator, in another time zone if possible, is worth as much as any tool here.

**How it is proved.** `check.mjs` beside this page asks a made-up house for round 1's reports, one by one, and says "yes" or "not yet". The rest of its lines are with the Overseer.

## 5. What was tried, and what was not

**Tried:** each of Report, Block and Mute from the app's own addresses, as the one who uses it, as the one it is used on, and as everyone else; enough reports to hide a post; each of the moderator's buttons; the same writer over several hours; a new account's link; a listed word, place by place; a profile cleared and filled again; what somebody outside a circle can reach. The screens above, in the app's export at his phone's size.

**Not tried:** the team's panel through its own page (it asks for a sign-in code; its list was run on made-up rows); anything on a real phone; the check on pictures, which is switched off; whether a notice truly arrives on a phone. How many reports there are or how long they wait today is not written here and was not looked at.

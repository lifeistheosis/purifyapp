# What Apple's reviewers are told: 2.1

Each line of the block is held against `af89e2bbc`, and against the file of iPhone build 43 itself, on December 29, 2026.

## 1. The block

App Store Connect, **App Review Information**, **Notes**. Copy what stands between the two lines, then fill in its last line.

---

Purify is an Eastern Orthodox library and prayer companion: Scripture with the Church Fathers' commentary, the lives of the saints, the Church's calendar and fasts, the prayers and the Hours, and the councils. The library is free, needs no account, and its texts open offline.

NEW IN 2.1
Your Church: chosen in Settings from twenty-four, it sets the order of each day's Epistle and Gospel. A prayer rope (Purify Plus shows it up close). Prayers and the Hours in modern English, if chosen. Thirty saints, eleven readings, two histories, the canon of Scripture, prayers after Communion and for the departed. The Old Testament beside its Greek or Hebrew. A prayer opens on a screen of its own. Today, Discover, the Bible, the Calendar, chants and the store redrawn. The bell is one list by day. An invitation to send a friend, in Find a parish.

NOT SEEN AT ONCE
- A new reader meets one of two introductions, drawn once by each phone: a welcome with questions, or a short prayer, then three questions. Both offer an account, and both can be skipped. Installing again draws anew.
- What's new (Settings) tells of 2.1 now. Its tour, the light on the bell and the small red numbers on what is new begin on January 1, 2027, by the phone's own date, for readers who had Purify before. They only point at what is already there. To see them, set the date to January 2, 2027.
- Prayer campaigns (asking others to pray for someone) are in this build but not open: our server opens them to our own team only. Pictures on them are not in this build.

PURIFY PLUS AND PURIFY PRO (in-app purchase)
Two optional auto-renewable subscriptions: Plus (monthly, or yearly with a free week on a first subscription) and Pro (monthly or yearly). Please sign in first, since a plan follows the account. Then tap Plus at the top of Today; See all plans shows Pro. Restore purchases, the Terms and the Privacy Policy stand under the plans. Pro also brings the EIKON Box: physical goods (an icon, a prayer rope, incense), posted each month to a United States address.

SIGN-IN
An account is needed only for a plan, for sync, and to write in Community. The shop takes an order without one. A demo account is in Sign-In Information. Readers sign in with Apple, Google or email, and agree to the Terms and the Privacy Policy there.

USER-GENERATED CONTENT (Guideline 1.2)
Only signed-in readers write.
- Community: posts and replies. One that reads as spam, or a new account's with a link, waits for a moderator. A word filter masks objectionable words and tells a moderator. Each has Report; enough reports hide it until a moderator looks. A reader can block another, and no longer sees their posts and replies.
- Profiles: a name, pictures and a few lines, with Report and Block. A moderator can clear them.
- A journal page a reader shares by link, with Report.
- Reviews in the shop, by buyers only.
Moderators remove what breaks the rules; the writer of a post, reply or shared page is told why. Contact: support@purifyapp.net.

ACCOUNT DELETION
You, Settings, Delete account (under Data). An order's record stays, without the account.

PERMISSIONS
The camera only if a reader takes a photo for their profile or to put behind a verse; saving to the photo library only when they save a picture they made; notifications only after a yes in the app. No location, contacts, microphone, health or tracking.

Tested on: [the phone and its system]

---

## 2. For him: what 2.1 asks of a store that 2.0 did not

**Nothing.** Read in both built files, Android 122 and iPhone 43, and in the code since `39cdaf15`: no new permission, foreground service, entitlement or usage text.
New on Android is one link that opens the app, `purifyapp.net/go/`: no form. New with the account is which new things a reader has seen: a kind `store-forms.md` already names.

## 3. Has an answer in store-forms.md changed since December 27?

**No.** Since then the privacy page has not changed (`components/legal/PrivacyText.tsx`), and the one new file for the database keeps nothing new (`supabase/migrations/20261227175606_saved_places.sql`: a bookmark reaches the account it always belonged to).
One doubt in it is gone: the iPhone build does sell Plus. Its key is in the file.

## His to weigh, before he pastes

1. **Prayer campaigns are in the build and closed.** Apple's rule 2.5.19 forbids a "dormant" feature. 2.0 had them the same way and was let through; what Apple was told then is not known here. I would name them, as the block does. The other way is to open them on the website first; then that line goes, and the words of part B in `docs/app-store-review-notes.md` come back.
2. **The iPhone's own question for the camera and the photos is not true.** It says "to attach to a prayer campaign or a post". The app uses them for a profile and for a picture behind a verse. 2.0 says the same. Only a new build can mend it (`ios/App/App/Info.plist`), so it should go into 44, if 44 is made.
3. **Reviews in the shop have no Report button.** Rule 1.2 asks for one on what readers write. The block says nothing untrue; if Apple asks, it is a small thing for the next build.
4. **The EIKON Box is a physical thing paid through Apple.** Rule 3.1.3(e) wants physical goods paid outside of it. Pro has been sold so since 1.8. Said plainly it may bring a question; kept quiet it would be worse.

## What went out of the old block, and why

- "An account is needed for the shop": an order goes through without one. A plan does need one, and the block did not say so.
- "You, then Purify Plus": that row is gone. The Plus button is the way.
- "A filter holds a post from a new account": only one with a link in it, or one that reads as spam.
- The camera "only for a profile photo": also for a picture behind a verse. Notifications were not named at all.
- "What's new opens on January 1": in the apps the page tells of 2.1 from the first day; the tour, the bell and the red numbers wait.
- How campaigns are moderated: no reader can open one.

**Seen in the iPhone file's own pages,** in Chromium with no network, on December 30 and on January 2: both introductions (six new phones of twelve met each), What's new, the red numbers, and the Plus sheet signed out. **Not seen:** anything on a real iPhone, a sign-in, or the plans with their prices. Those lines are from the code.

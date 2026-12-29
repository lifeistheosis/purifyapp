# The two privacy forms, for 2.1

Written on December 27, 2026, by 2.1's final-build chat. The answers are Edgar's. **What stands in both forms today was read on December 29** from the stores' own public pages: [Google's list](https://play.google.com/store/apps/datasafety?id=net.purifyapp.purify), [Apple's list](https://apps.apple.com/us/app/purify-orthodox-hub/id6798897857), under "App Privacy".

| | Today | Wanted | What to do |
|---|---|---|---|
| **Google** | 6 kinds: name, email address, user IDs, purchase history, app interactions, other user-generated content | 17 | From a file: "Google's form, from a file", below |
| **Apple** | 7 kinds, all linked and for App Functionality: name, email address, photos or videos, other user content, purchase history, user ID, device ID | 17 | By hand: **ten kinds more**, and one purpose more on the email address |

"Yes, new" in the tables below is measured against our old notes; **"has it"** marks what the store already shows.

Read against: our privacy page (`components/legal/PrivacyText.tsx`), what the code sends and keeps (`app/api/`, `supabase/migrations/`), and the stores' own words, read today: [Google, Data safety](https://support.google.com/googleplay/android-developer/answer/10787469), [Apple, App Privacy](https://developer.apple.com/app-store/app-privacy-details/). Neither reading is a lawyer's.

**In one line:** our old notes name two or three kinds of data. The app now sends more, because of Community, the shop, Plus and reminders. Three old answers are plainly wrong: "no location", "no photos", and "use of the app is not tied to a person".

## First: two sentences of our privacy page, true again

The forms must match the page. On December 27 two of its sentences were found not to be so, on the website and in the apps. The page's words stay as they are; the code was mended to keep them.

1. **The prayer rope: "Nothing new is recorded."** Since the rope came back (December 19 in the code, December 26 on the website), each rope prayed to its end was kept on the device, and sent to the account of a reader who was signed in. Nothing ever read it. Now nothing is kept, and a session begun since December 19 is sent nowhere (`lib/prayers/rope.ts`, `readRopeSessions` in `lib/prayers/storage.ts`). The few rows that reached accounts since are the Overseer's to bring to Edgar.
2. **The internet address: "Your IP itself is not stored."** The guard against floods wrote it into its own table for about an hour. Now it writes a scramble that only our server can make, and another one each day (`ipKey`, `lib/security/ratelimit.ts`).

Both are in 2.1's builds, and on the website since December 27, 16:54 UTC. **So the page is true in both places, and the forms can be filled in from it.**

## Google Play: "Data safety"

App content, Data safety. In Google's order. "Differs" is against `docs/launch/STORE-LISTINGS.md`.

### Collection and security

| Question | Answer | Why |
|---|---|---|
| Does the app collect or share any of these kinds of data? | **Yes** | Below |
| Is all of it encrypted on its way? | **Yes** | Everything goes over HTTPS |
| How can an account be made? | **Email and password; Google or Apple (OAuth)** | The sign-in page |
| Address where an account can be deleted | **https://purifyapp.net/account/data** | "Delete account" is there. **Differs:** not in our notes. The privacy page says /account |
| Can a reader ask for data to be deleted? | **Yes** | At once, in the app. Orders and support letters stay, without the account |
| Independent security review | **No** | None was made |

### Kinds of data

"Collected" is yes for each row here; "shared" is **no** for all: Supabase, Render, Stripe, Resend, RevenueCat and the lookup of a city work for us, which Google does not call sharing. What a reader posts in Community is public by their own act. "Kept only for a moment" (ephemeral) is **no** for all.

| Kind | Required or optional | Purposes to tick | Why | Differs |
|---|---|---|---|---|
| **Location: Approximate** | Required | Analytics | The city, worked out from the internet address at the start of a visit. Google says such a place must be named | **Yes, new** |
| **Name** | Optional | App functionality, Account management | The name on an account, an order, a gift | has it |
| **Email address** | Optional | App functionality, Account management, Developer communications, Advertising or marketing | Signing in, orders, the letter about a new version. Marketing only for the shop's list, which is off until turned on | has it: two purposes more |
| **User IDs** | Optional | App functionality, Account management | The account's number and the handle | has it |
| **Address** | Optional | App functionality | Where an order or the monthly box goes | **Yes, new** |
| **Phone number** | Optional | App functionality | Only in the form to sell in the shop | **Yes, new** |
| **Political or religious beliefs** | Optional | App functionality, Personalization, Analytics | A parish, a patron saint, a clergyman's Church and rank, the days prayed. The welcome's answers are counted without a name | **Yes, new** |
| **Purchase history** | Optional | App functionality, Account management | Plus, and orders | has it |
| **Other in-app messages** | Optional | App functionality | Letters to a store and to support | **Yes, new** |
| **Photos** | Optional | App functionality | A profile's picture and banner, a campaign's pictures. A photo put behind a verse never leaves the phone | **Yes, new** |
| **App interactions** | Required | Analytics, App functionality, Personalization | Pages opened, without a name. With an account: what new things were seen, the place in a book, the streak | has it, for Analytics alone: two purposes more |
| **In-app search history** | Required | Analytics | Only a search that found nothing: its words, without a name, for 90 days | **Yes, new** |
| **Other user-generated content** | Optional | App functionality | Posts, replies, campaigns, notes, the journal, the names prayed for | has it |
| **Other actions** | Optional | App functionality | Follows, reactions, a finished rule | **Yes, new** |
| **Crash logs** and **Diagnostics** | Required | Analytics, App functionality | What failed, the page, the app's version. No name, 14 days | **Yes, new** |
| **Device or other IDs** | Required | App functionality, Analytics, Fraud prevention and security | A phone's address for reminders, a cart's number, a visit's own number. To stop floods, a scramble of the internet address, never the address, for about an hour | **Yes, new** |

**Leave unticked:** precise location, race, sexual orientation, other personal info, card details (typed on Stripe's or Google's own page, never seen by us), credit score, other financial info, health and fitness, emails, SMS, videos, all audio, files, calendar, contacts, installed apps, web browsing, other performance data.

**His to weigh: health.** The app never asks for it, but a prayer campaign can be "For the sick", and its words may name an illness. I would leave it unticked: those are a reader's own words, named under user-generated content.

### Google's form, from a file

Google takes the whole form [from a file](https://support.google.com/googleplay/android-developer/answer/10787469), so Edgar need not tick 17 kinds by hand:

1. **He**: Play Console, App content, Data safety, **Export to CSV** (near the top right). The file goes into the Overseer's chat. It holds today's answers and nothing private.
2. **Us**: `node docs/plans/v2.1/store-forms/google.mjs <his file> <the filled one>`. It writes the table above into his own file, says each answer that changes, and names every question it does not know, which keeps the answer it has. The answers it writes are in `store-forms/google.json`.
3. **He**: the same page, **Import from CSV**, then every page of the form once with his own eyes, the preview at the end, **Submit**. The import writes over what stands there.

Tried on [Google's own sample](https://storage.googleapis.com/support-kms-prod/b5v9It2EgwrgyY1gPFVB3jPUypc5lL3oNg2G) (763 rows): all 17 kinds landed, each "collected", none "shared", none "ephemeral", and no other kind is ticked. The sample is older than the form of today and knows no question on accounts or on the address where one is deleted, so those two are looked at in his own file.

**Beside this form, on the same page:** Advertising ID: **No** (it is taken out of the app, `AndroidManifest.xml`). Ads: **No.**

## App Store Connect: "App Privacy"

**Does the app collect data? Yes. Is any of it used to track? No, for every row:** no ads, and nothing goes to a data broker or is joined to other companies' data.

In Apple's order. A kind that is tied to a person anywhere is "linked", even if most of it is not.

| Kind | Linked to the reader? | Purposes to tick | Why | Differs |
|---|---|---|---|---|
| **Name** | Yes | App Functionality | As above | has it |
| **Email Address** | Yes | App Functionality, Developer's Advertising or Marketing | Apple counts any letter with news as marketing, our own too | has it: one purpose more |
| **Phone Number** | Yes | App Functionality | The form to sell in the shop | **Yes, new** |
| **Physical Address** | Yes | App Functionality | Orders, the box | **Yes, new** |
| **Coarse Location** | **No** | Analytics | The city of a visit, never tied to an account | **Yes, new** |
| **Sensitive Info** | Yes | App Functionality, Product Personalization, Analytics | Apple names religious beliefs here | **Yes, new** |
| **Emails or Text Messages** | Yes | App Functionality | Letters to a store inside the app | **Yes, new** |
| **Photos or Videos** | Yes | App Functionality | Profile and campaign pictures | has it |
| **Customer Support** | Yes | App Functionality | Letters to support | **Yes, new** |
| **Other User Content** | Yes | App Functionality | Posts, campaigns, notes, the journal, names prayed for | has it |
| **Search History** | **No** | Analytics | Only searches that found nothing | **Yes, new** |
| **User ID** | Yes | App Functionality | The account's number, the handle | has it |
| **Device ID** | Yes | App Functionality | The phone's address for reminders, kept with the account | has it |
| **Purchase History** | Yes | App Functionality | Orders, and Plus | has it |
| **Product Interaction** | **Yes** | Analytics, App Functionality, Product Personalization | Our notes say "not linked". The account now remembers which new things were seen, and the place in a book | **Yes, new** |
| **Crash Data** and **Other Diagnostic Data** | **No** | App Functionality, Analytics | Error reports without a name, 14 days | **Yes, new** |

**Leave unticked:** other contact info, health, fitness, payment info (typed outside the app), credit info, other financial info, precise location, contacts, audio, gameplay, browsing history, advertising data, other usage data, performance data, surroundings, body, other data.

**Privacy policy:** https://purifyapp.net/privacy. **Privacy choices** (optional): https://purifyapp.net/account/data.

## Also out of date, beside the forms

- Apple's review notes in `STORE-LISTINGS.md` say "This build contains no in-app purchases". That is wrong: Plus and Pro are on sale in the App Store today, with their prices in our own description there. The words to paste are in `review-notes.md`, never those.
- `docs/launch/REVIEWER-PATH.md` says "NOT collected: location, photos". Do not paste it.

## Not certain

- The code was read, not watched: nobody recorded what a phone sends.
- What the stores' own parts inside the app send for themselves (RevenueCat, Google's notifications, the sign-in) is taken from what we use them for.
- **The report on the licensed Bibles (NKJV, NIV, NLT):** the page says their publisher is told of each reading. The address our app calls for it (`fums.api.bible/f3.js`, `components/bible/Fums.tsx`) answered "not found" (404) from here today. So nothing seems to be sent, and our licence asks for it. The publisher's own page says which address is right. For Updates, after the build.

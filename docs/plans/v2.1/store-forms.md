# The two privacy forms, for 2.1

Written on December 27, 2026, by 2.1's final-build chat. **Nobody here can see the forms themselves**, so what stands in them today is not known: open each one and compare. The answers are Edgar's.

Read against: our privacy page (`components/legal/PrivacyText.tsx`), what the code sends and keeps (`app/api/`, `supabase/migrations/`), and the stores' own words, read today: [Google, Data safety](https://support.google.com/googleplay/android-developer/answer/10787469), [Apple, App Privacy](https://developer.apple.com/app-store/app-privacy-details/). Neither reading is a lawyer's.

**In one line:** our old notes name two or three kinds of data. The app now sends more, because of Community, the shop, Plus and reminders. Three old answers are plainly wrong: "no location", "no photos", and "use of the app is not tied to a person".

## First: our privacy page says two things that are not so

The forms must match the page, and the page is wrong here. Both are legal words, so nothing is changed without his yes. The page is live, and it is inside the apps too, so a mend for 2.1 must be in before the build's commit is named.

1. **The prayer rope.** The page says the rope "was removed in version 1.6" and "Nothing new is recorded." The rope is back in 2.1, and on the website since December 26. Each rope prayed to its end is kept on the device (when it began, how many knots, which prayer: `recordRopePrayed`, `lib/prayers/rope.ts`), and goes to the account of a reader who is signed in (`rope_sessions`, `lib/prayers/sync.ts`). Suggested, in English and German:
   - *"Prayer rope sessions: when each rope you finished was begun, its knot count and the prayer line you chose, under purify.rope.sessions."*
   - *"Gebetsschnur-Sitzungen: wann jede beendete Gebetsschnur begonnen wurde, ihre Knotenzahl und die gewählte Gebetszeile, unter purify.rope.sessions."*
   - The page already says that a signed-in reader's prayer data goes to the account, the rope's table by name.
2. **The internet address.** The page says "Your IP itself is not stored". It is not kept with a visit, but the guard against floods writes it down for about an hour (`rate_limits`, `lib/security/ratelimit.ts`). Two ways: say so on the page, or keep a scrambled form of it instead. I recommend the page for now, since the other changes the server. Suggested: *"Your IP itself is not kept with your visit. To stop floods and abuse, our server notes it for about an hour, then deletes it."* The clearing runs by chance, on about one request in a hundred, so on a quiet hour it can stay longer.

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
| **Name** | Optional | App functionality, Account management | The name on an account, an order, a gift | **Yes, new** |
| **Email address** | Optional | App functionality, Account management, Developer communications, Advertising or marketing | Signing in, orders, the letter about a new version. Marketing only for the shop's list, which is off until turned on | Two purposes more |
| **User IDs** | Optional | App functionality, Account management | The account's number and the handle | **Yes, new** |
| **Address** | Optional | App functionality | Where an order or the monthly box goes | **Yes, new** |
| **Phone number** | Optional | App functionality | Only in the form to sell in the shop | **Yes, new** |
| **Political or religious beliefs** | Optional | App functionality, Personalization, Analytics | A parish, a patron saint, a clergyman's Church and rank, the days prayed. The welcome's answers are counted without a name | **Yes, new** |
| **Purchase history** | Optional | App functionality, Account management | Plus, and orders | **Yes** (named in `PLAY_STORE_LISTING.md`) |
| **Other in-app messages** | Optional | App functionality | Letters to a store and to support | **Yes, new** |
| **Photos** | Optional | App functionality | A profile's picture and banner, a campaign's pictures. A photo put behind a verse never leaves the phone | **Yes, new** |
| **App interactions** | Required | Analytics, App functionality, Personalization | Pages opened, without a name. With an account: what new things were seen, the place in a book, the streak | **Yes:** it is tied to a person now |
| **In-app search history** | Required | Analytics | Only a search that found nothing: its words, without a name, for 90 days | **Yes, new** |
| **Other user-generated content** | Optional | App functionality | Posts, replies, campaigns, notes, the journal, the names prayed for | **Yes, new** |
| **Other actions** | Optional | App functionality | Follows, reactions, a finished rule, a rope prayed | **Yes, new** |
| **Crash logs** and **Diagnostics** | Required | Analytics, App functionality | What failed, the page, the app's version. No name, 14 days | **Yes, new** |
| **Device or other IDs** | Required | App functionality, Analytics, Fraud prevention and security | A phone's address for reminders, a cart's number, a visit's own number, the internet address for an hour | **Yes, new** |

**Leave unticked:** precise location, race, sexual orientation, other personal info, card details (typed on Stripe's or Google's own page, never seen by us), credit score, other financial info, health and fitness, emails, SMS, videos, all audio, files, calendar, contacts, installed apps, web browsing, other performance data.

**His to weigh: health.** The app never asks for it, but a prayer campaign can be "For the sick", and its words may name an illness. I would leave it unticked: those are a reader's own words, named under user-generated content.

**Beside this form, on the same page:** Advertising ID: **No** (it is taken out of the app, `AndroidManifest.xml`). Ads: **No.**

## App Store Connect: "App Privacy"

**Does the app collect data? Yes. Is any of it used to track? No, for every row:** no ads, and nothing goes to a data broker or is joined to other companies' data.

In Apple's order. A kind that is tied to a person anywhere is "linked", even if most of it is not.

| Kind | Linked to the reader? | Purposes to tick | Why | Differs |
|---|---|---|---|---|
| **Name** | Yes | App Functionality | As above | **Yes, new** |
| **Email Address** | Yes | App Functionality, Developer's Advertising or Marketing | Apple counts any letter with news as marketing, our own too | One purpose more |
| **Phone Number** | Yes | App Functionality | The form to sell in the shop | **Yes, new** |
| **Physical Address** | Yes | App Functionality | Orders, the box | **Yes, new** |
| **Coarse Location** | **No** | Analytics | The city of a visit, never tied to an account | **Yes, new** |
| **Sensitive Info** | Yes | App Functionality, Product Personalization, Analytics | Apple names religious beliefs here | **Yes, new** |
| **Emails or Text Messages** | Yes | App Functionality | Letters to a store inside the app | **Yes, new** |
| **Photos or Videos** | Yes | App Functionality | Profile and campaign pictures | **Yes, new** |
| **Customer Support** | Yes | App Functionality | Letters to support | **Yes, new** |
| **Other User Content** | Yes | App Functionality | Posts, campaigns, notes, the journal, names prayed for | **Yes, new** |
| **Search History** | **No** | Analytics | Only searches that found nothing | **Yes, new** |
| **User ID** | Yes | App Functionality | The account's number, the handle | **Yes, new** |
| **Device ID** | Yes | App Functionality | The phone's address for reminders, kept with the account | **Yes, new** |
| **Purchase History** | Yes | App Functionality | Orders, and Plus | **Yes, new** |
| **Product Interaction** | **Yes** | Analytics, App Functionality, Product Personalization | Our notes say "not linked". The account now remembers which new things were seen, and the place in a book | **Yes, changed** |
| **Crash Data** and **Other Diagnostic Data** | **No** | App Functionality, Analytics | Error reports without a name, 14 days | **Yes, new** |

**Leave unticked:** other contact info, health, fitness, payment info (typed outside the app), credit info, other financial info, precise location, contacts, audio, gameplay, browsing history, advertising data, other usage data, performance data, surroundings, body, other data.

**Privacy policy:** https://purifyapp.net/privacy. **Privacy choices** (optional): https://purifyapp.net/account/data.

## Also out of date, beside the forms

- Apple's review notes in `STORE-LISTINGS.md` say "This build contains no in-app purchases". If Plus is on sale in the iPhone build, that sentence is wrong. The build sells when its RevenueCat key is set, and no one here can see that key.
- `docs/launch/REVIEWER-PATH.md` says "NOT collected: location, photos". Do not paste it.

## Not certain

- The code was read, not watched: nobody recorded what a phone sends.
- What the stores' own parts inside the app send for themselves (RevenueCat, Google's notifications, the sign-in) is taken from what we use them for.
- **The report on the licensed Bibles (NKJV, NIV, NLT):** the page says their publisher is told of each reading. The address our app calls for it (`fums.api.bible/f3.js`, `components/bible/Fums.tsx`) answered "not found" (404) from here today. So nothing seems to be sent, and our licence asks for it. The publisher's own page says which address is right. For Updates, after the build.

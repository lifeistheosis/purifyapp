# Old: the store listings as drafted before launch (June to August 2026)

> **Do not paste from here, and do not ask him from here.** The stores show other words today, and some answers below are wrong now (no in-app purchases, two kinds of data). What is live, and what goes in with 2.1: [STORE-LISTINGS.md](STORE-LISTINGS.md). Kept whole, because nothing made is deleted.

---

# Store Listings (draft, ready to paste)

House rules applied: no em-dashes, prayer-book register, no SaaS-speak,
every claim true of the build we ship (free core, no ads, no tracking).

> **2026-06-16:** Android v1 ships an optional subscription (Purify Plus), so
> the old "no purchases" claim no longer holds. The **Google Play** listing is
> superseded by `docs/google-play/PLAY_STORE_LISTING.md` (subscription-correct
> copy + Data safety). The **Apple** section below stays parked until the Apple
> account unparks; revisit its "no purchases" wording before iOS submission.

---

## Apple App Store

> **2026-08-06, submission-ready pass.** The record now exists in App Store
> Connect: **"Purify: Orthodox Hub"**, Adam ID `6798897857`, iOS 1.0, Prepare
> for Submission. `Purify` alone was already taken by another developer, which
> is why the name carries a suffix; `CFBundleDisplayName` is still `Purify`, so
> the home screen reads "Purify" either way.
>
> **The "no purchases" claim below was corrected.** Purify Plus exists. It is
> not purchasable in the v1 iOS build because `NEXT_PUBLIC_REVENUECAT_IOS_KEY`
> is unset, so `billingAvailable()` is false and the paywall renders its
> "unavailable" state. That makes "no purchases in this build" true, but see
> the open question at the bottom of this section before submitting.

**App name** (30 max): `Purify: Orthodox Hub` (20). Must match the App Store
Connect record exactly.

**Subtitle** (30 max): `Bible, saints, prayer book` (26)

**Promotional text** (170 max, editable without review):
> The whole Orthodox life in one quiet place: the daily prayers, the Scriptures with the Greek beside them, the saints, and the Church calendar. Free, with no ads.

**Description** (4000 max):

> Purify is an Orthodox Christian prayer book, Bible reader, and study library, built to open like a prayer book and not like a website.
>
> Everything is free, with no ads, no tracking, and no account required.
>
> THE DAILY LIFE
> • Today: the day's saint, fast, and appointed readings at a glance
> • Morning and evening prayers, the hours, and the akathists
> • The Nicene Creed and the full prayer book, searchable
> • The Church calendar: every feast, every fast, and the count to Pascha
>
> THE SCRIPTURES
> • The Bible with the Greek interlinear beside the English
> • Patristic commentary on the verse you are reading, from St. John Chrysostom and the Fathers
> • Bible search, including multi-passage lookup
>
> THE LIBRARY
> • The lives of more than a hundred saints, with their writings to read in full
> • The Ecumenical Councils and the councils before Nicaea, in their own words
> • Theology studies, doctrinal topics, heresies answered, and apologetics
> • Reading positions remembered, so long works pick up where you left off
>
> YOUR READING, KEPT SAFE
> • Highlights, notes, and bookmarks are saved privately on your device
> • No account is needed for any of it
> • Sign in only if you want your reading synchronized across devices
> • Delete your account, and everything on our servers with it, any time
>
> Every text names its source. The translations are public-domain editions of the Fathers and the liturgical books; nothing is paraphrased or invented.
>
> Purify is kept by a small community. The core is free and stays free.

**Keywords** (100 max):
`fasting,calendar,pascha,liturgy,saint,daily,readings,christian,church,icon,akathist,psalter,creed` (97)

**Category**: Primary Reference, Secondary Lifestyle
**Age rating**: 13+ from 1.9 (questionnaire answered again for user content: user-generated content, messaging and chat, and social media yes; the content questions as before; docs/1.9-build/OWNER-STEPS.md, R5d). Before 1.9: 4+.
**Support URL**: https://purifyapp.net/support
**Marketing URL**: https://purifyapp.net
**Privacy Policy URL**: https://purifyapp.net/privacy

**Privacy labels** (App Privacy section):
- Data used to track you: **none**
- Data linked to you: **Contact Info > Email Address** (purpose: App
  Functionality; only if the user creates the optional account)
- Data not linked to you: **Usage Data > Product Interaction**
  (purpose: Analytics; anonymized page views, kept with no scheduled purge)

**Review notes** (paste, then add the test account credentials):
> Purify is an Orthodox Christian prayer and reading app. The whole library is free and there are no ads. This build contains no in-app purchases: a subscription (Purify Plus) exists on other platforms, and the pricing screen describes it, but it is not purchasable here and the app says so rather than offering a button that cannot complete. No account is needed to read anything; the optional account exists to synchronize bookmarks and highlights across devices, and offers Google and Sign in with Apple alongside email. A password-based test account is provided below (the app also supports emailed magic links, but the password path is faster for review). Suggested flow: Today tab, then Bible > John 1 > tap a verse for patristic commentary, then Prayers > Morning prayers, then Discover > Saints. Account deletion is built in at Account > Data > Danger zone. All texts are public-domain translations with sources named in-app. Privacy policy: https://purifyapp.net/privacy. Terms: https://purifyapp.net/terms.

**Open question to settle BEFORE submitting.** The app ships a `/pricing` screen
that describes Purify Plus while the build has no in-app purchase to sell,
because the StoreKit products cannot exist until the Paid Apps agreement leaves
"Pending User Info" (it is waiting on the W-9). Two honest options:

1. **Submit free-only.** Keep the pricing screen, and say plainly in the review
   notes that Plus is not sold in this build. Risk: a reviewer reads a described
   subscription with no purchase path as an incomplete app (2.1), or asks where
   the IAP is.
2. **Wait for the W-9**, create the subscription group and the `plus` / `pro`
   products, set `NEXT_PUBLIC_REVENUECAT_IOS_KEY`, and submit with the purchase
   working. Slower, and it is the shape Apple expects.

Option 2 is the safer submission. Option 1 gets the app in front of people
sooner and can be followed by a 3.2 that turns billing on. This is a business
call, not a technical one, and it is Leona's.

---

## Google Play

**App name** (30 max): `Purify: Orthodox Prayer` (23)

**Short description** (80 max):
> The Orthodox prayer book, Bible, saints, and calendar, in one quiet app. (73)

**Full description** (4000 max): same text as the Apple description above.

**Category**: Books & Reference
**Tags**: prayer, bible, christian
**Content rating**: IARC questionnaire, expect Everyone
**Email**: (Leona's developer contact email)
**Privacy Policy URL**: https://purifyapp.net/privacy

**Data safety form**:
- Data collected: **Email address** (optional, account creation,
  app functionality, user can request deletion: yes, in-app)
- Data collected: **App interactions** (analytics, not linked to
  identity, anonymized)
- Data shared with third parties: **none**
- Data encrypted in transit: **yes** (HTTPS everywhere)
- Deletion path: in-app account deletion + local data clear

**Graphic assets needed** (blocked on master art, day 4-5):
- App icon 512×512 PNG
- Feature graphic 1024×500 (night palette, wordmark + one line)
- Phone screenshots, minimum 2, target 5-6 (Today, Bible+commentary,
  Saints profile, Calendar, Theology)

---

## Screenshot plan (both stores, day 5)

Shoot on-device, dark night palette, real content, portrait:
1. Today: saint of the day + fast + readings
2. Bible reader with Greek interlinear + commentary panel open
3. A saint profile (St. John Chrysostom or St. Silouan, icon visible)
4. The Church calendar month view
5. Theology hub or a florilegium page

Caption strip per store style, short serif lines, e.g. "The day's
saint, fast, and readings", "The Fathers beside the verse", "Fifty
saints, their works in full", "Every fast and feast, and the count to
Pascha".

iOS device class: one 6.7"/6.9" set is sufficient (iPhone-only build).
Android: phone set; tablet optional later.

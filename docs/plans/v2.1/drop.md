# Purify 2.1: the drop

Written out by `node scripts/drop.mjs kit` from `drop.json`. Do not edit this
file: change `drop.json` and write it out again. The rules are in `docs/DROP.md`.

Your Church, and the readings for every day. Covers 2.1, carried by the 2.1 builds (Android 0, iOS 0).

## The day

No drop day set yet. `node scripts/drop.mjs days` lists the next ones on the Church's calendar.

## What the release is


Also:


## What may not be said


## The notes

- 2.1: written

## Before anything goes out

*First, so every link leads to the right note.*

### The 2.1 note

`note-2.1` · The note in the app · Admin, Patch notes · Yours · Not filed yet

~~~text
Until you accept it, What's New shows the last release and there is no release email.
~~~

### Notes into the apps

`step-pull-notes` · A step · Ours, on your word · To do

~~~text
We copy the accepted notes into the apps, so the next build carries them.
~~~

### The whole note

`notes-all` · Every line of the release, in one note · Wherever the whole list is wanted · Ready

## With the store submissions

*When the builds are handed to Apple and Google.*

Each build is walked on a real phone before it goes to its store, from [docs/PHONE-WALK.md](../../PHONE-WALK.md):

- Android not walked yet
- iPhone not walked yet

### Google Play text

`play-whats-new` · Google Play, What's new · Play Console, the release, Release notes · Waits

Waits on: 2.1's note words to settle (its builds are still being made); then written in all 21 languages, as 2.0's were

### App Store text

`appstore-whats-new` · App Store, What's New in This Version · App Store Connect, the version, What's New in This Version · Ready · 156 of 4000 characters

~~~text
Purify 2.1: Your Church, and the readings for every day.

Purify 2.1 knows your Church.

The Scriptures, the saints, the prayers and the calendar stay free.
~~~

### App Store promo text

`appstore-promo` · App Store, promotional text · App Store Connect, the version, Promotional Text · Ready · 29 of 170 characters

> It can be changed at any time without a new review.

~~~text
Purify 2.1 knows your Church.
~~~

### Submit for review

`step-submit` · A step · Yours · To do

~~~text
Android build 0 in Play Console and iOS build 0 in App Store Connect, each after its walk on a real phone.
~~~

## The announcement

*The day you tell people, once the note is showing on the website.*

### Board message in the bell

`board` · The weekly board · Admin, Patch notes, the board message · Ready · 23 of 900 characters

> The first line is the headline and the rest is the body.

~~~text
2.1 is here

The full note is below.
~~~

### Discord announcement

`discord-announcement` · Discord · Discord, #announcements · Ready · 294 of 2000 characters

~~~text
Purify 2.1 is here 🕯️

Purify 2.1 knows your Church.



The Scriptures, the saints, the prayers and the calendar stay free.

Read the whole note: https://purifyapp.net/whats-new

The iPhone, iPad and Android apps get 2.1 once the stores approve the new builds. We will say so here when they do.
~~~

### Discord short post

`discord-short` · Discord · Discord, #general or a ping · Ready · 105 of 2000 characters

~~~text
Purify 2.1 is live on the web: . The apps follow once the stores approve. https://purifyapp.net/whats-new
~~~

### Community post

`community-post` · Purify's own post in Community · Community, signed in as Purify · Ready · 162 of 4000 characters

~~~text
Purify 2.1 is here



The Scriptures, the saints, the prayers and the calendar stay free.

The whole note: https://purifyapp.net/whats-new

Tell us what you find. We read everything.
~~~

## The day a store has it

*Each store on its own day, when it shows the version.*

### Update prompt

`step-update-prompt` · A step · Ours, on your word · To do

~~~text
On each store's day, once it serves 2.1, we tell older apps to update, on your word.
~~~

### Discord store post

`discord-stores` · Discord · Discord, #announcements · Ready · 225 of 2000 characters

> If one store approves first, post for that store alone and name it.

~~~text
Purify 2.1 is in the App Store and on Google Play 📱

Update Purify to get it inside the app:


App Store: https://apps.apple.com/app/id6798897857
Google Play: https://play.google.com/store/apps/details?id=net.purifyapp.purify
~~~

### Release email

`email-release` · The release email · Admin, Email, the release email · To do

> Send it in place of that week's Sunday email.

### Personal letter

`letter` · A letter from your own mail · Your own mail, one address at a time or in BCC · Ready

~~~text
Purify 2.1 is out

[Name],

Purify 2.1 is out, on purifyapp.net and in the stores. Purify 2.1 knows your Church.

What is new, briefly:


The Scriptures, the saints, the prayers and the calendar stay free.

If anything in Purify is wrong, or could serve you better, tell us. We read everything.

Edgar, the Purify Team
purifyapp.net
~~~

### Release cards

`cards` · The cards · Instagram and TikTok, from the files · Waits

Waits on: the card set

### Instagram caption

`instagram-caption` · Instagram caption · Instagram, the caption · Ready · 203 of 2200 characters

~~~text
Purify 2.1 is here.  The Scriptures, the saints, the prayers and the calendar stay free. Find Purify: Orthodox Hub on the App Store and on Google Play. #orthodox #orthodoxchristian #bible #saints #prayer
~~~

### TikTok caption

`tiktok-caption` · TikTok caption · TikTok, the caption · Ready · 100 of 2200 characters

~~~text
Purify 2.1 is here: . Find Purify: Orthodox Hub. #orthodox #orthodoxchristian #bible #saints #prayer
~~~

## A few days later

*Once most phones have updated.*

### Notification

`push` · A notification · Admin, Push · Ready · 31 of 300 characters

> Send yourself one first: it opens What's new.

~~~text
A word from Purify

There is something new to read.
~~~

### Discord tips

`discord-try` · Discord · Discord, a thread under the announcement · Ready · 90 of 2000 characters

~~~text
Three things to try in 2.1:



Tell us what you find, and what breaks. We read everything.
~~~

## A week later: the numbers

*Once the release has had its first week.*

- Not read out yet.

### First week's numbers

`numbers` · Read-only SQL · Supabase, the SQL editor · Yours · To do

> Run it in Supabase and read us the rows: it only reads.

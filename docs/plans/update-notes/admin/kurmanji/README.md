# Kurmanji, the menus first (note 79)

His note, December 31: "add Kurdish to the notes". His answer, January 1, 15:54 UTC: **Kurmanji, the menus first.** Prayers and the Bible come only after a native reader (note 82).

## What it is

Purify's own words, every button, heading and line of `lib/i18n/messages/en.json`, in Kurmanji, written in Latin letters: some 6,200 lines. It is the twenty-second language. The name a reader sees: **Kurmancî**. Its code is `kmr`, Kurmanji's own, and not `ku`, which is all of Kurdish: the stylesheet's builder counts `ku` among the languages written from right to left, as Sorani is, and every arrow of the first pictures pointed the wrong way (`lib/i18n/__tests__/textDirection.test.ts` holds it).

- **Where it shows:** in his own test build alone, in the list of languages. The website and the stores do not show it, and carry not one of its lines, until he says so (the website built and searched, January 2).
- **Where the words stand:** `lib/i18n/unread/kmr.json`, apart from the 21 in `lib/i18n/messages/`, so that nobody who writes a new line owes Kurmanji one. A line it lacks shows in English. `node scripts/unread-language.mjs` says which are missing, changed or no longer used; Admin writes them.
- **What stays English in it:** every prayer, hymn and line of Scripture, the saints' lives, the commentary, the Library. A reader of another new language has the same.
- **How big:** the largest piece of writing in Admin's part. **How hard:** high: each noun's gender decides the word after it. **The risk:** a wrong or stiff word in front of a reader who speaks it. So nothing of it is public before a native reader has read it.

## How it is made

1. **The words first:** `words.md`, weighed against real Kurmanji: the Kurdish Wikipedia, the Kurdish Wiktionary, Firefox's and Wikipedia's menus, and the printed Kurmanji Bible of 2026 for the words of the Church. Used to check words, never copied.
2. **Three writers,** a third of the lines each, with that one list.
3. **A machine reads every line:** slots, counts, letters, the voice, each noun's gender, each word known to a dictionary or a text.
4. **Three fresh readers,** each on lines that another wrote: every line, 157 findings, 171 lines changed after them (the same fault was looked for everywhere). None was an error in what a fast allows, in a date, or in who pays.
5. **Admin reads** the main screens, and every line about money, a fast or an account.
6. The tests, the test build, and a look at the screens.

## The lines that stay English until a native reader has read them

Each is a prayer, a hymn or Scripture itself: thirty, held by name in `scripts/unread-language.mjs` (`PRAYERS_HELD`), and `lib/i18n/__tests__/unread.test.ts` refuses a build in which one of them is translated.

## For the native reader

To be read first, since everything else leans on it: the table "The Church" in `words.md`, then "Settled while the lines were written". One page with the words we chose and the questions they leave goes to him by letter; the overseer has it.

**One who could be asked.** There is an Orthodox priest who is himself a Kurd, speaks Kurmanji, and has put the Divine Liturgy of St. John Chrysostom and a small prayer book into it; the first Orthodox books in Kurmanji were printed in Tbilisi in 2022. He writes that a Prayer Book, a Book of Hours and a Catechism are in work, and that the need for them is great:

- <https://orthochristian.com/150277.html> (the books)
- <https://orthochristian.com/159157.html> (his own account of the work)
- <https://orthochristian.com/172525.html> (an interview)

He is both things that note 82 asks for, a priest and a native speaker. Writing to him is Ven's, in his own name; nothing was sent.

## On the day it goes public

Beside a native reader's yes and Ven's, these wait:

- **A phone set to Sorani** may call itself `ku`, `ku-IQ` or `ku-Arab`. It must not open in Kurmanji, which is written in other letters; today it would (`localeForLanguageTag`, `lib/i18n/locales.ts`, reads the first part alone).
- **Dates and "3 days ago" stay English,** as they do in Georgian and Nepali: the engine in a phone carries no dates for these three (`lib/i18n/deviceDates.ts` asks it, and keeps the English). One small table of our own, from the Unicode's, would mend all three; the months stand ready in `lib/gifts/words.ts` (`KURMANJI_MONTHS`).
- **Its file moves** to `lib/i18n/messages/`, and from then on each new line needs Kurmanji too, in the same commit.
- **The website's own pages for a language** (its address, the line in the search engines) are made for the 21 alone.

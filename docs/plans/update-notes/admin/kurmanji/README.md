# Kurmanji, the menus first (note 79)

His note, December 31: "add Kurdish to the notes". His answer, January 1, 15:54 UTC: **Kurmanji, the menus first.** Prayers and the Bible come only after a native reader (note 82).

## What it is

Purify's own words, every button, heading and line of `lib/i18n/messages/en.json`, in Kurmanji, written in Latin letters: about 6,290 lines. It is the twenty-second language. Code `ku`, the name a reader sees: **Kurmancî**.

- **Where it shows:** in the test build alone, in the list of languages. The website and the stores do not show it until he says so.
- **What stays English in it:** every prayer, hymn and line of Scripture, the saints' lives, the commentary, the Library. A reader of another new language has the same.
- **How big:** the largest piece of writing in Admin's part. **How hard:** high: each noun's gender decides the word after it. **The risk:** a wrong or stiff word in front of a reader who speaks it. So nothing of it is public before a native reader has read it.

## How it is made

1. **The words first:** `words.md`, weighed against real Kurmanji: the Kurdish Wikipedia, the Kurdish Wiktionary, Firefox's and Wikipedia's menus, and the printed Kurmanji Bible of 2026 for the words of the Church. Used to check words, never copied.
2. **Three writers,** a third of the lines each, with that one list.
3. **A machine reads every line:** slots, counts, letters, the voice, each noun's gender, each word known to a dictionary or a text.
4. **Three fresh readers,** each on lines that another wrote.
5. **Admin reads** the main screens, and every line about money, a fast or an account.
6. The tests, the test build, and a look at the screens.

## The lines that stay English until a native reader has read them

Each is a prayer, a hymn or Scripture itself. They are held by name in `lib/i18n/__tests__/catalogs.test.ts`.

## For the native reader

To be read first, since everything else leans on it: the table "The Church" in `words.md`. The open questions stand at the end of this page once the lines are written.

**One who could be asked.** There is an Orthodox priest who is himself a Kurd, speaks Kurmanji, and has put the Divine Liturgy of St. John Chrysostom and a small prayer book into it; the first Orthodox books in Kurmanji were printed in Tbilisi in 2022. He writes that a Prayer Book, a Book of Hours and a Catechism are in work, and that the need for them is great:

- <https://orthochristian.com/150277.html> (the books)
- <https://orthochristian.com/159157.html> (his own account of the work)
- <https://orthochristian.com/172525.html> (an interview)

He is both things that note 82 asks for, a priest and a native speaker. Writing to him is Ven's, in his own name; nothing was sent.

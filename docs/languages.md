# How complete each language is

Counted on 2027-01-01, for version 2.1, from the app's own files. `node scripts/languages.mjs` writes this page and `data/release/languages.json`; nobody edits them by hand.

**100 means: a reader of this language gets everything an English reader gets.** What shows in English counts as missing. It is weighed in words, so a long text counts for more than a button. "In all" is the five parts together, each counting the same: menus, Bible, prayers, saints with their works, and audio.

**The most complete after English:** Russian (40), Greek (40), Arabic (37), Portuguese (37), Serbian (37) and Spanish (37). **The largest gap:** the saints' works, in no other language.

## The figures, in percent

| Language | In all | Menus | Bible | Prayers | Saints' pages | Their works | Read aloud | Read by a native |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| English | 100 | 100 | 100 | 100 | 100 | 100 | 100 |  |
| Russian | 40 | 99 | 100 | 0 | <1 | 0 | 0 | 0 |
| Greek | 40 | 99 | 98 | 0 | <1 | 0 | 0 | 0 |
| Arabic | 37 | 99 | 85 | 0 | <1 | 0 | 0 | 0 |
| Portuguese | 37 | 99 | 85 | 0 | <1 | 0 | 0 | 0 |
| Serbian | 37 | 99 | 85 | 0 | <1 | 0 | 0 | 0 |
| Spanish | 37 | 99 | 85 | 0 | <1 | 0 | 0 | 0 |
| German | 27 | 99 | 0 | 22 | 23 | 0 | 0 | 0 |
| Bulgarian | 20 | 99 | 0 | 0 | <1 | 0 | 0 | 0 |
| Filipino | 20 | 99 | 0 | 0 | <1 | 0 | 0 | 0 |
| French | 20 | 99 | 0 | 0 | <1 | 0 | 0 | 0 |
| Georgian | 20 | 99 | 0 | 0 | <1 | 0 | 0 | 0 |
| Hungarian | 20 | 99 | 0 | 0 | <1 | 0 | 0 | 0 |
| Indonesian | 20 | 99 | 0 | 0 | <1 | 0 | 0 | 0 |
| Italian | 20 | 99 | 0 | 0 | <1 | 0 | 0 | 0 |
| Nepali | 20 | 99 | 0 | 0 | <1 | 0 | 0 | 0 |
| Polish | 20 | 99 | 0 | 0 | <1 | 0 | 0 | 0 |
| Romanian | 20 | 99 | 0 | 0 | <1 | 0 | 0 | 0 |
| Turkish | 20 | 99 | 0 | 0 | <1 | 0 | 0 | 0 |
| Ukrainian | 20 | 99 | 0 | 0 | <1 | 0 | 0 | 0 |
| Urdu | 20 | 99 | 0 | 0 | <1 | 0 | 0 | 0 |

**"Read by a native"** is the share of our own translations that a native speaker or a priest has read. There is no record of one yet, in any language: every figure above but the Bible's is our own translation, unread. Once somebody has read, it is written into `data/release/native-readers.json` and this column moves. The Bibles are printed editions, copied as they are, so they are not in it.

## The same, counted

| Language | Bible books | Prayer texts | Saints' pages begun | Works | Chapters read aloud | Chants sung in it |
|---|---:|---:|---:|---:|---:|---:|
| English | 78 of 78 | 27 of 27 | 361 of 361 | 270 of 270 | 260 of 260 | 3 of 6 |
| Russian | 78 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 0 of 6 |
| Greek | 77 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 2 of 6 |
| Arabic | 66 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 3 of 6 |
| Portuguese | 66 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 0 of 6 |
| Serbian | 66 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 2 of 6 |
| Spanish | 66 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 0 of 6 |
| German | 0 of 78 | 9 of 27 | 65 of 361 | 0 of 270 | 0 of 260 | 0 of 6 |
| Bulgarian | 0 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 0 of 6 |
| Filipino | 0 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 0 of 6 |
| French | 0 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 1 of 6 |
| Georgian | 0 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 0 of 6 |
| Hungarian | 0 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 0 of 6 |
| Indonesian | 0 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 0 of 6 |
| Italian | 0 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 0 of 6 |
| Nepali | 0 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 0 of 6 |
| Polish | 0 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 0 of 6 |
| Romanian | 0 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 0 of 6 |
| Turkish | 0 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 0 of 6 |
| Ukrainian | 0 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 0 of 6 |
| Urdu | 0 of 78 | 0 of 27 | 10 of 361 | 0 of 270 | 0 of 260 | 0 of 6 |

A chant is sung in its own tongue for every reader, so none is missing: the last column only says which a reader can hear in theirs.

## The gaps, the largest first

By the words still in English, over all the languages.

1. **The saints' works**, about 6,350,400 words: in no other language.
2. **The Bible**, about 936,500 words: none in 14 languages; in part in Greek, Arabic, Portuguese, Serbian and Spanish; whole in Russian.
3. **Reading aloud**, about 180,400 words: in no other language.
4. **The saints' pages**, about 95,100 words: in part in 20 languages.
5. **The prayers**, about 18,200 words: none in 19 languages; in part in German.
6. **The menus**, about 36,300 words: in part in 20 languages.

**Menus:** besides the catalogs, 43 lines stand in the code itself, in English for everyone: `components/eikonBox/AddressForm.tsx` 8, `components/eikonBox/DropProgress.tsx` 2, `components/eikonBox/EikonBoxBridge.tsx` 4, `components/eikonBox/EikonBoxClient.tsx` 6, `components/email/FirstWeekClient.tsx` 6, `components/email/UnsubscribeClient.tsx` 4, `components/offline/OfflineStates.tsx` 3, `components/support/ContactForm.tsx` 7, `components/whats-new/BeforeAfter.tsx` 1, `components/whats-new/ChangelogControls.tsx` 2.

**Bible:** counted by chapters. The Bibles of the Hebrew canon (66 books) also lack the Greek parts inside Esther and Daniel 3, which the figures do not show. The Verse of the Day stands beside all this: it is in English for every reader but those of Turkish, translated by machine and labelled so.

## Beyond the five parts

English for every reader, and in none of the figures above:

| What | English words | In another language |
|---|---:|---:|
| The Fathers' commentary on the Bible | 6,664,000 | none |
| The Councils | 147,300 | German: 1 text |
| Orthodox History | 69,600 | none |
| Theology | 56,800 | none |
| The reading plans | 32,900 | none |
| Apologetics | 12,400 | none |
| The heresies | 7,900 | none |
| Each day's saints and feasts | 5,200 | none |
| The dictionary | 4,900 | none |
| The topics | 3,200 | none |

The Privacy page is in English and German, the Terms in English alone.

## Since 2.0

- Spanish, Serbian and Portuguese: in all 36.4 to 36.8, the menus 97.5 to 99.4, the saints' pages 0 to 0.8.
- Romanian, French, Ukrainian, Italian, Bulgarian, Filipino, Turkish, Georgian, Hungarian, Indonesian, Nepali, Polish and Urdu: in all 19.5 to 19.9, the menus 97.5 to 99.4, the saints' pages 0 to 0.8.
- Greek: in all 39 to 39.5, the menus 97.5 to 99.4, the saints' pages 0 to 0.8.
- Russian: in all 39.5 to 39.9, the menus 97.5 to 99.4, the saints' pages 0 to 0.8.
- German: in all 26.8 to 26.5, the menus 97.5 to 99.4, the prayers 25.1 to 21.9, the saints' pages 23 to 22.6.
- Arabic: in all 36.4 to 36.8, the menus 97.4 to 99.4, the saints' pages 0 to 0.8.

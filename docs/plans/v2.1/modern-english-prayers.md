# The prayers in clearer English: the plan

His word of 2026-12-12: "I also think it's now time to translate all these prayers. Into clearer English. For
example, a lot of the users that are, I guess, are English but aren't familiar with KJV language, Old English, they
really like the modern English translation of the World English Bible. So if you can make a modern English
translation of these, or find a modern English translation of these, the prayers, that would be extremely helpful."

Nothing below runs until he says which way (his rule: talk, plan in the repo, his yes, then work).

## What there is

About 150 prayers in 25 files under `data/prayers` (16 rules, the five Hours, the akathists, the metanies and the
learning sets), some 13,000 words, in public-domain English: Isabel Hapgood's Service Book (1906), the common
Orthodox prayer book, and the Psalms from Brenton's Septuagint (1851). About 770 archaic forms in them ("thee",
"thou", "thy", "hath", "art", "doth"). The German texts are apart and stay as they are.

## The three ways

1. **Find one already made.** The modern English prayers prayed in parishes (the Orthodox Church in America's, the
   Antiochian Archdiocese's, Holy Transfiguration Monastery's, Archimandrite Ephrem Lash's) are under copyright.
   Purify could use one only with its holder's written permission, and "free for non-commercial use" does not cover
   an app that sells Plus. The best wording there is, if a holder says yes; asking is his (as the NKJV was licensed).
2. **Make one here.** A plain modern rendering of the public-domain texts, prayer by prayer: "you" for "thee" and
   "thou", "has" for "hath", today's word order; nothing added, nothing left out; the Church's own words kept where
   plain English has no equal (Theotokos, the Trinity, "of one essence"). Each prayer stands beside its original in
   a review file. It is new wording of prayers, so by the editorial standards it goes to the clergy before any reader
   sees it, never straight to the app.
3. **Scripture from the World English Bible.** The prayers that are Scripture word for word could be taken from the
   WEB, which is in the public domain: the Lord's Prayer, the Song of Simeon, the Magnificat, the Beatitudes. Not the
   Psalms: the WEB translates them from the Hebrew, while the Church prays the Greek (Septuagint), and its Old
   Testament names God "Yahweh" where the prayers say "the Lord". The Psalms would come by the second way, from
   Brenton's Greek.

## How a reader would choose

As with the Bible's translations: "Traditional English" or "Modern English", in Settings and at the top of a prayer,
remembered. Which a new reader starts on is his choice. The choice is drawn for his yes before it is built.

## Recommended

The second way, with the third for the Gospel's prayers, and the first alongside if he wants to ask a publisher.
Begin with a pilot: the Morning prayers (10) and the Evening prayers (12), the ones most prayed, side by side with
their originals, for his look and the clergy's reading. Then the rest in batches, each read before it goes live.

Size and risk: a major job (about 150 prayers). The risk is in the wording, since the words of prayers carry
doctrine; the clergy's reading of every prayer before it goes live is the safeguard, and the Traditional English
stays as it is for readers who keep it.

## Examples: the second way, drafts for his look (2026-12-12, his question "example of make one?")

From the Morning prayers (`data/prayers/rules/morning.json`), as the app has them now and as the second way would
render them. Drafts only: none goes to readers before the clergy read it.

**O Heavenly King.** Now: "O Heavenly King, the Comforter, the Spirit of Truth, who art everywhere present and
fillest all things, Treasury of good things and Giver of life: come and abide in us, cleanse us from every stain,
and save our souls, O Good One." Modern: "O Heavenly King, the Comforter, the Spirit of Truth, who are everywhere
present and fill all things, Treasury of good things and Giver of life: come and abide in us, cleanse us from every
stain, and save our souls, O Good One."

**Rising from Sleep.** Now: "Rising from sleep, I thank Thee, O Holy Trinity, for through Thy great goodness and
patience Thou wast not wroth with me, an idle and sinful one, neither hast Thou destroyed me with my iniquities, but
hast shown Thy customary love for mankind, and hast raised me up as I lay in heedlessness, that I might sing my
morning hymn and glorify Thy might. Do Thou now enlighten the eyes of my mind, open my mouth to meditate on Thy
words, to understand Thy commandments, to do Thy will, to sing to Thee in confession of heart, and to praise Thy most
holy Name: of the Father, and of the Son, and of the Holy Spirit, now and ever, and unto ages of ages. Amen."
Modern: "Rising from sleep, I thank You, O Holy Trinity, for in Your great goodness and patience You were not angry
with me, idle and sinful as I am, nor did You destroy me in my sins, but showed me Your love for mankind as You
always do, and raised me up as I lay in carelessness, so that I might sing my morning hymn and glorify Your power.
Now enlighten the eyes of my mind, open my mouth to meditate on Your words, to understand Your commandments, to do
Your will, to sing to You, confessing You with all my heart, and to praise Your most holy Name: of the Father, and of
the Son, and of the Holy Spirit, now and ever, and to the ages of ages. Amen."

**To the Theotokos.** Now: "It is truly meet to bless thee, O Theotokos, ever-blessed and most pure, and the Mother
of our God. More honorable than the Cherubim, and more glorious beyond compare than the Seraphim, who without
corruption gavest birth to God the Word: true Theotokos, we magnify thee." Modern: "It is truly right to bless you,
O Theotokos, ever-blessed and most pure, and the Mother of our God. More honorable than the Cherubim, and more
glorious beyond compare than the Seraphim, who without corruption gave birth to God the Word: true Theotokos, we
magnify you."

## His word on the examples, and the pilot (2026-12-12)

His word: "I'd say it's good. Try and keep it as canonical as you can. Try to avoid any questionable language that
might stir heresy or is just questionable in general."

The pilot is drafted in `docs/editorial/modern-english/` (the rules in its README, each prayer in `review.md`). Three
things changed from the plan above, each because of that word:

- The renderings are closer to the old text than the examples: only the old forms change, and Rising from Sleep keeps
  "through", "an idle and sinful one", "iniquities", "customary" and "might".
- The Lord's Prayer is not taken from the World English Bible. The WEB's "may your name be kept holy" and "forgive us
  our debts", and its closing "For yours is the Kingdom, the power, and the glory forever" (in the Church's prayer, the
  priest's words), are further from what the Church prays than the old text with its forms changed.
- No priest reviews Purify at present (the standing note, `docs/editorial-standards.md`, item 8), so "the clergy's
  reading" above means what it has meant since 2026-10-16: on his word the text ships marked awaiting clergy review.

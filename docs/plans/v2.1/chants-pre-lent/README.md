# Two chants for 2.1, for the weeks before Lent

His word, 2026-12-13: "give chant recommendation", then, of the two recommended, "yes do those two chants". They are 2.1's two new chants (CLAUDE.md, "A minimum for every update"), each on a shelf with room for it: Psalm 136 joins Psalms 117 and 135; the penitential hymns join The Terrifying Judgement under Lent.

They are held here, not in `data/chants/`, because a chant's page cannot exist before its recording does (`lib/chants/schema.ts`: a chant has at least one version, and every version its audio). Everything a recording does not decide is ready below; the rest waits on his recordings.

## When they are sung, in 2027

Pascha falls on May 2, 2027. The Sunday of the Publican and the Pharisee is February 21; the Prodigal Son, February 28; Meatfare, March 7; Cheesefare, March 14; Lent begins on Clean Monday, March 15. For the chants to meet readers on the Sundays they are sung, 2.1 should be in the stores before February 21.

## 1. Psalm 136, "By the rivers of Babylon"

- **Slug and shelf:** `psalm-136`, `kind: "psalm"`, `psalm: 136`; on the Psalms shelf after Psalm 135 (`lib/chants/shelves.ts`).
- **When:** Sokolov's Manual (1899), on the Sunday of the Prodigal Son: "The essence of the hymns of the day is expressed in the Psalm: 'By the rivers of Babylon, there we sat down and wept when we remembered Zion.' This Psalm is sung at Matins after the Poly-elaion Psalms." The common use keeps it on the two Sundays after, Meatfare and Cheesefare; that wants its own public-domain source before the page says so. Until one is found the page says only what Sokolov says.
- **Words:** the English is Brenton's (1851), verse for verse as Purify's Bible has it (`data/bible/psalms/136.json`; the data test holds a psalm's English to it). The sung language's words are the recording's own, one to one (CLAUDE.md, "Chant words as sung"), checked against the printed Psalter.
- **Cover:** a picture of the psalm's own words, not David's icon a third time on one shelf, where Psalms 117 and 135 both wear it ("Each thing once on a screen"). Found and looked at (2026-12-13): the Chludov Psalter's own miniature of the psalm, the middle of the 9th century (the State Historical Museum, Moscow), its Greek beginning "Ἐπὶ τῶν ποταμῶν Βαβυλῶνος": the harps hung on a tree, the captives beside it, and the river poured out by its figure on a rock. Commons, "File:Chludov rivers.jpg", public domain (a photograph of the facsimile). Cut square at 640 when the chant goes in.
- **The page's words, drafted:**
  - *What:* The hundred and thirty-sixth psalm, as the Church counts the psalms by the Septuagint: the lament of the captives by the rivers of Babylon, who hung their harps on the willows, would not sing the Lord's song in a strange land, and vowed never to forget Jerusalem. Its words here are Brenton's English.
  - *History:* Sokolov's Manual (1899) gives it as the psalm in which the hymns of the Sunday of the Prodigal Son are summed up, the second of the Sundays before Lent, and says it is sung at Matins after the Polyeleos psalms.
  - *When:* At Matins on the Sunday of the Prodigal Son, after the Polyeleos psalms.
- **His recording:** one widely shared recording in Church Slavonic ("На реках Вавилонских"); a Greek or an English one as a second, if he likes.

## 2. "Open to me the doors of repentance", the penitential hymns

- **Slug and shelf:** `doors-of-repentance`; on the Lent shelf after The Terrifying Judgement.
- **When:** Sokolov's Manual (1899): from the Sunday of the Publican and the Pharisee "until the Sunday of the fifth week of Lent, after the hymn 'Having seen the resurrection of Christ' ... penitential Troparia are sung". In 2027, February 21 to April 18. Its `when.windows`: from 70 days before Pascha to 14 days before.
- **Words:** three hymns: "Open to me the door of repentance, O Life-giver", to Christ; "Direct me to the path of salvation, O Mother of God"; and "Reflecting on the many iniquities committed by me", which ends in David's "Have mercy on me, O God". Their English is Sokolov's (1899, public domain), under the words as sung. Its scan's text reads "bearing its corporal temple all denied" where the sense, and the Slavonic, are "defiled": the page image settles it before a word is used. The Slavonic and the Greek are the recording's own, checked against the printed Triodion.
- **Cover:** an icon of the Publican and the Pharisee, the Sunday the hymns begin. Found and looked at (2026-12-13): a Cretan icon of the parable, its title in Greek ("the parable of the Publican and the Pharisee"), by Venediktos Emporios, 1600 to 1628: the Pharisee and the Publican before the temple, Christ teaching the apostles below. Commons, "File:Pharisee and the Publican.png", public domain (a photograph from a book's plate). Cut square at 640 when the chant goes in, on the two men and the temple.
- **The page's words, drafted:**
  - *What:* Three short hymns of repentance, sung one after another: to Christ, "Open to me the door of repentance, O Life-giver"; to the Mother of God, "Direct me to the path of salvation"; and one that ends with David's words, "Have mercy on me, O God". Their English here is the 1899 translation of Sokolov's Manual.
  - *History:* Sokolov's Manual (1899) sets them in the weeks of preparation for Lent: from the Sunday of the Publican and the Pharisee, three weeks before Lent, to the Sunday of the fifth week of Lent, they are sung at Sunday Matins after the hymn "Having seen the resurrection of Christ".
  - *When:* At Sunday Matins, from the Sunday of the Publican and the Pharisee to the fifth Sunday of Lent.
- **His recording:** one widely shared recording in Church Slavonic ("Покаяния отверзи ми двери"; Artemy Vedel's setting is the best known); a Greek one as a second, if he likes.

## Sources

- *A Manual of the Orthodox Church's Divine Services*, by Archpriest D. Sokolov, translated from the Russian (1899): https://archive.org/details/amanualoftheorth00sokouoft, the chapter "The Weeks of Preparation for Lent" (page 90 or 91; the page is read off the scan when the chants go in). Public domain.
- *The Septuagint Version of the Old Testament, with an English Translation*, Sir Lancelot C. L. Brenton (1851): the English of Psalm 136, as Purify's Bible has it. Public domain.
- Hapgood's *Service Book* (1906) was read for both and has neither: the troparia are not in it, and it names no psalm for the Sundays before Lent.

## What he does, for each recording

On his PC, as before (`docs/chants/ADDING-A-CHANT.md`, step 1):

1. `node scripts/chants/prepare-audio.mjs <file> <slug> <id> --out <a folder outside the repository>`, the slug `psalm-136` or `doors-of-repentance`, the id the language and the choir (as `psalm-135`'s are).
2. `node Homebase/tools/r2/upload.mjs <that folder> chants --dry`, read what it would put, then the same without `--dry`.
3. Tell the chat the slug and the id of each.

## The letters, and what they promise

He chose recordings on December 26, 2026, and a letter asking permission stands ready for each owner whom we can name, for him to send himself. The letters and the list are on his private page (`asks/chants` leads to it): its store keeps his choices (`answers`) and what he has sent (`sent`). No owner is named in this repository.

Whoever lands a chant keeps what the letter says:

- An owner who was asked and has not answered has not said yes. (For the chants before these he took the risk of recordings whose owners were not asked. These are asked, so to go ahead without an answer would be his decision alone.) What was granted goes into `docs/licensing/audio-provenance.md`, in the owner's words.
- The file is the one the owner sends or points to. Nothing is taken from YouTube.
- Free to hear, in the app and on the website, with the choir or the singer named beside it as they wish. The letter tells them that keeping a chant on the phone is part of Plus.
- **Never in an advert, a promo video or on a store's page.**
- Down the same day, if they ever ask.

His rules on recordings are in `docs/plans/v2.1/chants-list.md`.

## What follows here, once a recording is up

The words as sung, heard line by line by a speech model and checked; each word timed (`scripts/chants/time-words.mjs`); the provenance row and the `live.json` line; the cover, looked at, its rights recorded; the page from the drafts above, `awaiting-clergy-review`; the shelf; the tests (`lib/chants`, `lib/player`, `lib/search`); on the branch, the website at his word, and the apps with the 2.1 store builds.

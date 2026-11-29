# The chants' words, one to one with the singing (2.0)

His word, 2026-11-29, on the stretches of a chant that play with no words lit
(his Psalm 117 Arabic report): "So ensure the words are 1-to-1. The lyrics are
1-to-1. for the chants".

**His answer to the plan below, the same day:** "I'm saying just approve all. Don't
worry about the permission slips. Approve all of them and just use it 1-to-1 and ship
it through." So no letters are sent and no printing is waited for: every line is shown
in the words its recording sings, taken from the singing itself, and the risk named to
him (a holder may ask for the words or a recording to come down) is his, accepted. The
rule is in CLAUDE.md ("Chant words as sung, one to one"), the record of every line in
`docs/chants/lyrics-check.md` ("Every line shown"). Parts 1 and 2 of the plan below
are therefore not done; 3 and 4 are done by hearing, not by a reader or a listener.

## What one to one means here

Every line the recording sings is shown, in the words it sings, each word lit
as it is sung; nothing is shown that is not sung. Showing English or another
printing's words over the singing is not one to one, so it is not proposed.

## Where it stands

Build 93's check (`docs/chants/lyrics-check.md`, held by
`lib/chants/__tests__/lyricsCheck.test.ts`) hides every line it could not
confirm both ways: sung as written, and printed in a text we may show
(`docs/editorial-standards.md`: public domain only). A hidden line keeps its
place and time in the data and reaches no reader, so its stretch plays dark.
The timing is not the gap; the words are.

| Recording | Dark lines | Why | Who holds the words sung |
|---|---|---|---|
| Psalm 117, Arabic (Choir of Beirut) | 18 of 48 | The Antiochian liturgical wording; the file prints Van Dyck's (1865), which they do not sing there | The Antiochian Church's psalter. Its text descends from ʿAbd Allāh ibn al-Faḍl's translation, printed at Aleppo in 1706 (public domain), if the sung lines match a printing of it word for word |
| Psalm 135, Arabic (Mount Lebanon Orthodox Choir) | 10 of 40 | 9 the same as above; 1 unsure (a second Alliluia?) | As above |
| Psalm 135, English (Eikona) | 14 of 104 | A modern psalter's wording | Eikona, or the psalter's publisher (`docs/chants/psalm-135-english.md`) |
| The Paschal Canon, English (Eikona) | 53 of 53 | A modern translation; Hapgood (1906) differs in every hymn | Eikona, or the translation's publisher |
| Psalm 135, Serbian | 4 of 104 | Three wordings differ from Daničić (1868) | Not known (the upload names no singer) |
| Psalm 135, Greek | 11 of 104 | Not confirmed by ear; the words (the Septuagint) are public domain | Nobody: needs confirming only |
| The Prayer Rope Anthem, Arabic | 21 of 21 | An automatic transcription with wrong words, and no printed text | A reader on the Discord offered the right words (2026-10-24) |

131 dark lines in all. The provenance record (`docs/licensing/audio-provenance.md`)
lists no licence for these recordings themselves either.

## The plan

1. **Ask the holders, once each** (about 98 lines). One letter per holder,
   asking leave to show the words as sung beside the recording, and, since
   no recording here is licensed, leave for the recording too. Eikona alone
   covers 67 lines (the Paschal Canon and the English Psalm 135). Drafted
   here; he sends. A line shows the day its holder clears it
   (`lib/chants/cleared.ts` is the switch that exists for this).
   Cost: drafting only. Time: weeks, and a holder may refuse.
2. **The free route for the Arabic** (up to 27 lines). Find the sung lines in
   a public-domain printing of the Antiochian psalter (Aleppo 1706, or a
   later old printing). Where they match word for word they show at once,
   cited, under the rule as it stands. The one scanned copy found so far is
   at HMML behind a free registration, which may need his sign-up.
   Cost: research time; it may find nothing.
3. **The Prayer Rope Anthem's Arabic** (21 lines). He posts the reply already
   drafted in `docs/chants/lyrics-check.md` to the reader who offered the
   words; the words are checked against the singing.
4. **The Greek** (11 lines). A listener who knows the chant confirms them, or
   an alignment check of the printed Greek against the recording runs in
   this container (about ten minutes of its processor; no paid service).

For every line that comes in: its words set, timed word by word with
`scripts/chants/time-words.mjs` (minutes of this container's processor per
recording), `hidden` lifted, `lyrics-check.md` and its test updated.

## Not proposed

- Showing words transcribed from a recording without its holder's leave: it
  breaks the public-domain rule and invites a takedown.
- Leaving another printing's words under the singing: not one to one.

## Done when

Every chant's every sung line shows its sung words, lit word by word, and a
walk of the native export, played through, finds no stretch of singing with
no line lit. Until a line is confirmed and allowed, it stays dark.

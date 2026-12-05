# Test build 106: his walk notes

Test build 106 (GitHub Actions run 47564442428, `3133c502`) reached him on 2026-12-05 about 20:30 UTC, at his word ("send me the newest built"). These are his notes from walking it on his phone, in his words, with what each was and its mend as it lands.

## Note 1: switching a chant's words flashes the bars over the player (about 20:40 UTC)

His word, on two screenshots of Now Playing's Words for Agni Parthene, the second taken mid-switch with the mini player and the tab bar drawn over the player's controls: "found a bug switching the transliterations flashes the bottom ui".

What it was, filmed on build 106's export (the full player up on Words, a tap on Ελληνικά): from 222 to 572ms after the tap, the foot of the screen stood 23 levels of grey from where it had been, the mini player and the tab bar over Loop, Ambience, Sleep timer, Read and the play button; at 605ms it was back. A change of the words moves as a tab does (`lib/ui/inPageMove.ts`, since Gate 20 the same day), with the browser's picture of the whole screen. The tab bar and the players at the foot are pictured apart in every such picture, so they stand still while the page changes, and a part pictured apart is drawn over the whole picture of the page. The full player is in that picture, so for the length of the move the bars it covers stood over it.

The mend (2026-12-05, `lib/ui/inPageMove.ts`): while a layer stands over the page (anything `aria-modal`: the full player, a sheet, a dialog), the bars are pictured with the page for the length of the move, under the layer, as they are seen, and get their names back when it ends. `lib/ui/__tests__/barsUnderLayer.test.ts` fails on build 106's code.

Filmed the same way on the mend's export (`6e43551e`), twice: the foot of the screen never moved more than 1.4 levels of grey from where it stood (the words' own fade reaching down), against 23.9 on build 106, and no frame showed the bars. The film is `docs/plans/v2.0/build-106-words-film.mjs`.

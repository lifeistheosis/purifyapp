# 54. The profile's ten pieces

**State, December 26, 19:30 UTC. Answered.** Three things go in at the build: the tiles, the Nativity star and the Dormition lilies. The other eight pieces stay as the app has them today. There is no third round until he shows a look he likes. One ask stays on his page, `asks/piece-paschal-light-2`, until he says what he would change.

His words: "revamped seasonal and profile effects designs", then "we would have to go through each design one by one then a whole pack like this".

| Piece | First round, 10:50 UTC | Second round, 14:16 UTC | What the app shows |
|---|---|---|---|
| Nativity star | **Yes** | | The new drawing |
| Dormition lilies | **Yes** | | The new drawing, once the clergy check has read its source |
| Paschal light | No, without words | Maybe, then **Yes** (his tap, December 28, 19:03 UTC) | Today's, until he has seen it move and a priest has answered question 3 (`kept/second-round.md`) |
| Theophany dove | Maybe: "could be a better design" | No, without words | Today's, without the white light behind it |
| Paschal eggs | Maybe: "unsure" | No, without words | Today's |
| Incense | Maybe: "i see the vision its just not there right now" | No, without words | Today's |
| Gold dust | Maybe: "unsure also could be a better design" | No, without words | Today's |
| Snowfall | Maybe: "snow at the bottom could look way better and the snowflakes are alright" | No, without words | Today's |
| Jordan waters | No, without words | No, without words | Today's |
| Candlelight | No, without words | No, without words | Today's |

`now.jpg` is the whole pack as it goes in: the tiles, the star and the lilies on an open profile, and the window where Plus is tried. `held.patch` holds that and nothing more.

**What his answers say together** (the Overseer's reading, not his words): he took the two quiet, fine frames that go round the picture, and turned down every one that put an object on the card.

## What goes in

- **One tile for all five sets,** three across on a phone and beside the card on a computer, six on a tablet. The plate is the reader's own card, small. The name is whole, on two lines when it needs them, with the day alone under it.
- **A season's piece can be tried before its day.** The card wears it with the app's own "Preview" mark, and the bar says "Theophany dove · Returns January 6". It cannot be saved before its day.
- **Chosen is a fine ring.** A second tap takes a season's piece off again.
- **An effect fills its tile.** Today the tile is a small window on a card five times as wide, and it often looks empty. Now the same specks go the same way at the tile's own size (`--k` in `app/globals.css`). On an open profile nothing of an effect changes.
- **The star and the lilies** (`components/community/profile/art/frames.ts`): each one figure on one gold ring, a finer drawing from 56 px up and a plainer one below.
- **The card is flat,** by his "No spotlight, no glow" (`.claude/rules/design.md`). Out are the light behind the picture, behind five of the older frames, round a name day's picture and round the profile's tabs. A name day keeps its thin ring.
- **The picture stands in its own room:** the name's capitals are 24 px under it, 18 on a small card, so every frame stands clear.

Why each: `kept/first-round.md`.

## The lilies' source, for the clergy check

Read on December 26. Lilies at the feast are written down as the custom of two Greek islands:

- Pastra on Kefalonia, "The Miracle with the Lilies of the Panagia Gravalliotissa", August 17, 2022, no author named, "According to local tradition". Lilies cut about the Ascension are laid before the icon. "The lilies come to life and bud on August 15th for the Feast of the Dormition and Metastasis of the Mother of God." "After the Divine Liturgy of the Feast of the Dormition, the priest distributes them as a blessing to the Christians." https://www.johnsanidopoulos.com/2022/08/the-miracle-with-lilies-of-panagia.html
- Leipsoi in the Dodecanese, by Anastasia Chaini, from the Greek Reporter, August 14, 2011: "According to the custom, held since 1943, spring lilies are placed around the icon, and then die and bloom again in August." https://www.johnsanidopoulos.com/2011/08/august-15th-customs-and-traditions-in.html

**How strong it is:** a blog and a newspaper, about two parishes. Neither names a book or a bishop, and I found none that does. **What a priest is asked:** does he know the custom, and may lilies stand for the feast? If he says no, the lilies go back to today's drawing: one name less in `DRAW` (`art/frames.ts`), and today's `case` back in `AvatarFrame.tsx`.

## The risk

Low: it touches only profiles, and nothing on the server. A member who wears the star or the lilies gets the new drawing at the update. They can take it off or pick another.

## Checked

- **The patch** goes on the branch's newest (`7054aee51`) with a plain `git apply`.
- **Types:** no error. **Lint:** no error; the four warnings in `ProfileEditor.tsx` are there today.
- **Unit tests:** `lib/profile`, `lib/ui`, `lib/i18n`, `components/community`, `components/billing`: 2,062 pass, none fails.
- **Tapped** (`draw.mjs <copy> <port> tap`): the dove before its day has no Save, a second tap takes it off, the star saves and stays on, and only the star is sent.
- **By eye, large:** the tiles moving and still, in Light, in Arabic, and on a phone 360 wide; the star, the lilies, the eggs, the dove and the snow on an open profile; the window where Plus is tried.

**Not checked:** the whole unit suite on this smaller patch, `checkMock` again (it passed on both rounds, whose tiles, star and lilies these are), a real phone, the app's export and its walk.

## For the build

1. **`git apply --3way held.patch`, after notes 26, 31 and 32.** The page that was only for looking is no longer in it. To look again: `git apply --include='app/draft/*' kept/second-round.patch`.
2. **Note 31's card needs 8 px more above its picture** (`pt-6` to `pt-8` in `ReaderCard.tsx`), so the star's point stands clear of its edge.
3. **The whole pack goes on his page once more before it goes live,** as he asked: "then a whole pack like this". `now.jpg` is it.
4. Nothing changes in `scripts/export-walk.mjs`, and there is no new picture in the app.

Size: small. Hard: nothing. Risk: low.

## For the Vault

By Posts, on the board. Two rounds, December 26, 2026:

- **The first round's** candles in a row, river and hanging lamp, three flakes-and-field pieces (gold dust, snowfall, incense), three eggs and dove: `kept/first-round.patch`, seen in `kept/strip.jpg`.
- **The second round's** censer, dove whose wings are the frame, snow field with the white church, one egg, torn gold leaf, drops and bowl, and two brass stands: `kept/second-round.patch`, seen in `kept/rounds.jpg` and `kept/faces.jpg`.

Kept because each is a whole, sourced drawing in code (`kept/second-round.md`, "Where each comes from"), and one could serve elsewhere: a feast's page, a share picture, a card. **The crown of lights is not in the Vault:** he said Maybe to it, and his words are awaited.

## To draw it again

In a copy (`../README.md`, "How a drawing is made") that holds `held.patch` and the page of step 1: `stills.mjs` takes any place, in any language and palette (`MOVE=1` in motion); `draw.mjs` takes the tiles and taps them; `faces.mjs` the frames at every size. `cards.mjs` made the first round's films.

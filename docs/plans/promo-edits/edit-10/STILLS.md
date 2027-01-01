# Promo edit 10, the stills

January 1, 2027. The first two sheets (the eyes of Christ very close, then saints one after another, the words in DM Sans) were drawn from our own habits. His word, 17:56 UTC: **"i don't like the stills. remember use the reference"**. So they were drawn again, each frame beside the reference's own frame for the same moment. Sent to him 18:41 UTC: 18 horizontal, 9 portrait.

**His word, 18:57 UTC: "these stills are surprisingly beautiful. also I would want our long form videos to look like this."** So this look is the edit's, and the long videos' too (`docs/plans/long-form.md`). The film is rendered once his voice and the song are here.

`stills-horizontal.jpg` and `stills-portrait.jpg` hold our frames alone. The reference, its maker, its link and the song are told in the chats and stand in no file.

## The look, measured on the reference

- **A dark library by lamplight.** Brown-black shadows, mahogany, amber where a lamp would stand, sharp in the middle and soft toward the edges, the edges fall off dark. Paintings are darkened, never brightened. One black and white picture among the warm ones.
- **A fine red and cyan edge** toward the sides of each picture, and a little grain.
- **Documents lie there as documents:** old title pages, filling the frame, cut fast one after another as the voice names them.
- **Letters: Cormorant Garamond, white.** A card's main line in wide capitals, about 11 in 100 of the height and 78 in 100 of the width, its middle a little above the middle of the picture. Over and under it small italic capitals, half bold. The voice's words at the foot in italic, one line, on a part of the picture that has fallen dark. (House letters are DM Sans and Lora. Here the reference is copied in its full style, his rule.)
- **Motion, when it is rendered:** a slow move in, with depth. No zoom that lands, no pulse, no smear.

## The frames

| | Words | Picture | From |
|---|---|---|---|
| 1 | Come with me, two thousand years back. | A monk of Sinai holds up a painted Gospel in the door of the library, 1898 to 1914 | Library of Congress, 2019698511 (`matpc 07260`) |
| 2 | We're going to meet the people who carried the Bible to you, | The Bible of 1611, Moses and Aaron at its sides | archive.org, `Bible1611`, leaf 2 |
| 3 | and died for the Christ inside it. | "Martyrdoms of St. Ignatius and St. Polycarp, written by those who were present at their sufferings", London, 1719 | archive.org, `genuineepistleso1719wake`, leaf 4 |
| card | INTRODUCING / **PURIFY** / THE LIBRARY OF THE ANCIENT CHURCH | The shelves of Sinai, about 1900 to 1920 | Library of Congress, 2019695736 (`matpc 02051`) |
| 4 | If you don't know the councils that defended your faith, | The council of Constantinople, 381: the Gospel on the throne. Painted about 880, kept in Paris | `public/history/media/first-council-of-constantinople.v1.jpg` |
| 5 | then you've only read the last page of your own story. | The Holy Fire at the tomb in Jerusalem, 1941 | Library of Congress, 2019694721 (`matpc 04429`) |
| 6 | The Scriptures, the saints, the Fathers. | An old Gospel in manuscript, open at the first words of St. John, 1909, in color | Library of Congress, 2018678908 (`ppem 01675`) |
| card | LEARN THE / **ART OF PRAYER** | A golden icon screen with its lamps, Yaroslavl, 1997 | Library of Congress, 2018681886 (`ppmsc 04243`) |
| 7 | The Fathers don't just tell you about God. | A monk of Sinai before his shelves, 1923. In portrait he holds the silver Gospel | Library of Congress, 2019700016 (`matpc 09616`) |
| 8 | Words written to be prayed, and not just read. | The hand of the Apostle Paul, Rembrandt, about 1657 | National Gallery of Art, Washington |
| card | DISCOVER YOUR / **INHERITANCE** | Looking up in the painted church of Elijah the Prophet, Yaroslavl, 1994. In portrait: the cathedral of Solvychegodsk, 1996 | Library of Congress, 2018681913 (`ppmsc 04270`), 2018681413 (`ppmsc 03000`) |
| 9 | Rome gave the first Christians fire, crosses and wild beasts. | The last prayer of the martyrs, Gérôme, 1863 to 1883 | The Walters Art Museum, Baltimore, 37.113 |
| 10 | Then one day the emperor called their bishops to Nicaea, | The council of Nicaea, a print by Picart, 1704 | Rijksmuseum, Amsterdam |
| 11 | What happened to Rome? | St. Ambrose and the emperor Theodosius, Rubens, about 1615 | Kunsthistorisches Museum, Vienna, GG 524 |
| | **Light of Light, true God of true God** | The manuscripts of Sinai, near, almost in the dark | as the card PURIFY |
| 12 | The Creed that began there is still confessed today, | Two old women with the Holy Fire, Jerusalem, 1936, black and white | Library of Congress, 2019707572 (`matpc 16795`) |
| 13 | and you'll find your way home. | A monk lights an oil lamp before the manger in Bethlehem, 1934 to 1939 | Library of Congress, 2019713299 (`matpc 22414`) |
| card | PURIFYAPP.NET / **COME AND SEE** | The tomb of Christ from above, with the people around it, 1941. "Come, see the place where the Lord lay" | Library of Congress, 2019704722 (`matpc 14517`) |

Every photograph of the Library of Congress above says "No known restrictions on publication". No picture is held in Greece or Italy (`docs/plans/saints/heritage-list/`).

More title pages are toned and ready for the fast cutting: St. Justin 1709 (`apologiesofjusti01reev`, leaf 6), St. Macarius 1721 (`primitivemoralit00maca`, leaf 4), the Philokalia, Athens 1893 (`Philokalia1893GreekAthens`, leaf 0), the Slavonic Bible of 1751 (`bibliasiriechkni01luik`, leaf 6), St. Athanasius 1891 (`stathanasiusonth00athauoft`, leaf 6).

## To fetch them again

- Library of Congress, large: `https://tile.loc.gov/image-services/iiif/master:pnp:matpc:07200:07260u/full/!4000,4000/0/default.jpg` (the folder is the number with its last two figures as 00). Church interiors in color: `service:pnp:ppmsc:04200:04243v/full/!3000,3000/`.
- archive.org, a page: `https://archive.org/download/<id>/page/n<leaf>_w2600.jpg`.

## The tools, in `make/`

`STILLS=<folder with the pictures> python3 wide.py [names]` and `tall.py [names]` draw the frames, `node letters.mjs wide|tall [names]` sets the words over them. `look.py` holds the look, `frames.mjs` the words in the script's order. The names of the picture files are in `wide.py` and `tall.py`.

## Before the film is rendered

1. Larger copies of three pictures: the council of 381 (947 wide), Rubens' Ambrose (1,170), Gérôme's martyrs (1,800).
2. The title page of 1719 is from a book that prints St. Polycarp's answer in Wake's English. Our script has Kirsopp Lake's of 1913. If a page with the answer is shown near, the voice and the page must say the same.
3. A caption under an old photograph names the place and the year alone.
4. Nobody's face is moved, animated or changed: the photographs are toned, lit and cropped.

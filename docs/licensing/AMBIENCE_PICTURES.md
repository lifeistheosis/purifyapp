# The ambience sounds' pictures

One picture for each sound of the ambience sheet, large on its stage and small
in the row it is chosen from (N36; Ven's tap of January 1, 2027: new pictures).
Policy, matching `SECTION_MEDIA.md` and `icon-provenance.md`: **a picture ships
only if its source and licence are recorded here.** Public domain or CC0 alone,
never one made by a model, never a photograph of a contemporary icon. Where a
picture's own page asks that its maker be named, it is named on the credits
page too (`lib/credits/photos.ts` reads it from `lib/ambience/ambience.ts`).

They live in `public/audio/ambience/art/` and ride in the apps, so the sheet has
them with no signal: each 1200 by 900, and the same cut at 320 by 240
(`<sound>.small.webp`), all twenty together about a megabyte.
`lib/ambience/__tests__/pictures.test.ts` holds each file to its size, its
record here and its licence.

## Shipped

Nine old paintings, and for the wooden board a color plate of 1913, since no
free painting of one was found. Each licence was read on the picture's own page
on 2027-01-02. The ones marked * stand in a test build alone until Ven has heard
their sound.

| File | Sound | What it shows | Maker | Title and year | Held by | Licence | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `bell.webp` | Bell and stillness | A monastery across a river bend at evening, a boat crossing to it | Isaac Levitan (1860 to 1900) | Evening Bells, 1892 | Tretyakov Gallery, Moscow | Public domain (PD-Art, PD-old-100) | [Commons](https://commons.wikimedia.org/wiki/File:1892_Levitan_Abendglocken_anagoria.JPG) |
| `peal.webp` | Cathedral bells | A walled monastery's domes and bell tower against a yellow evening sky, a boat and women washing on the near water | Alexey Bogolyubov (1824 to 1896) | Ipatiev Monastery near Kostroma, 1861 | The page names no museum | Public domain (PD-Art, PD-old) | [Commons](https://commons.wikimedia.org/wiki/File:Bogolubov_ipatjevskiy_monas.jpg) |
| `board.webp` | The wooden board * | The great board itself on its chains in the wooden gallery of Docheiariou, Mount Athos, an old monk leaning on the rail | Stéphane Passet (1875 to 1941), a photographer: a color plate (autochrome) | Mont Athos, Dochiariou, Gong pour appeler les moines aux Offices, 13 September 1913 | Musée départemental Albert-Kahn, Boulogne-Billancourt, A 3809 | CC0, as its page says: "Domaine public", "Librement réutilisable (CC-00) - Domaine Public" | [The museum](https://collections.albert-kahn.hauts-de-seine.fr/document/mont-athos-dochiariou-gong-pour-appeler-les-moines-aux-offices/617a7a3dcf8b8968b334f2fc) |
| `fire.webp` | Fire * | Three men at a small cooking fire under a rock arch, the full moon over the sea beside them | Ivan Aivazovsky (1817 to 1900) | Moonlit Night, 1850s | Yekaterinburg Museum of Fine Arts, Zh-972 | Public domain (PD-Art, PD-old) | [Commons](https://commons.wikimedia.org/wiki/File:Moonlit_Night_(Aivazovsky).jpg) |
| `night.webp` | Night with crickets * | A thatched cottage under a full moon, a windmill far off, ox carts coming home across the field | Ivan Aivazovsky (1817 to 1900) | Ukrainian Landscape at Night, 1870, signed and dated | Private collection (MacDougall's, June 3, 2015, lot 43) | Public domain (PD-Art, PD-old) | [Commons](https://commons.wikimedia.org/wiki/File:%D0%98%D0%B2%D0%B0%D0%BD_%D0%9A._%D0%90%D0%B9%D0%B2%D0%B0%D0%B7%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_-_%D0%A3%D0%BA%D1%80%D0%B0%D0%B8%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D0%BF%D0%B5%D0%B9%D0%B7%D0%B0%D0%B6_%D0%BD%D0%BE%D1%87%D1%8C%D1%8E_(1870).jpg) |
| `rain.webp` | Rain | Two under one umbrella and a third walker on a wet track through a misty oak wood | Ivan Shishkin (1832 to 1898) | Rain in an Oak Forest, 1891, signed and dated | Tretyakov Gallery, Moscow, 24794 | Public domain (PD-Art, PD-old) | [Commons](https://commons.wikimedia.org/wiki/File:Iwan_Iwanowitsch_Schischkin_-_Rain_in_an_Oak_Forest.jpg) |
| `stream.webp` | Stream * | A log footbridge over an old mill dam, dark water on both sides, the wood behind it at dusk | Isaac Levitan (1860 to 1900) | By the Mill Pool, 1892, signed and dated | Tretyakov Gallery, Moscow, 1484 | Public domain (PD-Art, PD-old-100) | [Commons](https://commons.wikimedia.org/wiki/File:%D0%9B%D0%B5%D0%B2%D0%B8%D1%82%D0%B0%D0%BD_%D0%A3_%D0%BE%D0%BC%D1%83%D1%82%D0%B0.jpg) |
| `sea.webp` | The sea | Two fishing boats hauling in their nets on a dark swell at dusk, other ships far off | Konstantinos Volanakis (1837 to 1907) | Hauling in the Nets, not dated, signed in Greek | A private collection in Athens before its sale (Bonhams, sale 16795, lot 24); not known since | Public domain (PD-Art, PD-old-100) | [Commons](https://commons.wikimedia.org/wiki/File:%CE%9A%CF%89%CE%BD%CF%83%CF%84%CE%B1%CE%BD%CF%84%CE%AF%CE%BD%CE%BF%CF%82_%CE%92%CE%BF%CE%BB%CE%B1%CE%BD%CE%AC%CE%BA%CE%B7%CF%82_-_%CE%91%CE%BD%CE%AC%CF%83%CF%85%CF%81%CF%83%CE%B7_%CF%83%CF%84%CE%B1_%CE%B4%CE%AF%CF%87%CF%84%CF%85%CE%B1.jpg) |
| `wind.webp` | Wind | Young trees bent by the wind at the edge of a field under a storm sky | Fyodor Vasilyev (1850 to 1873) | The Gust of Wind, 1860s or 1870s, signed | Nizhny Novgorod State Art Museum | Public domain (PD-Art-100) | [Commons](https://commons.wikimedia.org/wiki/File:Fyodor_Vasilyev_The_gust_of_wind_Nizhny_Novgorod_crop.jpg) |
| `birds.webp` | Morning birds | Rooks at their nests in bare birches at the end of winter, a village church and its bell tower behind | Alexei Savrasov (1830 to 1897) | The Rooks Have Returned, 1871, signed and dated | Tretyakov Gallery, Moscow | Public domain (PD-Art, PD-old-100) | [Commons](https://commons.wikimedia.org/wiki/File:Aleksey_Savrasov_-_%D0%93%D1%80%D0%B0%D1%87%D0%B8_%D0%BF%D1%80%D0%B8%D0%BB%D0%B5%D1%82%D0%B5%D0%BB%D0%B8_-_Google_Art_Project.jpg) |

On Commons each of the nine gives `LicenseShortName` Public domain and
`Copyrighted` False, and no credit is owed; their makers are named here all the
same.

**The board.** The museum's terms
(<https://collections.albert-kahn.hauts-de-seine.fr/cgu_media>) ask that the title and
the author be named and the picture not be distorted, and invite a user to name
the museum and the number. So it is on the credits page: "Stéphane Passet, Musée
départemental Albert-Kahn, Département des Hauts-de-Seine, A 3809", with the
title whole. The file is the one the museum's public page shows; its download
button asks for an account and for terms to be accepted, and neither was done.

## What is not certain

- **Night.** Signed, dated and sold as Aivazovsky's own in 2015; in 2007 another
  house had sold the same picture as only "attributed to" him. It is free either
  way.
- **Fire.** Its decade, its size and its number come from Commons and Wikidata;
  the museum's own page for it was gone on the day.
- **Cathedral bells.** Commons names no museum for it; two picture sites give
  the Tretyakov Gallery.
- **Wind.** The State Catalogue's number on its page could not be looked up from
  here. The signature was read on the picture itself.

## How they were made

From the largest copy Commons or the museum gave (Commons refused this address
most of the full originals on the day, with "429"), each opened and looked at,
whole and cut. Each was cut once to four by three round its subject (the place
of every cut is in the table), scaled and saved as WebP, at quality 58 for the
large and 76 for the small. The colors were not touched; the night's file
carries an Adobe RGB profile and was turned to sRGB, so that it looks the same
everywhere. `ground` in `lib/ambience/ambience.ts` is the file's mean color,
which shows under it until it paints.

| Sound | Copy it was cut from | The cut: x, y, width, height |
| --- | --- | --- |
| bell | 1920 by 1477 | 150, 40, 1700, 1275 |
| peal | 1920 by 1176 | 230, 185, 1310, 982 |
| board | 1519 by 2048 | 125, 340, 1352, 1014 |
| fire | 1920 by 1475 | 20, 300, 1560, 1170 |
| night | 1920 by 1541 | 20, 260, 1690, 1268 |
| rain | 2111 by 1300 | 189, 0, 1733, 1300 |
| stream | 1920 by 1360 | 60, 10, 1780, 1335 |
| sea | 1920 by 1051 | 430, 40, 1330, 998 |
| wind | 3840 by 2853 | 60, 60, 3660, 2745 |
| birds | 1920 by 2514 | 20, 240, 1880, 1410 |

## Left

The six photographs before these (raindrops on a window, a song thrush, two
bells, Simonopetra over the sea, Gergeti) are kept with their record in
`docs/plans/update-notes/library/kept/ambience-photos/`. The website and the
apps in the stores still show them.

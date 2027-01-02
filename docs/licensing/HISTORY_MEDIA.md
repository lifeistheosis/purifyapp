# Orthodox History picture provenance

One picture at the top of each event of Orthodox History (1.7): the owner's
note 20 of 2026-10-16 (History "needs better structure and photos") and his
word the same day that the photos are wanted, one per event and free for
every reader. Policy, matching `SAINT_HEROES.md`, `COVER_ICONS.md` and
`SECTION_MEDIA.md`: **a picture ships only if its source and licence are
documented here.** The same records are the `media` of each event in
`lib/history/events.ts`, which `lib/history/__tests__/events.integrity.test.ts`
holds (every field present, the file on disk and a real picture, the licence
in the allowed set).

**Public domain only, for the twenty of 1.7.** Every file below is public
domain or CC0 as its own Commons page states it, read on 2026-10-16 (the
file's `LicenseShortName` and the licence section of the page).
`scripts/fetch-history-media.mjs` reads both again on every run and writes
nothing that fails, nor anything whose licence section also names a CC BY,
BY-SA or GFDL licence. No licence here is inferred. (The eleven older
pictures, St John Chrysostom's one and the three events with more pictures,
Florence, Ukraine and 2018, are kept as they were; they include CC BY and
BY-SA photographs, credited on their plates.)

**Every picture was opened and looked at** before it was cut, and every cut
was opened again: the right subject, read from its inscription or its
catalogue entry; sharp; whole heads and haloes; nothing outside the painted
field (no museum clamp, no board edge, no film border, no watermarked margin);
and nothing enlarged. A wide picture is a 16:9 cut written 1,200 wide; every
other is shown whole, written to fit 1,200 by 1,200 (the cap
`scripts/optimize-images.mjs` holds this folder to). The contact sheet of the
twenty is `Homebase/boards/purify-master/r17/shots/history-contact.png`.

**Where they live.** `public/history/media/` on the website, served to the
apps from the website (`lib/history/media.ts`, `lib/media/streamed.ts`) and
never inside the apps: the native build sets the folder aside
(`scripts/native-build.mjs`). With no signal an event page has no picture,
and the account stands alone. The sixteen pictures of 1.6, about 4.3 MB, left
the bundle with it. A replaced picture gets a new name (`pentecost.v2.jpg`).

The originals are kept outside the repository, one folder each, in
`Homebase/tools/history/download/<event>/`, the rejected ones in
`Homebase/tools/history/rejected/`.

## The twenty (2026-10-16)

| File | Event | The work | Artist, as the page gives it | Date of the work | Licence (Commons) | Source |
|---|---|---|---|---|---|---|
| `pentecost.v1.jpg` | Pentecost | Pentecost, icon from the Dormition cathedral of the Kirillo-Belozersky monastery | Anonymous | circa 1497 | Public domain (PD-Art, PD-old-100-expired) | [Pentecost (Kirillo-Belozersk).jpg](https://commons.wikimedia.org/wiki/File:Pentecost_(Kirillo-Belozersk).jpg) |
| `council-of-jerusalem.v1.jpg` | The Council of Jerusalem | The Synaxis of the Twelve Apostles, the Pushkin Museum | Anonymous master of Constantinople | early 14th century | Public domain (PD-Art, PD-old-100-expired) | [Synaxis of the Twelve Apostles by Constantinople master (early 14th c., Pushkin museum).jpg](https://commons.wikimedia.org/wiki/File:Synaxis_of_the_Twelve_Apostles_by_Constantinople_master_(early_14th_c.,_Pushkin_museum).jpg) |
| `great-persecution.v1.jpg` | The Great Persecution | The twenty thousand martyrs of Nicomedia, Menologion of Basil II (Vat. gr. 1613) | The Menologion's illuminators | circa 985 | Public domain (PD-Art, PD-old-100-expired) | [20,000 martyrs of Nicomedia (Menologion of Basil II).jpg](https://commons.wikimedia.org/wiki/File:20,000_martyrs_of_Nicomedia_(Menologion_of_Basil_II).jpg) |
| `anthony-and-the-desert.v1.jpg` | St Anthony and the desert | St Anthony the Great, an icon of the Arabic tradition (Lebanon) | Unknown | 18th century | Public domain (PD-Lebanon) | [Anthony the Great icon (lebanon).jpg](https://commons.wikimedia.org/wiki/File:Anthony_the_Great_icon_(lebanon).jpg) |
| `edict-of-milan.v1.jpg` | The Edict of Milan | Sts Constantine and Helena with the Cross, an icon of the Arabic tradition | Saliba Bin Yuhanna | 14th century | Public domain (PD-art-old-100) | [Saint Constantin and Helena, mother of Constantine I icon, Syria (14th Century).jpg](https://commons.wikimedia.org/wiki/File:Saint_Constantin_and_Helena,_mother_of_Constantine_I_icon,_Syria_(14th_Century).jpg) |
| `first-council-of-nicaea.v1.jpg` | The First Council of Nicaea | The First Ecumenical Council | Michael Damaskinos | 1591 | Public domain (PD-old-70, PD-US-expired) | [First Council of Nicaea Michael Damaskinos.png](https://commons.wikimedia.org/wiki/File:First_Council_of_Nicaea_Michael_Damaskinos.png) |
| `first-council-of-constantinople.v1.jpg` | The First Council of Constantinople | The Second Council, Homilies of St Gregory the Theologian (Paris gr. 510), folio 355 | Unknown | circa 880 | Public domain (PD-Art, PD-old-100-expired) | [CouncilOfConstantinople381BnFMSGr510.jpg](https://commons.wikimedia.org/wiki/File:CouncilOfConstantinople381BnFMSGr510.jpg) |
| `council-of-ephesus.v1.jpg` | The Council of Ephesus | Sketch for the mural of the Third Council, Cathedral of Christ the Saviour | Vasily Surikov | 1876 | Public domain (PD-old) | [Third Ecumenical council by V.Surikov (1876).jpg](https://commons.wikimedia.org/wiki/File:Third_Ecumenical_council_by_V.Surikov_(1876).jpg) |
| `council-of-chalcedon.v1.jpg` | The Council of Chalcedon | The Fourth Council, fresco, Ferapontov monastery | Dionisius | 1502 | Public domain (PD-Art, PD-old-auto-expired) | [EcumenicalCouncil 4th 11-18.jpg](https://commons.wikimedia.org/wiki/File:EcumenicalCouncil_4th_11-18.jpg) |
| `second-council-of-constantinople.v1.jpg` | The Fifth Ecumenical Council (1.8) | The Fifth Ecumenical Council, fresco, Cathedral of the Nativity of the Theotokos, Ferapontov Monastery | Dionisius | about 1502 | Public domain (PD-Art, PD-old-100-expired), read 2026-10-21 | [Пятый Вселенский Собор.jpg](https://commons.wikimedia.org/wiki/File:%D0%9F%D1%8F%D1%82%D1%8B%D0%B9_%D0%92%D1%81%D0%B5%D0%BB%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D0%A1%D0%BE%D0%B1%D0%BE%D1%80.jpg) |
| `third-council-of-constantinople.v1.jpg` | The Sixth Ecumenical Council (1.8) | The Sixth Ecumenical Council (Third of Constantinople), fresco, Ferapontov Monastery; cut to the scene, leaving out the strip of the fresco above and the wall ledge below | Dionisius | 1502 | Public domain (PD-Art, PD-old-auto-expired), read 2026-10-21 | [EcumenicalCouncil 6th 07-07.jpg](https://commons.wikimedia.org/wiki/File:EcumenicalCouncil_6th_07-07.jpg) |
| `martyrdom-of-ignatius.v1.jpg` | martyrdom-of-ignatius (1.8) | The translation of the relics of St Ignatius, Menologion of Basil II (Vat. gr. 1613) | The Menologion's illuminators | about 985 | Public domain, read 2026-10-22 | [Ignatius of Antioch (Menologion of Basil II).jpg](https://commons.wikimedia.org/wiki/File:Ignatius_of_Antioch_(Menologion_of_Basil_II).jpg) |
| `martyrdom-of-polycarp.v1.jpg` | martyrdom-of-polycarp (1.8) | St Polycarp in the procession of martyrs, Sant'Apollinare Nuovo, Ravenna | The Master of Sant'Apollinare | about 526 | Public domain, read 2026-10-22 | [St Polycarp-ApollinareNuovoRavenna.JPG](https://commons.wikimedia.org/wiki/File:St_Polycarp-ApollinareNuovoRavenna.JPG) |
| `apologies-of-justin-martyr.v1.jpg` | apologies-of-justin-martyr (1.8) | St Justin the Philosopher, Stavronikita Monastery, Mount Athos | Theophanes the Cretan | 1545 to 1546 | Public domain, read 2026-10-22 | [Saint Justin Martyr by Theophanes the Cretan.jpg](https://commons.wikimedia.org/wiki/File:Saint_Justin_Martyr_by_Theophanes_the_Cretan.jpg) |
| `missions-of-apostle-paul.v1.jpg` | missions-of-apostle-paul (1.8) | The Holy Apostles Peter and Paul, Novgorod school, from Belozersk | unknown | 12th to 13th century | Public domain, read 2026-10-22 | [The Holy Apostles Peter and Paul. Novgorod School of Icon Painting, 12th-13th centuries. Belozersk.jpg](https://commons.wikimedia.org/wiki/File:The_Holy_Apostles_Peter_and_Paul._Novgorod_School_of_Icon_Painting,_12th-13th_centuries._Belozersk.jpg) |
| `neronian-persecution.v1.jpg` | neronian-persecution (1.8) | The Apostle Peter with scenes of the lives of Peter and Paul (the top row), Pskov | unknown | late 17th century | Public domain, read 2026-10-22 | [Икона Апостол Пётр XVII Псков.jpg](https://commons.wikimedia.org/wiki/File:%D0%98%D0%BA%D0%BE%D0%BD%D0%B0_%D0%90%D0%BF%D0%BE%D1%81%D1%82%D0%BE%D0%BB_%D0%9F%D1%91%D1%82%D1%80_XVII_%D0%9F%D1%81%D0%BA%D0%BE%D0%B2.jpg) |
| `foundation-of-constantinople.v1.jpg` | foundation-of-constantinople (1.8) | The southwestern entrance mosaic, Hagia Sophia, Constantinople | Byzantine mosaicists; photograph by Myrabella | 10th century (photographed 2013; the date as Dumbarton Oaks' editors and Liz James give it, corrected 2027-01-02) | Public domain, read 2026-10-22 | [Hagia Sophia Southwestern entrance mosaics 2.jpg](https://commons.wikimedia.org/wiki/File:Hagia_Sophia_Southwestern_entrance_mosaics_2.jpg) |
| `first-iconoclasm.v1.jpg` | first-iconoclasm (1.8) | The Chludov Psalter, folio 67r, State Historical Museum, Moscow | unknown Byzantine illuminator | mid-9th century | Public domain, read 2026-10-22 | [Clasm Chludov.jpg](https://commons.wikimedia.org/wiki/File:Clasm_Chludov.jpg) |
| `second-iconoclasm.v1.jpg` | second-iconoclasm (1.8) | St Theodore the Studite, Menologion of Basil II (Vat. gr. 1613) | The Menologion's illuminators | about 985 | Public domain, read 2026-10-22 | [Theodore Studite (Menologion of Basil II) page.jpg](https://commons.wikimedia.org/wiki/File:Theodore_Studite_(Menologion_of_Basil_II)_page.jpg) |
| `arian-controversy-begins.v1.jpg` | arian-controversy-begins (1.8) | St Athanasius of Alexandria, from Sozopol, National Art Gallery, Sofia | unknown | end of the 17th century | Public domain, read 2026-10-22 | [Saint-Athanasius-of-Alexandria-icon-Sozopol-Bulgaria-17century.jpg](https://commons.wikimedia.org/wiki/File:Saint-Athanasius-of-Alexandria-icon-Sozopol-Bulgaria-17century.jpg) |
| `irenaeus-against-heresies.v1.jpg` | irenaeus-against-heresies (1.8) | St Irenaeus, bishop of Lyons, engraving, Rijksmuseum RP-P-1907-47 | anonymous (Rijksmuseum) | 17th century | CC0, read 2026-10-22 | [H. Ireneüs van Lyon, RP-P-1907-47.jpg](https://commons.wikimedia.org/wiki/File:H._Irene%C3%BCs_van_Lyon,_RP-P-1907-47.jpg) |
| `photian-council.v1.jpg` | photian-council (1.8) | St Photius baptizes the Bulgarians, Illustrated Chronicle of Ivan the Terrible, book 13, page 414 | Russian manuscript illuminators | 1560s to 1570s | Public domain, read 2026-10-22 | [Facial Chronicle - b.13, p.414 - Photios baptising king of Bulgars.gif](https://commons.wikimedia.org/wiki/File:Facial_Chronicle_-_b.13,_p.414_-_Photios_baptising_king_of_Bulgars.gif) |
| `moscow-patriarchate-established.v1.jpg` | moscow-patriarchate-established (1.8) | Patriarch Job at the Liturgy, the Godunov Psalter, Russian State Library | Moscow illuminators | 1594 | Public domain, read 2026-10-22 | [Godunov Psalter (1594, RGB) - The mass (detail - Job).jpg](https://commons.wikimedia.org/wiki/File:Godunov_Psalter_(1594,_RGB)_-_The_mass_(detail_-_Job).jpg) |
| `non-chalcedonian-estrangement.v1.jpg` | non-chalcedonian-estrangement (1.8) | Christ and the Abbot Mena, from the monastery of Bawit, Egypt, the Louvre | Coptic icon painter | 6th to 8th century | Public domain, read 2026-10-22 | [Kristus a svatý Menas.jpg](https://commons.wikimedia.org/wiki/File:Kristus_a_svat%C3%BD_Menas.jpg) |
| `second-council-of-nicaea.v1.jpg` | The Second Council of Nicaea | The Seventh Council, Menologion of Basil II (Vat. gr. 1613), folio 108 | The Menologion's illuminators | 11th century as the page gives it (the Menologion is dated about 985) | Public domain (PD-old) | [Menologion of Basil 024.jpg](https://commons.wikimedia.org/wiki/File:Menologion_of_Basil_024.jpg) |
| `triumph-of-orthodoxy.v1.jpg` | The Triumph of Orthodoxy | The Triumph of Orthodoxy, the British Museum | anonymous | between 1375 and 1425 | Public domain (PD-Art, PD-old-100-expired) | [Triumph orthodoxy.jpg](https://commons.wikimedia.org/wiki/File:Triumph_orthodoxy.jpg) |
| `mission-of-cyril-and-methodius.v1.jpg` | The mission of Cyril and Methodius | Sts Cyril and Methodius, the Enlighteners | Avram Dichov | 1892 | Public domain (PD-old) | [Sts. Cyril and Methodius Bulgarian Enlighteners Icon by Avram Dichov, 1892.jpg](https://commons.wikimedia.org/wiki/File:Sts._Cyril_and_Methodius_Bulgarian_Enlighteners_Icon_by_Avram_Dichov,_1892.jpg) |
| `conversion-of-kievan-rus.v1.jpg` | The baptism of Rus | The Baptism of Prince Vladimir, sketch for the fresco in St Volodymyr's Cathedral, Kyiv | Viktor Vasnetsov | 1890 | Public domain (PD-Art, PD-old-auto-expired) | [Vasnetsov Bapt Vladimir.jpg](https://commons.wikimedia.org/wiki/File:Vasnetsov_Bapt_Vladimir.jpg) |
| `great-schism-1054.v1.jpg` | 1054 | Christ between Constantine IX Monomachos and the Empress Zoe, Hagia Sophia | Byzantine mosaicists; photograph by Myrabella | 11th century (photographed 2012) | Public domain and CC0 (Licensed-PD-Art: PD-old-100-expired, CC-zero) | [Empress Zoe mosaic Hagia Sophia.jpg](https://commons.wikimedia.org/wiki/File:Empress_Zoe_mosaic_Hagia_Sophia.jpg) |
| `sack-of-constantinople-1204.v1.jpg` | The sack of Constantinople | The crusaders' assault on Constantinople, David Aubert's Croniques abregies, vol. 2, folio 205r | Loyset Liédet | 15th century | Public domain (PD-Art, PD-old-auto-expired) | [ConquestOfConstantinopleByTheCrusadersIn1204.jpg](https://commons.wikimedia.org/wiki/File:ConquestOfConstantinopleByTheCrusadersIn1204.jpg) |
| `hesychast-councils.v1.jpg` | The hesychast councils | St Gregory Palamas, the Pushkin Museum | A master of northern Greece (Thessalonica?) | early 15th century | Public domain (PD-Art) | [Gregor Palamas by North Greece anonym (15th c., Pushkin museum).jpg](https://commons.wikimedia.org/wiki/File:Gregor_Palamas_by_North_Greece_anonym_(15th_c.,_Pushkin_museum).jpg) |
| `fall-of-constantinople.v1.jpg` | The fall of Constantinople | The siege of Constantinople, Bertrandon de la Broquière's Voyage d'Outremer (BnF fr. 9087), folio 207v | Jean Le Tavernier (named in the page's description) | after 1455 | Public domain (PD-Art, PD-old-100-1923) | [Le siège de Constantinople (1453) by Jean Le Tavernier after 1455.jpg](https://commons.wikimedia.org/wiki/File:Le_si%C3%A8ge_de_Constantinople_(1453)_by_Jean_Le_Tavernier_after_1455.jpg) |
| `philokalia-published.v1.jpg` | The Philokalia | St Nikodemos the Hagiorite, engraved portrait | Antonios Zoulianis (engraved, Venice) | 1818 (the page dates the file 1819) | Public domain (PD-old-100) | [Άγιος Νικόδημος ο Αγιορείτης.jpg](https://commons.wikimedia.org/wiki/File:%CE%86%CE%B3%CE%B9%CE%BF%CF%82_%CE%9D%CE%B9%CE%BA%CF%8C%CE%B4%CE%B7%CE%BC%CE%BF%CF%82_%CE%BF_%CE%91%CE%B3%CE%B9%CE%BF%CF%81%CE%B5%CE%AF%CF%84%CE%B7%CF%82.jpg) |
| `alaska-mission.v1.jpg` | The Alaska mission | The chapel of Sts Sergius and Herman of Valaam, Spruce Island (HABS AK-52-2) | Historic American Buildings Survey, National Park Service | undated on its page | Public domain (PD-USGov-NPS) | [WEST FRONT - Saints Sergius and Herman of Valaam Russian Orthodox Chapel, Spruce Island ... HABS AK,12-MOLA,1-2.tif](https://commons.wikimedia.org/wiki/File:WEST_FRONT_-_Saints_Sergius_and_Herman_of_Valaam_Russian_Orthodox_Chapel,_Spruce_Island,_Ouzinkie,_Kodiak_Island_Borough,_AK_HABS_AK,12-MOLA,1-2.tif) |
| `bolshevik-persecution.v1.jpg` | The Bolshevik persecution | The Local Council of the Russian Church, Moscow, after Patriarch Tikhon's election | anonymous | 1917 | Public domain (PD-old-100-expired) | [Highest authority of Russian Orthodox Church in 1917.jpg](https://commons.wikimedia.org/wiki/File:Highest_authority_of_Russian_Orthodox_Church_in_1917.jpg) |

`public/today/pentecost.v1.webp` is `pentecost.v1.jpg` whole, saved again for the first screen of Today: the apps carry no file of
`/history/media/`, so there it was a picture that never came.

### Notes on the twenty

- **Pentecost** replaces the Novgorod icon of 1.6 (545 by 727, too small for
  a plate on a phone without enlarging it).
- **The Edict of Milan.** The page dates the icon to the 14th century and
  names Saliba Bin Yuhanna, after the 2003 catalogue Icônes arabes (Institut
  du monde arabe). Its style (the ermine and the patterned robes) reads later,
  of the Aleppo school; the date and the name are kept as the page gives them
  and marked so in the registry, not corrected by guesswork. The subject is
  certain: the two are named in Arabic on the gold.
- **The First Council of Nicaea** replaces the photograph of a fresco used in
  1.6 (CC BY-SA 3.0, its fresco's date uncertain, the photograph skewed with
  the ceiling beams in it).
- **The First Council of Constantinople.** The manuscript's paint is flaked
  across the page; that is the page as it is, not a fault of the scan.
- **The Council of Ephesus** is Surikov's sketch, with its painted arch: no
  icon of the council was found at a size that would not be enlarged (below).
- **The Second Council of Nicaea.** The scan's parchment margin carries the
  library's printed mark; the cut is inside the miniature's red frame line,
  and no mark is inside it (checked at full size).
- **1054** shows the emperor of that summer, Constantine IX, beside Christ in
  Hagia Sophia, where the bull was laid; no picture of the event itself exists
  at a usable size.
- **The sack of 1204** replaces Delacroix's painting of 1840 (bodies and bare
  figures across its foreground) with a 15th-century miniature of the
  assault.
- **The fall of Constantinople** replaces Benjamin-Constant's painting of 1876
  (the conqueror riding over the dead) with a miniature made within a few
  years of the siege.
- **The Philokalia.** No picture of the 1782 Venice edition is on Commons. The
  engraving of St Nikodemos, its editor, was made nine years after his repose.
- **The Alaska mission.** Icons of St Herman are modern and in copyright, and
  the photographs of Kodiak before 1900 on Commons are under 800 pixels. The
  chapel on Spruce Island stands over the place of St Herman's first grave;
  the photograph is a work of the US government.
- **The Bolshevik persecution** is a 16:9 cut on the hierarchs of the Local
  Council of 1917; many of the men at that table became the new martyrs.

### Cut again for 1.7.1 (2026-10-17)

The owner: no picture shows white in its corners or edges. Four were cut
again inside the white of the scan, from the files above, nothing fetched,
under new names; the website keeps the old ones for the 1.7 apps, which ask
for them by name. `node scripts/check-picture-edges.mjs history/media` reads
the folder.

- `council-of-jerusalem.v2.jpg` (900 by 1076): 22px off the right and the
  foot, where the panel is worn to the white ground.
- `mission-of-cyril-and-methodius.v2.jpg` (876 by 1190): the thin white line
  of the scan off three sides.
- `philokalia-published.v2.jpg` (850 by 1167): cut to the plate's own border,
  so the paper of the page and the engraver's line under it are gone.
- `council-of-florence-woodcut.v2.jpg` (987 by 1035), the Plus gallery's
  woodcut: cut to its printed frame, the heading whole. The frame is not quite
  square, so its top right corner is the print's own paper.

## The Fall of Constantinople's gallery (1.8, 2026-10-31)

The owner's note 84 of build 86: "add alot more photos to the fall of
Constantinople section". The event had its hero alone; these eleven are its
gallery (Immersive History, Plus), in the order the account speaks of them.
Each is public domain as its own Commons page states it, read on 2026-10-31
(the file's `LicenseShortName` and the licence on the page); none carries a
CC BY, BY-SA or GFDL licence beside it. Each was opened and looked at before
it was cut, and each cut was opened again, by the rules above: the right
subject, whole heads, nothing outside the work (no mount, no book page, no
film edge, no colour bar, no printed caption), never enlarged, written to fit
1,200 by 1,200 at JPEG quality 80. The downloads were deleted once the cuts
were made; each source below is the file to cut again from.

A plate prints work, artist and licence, not the date, so each work line here
carries its date too: Zonaro's painting of 1903 must not read as a picture of
1453.

The cover changed on 2026-12-02, at his word ("change the main cover photo on the actual post to this one rather than this one"): Zonaro's ships hauled overland, below, is the Fall of Constantinople's cover, at the size of its Commons original (700 by 506; nothing larger was found). Le Tavernier's miniature, the cover until then, is in the gallery as `fall-of-constantinople-tavernier.v1.jpg`, a copy of `fall-of-constantinople.v1.jpg`, which stays on the website because the apps already installed ask for it by name.

| File | Where the account speaks of it | The work | Artist, as the page gives it | Date of the work | Licence (Commons) | Source | The cut |
|---|---|---|---|---|---|---|---|
| `fall-of-constantinople-bellini.v1.jpg` | Mehmed II becomes sultan | Portrait of Sultan Mehmed II, the National Gallery, London | Gentile Bellini (died 1507) | 1480 | Public domain (PD-art, PD-old-100-expired) | [Bellini, Gentile - Portrait of Mehmed II - National Gallery, London.jpg](https://commons.wikimedia.org/wiki/File:Bellini,_Gentile_-_Portrait_of_Mehmed_II_-_National_Gallery,_London.jpg) | Whole, from Commons' copy 1,920 wide of the 4,439 by 6,000 file: 888 by 1,200 |
| `fall-of-constantinople-constantine-xi.v1.jpg` | Constantine XI and his crown | Constantine XI Palaiologos, the 162nd imperial portrait in the chronicle of Zonaras, Mutinensis gr. 122, Biblioteca Estense, Modena | anonymous | 15th century | Public domain (PD-Art, PD-old-100-expired) | [162 - Constantine XI Palaiologos (Mutinensis - color).png](https://commons.wikimedia.org/wiki/File:162_-_Constantine_XI_Palaiologos_(Mutinensis_-_color).png) | Whole, 493 by 682, the library's own colour |
| `fall-of-constantinople-rumeli-hisar.v1.jpg` | The fortress on the Bosporus, 1452 | Rumeli Hisarı and the Asian shore at Anadolu Hisarı, photochrom, Library of Congress (LCCN 2001699445) | Photochrom Print Collection (the print's "P. Z." is Photoglob, Zürich) | between 1890 and 1900 | Public domain (PD-1923) | [Bosphorus (i.e., Bosporus), Rumeli and Anadali-Hissar, ... LCCN2001699445.jpg](https://commons.wikimedia.org/wiki/File:Bosphorus_(i.e.,_Bosporus),_Rumeli_and_Anadali-Hissar,_(i.e.,_Anadolu_Hisar%C4%B1)_Constantinople,_Turkey-LCCN2001699445.jpg) | Inside the print's black border, and above its printed number and title at the foot |
| `fall-of-constantinople-buondelmonti.v1.jpg` | The land walls and the Golden Horn | Constantinople and Pera, the map in Cristoforo Buondelmonti's Liber insularum Archipelagi, the copy in Venice | Cristoforo Buondelmonti (died about 1430) | 1420s to 1430s (this copy, as its page dates it) | Public domain (PD-Art, PD-old-100) | [Constantinople mediaeval map.jpg](https://commons.wikimedia.org/wiki/File:Constantinople_mediaeval_map.jpg) | The page, less the light outer edge at the left and a white line at the foot |
| `fall-of-constantinople-zonaro-gun.v1.jpg` | The army and Urban's great gun | Mehmed II conquering Constantinople, Dolmabahçe Palace | Fausto Zonaro (died 1929) | 1903 | Public domain (PD-old) | [Conquest of Constantinople, Zonaro.jpg](https://commons.wikimedia.org/wiki/File:Conquest_of_Constantinople,_Zonaro.jpg) | Whole but a dark line at the left. Its white cloud at the top left is the painting's sky, accepted in `scripts/check-picture-edges.mjs` |
| `fall-of-constantinople-land-walls.v1.jpg` | The bombardment and the land walls | Les Murs, Library of Congress (LCCN 2003677076) | Abdullah Frères | 1880 | Public domain (PD-old-70-1923) | [Les Murs - Abdullah Frères. LCCN2003677076.tif](https://commons.wikimedia.org/wiki/File:Les_Murs_-_Abdullah_Fr%C3%A8res._LCCN2003677076.tif) | Inside the mount; above the studio's name and title written in the negative at the foot, and below a faint inked word in the sky |
| `fall-of-constantinople-zonaro-ships.v1.jpg` | The ships hauled overland | Mehmed II at the siege of Constantinople, overseeing the ships hauled overland (as the page describes it), Dolmabahçe Palace | Fausto Zonaro (died 1929) | undated on its page | Public domain (PD-old) | [Kusatma Zonaro.jpg](https://commons.wikimedia.org/wiki/File:Kusatma_Zonaro.jpg) | Whole, 694 by 502, never enlarged |
| `fall-of-constantinople-tavernier.v1.jpg` | The ships hauled overland (it paints them at its left), the cover until 2026-12-02 | The siege of Constantinople, Bertrandon de la Broquière's Voyage d'Outremer (BnF fr. 9087), folio 207v | Jean Le Tavernier (named in the page's description) | after 1455 | Public domain (PD-Art, PD-old-100-1923) | [Le siège de Constantinople (1453) by Jean Le Tavernier after 1455.jpg](https://commons.wikimedia.org/wiki/File:Le_si%C3%A8ge_de_Constantinople_(1453)_by_Jean_Le_Tavernier_after_1455.jpg) | The cover's own file, copied whole |
| `fall-of-constantinople-moldovita.v1.jpg` | The procession with the icons, 28 May | The siege of Constantinople, fresco on the church of the Moldovița monastery: the siege of 626 told in the Akathist, its besiegers painted with the cannon and dress of 1453 (as the page says) | Moldavian fresco painters; photograph by Man vyi | 1537 (photographed 2010) | Public domain (PD-self: the photographer's release; the fresco is of 1537) | [Moldovita murals 2010 16.jpg](https://commons.wikimedia.org/wiki/File:Moldovita_murals_2010_16.jpg) | The City and its procession: below the band over the scene, its painted title whole; inside its border at the right; leaving out the storm that sinks the besiegers' boats, with their drowning men, at the left, and the waves at the foot. Visitors' names scratched into the plaster over the centuries stay on its walls, as on the church |
| `fall-of-constantinople-hagia-sophia.v1.jpg` | The last service in the Great Church | St. Sophie, Library of Congress (LCCN 2003677065) | Abdullah Frères | 1880 | Public domain (PD-old-70-1923) | [St. Sophie - Abdullah Frères. LCCN2003677065.tif](https://commons.wikimedia.org/wiki/File:St._Sophie_-_Abdullah_Fr%C3%A8res._LCCN2003677065.tif) | Inside the mount, above the studio's name and title at the foot and a white spot on the print |
| `fall-of-constantinople-fossati.v1.jpg` | Hagia Sophia becomes a mosque | Vue générale de la grande nef, en regardant l'orient, plate 3 of Aya Sofia, Constantinople, as recently restored by order of H.M. the Sultan Abdul-Medjid (London, 1852) | Gaspare Fossati (died 1883), drawn; Louis Haghe (died 1885), lithographed | 1852 | Public domain (PD-old-70-1923) | [Vue générale de la grande nef, en regardant l'orient LCCN2004666257.tif](https://commons.wikimedia.org/wiki/File:Vue_g%C3%A9n%C3%A9rale_de_la_grande_nef,_en_regardant_l%27orient_LCCN2004666257.tif) | Inside the plate's printed edge, so the book page, the film's edge and the colour bar are gone. The plate sits a little askew on its page, so the cut is taken inside it on every side |
| `fall-of-constantinople-zografos.v1.jpg` | The Church under the sultan | The Fall of Constantinople, from the paintings of the Greek struggle made for General Makriyannis | Panagiotis Zografos | 1836 to 1839 (the series; the page gives no date) | Public domain (PD-Art, PD-old-100) | [Zografos-Makriyannis 02 The fall of Konstantinople.jpg](https://commons.wikimedia.org/wiki/File:Zografos-Makriyannis_02_The_fall_of_Konstantinople.jpg) | Inside the painted frame line, leaving out the writing above and below it and a number written under its corner. The painting's own numbers for its legend stay |

Eleven JPEGs of 1,720,364 bytes and their AVIFs of 991,159 bytes, on the
website alone: the apps ask for them (`lib/media/streamed.ts`).

### Considered for the gallery and left

- **Benjamin-Constant, The Entry of Mehmed II into Constantinople (1876)**
  (`File:Benjamin-Constant-The Entry of Mahomet II into Constantinople-1876.jpg`,
  public domain): the dead across its whole foreground, the reason it left the
  hero in 1.7.
- **Zonaro, Mehmed II entering Constantinople (1903)** (`File:Zonaro
  GatesofConst.jpg`, public domain): fallen soldiers across its foot, and a
  cut that leaves them out goes through the horse's legs and a soldier at the
  right.
- **Theophilos, Constantine Palaiologos going out to the battle** (1914 to
  1932, several versions on Commons): their pages give only PD-old-80 (the
  painter died in 1934) and no United States public-domain tag, so each
  painting's status there rests on when it was first published, which no page
  records. Not taken while that is unknown.
- **Buondelmonti, the Paris copy** (BnF Ge FF 9351, the copy behind Commons'
  familiar file of "1422"; `File:Map of Constantinople, Buondelmonti.jpg`): the
  library's red stamp sits on the water at the lower right, and no cut leaves
  it out without losing the south of the City. The Walters copy (a black and
  white reproduction from a journal), the Düsseldorf copy (faded) and the
  Greenwich copy (its colour faint) were set aside for the Venice one.
- **Constantine XI, `File:Constantine XI Palaiologos miniature.jpg`** (681 by
  904): photographed from a printed book, its colours cold and grey; the
  library's own colour was used, smaller.
- **Zonaro's ships, `File:Fausto Zonaro - Konstantinopolun mühasirəsi ...
  1908.jpg`** (2,148 by 1,546): the page gives the photograph under CC BY-SA
  4.0; the public-domain copy, smaller, was used.
- **The land walls in colour**: the Albert Kahn autochromes of 1922 are CC
  BY-SA 4.0 on their pages, and Agence Rol's press photograph of 1915 is of
  the 20th century; the note asked for the 19th.
- **The assault in Jean Chartier's chronicle** (BnF fr. 2691, about 1460,
  `File:Siege constantinople bnf fr2691.jpg`, public domain): a good
  miniature, left to keep the gallery near ten, the hero being a miniature of
  the same years.
- **W. H. Bartlett, Top Kapousi, or the Cannon Gate (1838)**: the gate of St
  Romanus, where Giustiniani fell, but the engraving is of camels and a coffee
  house before it.

## The local councils' own pictures (1.9, build 97 note 4)

No local council has a History event, so a local council's own picture is
registered in `lib/councils/pictures.ts`, in this folder and History's shape,
and drawn at the head of its page, on its own books and as its shelf's
backdrop (`lib/councils/page.ts`, `councilPicture`). Its credit line is
printed at the foot of its page, and as a CC BY-SA photograph its
photographer is named on the Credits page (`lib/credits/photos.ts`). The
apps do not carry these, as they carry the seven's: they ask the website.
Opened, cut and checked by Updates 50 on 2026-11-14 (edges by
`scripts/check-picture-edges.mjs`: clean); AVIF and preview by
`scripts/history-media.mjs`. Purify's crops are shared under the same
licence, CC BY-SA 4.0.

| File | Council | The work | Artist | Date of the work | Licence (Commons) | Source |
|---|---|---|---|---|---|---|
| `council-of-sardica.v1.jpg` (1280 by 735, 334,655 bytes; AVIF 237,393) | Council of Sardica (343) | The panel of the Council of Sardica among the local councils on the north wall of the nave, Church of the Nativity, Bethlehem: "+ΣΑΡΔΙΚΗ" above a domed church, the synod's words beneath (restoring St Athanasius and St Paul of Constantinople to their thrones). Cut from the photograph above the plaster at its foot and below the band of leaves over it | The mosaicists of 1169; photograph by Thaler Tamas, 8 April 2023 | 1169 | CC BY-SA 4.0 (the photograph; the mosaic is public domain by age) | [Church of the Nativity (Bethlehem) FotoThalerTamas8.jpg](https://commons.wikimedia.org/wiki/File:Church_of_the_Nativity_(Bethlehem)_FotoThalerTamas8.jpg) |
| `council-of-antioch-268.v1.jpg` (838 by 470, 139,385 bytes; AVIF 83,628) | Council of Antioch (268) | The panel of the Council of Antioch, the same wall: "Η ΑΝΤΙΟΧΕΙΑ" above a domed church, beneath it the words of the holy synod in Antioch of Syria of thirty-three bishops, before the first council, against Paul of Samosata, who called Christ a mere man ("ψιλὸν ἄνθρωπον"), which make it the council of 268 and not that of 341. A detail of the photograph of the whole wall, at its own pixels; seen from below, so a little soft and leaning, with a lamp chain across it | The mosaicists of 1169; photograph by Thaler Tamas | 1169 | CC BY-SA 4.0 (the photograph) | [Church of the Nativity (Bethlehem) FotoThalerTamas9.jpg](https://commons.wikimedia.org/wiki/File:Church_of_the_Nativity_(Bethlehem)_FotoThalerTamas9.jpg) |

Not used for a local council (build 97 note 4; the rest of what was searched
is in `docs/1.9-build/ICON-PERMISSIONS.md`, "The councils"): the Illustrated
Chronicle's stock council scene for Carthage (419), not that council's own
picture (his rule of 2026-11-13); a photograph of a page of Ancyra's canons,
a text and not the council; the fragment of Gangra's panel on the same wall,
with no name or words; the window in Orange cathedral, until a heritage
record dates its maker into the public domain.

## The ages' pictures (2.2, 2027-01-02)

Orthodox History opens with its eleven ages, each shown by the event that
opens it, and an age's page lists its events as rows (note N16). Each picture
there is a part of that event's own first picture, whose record is above and
in `lib/history/events.ts`, and whose credit stands under the whole picture on
the event's page. Nothing in them is changed and none is enlarged.
`scripts/history-tiles.mjs` cuts them, by eye, the faces in each:

- `public/history/media/small/<event>.v1`, 216 by 216, for a row.
- `public/history/media/front/<event>.v1`, 540 by 648, for the age on the front.

One stands for no event. `public/history/media/front/liturgy-today.v1`, where
the history ends, is "All Saints Orthodox Church, Bloomington, Indiana. Divine
Liturgy in progress", December 24, 2010, by Vmenkov, CC BY-SA 3.0
([Commons](https://commons.wikimedia.org/wiki/File:Monroe_County_-_All_Saints_Orthodox_Church_-_divine_liturgy_-_P1040498.JPG)),
shown in part and credited right under it, with its licence and its source
(`lib/history/ages.ts`, `LITURGY_TODAY`). The part shown is under the same
licence. An ordinary parish and no Patriarchate's church, since the page takes
no side between the Churches.

## From Christ to today (N17, 2027-01-02)

The pictures of the twelve Churches and of their lines of bishops (note 72 of
2.1, drawn anew for the phone): `public/history/media/churches/` and
`public/history/media/line/`. All are streamed from the website, as every
picture of the history is, and only a test build carries them until they are
live there. Each is a part of its own file; none is changed, and none is
enlarged. A line's other icons are the saints' own (`public/saints/icons/`),
with their rights in `lib/saints/iconRights.ts`. What stands where:
`lib/history/linePictures.ts`.

### Christ, and the saint each Church began with

`line/christ.v1`, and one file for each Church in `churches/`, cut by
`cut-christ.py` and `cut-churches.py` in
`docs/plans/v2.1/suggestions/notes/72-orthodox-history/`. The four with `-s`
are smaller cuts of the same pictures, for the door on History's front. "The
app's own file" is the saint's icon in `public/saints/icons/`.

| Church | What it is | Rights | From |
|---|---|---|---|
| Christ, over all | The Pantocrator of the Vysotsky row, sent from Constantinople, 1387 to 1395, Tretyakov Gallery | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Christ_Pantocrator_from_Vysotsky_chin_(14c,_Tretyakov_gallery).jpg) |
| Jerusalem | St. James, from an icon of him with St. Florus and St. Laurus, 15th century, State Russian Museum | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Saints_Iacov,_Flor,_and_Lavr._State_Russian_Museum._St._Petersburg.jpg) |
| Antioch | St. Peter, Kirillo-Belozersk, 1497 | Public domain | The app's own file |
| Alexandria | St. Mark, Central Russia, 18th century, Museum of Christian Culture, St. Petersburg | Public domain | The app's own file |
| Rome | St. Peter, painted in wax, 6th or 7th century, St. Catherine's, Sinai | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Petersinai.jpg) |
| Constantinople | St. Andrew, Kirillo-Belozersk, 1497 | Public domain | The app's own file |
| Cyprus | St. Barnabas, fresco of Hosios Loukas, 11th century. In the app only, never in an advert. Its record is the thinnest of the twelve: it does not say who took the photograph | Public domain, by its record | [Commons](https://commons.wikimedia.org/wiki/File:Agios_Barnabas_Hosios_Loukas.jpg) |
| Greece | St. Dionysius the Areopagite, by Emmanuel Tzanes, middle of the 17th century, National Museum, Oslo | Public domain | [The museum](https://www.nasjonalmuseet.no/en/collection/object/NG.M.01774) |
| Georgia | St. Nino, a painted panel from Shiomghvime, 17th or 18th century, Museum of Fine Arts, Tbilisi | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:St._Nino._Georgian_fresco,_17th-18th_centuries.jpg) |
| Bulgaria | St. Boris, an icon of the 19th century whose painter is not known. **His name is written on it:** "Св. Црь Борисъ Българскi". Its record names the Historical Museum of Pravets, whose page is gone. It took the place of a picture in a 12th-century book, on which scholars disagree | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Boris_I_Bulgarian_XIX_Century_Icon.jpg) |
| Russia | St. Vladimir, from an icon of him between his sons, Novgorod, 16th century, National Museum, Oslo | Public domain | [The museum](https://www.nasjonalmuseet.no/en/collection/object/NG.M.02464) |
| Serbia | St. Sava, fresco of Mileševa, 13th century, his oldest known portrait | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:SvetiSavaMileseva.jpg) |
| Romania | The church of St. Nicholas, Curtea de Argeș, by fusion-of-horizons, 2009 | CC BY 2.0, named at the page's foot | [Commons](https://commons.wikimedia.org/wiki/File:St._Nicholas_Church_at_Curtea_de_Arges,_Romania.jpg) |

### Constantinople's line

Fifteen photographs from the archive of the
[BLAGO Fund](https://www.blagofund.org/Archives/), CC BY 4.0, credited at the
foot of the line. The painter wrote each saint's name beside him. They are cut
by `cut-frescoes.py` in the same folder.

| Church | Saints and files |
|---|---|
| Dečani, c. 1350 | Metrophanes I `CX4K3172`, Gregory the Theologian `CX4K3082`, John IV `CX4K3386`, Tarasios `CX4K3032` |
| Gračanica, c. 1321 | Nectarius `1_090A7383`, Arsacius `1_090A0121`, Atticus `1_090A7384`, Germanos I `1_090A7007` |
| Staro Nagoričane, c. 1316 to 1318 | Maximian `1_080A5527`, Proclus `1_080A5528`, Flavian `1_080A6334`, Anatolios `1_080A5502`, Gennadios I `1_080A5500`, Methodius I `2_D39A2430` |
| St. Nikita near Banjane | Nikiforos I `1_080A8000` |

Five more are parts of icons the app already shows, cut by `cut-icons.py` in
the same folder: `andrew`, `alexandros`, `paul-i`, `nicholas-i-mysticos` and
`euthymios`. Their rights are those of the files they are cut from
(`lib/saints/iconRights.ts`: Apostle Andrew, Sts. Alexander, John and Paul,
St. Paul the Confessor, St. Nicholas Mystikos, St. Euthymius). The one of St.
Alexander is used with permission.

## Rejected

- **Nicaea, `File:Nicaea icon.jpg`** (1,024 by 1,388, PD-Art-100-1923): no
  artist and no date, copied from a website; the Damaskinos icon above is
  dated and signed.
- **Ephesus, Dionisius's fresco at Ferapontov** (`File:EcumenicalCouncil 3rd
  09-07.jpg`, 800 by 1,076, PD-Art): the church's doorway cuts into the panel,
  and the panel alone is about 600 pixels wide, under the floor.
- **The Seventh Council, Dionisius's fresco** (`File:EcumenicalCouncil 7th
  07-08.jpg`, 800 by 818): the same doorway, the same width.
- **The Seventh Council, the Novodevichy icon** (`File:Seventh ecumenical
  council (Icon) big.JPG`, 2,144 by 2,819): the page gives the photograph
  under CC BY-SA 3.0 beside PD-Art; two licences that disagree.
- **Chalcedon, Surikov's sketch** (`File:Fourth ecumenical council of
  chalcedon - 1876.jpg`, 1,464 by 1,300, PD-Art): a good picture, set aside
  for Dionisius's fresco, an icon of the council with St Euphemia's relics.
- **St Anthony, `File:St Anthony the Great.jpg`** (3,300 by 4,488, PD-Art):
  dated 2020-01-01 on its page and copied from a blog; the icon may be modern.
- **Cyril and Methodius, the icons at Galatin (1888) and Popitsa** (PD-old):
  the first darkened and dirty, the second photographed at an angle with the
  wall behind it. The Dichov icon has a sheen of worn varnish across St
  Cyril's head and was still the clearest.
- **1054, `File:Michael Keroularios.jpg` and `File:Humbert-Kerularij.jpg`**
  (the Madrid Skylitzes and a drawing, 456 and 600 pixels wide): too small.
- **Alaska, the Kodiak views of the 1880s** (`File:Panorama of Kodiak, 1880
  (AL+CA 7630).jpg` and others, PD): 750 to 768 pixels wide; and the HABS
  photographs of Kodiak's present church (built 1945), not the mission's.
- **The modern photographs of the Zoe mosaic** (CC BY-SA 4.0): the CC0 one
  above was used.

# Cover icon provenance

The pictures on the books' covers in the reading room (1.7): the icon of the
saint a work is by, or about, in a window at the top of a dark plate, the
title in Lora under it. The owner's note 18 of 2026-10-16 ("a Netflix for
books", "a cover for every work") and his yes the same day to downloading
public-domain icons from Wikimedia Commons for the covers. Policy, matching
`READ_COVERS.md`, `SAINT_HEROES.md` and `icon-provenance.md`: **a picture
ships only if its source and licence are documented here.** The same records
are `COVER_ART` and `WORK_ART` in `lib/reading/coverArt.ts` and
`AUTHOR_COVERS`, `WORK_COVERS`, `COUNCIL_COVERS` and `FEELING_COVERS` in
`lib/reading/authorCovers.ts`, which `lib/reading/__tests__/coverArt.test.ts`
holds to the files.

**Only a settled picture reaches a cover.** Covers multiply the reach of
every icon. Sixty-one of the icons the app carries have never been opened or
sourced (`lib/saints/iconRights.ts`, `UNVERIFIED_ICONS`), so none of them is
used: a saint with no settled picture has the plate with the title alone.

**Public domain, or a credited photograph.** A cover carries no credit line, so
until 1.9 it had to need none. From 1.9 (the owner's yes to his page's 99,
2026-11-10) a CC BY or CC BY-SA photograph is allowed too, its photographer
named, with the licence and the photograph's page, on the Photo credits page
(`/credits`, from `lib/credits/photos.ts`, which
`lib/credits/__tests__/photos.test.ts` holds to every registry here), and
only where the work photographed is itself old enough to be free: a CC
photograph of a contemporary icon is never used, since the painter's rights
are not the photographer's to give. Until such a row is added, the rest of
this paragraph holds for every cover.
Every Commons file below is public domain or CC0 as its own page states it,
read on 2026-10-16, and its page names no CC BY, CC BY-SA or GFDL licence in
its categories (a photographer's licence over an old icon shows only there).
`scripts/fetch-author-covers.mjs` reads both again on every run and writes
nothing that fails. Where the CC0 is a photographer's, the work itself is
centuries old. No licence here is inferred.

**Every picture was opened and looked at** before it was cut, and every cut
was opened again: the saint is named by the inscription painted on the
picture wherever it has one (read in a zoom), else by the museum's or the
page's record, as listed below; the whole head and halo are in; nothing
outside the painted field shows; nothing is enlarged. Each is four wide by
five tall, 600 by 750 where the scan allows, never under 480 wide, cut at
the scan's own pixels or fewer. Where two saints share a panel, only the
named one is cut.

**Where they live.** `public/covers/authors/` on the website, served to the
apps from the website (`lib/media/streamed.ts`), never inside the apps: the
native build sets `public/covers/` aside. In the apps with no signal a cover
falls back to its plate and title. The forty-one files are 3.6 MB together.
A replacement gets a new version in its name (`.v2.jpg`). Downloaded
originals are kept outside the repository, one to a folder
(`Homebase/tools/covers/download/authors/<slug>/`), and are not needed to
build anything.

**Also shown (1.8).** Six of these covers are the icons beside the walk notes
that introduce their saints, cut to the face in the page
(`lib/walkthroughs/people.ts`): St Gregory the Dialogist, St Paul, St Ephraim,
the Theotokos, St Basil and St John Chrysostom. A new version of a file is
named there too; `lib/walkthroughs/__tests__/people.test.ts` fails until it is.

## Shipped: from Commons for the covers

Old Orthodox icons, frescoes and mosaics first. For four Fathers of the Latin
West no such icon passed, and an old Western painting of the saint stands in
its place (St Jerome, St Leo, Hosius, St Florian), as the owner's own picture
of St Sixtus does. Each waits for his look on the Design Board.

1.7.2 added the last nine rows, on the owner's yes of 2026-10-19 ("ok just
optimize them") to a list of nine found by a second search, each named with
its artist and its size. All were read again on Commons when written, opened
before and after the cut, and inspected on 2026-10-19. His own rule, an icon
first and Western art second, puts an icon on St Mary of Egypt and old
Western paintings on the rest, for whom no icon passed. Two had been turned
down in the first pass (below) and are shipped on his yes, for his look:
St Augustine's (the burning heart he holds up) and St Mary of Egypt's (her
open mouth at a cover's size, now cut off the panel's damaged corner and
short of St Zosimas's spoon). The Way of a Pilgrim, which has no author to
show, carries a painting of a Russian wanderer of its time as its own
picture (`WORK_COVERS` in `lib/reading/authorCovers.ts`).

| File | Work | Artist | Date | Licence | Source |
|---|---|---|---|---|---|
| `athanasius-the-great.v1.jpg` | Icon of St Athanasius from Sozopol, Bulgaria, tempera on wood, the National Art Gallery, Sofia | Unknown | End of the 17th century | Public domain | [Saint-Athanasius-of-Alexandria-icon-Sozopol-Bulgaria-17century.jpg](https://commons.wikimedia.org/wiki/File:Saint-Athanasius-of-Alexandria-icon-Sozopol-Bulgaria-17century.jpg) |
| `anthony-the-great.v1.jpg` | Icon of St Antony the Great, from the Levant (Icônes arabes, Institut du monde arabe, 2003) | Unknown | 18th century | Public domain | [Anthony the Great icon (lebanon).jpg](https://commons.wikimedia.org/wiki/File:Anthony_the_Great_icon_(lebanon).jpg) |
| `cyril-of-alexandria.v1.jpg` | Cretan icon of St Cyril and St Athanasius of Alexandria: St Cyril alone, under his name | Unknown Cretan painter | 16th to 17th century | Public domain | [Cretan Icon of Saint Kyrillos and Saint Athanasios of Alexandria.jpg](https://commons.wikimedia.org/wiki/File:Cretan_Icon_of_Saint_Kyrillos_and_Saint_Athanasios_of_Alexandria.jpg) |
| `john-of-damascus.v1.jpg` | Fresco of St John of Damascus, the Protaton church, Mount Athos | Unknown | 14th to 15th century | Public domain | [Athonite Fresco Icon of Saint John of Damascus 2.jpg](https://commons.wikimedia.org/wiki/File:Athonite_Fresco_Icon_of_Saint_John_of_Damascus_2.jpg) |
| `maximus-the-confessor.v1.jpg` | Mosaic medallion of St Maximus the Confessor, Nea Moni, Chios | Unknown | 11th century | Public domain | [Maximus the Confessor (mosaic).jpg](https://commons.wikimedia.org/wiki/File:Maximus_the_Confessor_(mosaic).jpg) |
| `gregory-palamas.v1.jpg` | Icon of St Gregory Palamas, Archbishop of Thessalonica, the Pushkin Museum, Moscow | Unknown | 15th century | Public domain | [Григорий Палама 14в.jpg](https://commons.wikimedia.org/wiki/File:%D0%93%D1%80%D0%B8%D0%B3%D0%BE%D1%80%D0%B8%D0%B9_%D0%9F%D0%B0%D0%BB%D0%B0%D0%BC%D0%B0_14%D0%B2.jpg) |
| `gregory-of-nyssa.v1.jpg` | St Gregory of Nyssa, a miniature of the Menologion of Basil II, the Vatican Library | The painters of the Menologion of Basil II, Constantinople | c. 985 | Public domain | [Gregory of Nyssa (Menologion of Basil II).jpg](https://commons.wikimedia.org/wiki/File:Gregory_of_Nyssa_(Menologion_of_Basil_II).jpg) |
| `spyridon-of-trimythous.v1.jpg` | Icon of St Spyridon enthroned, from the Levant (Icônes arabes, Institut du monde arabe, 2003) | Unknown | 17th century | Public domain | [Saint Spyridon icon.jpg](https://commons.wikimedia.org/wiki/File:Saint_Spyridon_icon.jpg) |
| `epiphanius-of-salamis.v1.jpg` | Fresco of St Epiphanius of Cyprus, Gračanica monastery | Unknown | Not given on its page (the page names the fresco at Gračanica) | Public domain | [Epiphanius-Kosovo.jpg](https://commons.wikimedia.org/wiki/File:Epiphanius-Kosovo.jpg) |
| `constantine-the-great.v1.jpg` | Icon of St Constantine and St Helen by Emmanuel Tzanes, the Loverdos collection, Athens: St Constantine alone, under his name | Emmanuel Tzanes | 1669 | Public domain | [Constantine and Helen.png](https://commons.wikimedia.org/wiki/File:Constantine_and_Helen.png) |
| `ignatius-of-antioch.v1.jpg` | Fresco of St Ignatius the God-bearer, Stavronikita monastery, Mount Athos | Theophanes the Cretan | 1545 | Public domain | [Agios Ignatios Theophoros Stavronikita.webp](https://commons.wikimedia.org/wiki/File:Agios_Ignatios_Theophoros_Stavronikita.webp) |
| `polycarp-of-smyrna.v1.jpg` | Fresco of St Polycarp of Smyrna, the church of St George, Staro Nagoričane | Unknown (the photograph is the uploader's, CC0) | 14th century, as its page's categories give it | CC0 | [Polycarp of Smyrna2.jpg](https://commons.wikimedia.org/wiki/File:Polycarp_of_Smyrna2.jpg) |
| `justin-martyr.v1.jpg` | Fresco of St Justin the Philosopher, Stavronikita monastery, Mount Athos | Theophanes the Cretan | c. 1546 | Public domain | [Иустин Философ, Афон.jpg](https://commons.wikimedia.org/wiki/File:%D0%98%D1%83%D1%81%D1%82%D0%B8%D0%BD_%D0%A4%D0%B8%D0%BB%D0%BE%D1%81%D0%BE%D1%84,_%D0%90%D1%84%D0%BE%D0%BD.jpg) |
| `meletius-of-antioch.v1.jpg` | Fresco of St Meletius of Antioch, the church of St George, Staro Nagoričane | Unknown | 1317 | Public domain | [Saint Meletios of Antioch Staro Nagoričane.jpg](https://commons.wikimedia.org/wiki/File:Saint_Meletios_of_Antioch_Staro_Nagori%C4%8Dane.jpg) |
| `eustathius-of-antioch.v1.jpg` | Fresco of St Eustathius of Antioch, named on its page as from the church of the Theotokos Peribleptos, Ohrid | Unknown | 14th century | Public domain | [Saint Eustathios of Antioch Fresco Peribleptos.jpg](https://commons.wikimedia.org/wiki/File:Saint_Eustathios_of_Antioch_Fresco_Peribleptos.jpg) |
| `ephraim-the-syrian.v1.jpg` | Mosaic of St Ephraim the Syrian, Nea Moni, Chios | Unknown | 11th century | Public domain | [Ephrem the Syrian (mosaic in Nea Moni).jpg](https://commons.wikimedia.org/wiki/File:Ephrem_the_Syrian_(mosaic_in_Nea_Moni).jpg) |
| `apostle-matthew.v1.jpg` | Icon of the Apostle Matthew, from a Deesis, Hilandar Monastery, Mount Athos (the place and the date from other photographs of it, read 2026-12-27) | Unknown | 14th century | CC0 | [The Apostle Matthew.jpg](https://commons.wikimedia.org/wiki/File:The_Apostle_Matthew.jpg) |
| `apostle-thomas.v1.jpg` | Icon of St Thomas the Apostle, signed by Konstantinos Tzanes | Konstantinos Tzanes | 1670 | Public domain | [Saint Thomas K. Tzanes.png](https://commons.wikimedia.org/wiki/File:Saint_Thomas_K._Tzanes.png) |
| `apostle-philip.v1.jpg` | Fresco of the Apostle Philip, the church of the Theotokos Peribleptos, Ohrid | Michael and Eutychios | 14th century | Public domain | [Paintings in the Church of the Theotokos Peribleptos of Ohrid 037.jpg](https://commons.wikimedia.org/wiki/File:Paintings_in_the_Church_of_the_Theotokos_Peribleptos_of_Ohrid_037.jpg) |
| `apostle-bartholomew.v1.jpg` | Fresco of the Apostle Bartholomew, the church of St Nicholas, Stavronikita monastery, Mount Athos | Theophanes the Cretan and Symeon | 1546 | Public domain | [Apostle Bartholomew. Fresco of the Church of Agios Nikolaos. Stavronikita Monastery. Athos.jpg](https://commons.wikimedia.org/wiki/File:Apostle_Bartholomew._Fresco_of_the_Church_of_Agios_Nikolaos._Stavronikita_Monastery._Athos.jpg) |
| `prochorus-the-deacon.v1.jpg` | Icon of St John the Theologian and St Prochorus by Emmanuel Lambardos, the Museum of Icons of the Hellenic Institute, Venice: St Prochorus alone, under his name | Emmanuel Lambardos | 1602 | Public domain | [John the Evangelist and Prochorus by E.Lambardos (1602).jpg](https://commons.wikimedia.org/wiki/File:John_the_Evangelist_and_Prochorus_by_E.Lambardos_(1602).jpg) |
| `jerome-of-stridon.v1.jpg` | Saint Jerome as Scholar by El Greco, the Metropolitan Museum of Art | El Greco | c. 1610 | Public domain | [Saint Jerome as Scholar MET DT3103.jpg](https://commons.wikimedia.org/wiki/File:Saint_Jerome_as_Scholar_MET_DT3103.jpg) |
| `gregory-the-dialogist.v1.jpg` | Icon of St Gregory the Dialogist, from the Savvathiana monastery, the collection of St Catherine, Heraklion | Unknown Cretan painter (the photograph is C. Messier's, CC0) | Second half of the 17th century | CC0 | [Άγιος Γρηγόριος ο Διάλογος 0633.jpg](https://commons.wikimedia.org/wiki/File:%CE%86%CE%B3%CE%B9%CE%BF%CF%82_%CE%93%CF%81%CE%B7%CE%B3%CF%8C%CF%81%CE%B9%CE%BF%CF%82_%CE%BF_%CE%94%CE%B9%CE%AC%CE%BB%CE%BF%CE%B3%CE%BF%CF%82_0633.jpg) |
| `leo-the-great.v1.jpg` | Saint Leo the Great by Francisco de Herrera the Younger, the Prado, Madrid | Francisco de Herrera the Younger | 17th century | Public domain | [Herrera mozo San León magno Lienzo. Óvalo. 164 x 105 cm. Museo del Prado.jpg](https://commons.wikimedia.org/wiki/File:Herrera_mozo_San_Le%C3%B3n_magno_Lienzo._%C3%93valo._164_x_105_cm._Museo_del_Prado.jpg) |
| `agatho-of-rome.v1.jpg` | St Agatho, Pope of Rome, a miniature of the Menologion of Basil II, the Vatican Library | The painters of the Menologion of Basil II, Constantinople | c. 985 | Public domain | [Pope Agatho (Menologion of Basil II).jpg](https://commons.wikimedia.org/wiki/File:Pope_Agatho_(Menologion_of_Basil_II).jpg) |
| `hosius-of-cordova.v1.jpg` | El obispo Osio by Ángel María de Barcia, the Museo de Bellas Artes, Córdoba | Ángel María de Barcia Pavón | c. 1879 | Public domain | [El obispo Osio - Ángel María de Barcia Pavón.jpg](https://commons.wikimedia.org/wiki/File:El_obispo_Osio_-_%C3%81ngel_Mar%C3%ADa_de_Barcia_Pav%C3%B3n.jpg) |
| `florian-of-lorch.v1.jpg` | Saint Florian by Francesco del Cossa, the National Gallery of Art, Washington | Francesco del Cossa | c. 1473 to 1474 | CC0 | [Francesco del Cossa, Saint Florian, c. 1473-1474, NGA 368.jpg](https://commons.wikimedia.org/wiki/File:Francesco_del_Cossa,_Saint_Florian,_c._1473-1474,_NGA_368.jpg) |
| `mary-magdalene.v1.jpg` | Icon of St Mary Magdalene, the Museum of Russian Icons, Clinton | Unknown Russian icon painter | c. 1890 | Public domain | [Mary Magdalene (Russia, c. 1890, Clinton).jpg](https://commons.wikimedia.org/wiki/File:Mary_Magdalene_(Russia,_c._1890,_Clinton).jpg) |
| `seraphim-of-sarov.v1.jpg` | Icon of St Seraphim of Sarov, perhaps from the workshop of the Diveyevo monastery, oil on panel | Unknown Russian icon painter | After 1903 | Public domain | [Seraphim of Sarov (after 1903, priv.coll).jpg](https://commons.wikimedia.org/wiki/File:Seraphim_of_Sarov_(after_1903,_priv.coll).jpg) |
| `paul-of-thebes.v1.jpg` | Athonite fresco of St Paul of Thebes and St John the Hut-Dweller: St Paul alone, under his name | Unknown | 14th to 15th century | Public domain | [Saint-Paul-of-Thebes-and-Saint-John-the-Hut-Dweller-Athonite.jpg](https://commons.wikimedia.org/wiki/File:Saint-Paul-of-Thebes-and-Saint-John-the-Hut-Dweller-Athonite.jpg) |
| `hilarion.v1.jpg` | Wall painting of St Hilarion, the church of the Panagia tou Arakos, Lagoudera, Cyprus, before its cleaning | Unknown (the photograph is David Winfield's for Dumbarton Oaks, CC0) | Not given on its page (the church's paintings are generally dated 1192) | CC0 | [Church of Panagia tou Arakos, nave, southwest bay, wall paintings, Lagoudera, Cyprus, St. Hilarion, before cleaning (Dumbarton Oaks)](https://commons.wikimedia.org/wiki/File:Church_of_Panagia_tou_Arakos,_nave,_southwest_bay,_wall_paintings,_Lagoudera,_Cyprus_-_West_soffit,_St._Hilarion,_detail_of_upper_half,_before_cleaning_-_MSBZ004_BF_S_1979_2198D_-_Dumbarton_Oaks.jpg) |
| `mary-of-egypt.v1.jpg` | The Communion of St Mary of Egypt, a Serbian icon, the Musée des Beaux-Arts de la Ville de Paris: St Mary alone | Unknown Serbian icon painter | 1723 | Public domain | [Ecole de (Ecole serbe) Serbie - La Communion de sainte Marie l'Egyptienne - PPP4884 - Musée des Beaux-Arts de la ville de Paris.jpg](https://commons.wikimedia.org/wiki/File:Ecole_de_(Ecole_serbe)_Serbie_-_La_Communion_de_sainte_Marie_l'Egyptienne_-_PPP4884_-_Mus%C3%A9e_des_Beaux-Arts_de_la_ville_de_Paris.jpg) |
| `augustine-of-hippo.v1.jpg` | Saint Augustine by Philippe de Champaigne, the Los Angeles County Museum of Art | Philippe de Champaigne | c. 1645 to 1650 | Public domain | [Saint Augustine by Philippe de Champaigne.jpg](https://commons.wikimedia.org/wiki/File:Saint_Augustine_by_Philippe_de_Champaigne.jpg) |
| `apostle-james-zebedee.v1.jpg` | Saint James Major by Simone Martini, the National Gallery of Art, Washington | Simone Martini | c. 1315 to 1320 | Public domain | [Saint James Major A17835.jpg](https://commons.wikimedia.org/wiki/File:Saint_James_Major_A17835.jpg) |
| `apostle-james-alphaeus.v1.jpg` | Saint James the Younger by El Greco, the Museum of Fine Arts, Budapest | El Greco | c. 1600 | Public domain | [El Greco - Saint James the Younger - Google Art Project.jpg](https://commons.wikimedia.org/wiki/File:El_Greco_-_Saint_James_the_Younger_-_Google_Art_Project.jpg) |
| `apostle-jude.v1.jpg` | Saint Judas Thaddeus by Simone Martini, the National Gallery of Art, Washington | Simone Martini | c. 1315 to 1320 | Public domain | [Saint Judas Thaddeus A17829.jpg](https://commons.wikimedia.org/wiki/File:Saint_Judas_Thaddeus_A17829.jpg) |
| `apostle-simon-zealot.v1.jpg` | Saint Simon by Simone Martini, the National Gallery of Art, Washington | Simone Martini | c. 1315 to 1320 | Public domain | [Saint Simon A17838.jpg](https://commons.wikimedia.org/wiki/File:Saint_Simon_A17838.jpg) |
| `apostle-mark.v1.jpg` | Icon of the Apostle Mark, wood and tempera, Central Russia, Museum of Christian Culture, St Petersburg | Unknown Russian icon painter | Second half of the 18th century | Public domain | [0163Hb. Apostle Mark, 2nd half of the 18th century.jpg](https://commons.wikimedia.org/wiki/File:0163Hb._Apostle_Mark,_2nd_half_of_the_18th_century.jpg) |
| `apostle-luke.v1.jpg` | Icon of St Luke the Evangelist, Russian, wood and tempera, private collection, the Netherlands | Unknown Russian icon painter | 18th century | Public domain | [Saint Luke the Evangelist - icon.jpeg](https://commons.wikimedia.org/wiki/File:Saint_Luke_the_Evangelist_-_icon.jpeg) |
| `apostle-james-brother-of-the-lord.v1.jpg` | Icon of St James the Brother of the Lord, the Benaki Museum, Athens (Google Art Project) | Stephanos Tzangarolas | 1688 | Public domain | [Tzangarolas Stephanos - St James the Brother of the Lord - Google Art Project.jpg](https://commons.wikimedia.org/wiki/File:Tzangarolas_Stephanos_-_St_James_the_Brother_of_the_Lord_-_Google_Art_Project.jpg) |
| `apostle-matthias.v1.jpg` | Saint Matthias by Simone Martini and his workshop, the Metropolitan Museum of Art, New York | Simone Martini and workshop | c. 1317 to 1319 | CC0 (the Met's open access) | [Saint Matthias MET DP168805.jpg](https://commons.wikimedia.org/wiki/File:Saint_Matthias_MET_DP168805.jpg) |
| `theodosius-the-great.v1.jpg` | St Ambrose barring Theodosius from Milan Cathedral by Anthony van Dyck, the National Gallery, London: the emperor before the bishop | Anthony van Dyck | 1619 to 1620 | Public domain | [Anthonis van Dyck 005.jpg](https://commons.wikimedia.org/wiki/File:Anthonis_van_Dyck_005.jpg) |
| `way-of-a-pilgrim.v1.jpg` | The Wanderer (Strannik) by Vasily Perov, the Tretyakov Gallery, Moscow, on the Way of a Pilgrim (a work's own cover) | Vasily Perov | 1870 | Public domain | [Перов Странник(ГТГ).jpg](https://commons.wikimedia.org/wiki/File:%D0%9F%D0%B5%D1%80%D0%BE%D0%B2_%D0%A1%D1%82%D1%80%D0%B0%D0%BD%D0%BD%D0%B8%D0%BA(%D0%93%D0%A2%D0%93).jpg) |

How each saint was named:

- By the inscription on the picture, read in a zoom: St Athanasius, St
  Antony, St Cyril (ΚΥΡΙΛΛΟΣ, the right-hand bishop of two), St John of
  Damascus, St Maximus, St Gregory Palamas, St Spyridon, St Epiphanius (СТИ
  ЕПИФАНИЕ), St Constantine (the left of two, St Helen outside the cut), St
  Ignatius (Ο ΘΕΟΦΟΡΟΣ), St Polycarp, St Justin (Ο ΦΙΛΟΣΟΦΟΣ), St Meletius,
  St Eustathius, St Ephraim, St Matthew (his open book reads the first verse
  of his Gospel), St Thomas (his scroll reads "My Lord and my God"), St
  Philip, St Bartholomew, St Prochorus (the young scribe under his own name,
  St John outside the cut), St Gregory the Dialogist, St Mary Magdalene, St
  Paul of Thebes (the left of two), St Hilarion.
- By the museum's record or the page: St Gregory of Nyssa and St Agatho
  (Menologion of Basil II miniatures that carry no name), St Seraphim (an
  auction record), and the four Western paintings.
- In 1.7.2, by the inscription: St James son of Zebedee (S IACOBUS, with his
  pilgrim's staff and shell), St Jude (SANTUS TADEUS: the apostle Jude
  Thaddeus of the Twelve, as the National Gallery names him, not St Thaddeus
  of the Seventy, whose own icon the app carries), St Simon (SANTUS SYMON),
  St Matthias (S MATHIAS). By the museum's record: St Augustine, St James son
  of Alphaeus (El Greco's St James the Less, without the club that would
  make him the Brother of the Lord), St Theodosius (the scene's own title),
  St Mary of Egypt (the icon's title, and her figure, the panel's subject).

Known blemishes, kept because the face is clear: St Matthew's icon has a
pale stripe of paint loss down its left side (not across the face); St
Polycarp's fresco shows the red edge of the next medallion in its lower
corner; St Gregory the Dialogist's panel shows the seams of its boards; St
Hilarion's photograph was taken before the wall was cleaned. In 1.7.2: the
four Simone Martini panels are cut under their arched frames, so the top of
each halo runs off the cover rather than the frame running onto it; St Mary
of Egypt's gold is cracked and shows worm holes.

## Shipped in 1.9: build 89 note 3, a cover on every book and an icon on each feeling

The owner's note 3 of 2026-11-10 ("I want every single book in reading to
actually have a cover photo ... you can easily do the icon of the council
... we can also attribute an icon that is attributable to that specific
feeling ... ensure it's an Eastern Orthodox canonical saint"), Updates'
research of the same day (`docs/1.9-build/notes/build-89/03-covers-research.md`,
every candidate opened, each page's licence read through the Wikidata query
service's bridge to the Commons API, since Commons' own API answered 429),
and his "ok to all" at about 04:13 UTC, relayed by the arbiter. Cut and
opened again on 2026-11-10 by `scripts/fetch-author-covers.mjs` (run with
`--offline`, the licence read by the research that day), from the sizes
Commons serves (1920 or 3840 wide where the scan is larger, the file
itself where it is not). The same rules as above: public domain or CC0 as
the page states it, four wide by five tall, never under 480 wide, nothing
enlarged, nothing outside the painted field.

**The plate's saints with a picture of their own.** St Arsenius (his name in
the gold; a sharper cut of the photograph his saint's page carries), St
Tarasius (Ο ΑΓ ΤΑΡΑΣΙΟΣ), and for St Anianus, of whom no icon passed, Cima's
painting of the story his book tells, as the rule allows a Western painting
where no icon passed; it is his book's own picture (`WORK_COVERS`), never
drawn as his face. Three more are the settled page icons the app already
carries (`lib/saints/iconRights.ts`, 2026-10-31), now on their books too: St
Cyril of Jerusalem, St Photius and St Justinian, small, at a page icon's
size, as the owner was told.

| File | Work | Artist | Date | Licence | Source |
|---|---|---|---|---|---|
| `authors/arsenius-the-great.v1.jpg` | Mosaic of St Arsenius the Great, the parekklesion of the Pammakaristos church (Fethiye Camii), Constantinople | Unknown Byzantine mosaicists (the photograph is the Byzantine Institute's for Dumbarton Oaks, CC0) | c. 1310 | CC0 | [Fethiye Camii, parekklesion, southwest bay, mosaics, Istanbul, Turkey - North arch, east soffit, St. Arsenius, detail of bust - MSBZ004 BF T F 040 A - Dumbarton Oaks.jpg](https://commons.wikimedia.org/wiki/File:Fethiye_Camii,_parekklesion,_southwest_bay,_mosaics,_Istanbul,_Turkey_-_North_arch,_east_soffit,_St._Arsenius,_detail_of_bust_-_MSBZ004_BF_T_F_040_A_-_Dumbarton_Oaks.jpg) |
| `authors/tarasius-of-constantinople.v1.jpg` | Fresco of St Tarasius of Constantinople, the church of the Theotokos Peribleptos, Ohrid | Unknown | 14th century | Public domain | [Agios Tarasios Peribleptos.jpg](https://commons.wikimedia.org/wiki/File:Agios_Tarasios_Peribleptos.jpg) |
| `authors/anianus-of-alexandria.v1.jpg` | The Healing of Anianus by St Mark, by Cima da Conegliano, the Gemäldegalerie, Berlin (his book's own picture) | Cima da Conegliano | 1497 to 1499 | Public domain | [1498 da Conegliano Die Heilung des Anianus durch den heiligen Markus Gemäldegalerie Berlin anagoria.jpg](https://commons.wikimedia.org/wiki/File:1498_da_Conegliano_Die_Heilung_des_Anianus_durch_den_heiligen_Markus_Gem%C3%A4ldegalerie_Berlin_anagoria.jpg) |
| `authors/the-didache.v1.jpg` | The Synaxis of the Twelve Apostles, the Pushkin Museum, Moscow, on the Didache (a work's own cover: its writer is not known; 2.0, the owner's word of 2026-12-04), cut inside the painted panel | Anonymous (a master of Constantinople) | Early 14th century | Public domain (PD-Art, PD-old-100-expired) | [Synaxis of the Twelve Apostles by Constantinople master (early 14th c., Pushkin museum).jpg](https://commons.wikimedia.org/wiki/File:Synaxis_of_the_Twelve_Apostles_by_Constantinople_master_(early_14th_c.,_Pushkin_museum).jpg) |

**A council's icon on its books.** For a book whose author has no picture,
the icon of the council it belongs to (`COUNCIL_COVERS`, given to each book
in `WORK_ART`, `lib/reading/coverArt.ts`), marked as the book's own picture so
it is never drawn beside the byline as the author's face. The Stavropoleos
painting is filed on Commons as the council of 381; its own Romanian Cyrillic
inscriptions, read on a 1920 copy, name Theodosius the Younger, Pope
Celestine and St Cyril at Ephesus. The Ferapontov fresco is cut between the
bare brick where its plaster is lost and the doorway's arch, 480 wide. St
Irene's letters wait for the Seventh Council's fresco (Dionisius, Ferapontov,
1502, `File:EcumenicalCouncil 7th 07-08.jpg`, public domain), which Commons
refused to this address with 429 all session; it is cut once Commons
answers, and the covers pack carries it to the apps with the website deploy
that adds the file. Chalcedon, the Fifth and the Sixth Councils need no new picture: no
book on the plate is theirs, and the research's choice for each is the
picture the app already shows them (`lib/councils/page.ts`, `councilPicture`).

| File | Work | Artist | Date | Licence | On | Source |
|---|---|---|---|---|---|---|
| `councils/first-nicaea.v1.jpg` | Icon of the First Ecumenical Council by Michael Damaskinos, from the Vrontisi monastery, the collection of St Catherine, Heraklion | Michael Damaskinos (the photograph is C. Messier's) | 1591 | Public domain | St Alexander's Encyclical against Arius | [Μιχαήλ Δαμασκηνός - Α΄ Οικουμενική Σύνοδος 7741.jpg](https://commons.wikimedia.org/wiki/File:%CE%9C%CE%B9%CF%87%CE%B1%CE%AE%CE%BB_%CE%94%CE%B1%CE%BC%CE%B1%CF%83%CE%BA%CE%B7%CE%BD%CF%8C%CF%82_-_%CE%91%CE%84_%CE%9F%CE%B9%CE%BA%CE%BF%CF%85%CE%BC%CE%B5%CE%BD%CE%B9%CE%BA%CE%AE_%CE%A3%CF%8D%CE%BD%CE%BF%CE%B4%CE%BF%CF%82_7741.jpg) |
| `councils/first-constantinople.v1.jpg` | The Second Ecumenical Council, a miniature of the Homilies of St Gregory the Theologian, Paris, BnF gr. 510, fol. 355 | Unknown Byzantine illuminators | c. 880 | Public domain | St Nectarius, the Senator Bishop | [Homilies of Gregory the Theologian gr. 510, f 723.jpg](https://commons.wikimedia.org/wiki/File:Homilies_of_Gregory_the_Theologian_gr._510,_f_723.jpg) |
| `councils/ephesus.v1.jpg` | Wall painting of the Third Ecumenical Council, Ephesus 431, the Stavropoleos church, Bucharest (filed on Commons as the council of 381; its own inscriptions name Ephesus, Theodosius the Younger, Pope Celestine and St Cyril) | Unknown (the photograph is Kostisl's, released by him into the public domain) | Not given on its page (the church was built in 1724) | Public domain | St Celestine's Letter to the Synod of Ephesus | [Council of Constantinople 381-stavropoleos church.jpg](https://commons.wikimedia.org/wiki/File:Council_of_Constantinople_381-stavropoleos_church.jpg) |
| `councils/ephesus-ferapontov.v1.jpg` | Fresco of the Third Ecumenical Council, the cathedral of the Nativity of the Theotokos, Ferapontov monastery | Dionisius | 1502 | Public domain | St John Cassian's On the Incarnation | [EcumenicalCouncil 3rd 09-07.jpg](https://commons.wikimedia.org/wiki/File:EcumenicalCouncil_3rd_09-07.jpg) |

**A saint of the text, for four books.** Their own subjects have no picture
that passed, so each carries a cover the room already has, of a saint the
book belongs to, marked as the book's own picture: the Apostle Philip for the
Life of his daughter St Hermione, St Pachomius for the Life of St Isidora of
his Tabenna, St John Chrysostom for the Life of his deaconess St Olympias,
and the Apostle John for St Papias, his hearer. No new file.

**A Desert Father of the book, for St John Cassian's two** (the owner's "all
recs", 2026-11-10, and build 90 note 5, his "All recommendations. Start." of
the same day). His Conferences open in the desert of Scetis with the two
conferences of Abbot Moses, so the book carries St Moses the Ethiopian,
Desert Father of Scetis; his Institutes set out in their first books the
dress and the rule of the monks of Egypt, and in the fourth tell of the
Tabennesiots, so they carry St Pachomius. Both are icons the app carries,
verified in `lib/saints/iconRights.ts` (St Moses: the Dionysiou fresco of
1547, `moses-the-black.v2.jpg`; St Pachomius: `pachomius-the-great.jpg`, the
same as St Isidora's Life), so both show with no signal. Each is marked as
the book's own picture and never drawn beside the byline as St John's face.
No new file. Until note 5 the Conferences wore the Anger door's icon
(`feelings/anger.v1.jpg`), which a build talking to the 1.8 website could not
fetch. St Symeon the New Theologian, St Irenaeus and St Isaac the Syrian keep
the plate: no picture passed for them, and no CC BY photograph fit.

**An icon on each How you feel door** (`FEELING_COVERS`), each a canonical
Orthodox saint known for the struggle or its healing. The reasons are ours,
from Scripture and the lives and sayings as the Church tells them, marked for
the clergy review with the collections themselves (`COLLECTIONS_REVIEW`,
`lib/reading/feelings.ts`). The door is four wide by five tall, as the icons
are cut, the face high enough to clear the feeling's name at its foot. The
owner was shown, before his yes, what each holds: the Lamentation shows
Christ's dead body (he OKed it as it is); the Three Holy Youths' furnace is
wider than a door, so the angel and the youth beneath him are cut whole,
his two companions at the edges, the stokers below left out; the Forerunner's dish with his head is outside the
cut; St John, the Theotokos, St Antony and the Forerunner already have
covers, here in other pictures.

| Door | File | Saint and work | Artist | Date | Licence | Why | Source |
|---|---|---|---|---|---|---|---|
| love | `feelings/love.v1.jpg` | St John the Theologian: icon by Andreas Ritzos, the Benaki Museum, Athens | Andreas Ritzos | 1449 to 1450 | Public domain | The disciple whom Jesus loved, who wrote "God is love" (1 John 4:8); in his old age, as St Jerome tells it, he would say only "Little children, love one another". | [Ritzos Andreas - St John the Theologian writing his Revelations on an open scroll - Google Art Project.jpg](https://commons.wikimedia.org/wiki/File:Ritzos_Andreas_-_St_John_the_Theologian_writing_his_Revelations_on_an_open_scroll_-_Google_Art_Project.jpg) |
| anger | `feelings/anger.v1.jpg` | St Moses the Ethiopian: a detail of a Novgorod icon of St Pimen, the Prophet Elijah and St Moses, the Novgorod Museum | Unknown Novgorod icon painter | End of the 15th century | Public domain | A slave and robber chief of violent temper who became a monk of Scetis; when the clergy drove him out with insults to test him, he went out saying they had done right by him (the Sayings of the Desert Fathers). | [Преподобный Моисей Мурин. Фрагмент новгородской иконы конца XV века.jpg](https://commons.wikimedia.org/wiki/File:%D0%9F%D1%80%D0%B5%D0%BF%D0%BE%D0%B4%D0%BE%D0%B1%D0%BD%D1%8B%D0%B9_%D0%9C%D0%BE%D0%B8%D1%81%D0%B5%D0%B9_%D0%9C%D1%83%D1%80%D0%B8%D0%BD._%D0%A4%D1%80%D0%B0%D0%B3%D0%BC%D0%B5%D0%BD%D1%82_%D0%BD%D0%BE%D0%B2%D0%B3%D0%BE%D1%80%D0%BE%D0%B4%D1%81%D0%BA%D0%BE%D0%B9_%D0%B8%D0%BA%D0%BE%D0%BD%D1%8B_%D0%BA%D0%BE%D0%BD%D1%86%D0%B0_XV_%D0%B2%D0%B5%D0%BA%D0%B0.jpg) |
| hatred | `feelings/hatred.v1.jpg` | St Stephen the Protomartyr: wall painting in the sanctuary of the Panagia tou Arakos, Lagoudera, Cyprus | Unknown (the photograph is Dumbarton Oaks', CC0) | Not given on its page (the church's paintings are generally dated 1192) | CC0 | Stoned by those who hated his witness, he knelt and prayed for them: "Lord, lay not this sin to their charge" (Acts 7:60). | [Church of Panagia tou Arakos, bema, sanctuary, walls, wall paintings, Lagoudera, Cyprus - North recess, east side, St. Stephen, the Protomartyr - MSBZ004 BF T Lag D 1 3 - Dumbarton Oaks.jpg](https://commons.wikimedia.org/wiki/File:Church_of_Panagia_tou_Arakos,_bema,_sanctuary,_walls,_wall_paintings,_Lagoudera,_Cyprus_-_North_recess,_east_side,_St._Stephen,_the_Protomartyr_-_MSBZ004_BF_T_Lag_D_1_3_-_Dumbarton_Oaks.jpg) |
| fear | `feelings/fear.v1.jpg` | The Three Holy Youths in the furnace: an icon from the Levant (Icônes arabes, Institut du monde arabe, 2003), the angel and the youth beneath him, his companions at the edges | Unknown | 16th century | Public domain | They told the king they would not serve his gods whatever he did (Daniel 3:16-18), and in the fire an angel was with them; the seventh and eighth odes of the Church's canons are their song. | [Shadrach, Meshach, and Abednego icon.jpg](https://commons.wikimedia.org/wiki/File:Shadrach,_Meshach,_and_Abednego_icon.jpg) |
| grief | `feelings/grief.v1.jpg` | The Most Holy Theotokos at the Lamentation: wall painting in St Panteleimon, Nerezi | Unknown painters of Nerezi | 1164 | Public domain | The Theotokos weeping over her Son at His burial, the sorrow the Church sings in the Lamentations of Holy Saturday. | [Meister von Nerezi 001.jpg](https://commons.wikimedia.org/wiki/File:Meister_von_Nerezi_001.jpg) |
| despondency | `feelings/despondency.v1.jpg` | St Antony the Great: a Cretan icon, the Dionysiou monastery, Mount Athos | Unknown Cretan painter | 16th century | Public domain | Beset by despondency in the desert, he asked God how to be saved, and an angel showed him: work, then pray, then work again (the first of his Sayings). | [Saint Anthony from the Dionysiou Monastery on Mount Athos.jpg](https://commons.wikimedia.org/wiki/File:Saint_Anthony_from_the_Dionysiou_Monastery_on_Mount_Athos.jpg) |
| envy | `feelings/envy.v1.jpg` | St John the Forerunner as the Angel of the Desert: a Bulgarian icon, the Musée des Beaux-Arts de la Ville de Paris (Petit Palais) | Unknown Bulgarian icon painter | 1702 | Public domain | When his disciples, jealous for him, complained that all now went to Christ, he answered: "He must increase, but I must decrease" (John 3:26-30). | [École de (École bulgare) Bulgarie - Saint Jean-Baptiste - PPP4890 - Musée des Beaux-Arts de la ville de Paris.jpg](https://commons.wikimedia.org/wiki/File:%C3%89cole_de_(%C3%89cole_bulgare)_Bulgarie_-_Saint_Jean-Baptiste_-_PPP4890_-_Mus%C3%A9e_des_Beaux-Arts_de_la_ville_de_Paris.jpg) |
| loneliness | `feelings/loneliness.v1.jpg` | The Prophet Elijah in the wilderness: an icon from the Levant (Icônes arabes, Institut du monde arabe, 2003) | Unknown | 18th century | Public domain | Alone in the wilderness, fed by the ravens (1 Kings 17:6), he said in the cave at Horeb "I, even I only, am left", and God answered him in a still small voice (1 Kings 19:10-12). | [Elijah (Lebanon) 18th Century.jpg](https://commons.wikimedia.org/wiki/File:Elijah_(Lebanon)_18th_Century.jpg) |

How each was named: by the inscription painted on it, read in a zoom, for St
Arsenius, St Tarasius, St Stephen (Ο ΑΓ ΣΤΕΦΑΝΟΣ Ο ΠΡΩΤΟΜΑΡΤΥΣ), St Antony
(Ο ΑΓ ΑΝΤΩΝΙΟΣ), the Forerunner (Ο ΑΓΙΟΣ ΙΩ Ο ΠΡ), the Theotokos and Christ at
Nerezi (ΜΡ ΘΥ, ΙΣ ΧΣ) and the Stavropoleos council; by the scroll that opens
his Gospel, for St John; by the whole icon's inscription over his figure, for
St Moses (МОИСЕИ МУРИН); by the scene and its page for the Three Youths,
Elijah, the Ferapontov frescoes, the Paris miniature, Damaskinos's icon and
Cima's painting. Known blemishes: St John's panel is worn at its edges, the
Paris miniature has lost much of its paint, St Moses's halo runs off both
sides of the detail.

Where they live: `public/covers/councils/` and `public/covers/feelings/`
beside `public/covers/authors/`, on the website only, each with its AVIF
(`scripts/covers-avif.mjs`). The reading room's map of every book's picture
and every door's icon also goes to the apps in the covers pack
(`docs/PACKS.md`), so a cover cut after a store build reaches them with the
website deploy that carries its file.

## Shipped in 1.9: build 97 note 4, a face for St Caesarius of Arles

St Caesarius presided at the Council of Orange (529) and has no page in
Purify, so this portrait is his face on the council's page only: his slug on
the council's Father (`lib/councils/councils.ts`) names this row, and
`lib/councils/fathers.ts` reads it there. Opened, cut and checked by Updates
50 on 2026-11-14 (edges: clean); its AVIF by `scripts/covers-avif.mjs`. The
scan was taken from the Met's own Open Access record (object 419945,
"isPublicDomain": true), the same image as the Commons file.

| File | The work | Artist | Date | Licence | Source |
|---|---|---|---|---|---|
| `caesarius-of-arles.v1.jpg` (600 by 750, 99,398 bytes; AVIF 48,097) | S. Césaire, évêque (St Caesarius, Bishop), for 27 August, from Les Images De Tous Les Saincts et Saintes de L'Année, etching, the Metropolitan Museum of Art, 17.50.17-371(295), lettered "S. CESARIVS EPVS"; the Rijksmuseum's copy (RP-P-OB-20.763) names him Caesarius of Arles. Cut about him inside the sheet's oval: his face is small on a sheet 6.5 cm tall | Jacques Callot | 1636 | CC0 (the Met's Open Access) | [St. Caesarius, Bishop Met DP891091.jpg](https://commons.wikimedia.org/wiki/File:St._Caesarius,_Bishop_Met_DP891091.jpg); [the Met, 419945](https://www.metmuseum.org/art/collection/search/419945) |

## Also drawn: the Plus paywall's picture

`public/premium/scribe.v1.webp` (1.7.2, the paywall the owner picked on
2026-10-19) is `prochorus-the-deacon.v1.jpg` above made black and white,
the same pixels, carried in the apps so the paywall, the upgrade sheet and
Your plan show it at once. Its source and licence are that row's: E.
Lambardos's icon of St John and St Prochorus (1602), public domain.
Its page gives the picture's source as the online icon collection of the
Hellenic Institute in Venice, the icon's home (read 2026-12-26).

## Shipped: the saints' page pictures, made covers

The ten saints whose page already has a picture from Commons
(`SAINT_HEROES.md`): their covers are that picture made smaller, 600 by
750, so a saint's page and his books show the same icon. Their sources and
licences are recorded there: the Theotokos, St John Chrysostom, St Basil, St
Gregory the Theologian, St Nicholas, St Peter, St Paul, St John the
Theologian, St Andrew, the Archangel Michael.

## Shipped: icons the app already carries

Twelve icons whose rights are settled in `lib/saints/iconRights.ts` (a
verified or a permission row, opened when the row was written): St John the
Forerunner, St Cyprian, St Lawrence, St Sixtus, St Pimen, St Herman of
Alaska, St Tikhon of Zadonsk, St Thaddeus of Edessa, St Titus, St Euplus,
the Maccabean Martyrs, the Seven Sleepers. They work with no signal.

Added 2026-10-30, the same way, for the Lives of the fathers of the desert:
St Pachomius, St Ammon of Nitria, St Macarius the Great, St Hilarion (his Sayings; his Life keeps
the Lagoudera cover above, which is the same wall painting).

## Turned down

Picked by the search and then not used (St Augustine's Champaigne and St
Mary of Egypt's Serbian icon were here until 1.7.2, which ships them on the
owner's yes; see above):

- **St James son of Zebedee** (`File:Icon of saint Jacob.JPG`, Patmos, 13th
  century): no inscription, and the sources disagree (Commons and the
  Orthodox Encyclopedia say Zebedee; Google Arts and Culture says the
  Brother of the Lord; another copy says Alphaeus).
- **St Irenaeus** (`File:Saint irenee saint irenee.jpg`, Lucien Bégule's
  stained glass, Lyon, 1901): public domain and named, but a window in
  profile among icons; his one work here is our summary.
- **Malchus** (`File:Malchus van Chalcis als kluizenaar, RP-P-OB-60.247.jpg`,
  Sadeler after de Vos, 1583 to 1588, CC0): a busy black-and-white
  engraving; the Life of Malchus shows its author, St Jerome, instead.
- **St Theophan the Recluse** (`File:Theophan the Recluse.jpg`, Borel's
  lithograph, 1860): no cover needs him (the Way of a Pilgrim on his page
  is anonymous, and since 1.7.2 carries its own picture).

No public-domain picture passed, so these keep the plate with the title:

- **St Alexander of Alexandria**: only an 1899 engraving in an oval on bare
  paper (any cut shows the paper or cuts the halo); the rest CC BY-SA or a
  Free Art License.
- **St Anianus**: only Venetian reliefs and paintings, mostly CC BY or BY-SA.
- **St Symeon the New Theologian**: every public-domain copy is 365 pixels
  wide or less; the large "Symeon" icon on Commons shows St Simeon the
  Myrrh-streaming (Stefan Nemanja).
- **St Photius**: only chronicle miniatures with small figures, and small
  prints.
- **St Cyril of Jerusalem**: the "14th-century" medallion is a recoloured
  blog copy whose age cannot be established; the rest too small or
  full-length.
- **St Nectarius of Constantinople**: one small figure in a council
  miniature.
- **St Olympias**: the one icon has no established date and a small face;
  the rest are Western prints and a statue.
- **St Nektarios of Aegina**: the one public-domain photograph is 376
  pixels wide.
- **St Papias**: a 1493 Nuremberg Chronicle stock woodcut, 244 pixels wide.
- **St Isaac the Syrian**: a full-length 1518 miniature with a worn head
  about 100 pixels wide (its page also carries a CC BY 4.0 category); the
  rest under 400 pixels.
- **St John Cassian**: the only sharp image is a contemporary icon with an
  unsupported public-domain claim; the old ones are about 230 pixels wide.
- **St Hermione**: only the Menologion's scene of her beheading, a tiny and
  violent figure.
- **St Isidora of Tabenna**: the Commons icons are modern (English
  lettering, invented dates) or tiny.
- **St Paisios**: he reposed in 1994; every file of him is CC BY or BY-SA.
- (1.7.2 found pictures for St Theodosius the Great, the four apostles and
  the Way of a Pilgrim, above. For St Theodosius only 20th-century icons by
  unknown painters, the Missorium's silver relief and an icon of St
  Theodosius of the Kyiv Caves had come up before.)

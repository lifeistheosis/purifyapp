// No picture on the heritage list goes into anything that can go out (the
// owner's word of 2026-11-11 on docs/1.9-build/notes/pictures-heritage-law.md:
// kept in the app, never in ads; the list is lib/marketing/heritagePictures.ts).
// What can go out: the promo maker's scripts (its looks, its edit frames, its
// cards and their captures) and each release's store and email pictures.
// A screen of a page that shows one is not a file name, so it is looked at by
// eye before it is used (scripts/promo/README.md, and the release pictures'
// own header).
//
// And no picture comes in past the list: every record the app keeps of a
// picture is asked where the work is (2026-12-27, when the list was found six
// weeks behind the icons).

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { ALL_SOUNDS } from "@/lib/ambience/ambience";
import { COUNCIL_PICTURES } from "@/lib/councils/pictures";
import { HISTORY_EVENTS } from "@/lib/history/events";
import { HERITAGE_PICTURES, heritageNamedIn } from "@/lib/marketing/heritagePictures";
import { SECTION_MEDIA } from "@/lib/media/sections";
import { KEPT_SECTION_MEDIA } from "@/lib/media/sectionsKept";
import { PRAYER_ICONS } from "@/lib/prayers/icons";
import { FIGURES } from "@/lib/readAloud/covers";
import { AUTHOR_COVERS, COUNCIL_COVERS, FEELING_COVERS, WORK_COVERS } from "@/lib/reading/authorCovers";
import { COVER_ART, WORK_ART } from "@/lib/reading/coverArt";
import { SAINT_HEROES } from "@/lib/saints/heroes";
import { ICON_RIGHTS } from "@/lib/saints/iconRights";
import { largeOf } from "@/lib/share/largePictures";

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), "utf8");

const OUTGOING = [
  ...readdirSync(join(root, "scripts/promo"))
    .filter((f) => f.endsWith(".mjs"))
    .map((f) => `scripts/promo/${f}`),
  "scripts/release-pictures.mjs",
  ...readdirSync(join(root, "docs/plans"))
    .filter((d) => existsSync(join(root, "docs/plans", d, "pictures.json")))
    .map((d) => `docs/plans/${d}/pictures.json`),
];

// The Vault's three, kept as they are and marked on the SSM board (the
// arbiter's word of 2026-11-11): PR look 3, St John Chrysostom's mosaic
// (looks.mjs, its art copied by lib.mjs), and edit frame 9's wall of saints
// (edits.mjs, its art copied by edit-capture.mjs). Edit frame 1, the saint
// web, names no file: its screen shows the mosaic, and it is marked by eye.
// Each count is what the Vault holds today; one more fails.
const VAULT: Record<string, Record<string, number>> = {
  "scripts/promo/looks.mjs": { "john-chrysostom.v2": 2 },
  "scripts/promo/lib.mjs": { "john-chrysostom.v2": 2 },
  "scripts/promo/edits.mjs": { "moses-the-black.v2": 2, "john-chrysostom.v2": 1, "justinian-the-great.v2": 1 },
  "scripts/promo/edit-capture.mjs": { "moses-the-black.v2": 2, "john-chrysostom.v2": 2, "justinian-the-great.v2": 2 },
};

describe("the heritage list", () => {
  const note = read("docs/1.9-build/notes/pictures-heritage-law.md");

  it("names each picture as the note names it, or says why one the note does not name is there", () => {
    for (const picture of HERITAGE_PICTURES) {
      if (picture.why) expect(picture.why.length, picture.named).toBeGreaterThan(60);
      else expect(note, picture.named).toContain(picture.named);
    }
    // The note's 31 and the Joshua cover beside them; then the 27 of "Read again"; less two gone from the app in January
    // 2027: St Anthony's wall painting, since his page took the icon his books wear, and Simonos Petra, since the
    // ambience sounds took new pictures.
    expect(HERITAGE_PICTURES.filter((p) => !p.why).length).toBeGreaterThanOrEqual(57);
    const places = [
      ...["Dionysiou", "Stavronikita", "Protaton", "Hosios Loukas", "Nea Moni", "Loutraki", "Veria", "Loverdos", "Heraklion", "San Vitale", "Sant'Apollinare Nuovo", "Sancta Sanctorum"],
      ...["Vatopedi", "Hilandar", "Benaki Museum", "Byzantine and Christian Museum", "Ephorate of Antiquities", "Museum of Icons", "Biblioteca Estense", "Marciana", "Palazzo Medici Riccardi", "Arian Baptistery"],
    ];
    for (const place of places) {
      expect(note, place).toContain(place);
      expect(HERITAGE_PICTURES.some((p) => p.place.includes(place)), place).toBe(true);
    }
  });

  it("holds only files the app has", () => {
    for (const picture of HERITAGE_PICTURES) {
      for (const file of picture.files) expect(existsSync(join(root, "public", file)), `${picture.named}: public/${file}`).toBe(true);
    }
  });

  it("holds each file once, and a picture's larger copy with it", () => {
    const files = HERITAGE_PICTURES.flatMap((picture) => picture.files);
    expect(files.filter((file, i) => files.indexOf(file) !== i)).toEqual([]);
    const larger = files.map((file) => largeOf(`/${file}`, false)?.slice(1)).filter((file) => file !== undefined);
    expect(larger.length).toBeGreaterThan(0);
    expect(larger.filter((file) => !files.includes(file))).toEqual([]);
  });

  it("knows a listed file however it is written, and nothing else for one", () => {
    expect(heritageNamedIn(`<img src="../art/john-chrysostom.v2.jpg">`)).toEqual({ "john-chrysostom.v2": 1 });
    expect(heritageNamedIn(`"public/covers/authors/justin-martyr.v1.avif", 'history/media/martyrdom-of-polycarp.v1.jpg'`)).toEqual({
      "justin-martyr.v1": 1,
      "martyrdom-of-polycarp.v1": 1,
    });
    expect(heritageNamedIn(`paul-of-thebes.v1.jpg`)).toEqual({ "paul-of-thebes.v1": 1 });
    // Not on the list: Chrysostom's older icon, his Kirillo-Belozersky portrait, a route to his page.
    expect(heritageNamedIn(`john-chrysostom.jpg covers/saints/john-chrysostom.v1.jpg /saints/john-chrysostom/web/`)).toEqual({});
  });
});

/** A place in Greece, or in Italy, as a picture's record can say it: the country, a monastery, a church, a museum, a town. */
const GREECE =
  /\b(?:Greece|Greek state|Athos|Athonite|Holy Mountain|Dionysiou|Stavronikita|Vatop[ae]i?di(?:ou)?|[CK]?h[ie]landar(?:i|iou)?|Protaton?|Kar[iy]es|Iviron|Great Lavra|Megisti Lavra|Philotheou|Xenophontos|Xeropotamou|Docheiariou|Koutloumousiou?|Esphigmenou|Simonopetra|Simonos Petra|Zographou|Karakallou|Pantokratoros|Athens|Benaki|Byzantine Museum|Byzantine and Christian Museum|Museum of Byzantine Culture|Gennadius Library|Loverdos|Kanellopoulos|Heraklion|Rethymno|Chania|Crete|Patmos|Chios|Nea Moni|Daphni|H?osios Loukas|Meteora|Kastoria|Veria|Veroia|Thessaloniki|Rotunda|Kavala|Corfu|Zakynthos|Zante|Kythera|Cephalonia|Kefalonia|Rhodes|Lesbos|Mytilene|Naxos|Aegina|Andros|Tinos|Mystras|Mistra|Patras|Volos|Larissa|Trikala|Serres|Arta|Ioannina|Loutraki|Boeotia|Euboea|Peloponnese|Epirus|Thessaly)\b/i;
const ITALY =
  /\b(?:Italy|Rome|Lateran|Sancta Sanctorum|Ravenna|San Vitale|Sant'Apollinare|Venice|Marciana|San Marco|St Mark's Basilica|Torcello|Florence|Laurentian|Laurenziana|Uffizi|Siena|Pisa|Lucca|Arezzo|Milan|Ambrosiana|Naples|Palermo|Monreale|Sicily|Messina|Assisi|Orvieto|Perugia|Padua|Bologna|Modena|Estense|Ferrara|Parma|Turin|Verona|Vicenza|Bergamo|Brera|Mantua|Genoa|Trieste|Aquileia|Bari|Lecce|Otranto|Grottaferrata|Subiaco|Monte ?Cassino|Santa Maria|San Clemente|Santa Prassede|Capitoline|Borghese|Barberini|Accademia|Pinacoteca|Biblioteca (?:Nazionale|Medicea|Vallicelliana|Casanatense|Comunale)|Museo Nazionale|Rossano)\b|\bCefal[uù]/i;

/** Records that name such a place and need no row: the work is held somewhere else, or is no old work of one place (the note, "Read, and left off"). */
const ELSEWHERE: Readonly<Record<string, string>> = {
  "saints/icons/titus-of-crete.jpg": "an icon of our own time, used with permission",
  "saints/icons/myron-of-crete.jpg": "an icon of our own time, used with permission",
  "saints/icons/ten-martyrs-of-crete.v2.jpg": "the Petit Palais, Paris",
  "saints/icons/nektarios-of-aegina.v2.jpg": "a photograph of before 1908",
  "saints/icons/nikodemos-the-hagiorite.v2.jpg": "an engraving, of which there are many copies",
  "saints/icons/anysia-of-thessaloniki.v2.jpg": "the Vatican Library",
  "saints/icons/theophano-the-empress.jpg": "the Vatican Library (a site named Vatopaidi showed the reproduction)",
  "saints/icons/melania-the-younger.jpg": "the Vatican Library",
  "saints/icons/agatho-of-rome.jpg": "the Vatican Library",
  "covers/authors/agatho-of-rome.v1.jpg": "the Vatican Library",
  "saints/icons/clement-of-rome.jpg": "St Sophia, Kyiv",
  "saints/icons/sylvester-of-rome.v2.jpg": "St George, Staro Nagoričane, near Kumanovo",
  "saints/icons/eugenia-of-rome.jpg": "a Russian print",
  "saints/icons/celestine-of-rome.v2.jpg": "a book of the Getty Research Institute",
  "covers/authors/theodosius-the-great.v1.jpg": "the National Gallery, London",
  "history/media/hesychast-councils.v1.jpg": "the Pushkin Museum, Moscow",
  "history/media/council-of-florence-pisanello.jpg": "the Louvre, Paris",
  "history/media/council-of-florence-woodcut.v2.jpg": "a printed book, of which there are many copies",
};

/** What a record says of the work, its address read as words: a file's name on Commons often names the place when nothing else does. */
const saysOf = ({ work, artist, source, evidenceUrl }: Record<string, unknown>) =>
  [work, artist, source, typeof evidenceUrl === "string" ? decodeURIComponent(evidenceUrl).replace(/_/g, " ") : null].filter((said) => typeof said === "string").join(" | ");

/** Every picture that has a record in the app: its file under public/, and what the record says. */
function records(): { file: string; says: string }[] {
  const out = Object.entries(ICON_RIGHTS).map(([file, rights]) => ({ file: `saints/icons/${file}`, says: saysOf(rights) }));
  const seen = new Set<unknown>();
  const walk = (value: unknown) => {
    if (!value || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    const { file, src, hero, source } = value as Record<string, unknown>;
    const picture = [file, src, hero].find((at) => typeof at === "string");
    if (typeof picture === "string" && typeof source === "string") {
      out.push({ file: picture.replace(/^\//, ""), says: saysOf(value as Record<string, unknown>) });
    }
    Object.values(value).forEach(walk);
  };
  [AUTHOR_COVERS, COUNCIL_COVERS, FEELING_COVERS, WORK_COVERS, COVER_ART, WORK_ART, FIGURES, SAINT_HEROES, SECTION_MEDIA, KEPT_SECTION_MEDIA, COUNCIL_PICTURES, ALL_SOUNDS, HISTORY_EVENTS, PRAYER_ICONS].forEach(walk);
  return out;
}

describe("a picture's own record", () => {
  it("is read for a place however it is spelled", () => {
    for (const said of ["Icon, Chilandari Monastery", "Hilandar", "a fresco of Vatopedi", "Vatopaidi", "the Protato", "Osios Loukas", "Agios Metrophanes Konstantinoupoleos Dionysiou.jpg"]) expect(said).toMatch(GREECE);
    for (const said of ["the Cathedral of Cefalù, 1148", "Biblioteca Nazionale Marciana", "Sant'Apollinare Nuovo"]) expect(said).toMatch(ITALY);
    // Madrid's library and Prado, and the saint's own title, are no such place.
    for (const said of ["Biblioteca Nacional de España", "Museo del Prado", "Gregory Palamas, Archbishop of Thessalonica, the Pushkin Museum, Moscow"]) {
      expect(said).not.toMatch(GREECE);
      expect(said).not.toMatch(ITALY);
    }
  });

  it("that names a place in Greece or Italy has its row on the list, or its reason here", () => {
    const all = records();
    expect(all.length).toBeGreaterThan(450);
    for (const kept of ["saints/icons/", "covers/authors/", "covers/councils/", "covers/feelings/", "covers/saints/", "history/media/", "audio/ambience/", "sections/", "icons/prayer/"]) {
      expect(all.some(({ file }) => file.startsWith(kept)), kept).toBe(true);
    }
    const listed = new Set(HERITAGE_PICTURES.flatMap((picture) => picture.files));
    const named = all.filter(({ says }) => GREECE.test(says) || ITALY.test(says));
    const missing = named.filter(({ file }) => !listed.has(file) && !(file in ELSEWHERE));
    expect(missing, "each names a place in Greece or Italy: give it a row in lib/marketing/heritagePictures.ts and in its note, or say in ELSEWHERE where the work is").toEqual([]);
    // A reason stays only while its record needs one, and never for a listed picture.
    expect(Object.keys(ELSEWHERE).filter((file) => listed.has(file) || !named.some((one) => one.file === file))).toEqual([]);
  });

  it("says where the work is, for each one the first reading missed", () => {
    const says = new Map(records().map((one) => [one.file, one.says]));
    for (const file of ["saints/icons/apostle-james-brother-of-the-lord.jpg", "covers/james.v1.jpg", "covers/mark.v1.jpg", "saints/icons/apostle-matthew.v3.jpg", "saints/icons/metrophanes-of-constantinople.jpg", "saints/icons/symeon-of-thessalonica.jpg"]) {
      expect(says.get(file), file).toMatch(GREECE);
    }
    for (const file of ["saints/icons/prochorus-the-deacon.v2.jpg", "covers/johnPatmos.v1.jpg", "saints/icons/menas-of-egypt.jpg"]) expect(says.get(file), file).toMatch(ITALY);
  });
});

describe("what can go out", () => {
  it("names no picture on the heritage list, the Vault's three kept as they are", () => {
    expect(OUTGOING.length).toBeGreaterThan(10);
    for (const file of OUTGOING) {
      for (const [stem, count] of Object.entries(heritageNamedIn(read(file)))) {
        const kept = VAULT[file]?.[stem] ?? 0;
        expect(count, `${file} names ${stem}, a picture on the heritage list (docs/1.9-build/notes/pictures-heritage-law.md): kept in the app, never in ads`).toBeLessThanOrEqual(kept);
      }
    }
  });
});

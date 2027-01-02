import { avifFor, plainPictureUrl, streamedUrl } from "@/lib/media/streamed";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import type { Gaze, QuoteFace } from "@/lib/share/verseCard";

/**
 * The day's saint on Today, his face (1.8, the owner's answer to round 12:
 * "St. John Chrysostom himself", the face and not the vestments).
 *
 * The icons the app carries (public/saints/icons) are too narrow to cut to a
 * face: St John Chrysostom's is 140 px wide, a whole standing figure. The
 * saint's cover portrait is the face: the icon his books wear in the reading
 * room, cut four wide by five tall at about 600 by 750, every one opened and
 * its rights recorded (lib/reading/coverArt.ts, docs/licensing/COVER_ICONS.md).
 * It lives on the website under /covers/authors/ and the apps ask the website
 * for it (lib/media/streamed.ts), as the reading room does, so the apps carry
 * none of them. With no signal the band falls back to the icon the app does
 * carry, and a saint with neither has a band with no picture.
 *
 * SAINT_FACES is the streamed covers of lib/reading/coverArt.ts, saint by
 * saint, with where each face sits from the top. Only that, because the
 * covers' registry carries every picture's rights in full and Today would
 * read all of it on every cold open for two numbers.
 * lib/today/__tests__/saintFaces.test.ts holds the two lists together.
 */
export const SAINT_FACES: Readonly<Record<string, number>> = {
  "agatho-of-rome": 26,
  "anthony-the-great": 32,
  "apostle-andrew": 20,
  "apostle-bartholomew": 25,
  "apostle-james-alphaeus": 31,
  "apostle-james-brother-of-the-lord": 35,
  "apostle-james-zebedee": 28,
  "apostle-john": 20,
  "apostle-jude": 33,
  "apostle-luke": 26,
  "apostle-mark": 30,
  "apostle-matthew": 35,
  "apostle-matthias": 30,
  "apostle-paul": 20,
  "apostle-peter": 20,
  "apostle-philip": 32,
  "apostle-simon-zealot": 33,
  "apostle-thomas": 29,
  "archangel-michael": 20,
  "arsenius-the-great": 30,
  "athanasius-the-great": 33,
  "augustine-of-hippo": 26,
  "basil-the-great": 20,
  "caesarius-of-arles": 38,
  "constantine-the-great": 29,
  "cyril-of-alexandria": 29,
  "ephraim-the-syrian": 33,
  "epiphanius-of-salamis": 30,
  "eustathius-of-antioch": 33,
  "florian-of-lorch": 33,
  "gregory-of-nyssa": 24,
  "gregory-palamas": 35,
  "gregory-the-dialogist": 30,
  "gregory-theologian": 20,
  hilarion: 35,
  "hosius-of-cordova": 28,
  "ignatius-of-antioch": 29,
  "jerome-of-stridon": 30,
  "john-chrysostom": 20,
  "john-of-damascus": 25,
  "justin-martyr": 27,
  "leo-the-great": 45,
  "mary-magdalene": 36,
  "mary-of-egypt": 27,
  "maximus-the-confessor": 31,
  "meletius-of-antioch": 32,
  "nicholas-the-wonderworker": 20,
  "paul-of-thebes": 30,
  "polycarp-of-smyrna": 34,
  "prochorus-the-deacon": 34,
  "seraphim-of-sarov": 40,
  "spyridon-of-trimythous": 32,
  "tarasius-of-constantinople": 28,
  "theodosius-the-great": 36,
  theotokos: 24,
};

/** Where the head sits in one of the app's own icons, a standing figure: near its top. */
export const ICON_FOCUS = 12;

/** The cover portrait's file on the website (lib/reading/coverArt.ts, fromHero and authorCovers). */
export function coverFile(slug: string): string {
  return `/covers/authors/${slug}.v1.jpg`;
}

export type SaintPicture =
  /** His cover portrait from the website, and his icon for when it cannot be had. */
  | { kind: "cover"; src: string; avif: string | null; fallback: string | null; focusY: number }
  /** The icon the app carries: the only picture of him there is. */
  | { kind: "icon"; src: string; focusY: number };

/**
 * The picture the saint's band shows: his cover portrait where he has one,
 * else his icon, else none. `native` is whether this is the apps, which ask
 * the website for the portrait.
 */
export function saintPicture(saint: { slug: string; iconUrl?: string } | null | undefined, native: boolean): SaintPicture | null {
  if (!saint) return null;
  const focusY = SAINT_FACES[saint.slug];
  if (focusY !== undefined) {
    const src = streamedUrl(coverFile(saint.slug), native);
    return { kind: "cover", src, avif: avifFor(src, native || IS_STATIC_EXPORT), fallback: saint.iconUrl ?? null, focusY };
  }
  if (saint.iconUrl) return { kind: "icon", src: saint.iconUrl, focusY: ICON_FOCUS };
  return null;
}

/**
 * A picture at the width a small circle shows it at, from the website's own optimizer: St Athanasius's portrait is
 * 75 KB whole and 25 KB so (2.1, the front page). For the website's own pages alone: the apps have no optimizer.
 */
export const smallPicture = (file: string, width: 128 | 256 | 384) => `/_next/image?url=${encodeURIComponent(file)}&w=${width}&q=75`;

/**
 * Where his face is on each cover, and the way he looks, for his picture
 * when his words are shared (1.8, round 3 r3-11: the Portrait stands him on
 * the side he looks from, so he looks into his words; the Seal is cut round
 * his face). Found by eye on 2026-10-30, each cover opened large on a grid:
 * the point between his eyes and his mouth, 0 to 1 across and down, and
 * "left" or "right" where his head is turned that way as the viewer sees it,
 * "ahead" where he faces us (he then stands on the left, as the owner's
 * reference had its portrait). The sheet's own points were kept where it had
 * them; St Augustine looks up to the right, to the light, where the sheet had
 * him looking left. lib/today/__tests__/saintFaces.test.ts holds it to
 * SAINT_FACES, cover for cover.
 */
export const COVER_FACES: Readonly<Record<string, readonly [number, number, Gaze]>> = {
  "agatho-of-rome": [0.49, 0.25, "ahead"],
  "anthony-the-great": [0.48, 0.3, "right"],
  "apostle-andrew": [0.35, 0.24, "left"],
  "apostle-bartholomew": [0.45, 0.28, "ahead"],
  "apostle-james-alphaeus": [0.56, 0.37, "right"],
  // 2.1, found by eye on 2026-12-12 on the covers as cut.
  "apostle-james-brother-of-the-lord": [0.48, 0.35, "right"],
  "apostle-james-zebedee": [0.51, 0.37, "right"],
  "apostle-john": [0.72, 0.2, "right"],
  "apostle-jude": [0.4, 0.42, "left"],
  "apostle-luke": [0.53, 0.26, "right"],
  "apostle-mark": [0.5, 0.3, "ahead"],
  "apostle-matthew": [0.47, 0.35, "right"],
  "apostle-matthias": [0.52, 0.41, "right"],
  "apostle-paul": [0.26, 0.24, "left"],
  "apostle-peter": [0.72, 0.23, "left"],
  "apostle-philip": [0.46, 0.31, "ahead"],
  "apostle-simon-zealot": [0.46, 0.4, "ahead"],
  "apostle-thomas": [0.29, 0.31, "ahead"],
  "archangel-michael": [0.75, 0.24, "left"],
  // 1.9, build 89 note 3, found by eye on 2026-11-10 as above.
  "arsenius-the-great": [0.38, 0.4, "left"],
  "athanasius-the-great": [0.5, 0.33, "right"],
  "augustine-of-hippo": [0.47, 0.27, "right"],
  "basil-the-great": [0.74, 0.23, "right"],
  "caesarius-of-arles": [0.49, 0.38, "right"],
  "constantine-the-great": [0.48, 0.3, "ahead"],
  "cyril-of-alexandria": [0.36, 0.3, "ahead"],
  "ephraim-the-syrian": [0.5, 0.35, "ahead"],
  "epiphanius-of-salamis": [0.57, 0.3, "right"],
  "eustathius-of-antioch": [0.45, 0.32, "ahead"],
  "florian-of-lorch": [0.5, 0.3, "right"],
  "gregory-of-nyssa": [0.49, 0.24, "ahead"],
  "gregory-palamas": [0.5, 0.33, "ahead"],
  "gregory-the-dialogist": [0.51, 0.3, "ahead"],
  "gregory-theologian": [0.65, 0.27, "right"],
  hilarion: [0.51, 0.31, "ahead"],
  "hosius-of-cordova": [0.52, 0.3, "ahead"],
  "ignatius-of-antioch": [0.48, 0.28, "left"],
  "jerome-of-stridon": [0.5, 0.28, "ahead"],
  "john-chrysostom": [0.3, 0.25, "left"],
  "john-of-damascus": [0.71, 0.25, "left"],
  "justin-martyr": [0.52, 0.27, "ahead"],
  "leo-the-great": [0.54, 0.46, "ahead"],
  "mary-magdalene": [0.5, 0.35, "ahead"],
  "mary-of-egypt": [0.58, 0.32, "right"],
  "maximus-the-confessor": [0.52, 0.34, "ahead"],
  "meletius-of-antioch": [0.45, 0.31, "right"],
  "nicholas-the-wonderworker": [0.43, 0.27, "right"],
  "paul-of-thebes": [0.46, 0.3, "ahead"],
  "polycarp-of-smyrna": [0.47, 0.33, "right"],
  "prochorus-the-deacon": [0.48, 0.35, "left"],
  "seraphim-of-sarov": [0.47, 0.4, "ahead"],
  "spyridon-of-trimythous": [0.48, 0.32, "ahead"],
  "tarasius-of-constantinople": [0.51, 0.34, "ahead"],
  "theodosius-the-great": [0.45, 0.44, "right"],
  theotokos: [0.5, 0.38, "left"],
};

/**
 * The icons the app carries that a shared picture may show, when the cover
 * cannot be had (no signal) or there is none: only those whose rights are
 * recorded (lib/saints/iconRights.ts, ICON_RIGHTS), never one still in the
 * debt, and not the one whose iconographer is still unnamed
 * (MISSING_ATTRIBUTION), nor one held in Greece or Italy (APP_ONLY_ICONS
 * below). Its file names alone, so Today does not read the rights registry;
 * the test holds every one to a settled row there.
 */
export const SHAREABLE_ICONS: ReadonlySet<string> = new Set([
  "abraham-of-smolensk.jpg",
  "adrian-and-natalia.jpg",
  "aemilian-of-cyzicus.jpg",
  "agathonicus-of-nicomedia.jpg",
  "alexander-of-alexandria.jpg",
  "alexander-of-svir.jpg",
  "alypius-the-stylite.jpg",
  "ammon-of-nitria.jpg",
  "andrew-stratelates.jpg",
  "anthony-the-roman.jpg",
  "arsenius-the-great.v2.jpg",
  "basil-the-blessed.jpg",
  "cyprian-of-carthage.jpg",
  "cyril-of-jerusalem.v2.jpg",
  "dalmatus-of-constantinople.jpg",
  "daniel-the-stylite.jpg",
  "diomedes-the-physician.jpg",
  "dometius-the-persian.jpg",
  "eusignius-of-antioch.jpg",
  "euplus-of-catania.jpg",
  "fathers-of-sinai.jpg",
  "floros-and-lauros.jpg",
  "herman-of-alaska.jpg",
  "hilarion-the-great.v2.jpg",
  "job-of-pochaev.jpg",
  "lawrence-the-archdeacon.jpg",
  "maccabean-martyrs.jpg",
  "macarius-the-great.v2.jpg",
  "myron-of-crete.jpg",
  "myron-of-cyzicus.jpg",
  "nikolaj-velimirovic.jpg",
  "or-of-the-thebaid.jpg",
  "pachomius-the-great.jpg",
  "patriarchs-alexander-john-paul.jpg",
  "peter-of-moscow.jpg",
  "phanourios-the-newly-revealed.jpg",
  "photius-and-anicetus.jpg",
  "photius-the-great.v2.jpg",
  "pimen-the-great.jpg",
  "prophet-micah.jpg",
  "prophet-samuel.jpg",
  "saint-george.jpg",
  "seven-sleepers-of-ephesus.v2.jpg",
  "sixtus-of-rome.jpg",
  "stephen-the-protomartyr.jpg",
  "symeon-of-the-wonderful-mountain.v2.jpg",
  "symeon-the-stylite.jpg",
  "thaddeus-of-edessa.jpg",
  "theodore-and-vasily-of-the-caves.jpg",
  "tikhon-of-zadonsk.jpg",
  "titus-of-crete.jpg",
  "panteleimon-the-healer.jpg",
  "joachim-and-anna.jpg",
  "olga-of-kiev.jpg",
  "vladimir-of-kiev.jpg",
  "charalampus-of-magnesia.jpg",
  "blaise-of-sebaste.jpg",
  "antony-kauleas-of-constantinople.jpg",
  "theodore-i-of-constantinople.jpg",
  "george-the-chozebite.jpg",
  "irenarchus-and-the-seven-women.jpg",
  "lazarus-of-galesion.jpg",
  "macrina-the-younger.jpg",
  "nicander-and-hermas.jpg",
]);

/**
 * Carried icons whose rights are recorded too, of works held in Greece or
 * Italy (lib/marketing/heritagePictures.ts). They stand beside the words on
 * the app's own screen, as the owner picked St Moses, St John Chrysostom and
 * St Justinian (sheets r3-22 and r3-23), and no picture that is sent out
 * shows one: a card leaves out every picture of that list, a cover of it too
 * (lib/share/cardFace.ts).
 */
export const APP_ONLY_ICONS: ReadonlySet<string> = new Set([
  "john-chrysostom.v2.jpg",
  "justinian-the-great.v2.jpg",
  "moses-the-black.v2.jpg",
  "demetrius-of-thessalonica.jpg",
  "john-climacus.jpg",
  "andrew-of-crete.jpg",
  // A fresco with his name in Greek, its home not known: never guessed, and it goes out nowhere until it is.
  "lupus-of-thessaloniki.jpg",
]);

/**
 * Where the face is on a carried icon placed by eye: the point, 0 to 1 across
 * and down, and where the icon was cut as a circle round the face, the
 * circle's width as a share of the picture's (the seal of its picture). Any
 * other is a standing figure, his head near its top.
 *
 * Those of 2026-10-31 are the owner's picks of round 3, each point and circle
 * as the sheet cut them, in the files as cut: of sheet r3-22, St Moses the
 * Ethiopian's fresco at Dionysiou, his face, and the Fathers of Sinai, the
 * three monks at the middle of their first row; of sheet r3-23, the faces for
 * the words of St John Chrysostom (the mosaic his band shows when his streamed
 * cover cannot be had), St Cyril of Jerusalem, St Photius and St Justinian.
 */
const ICON_FACES: Readonly<Record<string, readonly [number, number, number?]>> = {
  "cyprian-of-carthage.jpg": [0.49, 0.32],
  "moses-the-black.v2.jpg": [0.49, 0.27, 0.41],
  "fathers-of-sinai.jpg": [0.46, 0.29, 0.29],
  "john-chrysostom.v2.jpg": [0.53, 0.39, 0.78],
  "cyril-of-jerusalem.v2.jpg": [0.42, 0.32, 0.49],
  "photius-the-great.v2.jpg": [0.52, 0.3, 0.32],
  "justinian-the-great.v2.jpg": [0.5, 0.27, 0.51],
  // 1.9, build 90 note 3: St Memnon's fresco at Dionysiou, wider than tall, his face by eye.
  "memnon-of-ephesus.v3.jpg": [0.49, 0.37],
  // 1.9, build 93 note 1, the gate's twelve: St Alexander's engraving of about 1899, cut inside
  // its oval about his head and shoulders, his face by eye.
  "alexander-of-alexandria.jpg": [0.48, 0.36],
  // 1.9, the uncleared pictures of 2026-11-11: St Marcian's portrait by Goltzius, in profile
  // to the right, his face right of the middle, by eye.
  "marcian-the-emperor.v2.jpg": [0.62, 0.45],
  // Build 97 note 4: the councils' six Fathers given their settled page icons.
  "juvenal-of-jerusalem.v2.jpg": [0.41, 0.26],
  "celestine-of-rome.v2.jpg": [0.42, 0.23],
  "anatolius-of-constantinople.v2.jpg": [0.5, 0.38],
  // The first pictures of thirteen saints who had none (January 2027), each face by eye.
  "antony-kauleas-of-constantinople.jpg": [0.54, 0.25],
  "theodore-i-of-constantinople.jpg": [0.515, 0.19],
  "arsacius-of-constantinople.jpg": [0.52, 0.4],
  "atticus-of-constantinople.jpg": [0.455, 0.36],
  "flavian-of-constantinople.jpg": [0.48, 0.275],
  "gennadius-of-constantinople.jpg": [0.45, 0.37],
  "maximian-of-constantinople.jpg": [0.445, 0.275],
  "onesiphorus-and-porphyrius.jpg": [0.73, 0.175],
  "george-the-chozebite.jpg": [0.56, 0.24],
  "irenarchus-and-the-seven-women.jpg": [0.525, 0.21],
  "lazarus-of-galesion.jpg": [0.48, 0.22],
  "macrina-the-younger.jpg": [0.43, 0.16],
  "nicander-and-hermas.jpg": [0.6, 0.26],
  // Old painted icons in place of black and white prints (N52, January 2027), each face by eye.
  "clement-of-ancyra.v2.jpg": [0.52, 0.285],
  "apostle-timothy.v2.jpg": [0.585, 0.47],
  "euthymius-the-great.v2.jpg": [0.625, 0.2],
  "sava-of-serbia.v3.jpg": [0.465, 0.255],
  "hermylas-and-stratonicus.v2.jpg": [0.515, 0.245],
  "theodosius-the-cenobiarch.v2.jpg": [0.455, 0.255],
  "polyeuctus-of-melitene.v2.jpg": [0.555, 0.29],
  "gordius-of-caesarea.v2.jpg": [0.505, 0.305],
  "sylvester-of-rome.v2.jpg": [0.44, 0.325],
  "simeon-the-myrrh-streaming.v2.jpg": [0.52, 0.37],
  "proclus-of-constantinople.v2.jpg": [0.515, 0.425],
  "amphilochius-of-iconium.v2.jpg": [0.42, 0.335],
  "niphon-of-cyprus.v2.jpg": [0.475, 0.335],
  "niketas-the-goth.v3.jpg": [0.53, 0.275],
  "sebastian-and-companions.v2.jpg": [0.455, 0.245],
  "chrysogonus.v2.jpg": [0.475, 0.4],
  "plato-and-romanus.v2.jpg": [0.235, 0.345],
  "galaction-and-episteme.v2.jpg": [0.42, 0.33],
  "matrona-of-constantinople.v2.jpg": [0.6, 0.38],
  "paramonus-and-the-370.v2.jpg": [0.5, 0.385],
  "marina-the-great-martyr.v3.jpg": [0.5, 0.315],
  "vincent-of-zaragoza.jpg": [0.481, 0.413],
  "cyrus-and-john.v2.jpg": [0.251, 0.185],
  "apostle-onesimus.v2.jpg": [0.495, 0.395],
  "eutychius-of-constantinople.v2.jpg": [0.47, 0.2],
  "sophronius-of-jerusalem.v2.jpg": [0.47, 0.23],
  "irene-the-empress.v2.jpg": [0.53, 0.47],
  // 2.1, the How you feel pages (his ask of 2026-12-19, the faces centred at the overseer's note): the writers'
  // and a Father's icons the passages wear where no portrait is streamed, each face found by eye.
  "john-cassian.v2.jpg": [0.48, 0.35],
  "prophet-isaiah.jpg": [0.5, 0.28],
  "prophet-moses.jpg": [0.5, 0.5],
  "king-solomon.jpg": [0.46, 0.3],
  // Ten great saints (docs/plans/saints/README.md), each face by eye.
  "demetrius-of-thessalonica.jpg": [0.51, 0.46],
  "panteleimon-the-healer.jpg": [0.53, 0.33],
  "john-climacus.jpg": [0.53, 0.24],
  "joachim-and-anna.jpg": [0.46, 0.25],
  "olga-of-kiev.jpg": [0.53, 0.39],
  "vladimir-of-kiev.jpg": [0.55, 0.31],
  "andrew-of-crete.jpg": [0.48, 0.39],
  "charalampus-of-magnesia.jpg": [0.51, 0.52],
  "blaise-of-sebaste.jpg": [0.5, 0.32],
  // Faces low, small or to one side in their icons, which the circle at the top of Today cut away (January to March
  // looked over, 2026-12-28): St Macarius' fresco, and the others of the days beside it, each face by eye.
  "macarius-the-great.v2.jpg": [0.48, 0.35],
  "xenophon-and-mary.jpg": [0.3, 0.27],
  "cyrus-and-john.jpg": [0.33, 0.29],
  "apostle-onesimus.jpg": [0.71, 0.56],
  "juliana-of-nicomedia.jpg": [0.49, 0.45],
  "holy-innocents.v2.jpg": [0.79, 0.24],
  "anysia-of-thessaloniki.v2.jpg": [0.42, 0.55],
};

/** Where the face is in a carried icon placed by eye (ICON_FACES above), 0 to 1 across and down; null for any other. */
export function iconPoint(src: string): readonly [number, number] | null {
  const file = src.split(/[?#]/)[0].split("/").pop() ?? "";
  const at = ICON_FACES[file];
  return at ? [at[0], at[1]] : null;
}

/**
 * A face brought to the middle of its round frame (2.1, the How you feel pages: St John's and St Paul's heads
 * stood cut at the frame's top, their faces a fifth of the way down a portrait brought 1.4 times closer about
 * them). The picture fills the frame's width and is cut at its face's height (object-position), so the face
 * stands at `point` in the frame; this finds the least zoom from `least` to `most` that lets the face be moved
 * to the frame's middle both ways with no edge of the picture coming inside the frame, and the moves, each a
 * share of the frame. `tall` is the picture's height over its width (a cover is 1.25); a picture wider than
 * tall, or a point outside it, is cut as it always was (null).
 */
export function centredFace(
  point: readonly [number, number],
  tall: number,
  least = 1.4,
  most = 2.4,
): { zoom: number; x: number; y: number } | null {
  const [fx, fy] = point;
  if (!(tall >= 1) || !(fx > 0 && fx < 1 && fy > 0 && fy < 1)) return null;
  const needs = [least];
  if (fx < 0.5) needs.push(0.5 / fx);
  if (fx > 0.5) needs.push(0.5 / (1 - fx));
  if (fy * tall < 0.5) needs.push(0.5 / (fy * tall));
  if (fy > 0.5) needs.push(0.5 / (tall * (1 - fy)));
  const zoom = Math.min(most, Math.max(...needs));
  const room = zoom - 1;
  const x = Math.min(fx * room, Math.max(-(1 - fx) * room, 0.5 - fx));
  const y = Math.min(fy * tall * zoom - fy, Math.max(1 - fy - tall * (1 - fy) * zoom, 0.5 - fy));
  // Rounded toward safety: the zoom up and the moves toward nothing, so no edge comes inside the frame.
  return { zoom: Math.ceil(zoom * 1000) / 1000, x: Math.trunc(x * 1e4) / 1e4, y: Math.trunc(y * 1e4) / 1e4 };
}

/**
 * The same as a style for the picture. It stands at its own height, past its frame, and is moved in whole: cut to the
 * frame's square first, its top came down into the frame with it, and a sliver of the plate showed over St Athanasius
 * (found on the front page's row, 2026-12-26).
 */
export function centredStyle(
  [fx, fy]: readonly [number, number],
  tall: number,
  { zoom, x, y }: { zoom: number; x: number; y: number },
): { height: string; maxHeight: "none"; transformOrigin: "0 0"; transform: string } {
  const share = (n: number) => `${+(n * 100).toFixed(2)}%`;
  return {
    height: share(tall),
    maxHeight: "none",
    transformOrigin: "0 0",
    // A move down is a share of the picture's own height.
    transform: `translate(${share(fx + x - fx * zoom)}, ${share((fy + y) / tall - fy * zoom)}) scale(${zoom})`,
  };
}

/**
 * The same for a picture wider than tall (St Onesimus's, a scene): its people are small in it, so it comes as close as
 * centredFace ever brings one. It fills the frame's height and is cut at its face, so the face stands at `point` in the
 * frame, whatever the picture's shape; then it is moved to the middle, as far as leaves no edge inside (faceShift).
 */
export function centredWide([fx, fy]: readonly [number, number], zoom = 2.4): { objectPosition: string; transformOrigin: string; transform: string } {
  const share = (n: number) => `${+(n * 100).toFixed(2)}%`;
  const at = `${share(fx)} ${share(fy)}`;
  return { objectPosition: at, transformOrigin: at, transform: `translate(${share(faceShift(fx, zoom))}, ${share(faceShift(fy, zoom))}) scale(${zoom})` };
}

/**
 * Where the face is across a carried icon placed by eye (ICON_FACES above),
 * 0 to 1, for a frame cut about it (faceShift); undefined for any other, a
 * figure standing in its middle (1.9, build 90 note 3: the councils' faces).
 */
export function iconAcross(src: string): number | undefined {
  const file = src.split(/[?#]/)[0].split("/").pop() ?? "";
  return ICON_FACES[file]?.[0];
}

/** A carried icon whose rights are recorded, as a face: its point, its circle where it has one, facing us. */
function carriedFace(file: string, src: string): QuoteFace | null {
  if (!SHAREABLE_ICONS.has(file) && !APP_ONLY_ICONS.has(file)) return null;
  const at = ICON_FACES[file];
  const point = at ? ([at[0], at[1]] as const) : ([0.5, ICON_FOCUS / 100 + 0.04] as const);
  const circle = at?.[2];
  return { src, point, looks: "ahead", ...(circle ? { seal: [point[0], point[1], circle] as const } : {}), fallback: null };
}

/**
 * A face in a small round frame, where the portrait has him to one side
 * (1.9, build 89 note 2: St Basil's face stood half out of the frame beside
 * the studies that quote him, since the frame was cut about the portrait's
 * middle and he stands at its right). The frame brings the portrait closer
 * (`zoom`) about the point his face is at, then moves it across so the face
 * stands as near the frame's middle as the portrait's own edges allow: never
 * so far that the frame shows past the picture's side.
 *
 * `across` is where the face is across the portrait, 0 to 1 (COVER_FACES
 * above). The answer is a share of the frame's width, to the right when it
 * is more than nothing. A portrait is as wide as its frame before it is
 * brought closer, so a zoom of 1 leaves no room to move it at all.
 */
export function faceShift(across: number, zoom: number): number {
  const room = Math.max(zoom - 1, 0);
  const wanted = 0.5 - across;
  return Math.min(across * room, Math.max(-(1 - across) * room, wanted));
}

/**
 * His face for a picture of his words (lib/share/verseCard.ts, QuoteFace):
 * his cover portrait, asked of the website in the apps, with the icon the app
 * carries for when it cannot be had, where its rights are recorded. A saint
 * with no cover has that icon alone; one with neither has no face, and the
 * picture takes its form for no portrait. The band beside his words asks this
 * too; what the picture then leaves out is lib/share/cardFace.ts's to say.
 */
export function quoteFace(saint: { slug: string; iconUrl?: string } | null | undefined, native: boolean): QuoteFace | null {
  if (!saint) return null;
  const file = saint.iconUrl?.startsWith("/saints/icons/") ? saint.iconUrl.slice("/saints/icons/".length) : null;
  const carried = file ? carriedFace(file, saint.iconUrl!) : null;
  const face = COVER_FACES[saint.slug];
  if (face && saint.slug in SAINT_FACES) {
    const fallback = carried ? { src: carried.src, point: carried.point, looks: carried.looks } : null;
    return { src: plainPictureUrl(coverFile(saint.slug), native), point: [face[0], face[1]], looks: face[2], fallback };
  }
  return carried;
}

/**
 * Who stands beside a saying of the Desert Fathers on Today (1.8, round 3
 * r3-21, the owner's pick A, "The face beside the words"; BUILD-80-NOTES 64),
 * the same face the picture of the saying shares. One entry for each Father
 * with a picture that has been checked, keyed by his page where the saying
 * names one (data/today/sayings.json, `speaker`), else by his name as the
 * saying gives it ("Abba Moses"). `cover` is a cover portrait of the reading
 * room (COVER_FACES); `icon` is an icon the app carries whose rights are
 * recorded (SHAREABLE_ICONS, or APP_ONLY_ICONS for the screen alone), placed
 * by its face in ICON_FACES. The entry under DESERT_FATHERS stands beside
 * every Father with none of his own.
 *
 * The owner's picks of 2026-10-31 (round 3 sheet r3-22, Homebase/boards/
 * purify-master/variants/r3-22-desert-icons.png): Abba Moses, card 2, the
 * fresco of 1547 at Dionysiou on Mount Athos that names him "the Ethiopian"
 * (Cassian does not say his Abba Moses is St Moses the Ethiopian; tradition
 * joins them, and the owner took it); Abba Isaac and every saying with no
 * named Father, card 6, the Fathers of Sinai of the early thirteenth century,
 * since no icon of Abba Isaac exists, and never St Isaac the Syrian's icon
 * (isaac-the-syrian.v2.jpg), another Isaac three centuries later. A Father with no entry, where no picture
 * stands for all of them, has the cross where he would stand, never a
 * stand-in.
 */
export const SAYING_FACES: Readonly<Record<string, SayingFace>> = {
  // St Antony's eight, his own words and the one Abba Isaac tells.
  "anthony-the-great": { cover: "anthony-the-great" },
  // r3-22 card 2.
  "Abba Moses": { icon: "moses-the-black.v2.jpg" },
  // r3-22 card 6: Abba Isaac, and any Father with no picture of his own.
  "desert-fathers": { icon: "fathers-of-sinai.jpg" },
};

/** The key of the one picture that stands beside every Father with none of his own. */
export const DESERT_FATHERS = "desert-fathers";

export type SayingFace = { cover: string } | { icon: string };

/** The Father's face beside his saying, and on its picture; null for the cross. */
export function sayingFace(
  saying: { speaker?: string; attribution: string },
  native: boolean,
  faces: Readonly<Record<string, SayingFace>> = SAYING_FACES,
): QuoteFace | null {
  const entry = faces[saying.speaker ?? saying.attribution] ?? faces[DESERT_FATHERS];
  if (!entry) return null;
  if ("cover" in entry) return quoteFace({ slug: entry.cover }, native);
  // An icon whose rights are not recorded is no face, whatever the entry says.
  return carriedFace(entry.icon, `/saints/icons/${entry.icon}`);
}

/** A side of a band, as the eye sees it: a face looks the same way in every language. */
export type BandSide = "left" | "right";

/**
 * Which side of a band of The Church today the speaker stands on (round 3
 * r3-21 A): the side he looks from, so he looks into his words, as the shared
 * Portrait stands him. One who faces us stands at the band's end, where the
 * saint's face stood before, as the sheet drew it.
 */
export function standsOn(looks: Gaze, rtl = false): BandSide {
  if (looks === "left") return "right";
  if (looks === "right") return "left";
  return rtl ? "left" : "right";
}

/**
 * The portrait as r3-21 sets it on a band (its inject script's fitPics): the
 * band at least 216 px tall, the picture 1.45 times its height, the face a
 * third of the way down and 78% across on the right, 20% on the left.
 */
export const BAND_PORTRAIT = { minHeight: 216, zoom: 1.45, eye: 0.33, across: { right: 0.78, left: 0.2 } } as const;

/** The rows of faces in an icon of many: where the heads of each begin and end, 0 to 1 down the picture. */
export type FaceRows = readonly (readonly [number, number])[];

/**
 * Icons of many, with Christ at their head. On a band each stands from its own top, so He is whole: placed by a face in
 * its first row, the icon of the Fathers of Sinai lost His head beside every saying of Abba Isaac's. Each with its rows
 * of faces, read off the icon, so that the share button stands on none of them (placePortrait).
 */
const FROM_ITS_TOP: Readonly<Record<string, FaceRows>> = {
  "fathers-of-sinai.jpg": [
    [0.027, 0.08],
    [0.233, 0.269],
    [0.412, 0.448],
    [0.587, 0.628],
    [0.768, 0.804],
  ],
};

/** The point a band places a picture by: the speaker's face, or the top of an icon of many. */
export function bandPoint(src: string, point: readonly [number, number]): readonly [number, number] {
  return faceRows(src) ? [point[0], 0] : point;
}

/** The rows of faces of an icon of many, or null for one speaker's own portrait. */
export function faceRows(src: string): FaceRows | null {
  return FROM_ITS_TOP[src.split(/[?#]/)[0].split("/").pop() ?? ""] ?? null;
}

/** The band's round share button (components/today/SpeakerBand.tsx), in its corner over the picture: its size, and how far it stands from the foot. */
export const SHARE_SPOT = { size: 30, foot: 10 } as const;

/**
 * The height, as near as can be to `height`, at which an icon of many that stands from its top has no face under the
 * share button: a few percent less or more of it, and the button is over the robes between two rows of heads. In its
 * corner it lay on the last face of the fourth row (January 4, 2027, at 434 wide and on every tablet).
 */
function clearOfShare(height: number, band: number, rows: FaceRows): number {
  const from = band - SHARE_SPOT.foot - SHARE_SPOT.size - 2;
  const to = band - SHARE_SPOT.foot + 2;
  // A hair's play, for a height that is set to end a row just where the button begins.
  const clear = (h: number) => rows.every(([a, b]) => b * h <= from + 0.01 || a * h >= to - 0.01);
  if (clear(height)) return height;
  const near = rows.flatMap(([a, b]) => [from / b, to / a]).filter((h) => h >= band && clear(h));
  return near.sort((p, q) => Math.abs(p - height) - Math.abs(q - height))[0] ?? height;
}

/**
 * Where a portrait stands in a band `box` (px) so his face (`point`, 0 to 1
 * across and down the picture) lands where the sheet set it. `aspect` is the
 * picture's width over its height: the covers are 4 wide by 5 tall. It covers
 * the band from top to foot and reaches the band's edge on his side, so the
 * face is never cut and no ground shows past him. A long saying makes a tall
 * band: the picture then grows only until it is as wide as the band, so his
 * face does not grow with the words. An icon of many (`rows`) is sized a little, so that the share button hides no face.
 */
export function placePortrait(
  box: { width: number; height: number },
  point: readonly [number, number],
  side: BandSide,
  aspect = 0.8,
  rows: FaceRows | null = null,
): { left: number; top: number; width: number; height: number } {
  const { width: W, height: H } = box;
  const covers = Math.max(H, Math.min(H * BAND_PORTRAIT.zoom, W / aspect));
  const height = rows ? clearOfShare(covers, H, rows) : covers;
  const width = height * aspect;
  const left = BAND_PORTRAIT.across[side] * W - point[0] * width;
  const top = BAND_PORTRAIT.eye * H - point[1] * height;
  return {
    left: side === "right" ? Math.max(left, W - width) : Math.min(left, 0),
    top: Math.min(0, Math.max(H - height, top)),
    width,
    height,
  };
}

/**
 * The fade across a portrait from his side (.today-face-right and -left in app/globals.css): how much of him shows, at
 * how much of the band's width.
 */
export const PORTRAIT_FADE = [
  [55, 0],
  [59, 0.14],
  [64, 0.48],
  [69, 0.8],
  [74, 1],
] as const;

/**
 * The fade for a portrait whose own inner edge stands inside it, or null for one that reaches past it, which the style
 * sheet's fade serves. On a band wider for its height the picture ends sooner than the fade does, and it began there in
 * one step, an upright line beside the words (St John Chrysostom's days on a 434 px phone, every day on a tablet; found
 * 2026-12-28). So the fade begins at the picture's edge, from nothing, with the same steps: all of him still by 74% of
 * the band, or a fifth of the picture's width on where that is further. He keeps his place and size.
 */
export function portraitFade(
  { width: W }: { width: number },
  place: { left: number; width: number },
  side: BandSide,
): string | null {
  const [from, to] = [PORTRAIT_FADE[0][0], PORTRAIT_FADE[PORTRAIT_FADE.length - 1][0]];
  const inner = side === "right" ? place.left : W - place.left - place.width;
  const edge = (inner / W) * 100;
  if (!(edge > from)) return null;
  const end = Math.max(to, edge + ((0.2 * place.width) / W) * 100);
  const steps = PORTRAIT_FADE.map(([at, shows]) => `rgb(0 0 0 / ${shows}) ${(edge + ((at - from) / (to - from)) * (end - edge)).toFixed(3)}%`);
  return `linear-gradient(to ${side}, ${steps.join(", ")})`;
}

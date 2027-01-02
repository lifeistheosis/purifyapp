// Whose face stands for a gathered line (update notes, N12: "some gatherings have a picture and some do not"). A Father's
// words wear his own portrait; a verse wears the cover of its book, the saint who wrote it, as the Bible's player draws it.
// A gathering's cover is those faces side by side, as the saints stand in the row of an iconostasis. So every gathering has a
// picture of its own, and it is made of what the reader kept.
//
// Everything here is known before the page is drawn: which file, how wide for its height, and where the face is, each read off
// the picture by eye. Nothing is looked up and nothing is measured on the device, so a cover never jumps or arrives late.
// __tests__/pictures.test.ts holds the lists to the library: every Father a doctrine's page quotes is here, or is named as
// one the app has no picture of.

import { avifFor, streamedUrl } from "@/lib/media/streamed";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { COVER_PLATE, FIGURES, readAloudCover, type FigureId } from "@/lib/readAloud/covers";
import { SEASON_PICTURE } from "@/lib/plans/season";
import type { Gaze } from "@/lib/share/verseCard";
import { COVER_FACES, coverFile } from "@/lib/today/saintFaces";

import type { Florilegium, FlorilegiumItem, FlorilegiumItemInput } from "./florilegium";
import { starterOf, type Starter } from "./starters";

/** A picture of a known shape with a face at a known place, both as shares of it. */
type Shaped = {
  src: string;
  /** Its width over its height. */
  shape: number;
  point: readonly [number, number];
};

export type SourcePicture = Shaped & {
  /** The same picture, the same key: two letters of St Paul wear one face. */
  key: string;
  avif: string | null;
  looks: Gaze;
  /** What stands in its place when it cannot be had: he again, in the icon the app carries; for a book, the Bible's own plate. */
  fallback: Shaped | null;
};

/** His portrait's shape, and a book's. */
const PORTRAIT = 0.8;
const SQUARE = 1;

/** The Bible's plate (a wide picture), when a book's saint cannot be had. */
const PLATE: Shaped = { src: COVER_PLATE, shape: 1280 / 720, point: [0.5, 0.5] };

const icon = (file: string, x: number, y: number, shape = 0.75): Shaped => ({ src: `/saints/icons/${file}`, shape, point: [x, y] });

/**
 * The icons the apps carry, by the saint's page: for a Father who has no portrait his picture, and for one who has, what
 * stands in while there is no connection.
 */
export const FATHER_ICONS: Readonly<Record<string, Shaped>> = {
  "ambrose-of-milan": icon("ambrose-of-milan.jpg", 0.46, 0.36),
  "athanasius-the-great": icon("athanasius-the-great.v4.jpg", 0.51, 0.31),
  "augustine-of-hippo": icon("augustine-of-hippo.v2.jpg", 0.51, 0.1),
  "basil-the-great": icon("basil-the-great.jpg", 0.5, 0.24, 0.733),
  "clement-of-rome": icon("clement-of-rome.jpg", 0.5, 0.27),
  "cyprian-of-carthage": icon("cyprian-of-carthage.jpg", 0.49, 0.32, SQUARE),
  "cyril-of-alexandria": icon("cyril-of-alexandria.v2.jpg", 0.38, 0.28),
  "cyril-of-jerusalem": icon("cyril-of-jerusalem.v2.jpg", 0.42, 0.32, 0.801),
  "ephraim-the-syrian": icon("ephraim-the-syrian.v2.jpg", 0.49, 0.31),
  "gregory-of-nyssa": icon("gregory-of-nyssa.v3.jpg", 0.51, 0.21),
  "gregory-palamas": icon("gregory-palamas.v3.jpg", 0.5, 0.29),
  "gregory-theologian": icon("gregory-theologian.v2.jpg", 0.64, 0.29, 0.667),
  "hilary-of-poitiers": icon("hilary-of-poitiers.jpg", 0.5, 0.24),
  "ignatius-of-antioch": icon("ignatius-of-antioch.v2.jpg", 0.49, 0.27),
  "irenaeus-of-lyons": icon("irenaeus-of-lyons.v2.jpg", 0.5, 0.37),
  "jerome-of-stridon": icon("jerome-of-stridon.v3.jpg", 0.5, 0.28),
  "john-cassian": icon("john-cassian.v2.jpg", 0.48, 0.35, 0.786),
  "john-chrysostom": icon("john-chrysostom.v2.jpg", 0.5, 0.37, 0.8),
  "john-of-damascus": icon("john-of-damascus.v2.jpg", 0.69, 0.25),
  "justin-martyr": icon("justin-martyr.v2.jpg", 0.5, 0.25),
  "maximus-the-confessor": icon("maximus-the-confessor.v2.jpg", 0.52, 0.28),
  "nektarios-of-aegina": icon("nektarios-of-aegina.v2.jpg", 0.5, 0.37),
  "peter-of-alexandria": icon("peter-of-alexandria.jpg", 0.62, 0.53),
  "philaret-of-moscow": icon("philaret-of-moscow.jpg", 0.55, 0.42, 0.8),
  "polycarp-of-smyrna": icon("polycarp-of-smyrna.v2.jpg", 0.48, 0.28),
  "sophronius-of-jerusalem": icon("sophronius-of-jerusalem.v2.jpg", 0.47, 0.23),
  "the-twelve-apostles": icon("the-twelve-apostles.jpg", 0.5, 0.35, 0.806),
  "theophan-the-recluse": icon("theophan-the-recluse.v2.jpg", 0.5, 0.32),
  "theophilus-of-antioch": icon("theophilus-of-antioch.jpg", 0.5, 0.1, 0.719),
};

/** The Fathers a doctrine's page quotes whom the app has no picture of: their lines stand on the plate, and a gathering's cover goes to the others. */
export const NO_PICTURE: readonly string[] = ["hippolytus-of-rome", "symeon-the-new-theologian", "tertullian"];

/** Where the face is on each cover of the Bible's books (all square), read off the pictures, and which way he looks. */
export const FIGURE_FACES: Readonly<Partial<Record<FigureId, readonly [number, number, Gaze]>>> = {
  amos: [0.56, 0.3, "ahead"],
  daniel: [0.5, 0.27, "ahead"],
  david: [0.52, 0.3, "ahead"],
  davidLagoudera: [0.53, 0.52, "ahead"],
  ezekiel: [0.54, 0.31, "ahead"],
  ezraUriel: [0.4, 0.15, "ahead"],
  habakkuk: [0.58, 0.24, "ahead"],
  haggai: [0.39, 0.29, "ahead"],
  hosea: [0.64, 0.27, "ahead"],
  isaiah: [0.49, 0.26, "ahead"],
  james: [0.58, 0.42, "right"],
  jeremiah: [0.51, 0.27, "ahead"],
  job: [0.58, 0.51, "ahead"],
  joel: [0.42, 0.27, "ahead"],
  john: [0.72, 0.26, "right"],
  johnPatmos: [0.46, 0.36, "ahead"],
  jonah: [0.35, 0.25, "ahead"],
  joshua: [0.6, 0.44, "ahead"],
  luke: [0.57, 0.43, "right"],
  malachi: [0.57, 0.28, "ahead"],
  mark: [0.67, 0.45, "ahead"],
  matthew: [0.43, 0.5, "right"],
  micah: [0.61, 0.28, "ahead"],
  moses: [0.53, 0.58, "ahead"],
  nahum: [0.47, 0.22, "ahead"],
  obadiah: [0.45, 0.54, "ahead"],
  paul: [0.27, 0.27, "left"],
  peter: [0.73, 0.26, "left"],
  samuel: [0.36, 0.32, "ahead"],
  solomon: [0.47, 0.24, "ahead"],
  solomonLagoudera: [0.43, 0.51, "ahead"],
  zechariah: [0.55, 0.61, "ahead"],
  zephaniah: [0.41, 0.29, "ahead"],
};

const onWebsite = (native: boolean) => !native && !IS_STATIC_EXPORT;

function fatherPicture(slug: string, native: boolean): SourcePicture | null {
  const face = COVER_FACES[slug];
  const carried = FATHER_ICONS[slug] ?? null;
  if (face) {
    const src = streamedUrl(coverFile(slug), native);
    return { key: `father:${slug}`, src, avif: avifFor(src, !onWebsite(native)), shape: PORTRAIT, point: [face[0], face[1]], looks: face[2], fallback: carried };
  }
  return carried ? { key: `father:${slug}`, ...carried, avif: null, looks: "ahead", fallback: null } : null;
}

/** Who is on a cover, by its file: a cover the website chose after this build is known by its file alone. */
const ON_COVER = new Map(Object.entries(FIGURES).map(([id, figure]) => [figure.file, id as FigureId]));

/** Where a face is likely to be on a cover this build has never seen. */
const NOT_SEEN: readonly [number, number, Gaze] = [0.5, 0.33, "ahead"];

/**
 * A book's cover by the saint on it, or null for the few books that have none (Tobit, the Maccabees: lib/readAloud/covers.ts).
 * In the apps the covers can change after the page is drawn: what draws one asks useCoversVersion() (lib/readAloud/useCovers.ts).
 */
export function bookPicture(book: string, native: boolean): SourcePicture | null {
  const { src } = readAloudCover(book);
  if (src === COVER_PLATE) return null;
  const file = src.slice(src.indexOf("/covers/"));
  const face = FIGURE_FACES[ON_COVER.get(file) as FigureId] ?? NOT_SEEN;
  // The apps draw it as the JPEG the player draws: the copies they carry have no other form.
  return { key: `book:${file}`, src, avif: onWebsite(native) ? avifFor(src, false) : null, shape: SQUARE, point: [face[0], face[1]], looks: face[2], fallback: PLATE };
}

/** The face that stands beside a line: the Father who said it, or the saint whose book the verse is from. Null where the app has neither. */
export function linePicture(item: FlorilegiumItem | FlorilegiumItemInput, native: boolean): SourcePicture | null {
  if (item.kind === "scripture") return bookPicture(item.book, native);
  return item.saintSlug ? fatherPicture(item.saintSlug, native) : null;
}

/** A whole passage's picture: its book's saint, or the Mother of God over her own song. */
export function passagePicture(s: Pick<Starter, "picture">, native: boolean): SourcePicture | null {
  if (s.picture !== "theotokos") return bookPicture(s.picture, native);
  // Christ and His Mother, one icon: the point is between the two faces, so no frame holds hers and cuts Him out.
  return { key: "theotokos", src: SEASON_PICTURE, avif: null, shape: 0.67, point: [0.42, 0.38], looks: "ahead", fallback: null };
}

/**
 * A gathering's cover, at most `most` faces: the sources in the order the reader gathered them, each once, so the cover stays
 * as it is while lines are added on top. A passage kept whole wears the picture its own page has.
 */
export function gatheringPictures(f: Pick<Florilegium, "items">, native: boolean, most = 3): SourcePicture[] {
  const whole = starterOf(f);
  const out: SourcePicture[] = [];
  const add = (p: SourcePicture | null) => {
    if (p && out.length < most && !out.some((had) => had.key === p.key)) out.push(p);
  };
  if (whole) add(passagePicture(whole, native));
  for (let i = f.items.length - 1; i >= 0 && out.length < most; i--) {
    const item = f.items[i];
    // The passage's own verses are in its picture already: the Song of the Theotokos is hers, before it is kept and after.
    if (whole && item.kind === "scripture" && item.book === whole.book && item.chapter === whole.chapter) continue;
    add(linePicture(item, native));
  }
  return out;
}

/**
 * A picture laid in a frame so that the face stands at `at` of it, as near as the picture's own edges allow, `zoom` times as
 * large as it takes to cover the frame. `frame` is the frame's width over its height. All in shares of the frame, so the
 * server draws it as the phone does and nothing is measured.
 */
export function laidIn(
  { shape, point }: Pick<Shaped, "shape" | "point">,
  frame: number,
  zoom = 1.12,
  at: readonly [number, number] = [0.5, 0.4],
): { left: string; top: string; width: string; height: string } {
  // In heights of the frame: how tall and how wide the picture stands.
  const tall = Math.max(1, frame / shape) * zoom;
  const wide = tall * shape;
  const left = Math.min(0, Math.max(frame - wide, at[0] * frame - point[0] * wide));
  const top = Math.min(0, Math.max(1 - tall, at[1] - point[1] * tall));
  const share = (n: number) => `${+(n * 100).toFixed(2)}%`;
  return { left: share(left / frame), top: share(top), width: share(wide / frame), height: share(tall) };
}

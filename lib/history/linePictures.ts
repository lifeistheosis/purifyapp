// The pictures of "From Christ to today" (N17): Christ's icon, the one that stands for each Church, and the icon of each saint
// in a line. Server only: where a picture is asked for is known to the build alone (lib/platform/buildTarget.ts). The rights of
// every one: docs/licensing/HISTORY_MEDIA.md, "From Christ to today", and lib/saints/iconRights.ts for the saints' own.

import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { getSaint } from "@/lib/saints/saints";

import type { ChurchId } from "./churches";
import { HISTORY_MEDIA_ROOT, historyMediaSrc } from "./media";
import type { Bishop } from "./succession";
import { TILE_PREVIEW } from "./tilePreviews";

export interface LinePicture {
  src: string;
  avif?: string;
  /** The same picture a few pixels wide, which its frame holds until it comes. */
  preview?: string;
  /** The part of it that is never cut. */
  focus?: string;
}

const at = (name: string, kind: "avif" | "webp") => historyMediaSrc(`${HISTORY_MEDIA_ROOT}${name}.${kind}`, IS_STATIC_EXPORT);

/**
 * Christ, of the row of icons sent from Constantinople to the Vysotsky monastery at Serpukhov between 1387 and 1395, now in the
 * Tretyakov Gallery (Wikimedia Commons, public domain). It has the gold ground the Apostles beside Him have, and the website's
 * front page shows the same one (note 64), from a file of its own: the apps set that folder aside.
 */
export const christPicture = (): LinePicture => ({ src: at("line/christ.v1", "webp"), avif: at("line/christ.v1", "avif"), preview: TILE_PREVIEW["line/christ"] });

const ofChurch = (id: ChurchId, file: string): LinePicture => ({ src: at(`churches/${file}.v1`, "webp"), avif: at(`churches/${file}.v1`, "avif"), preview: TILE_PREVIEW[`churches/${id}`] });
/** The icon of the saint a Church began with. */
export const churchPicture = (id: ChurchId) => ofChurch(id, id);

/** The Churches whose saints stand beside Christ on the door to the lines (components/history/line/LinesDoor.tsx), each in a smaller cut. */
export const ON_THE_DOOR = ["jerusalem", "antioch", "alexandria", "constantinople"] as const satisfies readonly ChurchId[];
export const doorPicture = (id: (typeof ON_THE_DOOR)[number]) => ofChurch(id, `${id}-s`);

/** What a Church's line needs to know of its own pictures, by the name each man's row shows. Two Churches may have a man of one name. */
interface OfTheLine {
  /**
   * The line's own cuts, three wide and four tall, so his face is seen here. The first are parts of the very picture his page
   * shows, from the original its rights are recorded for (lib/saints/iconRights.ts). The others are old frescoes that
   * write his name beside him, from the archive of the BLAGO Fund (CC BY 4.0): seven saints of the line who had no icon of
   * their own in the app, and eight whose picture was too small to stand here sharp. Nothing in a picture is changed.
   */
  cut?: Record<string, string>;
  /** The saints whose only known picture is a small file, or shows them small in it: they stand smaller here, and nothing is stretched. */
  small?: ReadonlySet<string>;
  /** The part of a wide picture he stands in. */
  focus?: Record<string, string>;
  /**
   * Whose page has a picture that does not stand here, so his name stands alone. St. Onesimos' shows him beaten to death,
   * small, and cut close there is flaked paint where his face was. Paul IV's is of St. Alexander, on the page they share.
   * The others' are Western engravings and paintings, or drawings in black and white, among icons in color.
   */
  byName?: ReadonlySet<string>;
}

const OF_THE_LINE: Partial<Record<ChurchId, OfTheLine>> = {
  constantinople: {
    cut: {
      "Andrew the Apostle": "andrew.v1",
      Alexandros: "alexandros.v1",
      "Paul I": "paul-i.v1",
      "Nicholas I Mysticos": "nicholas-i-mysticos.v1",
      Euthymios: "euthymios.v1",
      // Dečani (c. 1350, as lib/saints/iconRights.ts dates its pictures from there)
      "Metrophanes I": "metrophanes-i.v1",
      "Gregory the Theologian": "gregory-the-theologian.v1",
      "John IV the Fasting": "john-iv.v1",
      Tarasios: "tarasios.v2",
      // Gračanica (c. 1321, by the same file)
      Nectarius: "nectarius.v1",
      Arsacius: "arsacius.v1",
      Atticus: "atticus.v1",
      "Germanos I": "germanos-i.v2",
      // Staro Nagoričane (c. 1316 to 1318, by the same file)
      Maximian: "maximian.v1",
      Proclus: "proclus.v2",
      Flavian: "flavian.v1",
      Anatolios: "anatolios.v1",
      "Gennadios I": "gennadios-i.v1",
      "Methodius I": "methodius-i.v1",
      // St. Nikita, near Banjane
      "Nikiforos I": "nikiforos-i.v2",
    },
    small: new Set(["Alexandros", "John IV the Fasting", "Stephanos I", "Nicholas I Mysticos", "Polyeuktos"]),
    focus: { "Kallistos I": "44% 20%" },
    byName: new Set(["Onesimos", "Paul IV"]),
  },
  antioch: { byName: new Set(["Theophilus"]) },
  alexandria: { byName: new Set(["Anianos", "Alexander I"]) },
  rome: { byName: new Set(["Linus", "Sixtus II", "Sylvester I", "Celestine I", "Martin I"]) },
  greece: { byName: new Set(["Quadratus"]) },
};

export interface SaintPicture extends LinePicture {
  small?: true;
  /** What it is called as it goes to the saint's own page (lib/ui/routeMotion.ts): only where that page shows this very picture. */
  carry?: string;
}

/**
 * A saint's icon in his Church's line: the line's own cut of it, or the one his page shows. The saint a Church began with stands
 * here in the picture that stands for his Church on the page over the lines. Nothing for a saint without one, and for a man who
 * is no saint.
 */
export function iconOf(b: Bishop): SaintPicture | null {
  if (!b.saint) return null;
  const own = OF_THE_LINE[b.see];
  const cut = own?.cut?.[b.name];
  const more = own?.small?.has(b.name) ? { small: true as const } : {};
  if (cut) return { src: at(`line/${cut}`, "webp"), preview: TILE_PREVIEW[`line/${cut.replace(/\.v1$/, "")}`], ...more };
  if (b.first) return churchPicture(b.see);
  if (!b.page || own?.byName?.has(b.name)) return null;
  const icon = getSaint(b.page)?.iconUrl;
  return icon ? { src: icon, focus: own?.focus?.[b.name], carry: icon, ...more } : null;
}

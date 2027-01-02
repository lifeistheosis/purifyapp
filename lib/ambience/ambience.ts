// Ambience (1.7, Purify Plus): a quiet sound under the reading, chosen in the
// ambience sheet (components/player/AmbienceSheet.tsx, opened from the sound
// button by the reader's chapter pager) and played on a gapless loop
// (lib/ambience/player.ts). The owner's "Do all of these" of 2026-10-15; his
// call of the same day keeps it a Plus feature, and his note 25 of
// 2026-10-16 took it out of the reader's settings into a control of its own.
//
// Every sound is recorded in docs/licensing/audio-provenance.md with its
// source and licence, as that document requires before a track ships. Each
// is a loop of half a minute to a minute and a quarter, its end crossfaded
// into its start, soft (about -27 dBFS).
//
// From note N36 (2.1) each sound is a painting: the whole of it on the
// sheet's stage, small in the row it is chosen from.

import { TEST_BUILD } from "@/lib/build/testBuild";

export type AmbienceId = "bell" | "peal" | "board" | "fire" | "night" | "rain" | "stream" | "sea" | "wind" | "birds";

export type AmbienceTrack = {
  id: AmbienceId;
  /** The catalog key of its name, wherever it plays: the sheet, the mini player, the phone's own controls. */
  labelKey: string;
  /** One word for it, under its small picture. */
  shortKey: string;
  /** What is heard, and where it was recorded: one short line, each from the sound's own record. */
  lineKey: string;
  /** Path under /public. */
  src: string;
  /**
   * Where the file is. "bundle": inside the apps, so it plays with no
   * signal. "web": on the website alone, asked for through
   * lib/media/streamed.ts, so a reader with no signal is told it needs a
   * connection (on the website every sound is the website's). A "web" one
   * must sit under a streamed root, or the apps would ask their own bundle
   * for it: lib/ambience/__tests__/provenance.test.ts.
   */
  where: "bundle" | "web";
  /** Its drawing where a picture is too small to read: the mini player (components/player/AmbienceButton.tsx). */
  icon: "rain" | "bird" | "bell" | "bells" | "sea" | "wind" | "board" | "fire" | "night" | "stream";
  /** Its painting. */
  picture: AmbiencePicture;
  /** Ven hears it on his own phone before any reader does: until his word it stands in a test build alone. */
  waits?: true;
};

/**
 * A sound's picture (N36, his "anbience design could be revamped", and his
 * tap of January 1, 2027: new pictures). Nine paintings and, for the wooden
 * board, a color plate made on Mount Athos in 1913, where no free painting of
 * one was found. Public domain or CC0, never made by a model, each recorded in
 * docs/licensing/AMBIENCE_PICTURES.md. Carried by the apps, so the sheet has
 * them with no signal: lib/ambience/__tests__/pictures.test.ts holds each to
 * its file, its size and its record.
 */
export type AmbiencePicture = {
  /** The stage's: PICTURE_SIZE. */
  src: string;
  /** The same cut, small: SMALL_PICTURE_SIZE. */
  small: string;
  /** Its own colour, the mean of the file: under it until it paints. */
  ground: string;
  /** Where the eye belongs on a low stage, down the picture, in percent; the middle when it says nothing. */
  focus?: number;
  /** And across it, 25 to 75, when two play and each picture shows half its width: the fire, and not the trees beside it. */
  beside?: number;
  /** Its title. */
  work: string;
  artist: string;
  year: string;
  /** Its page: the file's own on Wikimedia Commons, or the museum's. */
  source: string;
  license: "Public domain" | "CC0";
  /** Where the page asks for it: the picture named as the page asks, on the credits page (lib/credits/photos.ts). */
  credit?: string;
  /** Where the licence was read. */
  evidenceUrl: string;
};

/** Four to three, as every one is cut: the stage at his phone's 391 points, three pixels to the point. */
export const PICTURE_SIZE = { width: 1200, height: 900 } as const;
export const SMALL_PICTURE_SIZE = { width: 320, height: 240 } as const;

const art = (id: AmbienceId) => ({ src: `/audio/ambience/art/${id}.webp`, small: `/audio/ambience/art/${id}.small.webp` });

/**
 * Every sound there is, in the sheet's order: the Church's own and the night's
 * first, then what is heard outside. Where each came from and how it was made:
 * docs/licensing/audio-provenance.md.
 */
export const ALL_SOUNDS: readonly AmbienceTrack[] = [
  // Made by us: a quiet room and a distant bell, struck twice a minute.
  {
    id: "bell",
    labelKey: "ambience.bell",
    shortKey: "ambienceNew.short.bell",
    lineKey: "ambienceNew.line.bell",
    src: "/audio/ambience/bell.mp3",
    where: "bundle",
    icon: "bell",
    picture: {
      ...art("bell"),
      ground: "#919184",
      focus: 42,
      work: "Evening Bells",
      artist: "Isaac Levitan",
      year: "1892",
      source: "File:1892 Levitan Abendglocken anagoria.JPG",
      license: "Public domain",
      evidenceUrl: "https://commons.wikimedia.org/wiki/File:1892_Levitan_Abendglocken_anagoria.JPG",
    },
  },
  // "St. Nicholas Cossack Cathedral church bells chiming", Omsk, Zabuhailo, CC0.
  {
    id: "peal",
    labelKey: "ambience.peal",
    shortKey: "ambienceNew.short.peal",
    lineKey: "ambienceNew.line.peal",
    src: "/audio/ambience/peal.mp3",
    where: "bundle",
    icon: "bells",
    picture: {
      ...art("peal"),
      ground: "#909371",
      focus: 64,
      beside: 45,
      work: "Ipatiev Monastery near Kostroma",
      artist: "Alexey Bogolyubov",
      year: "1861",
      source: "File:Bogolubov ipatjevskiy monas.jpg",
      license: "Public domain",
      evidenceUrl: "https://commons.wikimedia.org/wiki/File:Bogolubov_ipatjevskiy_monas.jpg",
    },
  },
  // "Semantron at Mount Athos", Iviron Monastery, vas_mous, CC0 (Freesound 669805).
  {
    id: "board",
    labelKey: "ambienceNew.name.board",
    shortKey: "ambienceNew.short.board",
    lineKey: "ambienceNew.line.board",
    src: "/audio/ambience/web/board.mp3",
    where: "web",
    icon: "board",
    waits: true,
    picture: {
      ...art("board"),
      ground: "#5d4f3f",
      focus: 46,
      beside: 30,
      // Its title as the museum writes it, whole, and what it says.
      work: "Mont Athos, Dochiariou, Gong pour appeler les moines aux Offices (the board that calls the monks of Docheiariou to the services), 1913",
      artist: "Stéphane Passet",
      year: "1913",
      source: "Musée départemental Albert-Kahn, A 3809",
      license: "CC0",
      // The museum's terms ask for the title and the author's name, and invite the museum's own and the number.
      credit: "Stéphane Passet, Musée départemental Albert-Kahn, Département des Hauts-de-Seine, A 3809",
      evidenceUrl:
        "https://collections.albert-kahn.hauts-de-seine.fr/document/mont-athos-dochiariou-gong-pour-appeler-les-moines-aux-offices/617a7a3dcf8b8968b334f2fc",
    },
  },
  // "Fireplace crackling wood little flame", BonnyOrbit, CC0 (Freesound 484338).
  {
    id: "fire",
    labelKey: "ambienceNew.name.fire",
    shortKey: "ambienceNew.short.fire",
    lineKey: "ambienceNew.line.fire",
    src: "/audio/ambience/web/fire.mp3",
    where: "web",
    icon: "fire",
    waits: true,
    picture: {
      ...art("fire"),
      ground: "#2d2d1f",
      focus: 56,
      beside: 33,
      work: "Moonlit Night",
      artist: "Ivan Aivazovsky",
      year: "1850s",
      source: "File:Moonlit Night (Aivazovsky).jpg",
      license: "Public domain",
      evidenceUrl: "https://commons.wikimedia.org/wiki/File:Moonlit_Night_(Aivazovsky).jpg",
    },
  },
  // "night on the hills of Bologna in August", roberto_passuti, CC0 (Freesound 819558).
  {
    id: "night",
    labelKey: "ambienceNew.name.night",
    shortKey: "ambienceNew.short.night",
    lineKey: "ambienceNew.line.night",
    src: "/audio/ambience/web/night.mp3",
    where: "web",
    icon: "night",
    waits: true,
    picture: {
      ...art("night"),
      ground: "#2e2b27",
      focus: 54,
      beside: 42,
      work: "Ukrainian Landscape at Night",
      artist: "Ivan Aivazovsky",
      year: "1870",
      source: "File:Иван К. Айвазовский - Украинский пейзаж ночью (1870).jpg",
      license: "Public domain",
      evidenceUrl:
        "https://commons.wikimedia.org/wiki/File:%D0%98%D0%B2%D0%B0%D0%BD_%D0%9A._%D0%90%D0%B9%D0%B2%D0%B0%D0%B7%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9_-_%D0%A3%D0%BA%D1%80%D0%B0%D0%B8%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D0%BF%D0%B5%D0%B9%D0%B7%D0%B0%D0%B6_%D0%BD%D0%BE%D1%87%D1%8C%D1%8E_(1870).jpg",
    },
  },
  // "Rain against the window", cori, public domain (Wikimedia Commons).
  {
    id: "rain",
    labelKey: "ambience.rain",
    shortKey: "ambienceNew.short.rain",
    lineKey: "ambienceNew.line.rain",
    src: "/audio/ambience/rain.mp3",
    where: "bundle",
    icon: "rain",
    picture: {
      ...art("rain"),
      ground: "#595a46",
      focus: 66,
      work: "Rain in an Oak Forest",
      artist: "Ivan Shishkin",
      year: "1891",
      source: "File:Iwan Iwanowitsch Schischkin - Rain in an Oak Forest.jpg",
      license: "Public domain",
      evidenceUrl: "https://commons.wikimedia.org/wiki/File:Iwan_Iwanowitsch_Schischkin_-_Rain_in_an_Oak_Forest.jpg",
    },
  },
  // "Stream Soundscape from the Black Canyon Trail", J. Job, US National Park Service, public domain.
  {
    id: "stream",
    labelKey: "ambienceNew.name.stream",
    shortKey: "ambienceNew.short.stream",
    lineKey: "ambienceNew.line.stream",
    src: "/audio/ambience/web/stream.mp3",
    where: "web",
    icon: "stream",
    waits: true,
    picture: {
      ...art("stream"),
      ground: "#494337",
      focus: 62,
      work: "By the Mill Pool",
      artist: "Isaac Levitan",
      year: "1892",
      source: "File:Левитан У омута.jpg",
      license: "Public domain",
      evidenceUrl: "https://commons.wikimedia.org/wiki/File:%D0%9B%D0%B5%D0%B2%D0%B8%D1%82%D0%B0%D0%BD_%D0%A3_%D0%BE%D0%BC%D1%83%D1%82%D0%B0.jpg",
    },
  },
  // "On a pebble beach", earthcalling, public domain (PDSounds).
  {
    id: "sea",
    labelKey: "ambience.sea",
    shortKey: "ambienceNew.short.sea",
    lineKey: "ambienceNew.line.sea",
    src: "/audio/ambience/sea.mp3",
    where: "bundle",
    icon: "sea",
    picture: {
      ...art("sea"),
      ground: "#626044",
      focus: 58,
      beside: 45,
      work: "Hauling in the Nets",
      artist: "Konstantinos Volanakis",
      // The painter put no year on it.
      year: "",
      source: "File:Κωνσταντίνος Βολανάκης - Ανάσυρση στα δίχτυα.jpg",
      license: "Public domain",
      evidenceUrl:
        "https://commons.wikimedia.org/wiki/File:%CE%9A%CF%89%CE%BD%CF%83%CF%84%CE%B1%CE%BD%CF%84%CE%AF%CE%BD%CE%BF%CF%82_%CE%92%CE%BF%CE%BB%CE%B1%CE%BD%CE%AC%CE%BA%CE%B7%CF%82_-_%CE%91%CE%BD%CE%AC%CF%83%CF%85%CF%81%CF%83%CE%B7_%CF%83%CF%84%CE%B1_%CE%B4%CE%AF%CF%87%CF%84%CF%85%CE%B1.jpg",
    },
  },
  // "Killiney Hill Storm Floris", Karlunun, CC0.
  {
    id: "wind",
    labelKey: "ambience.wind",
    shortKey: "ambienceNew.short.wind",
    lineKey: "ambienceNew.line.wind",
    src: "/audio/ambience/wind.mp3",
    where: "bundle",
    icon: "wind",
    picture: {
      ...art("wind"),
      ground: "#786b52",
      focus: 56,
      work: "The Gust of Wind",
      artist: "Fyodor Vasilyev",
      year: "1860s or 1870s",
      source: "File:Fyodor Vasilyev The gust of wind Nizhny Novgorod crop.jpg",
      license: "Public domain",
      evidenceUrl: "https://commons.wikimedia.org/wiki/File:Fyodor_Vasilyev_The_gust_of_wind_Nizhny_Novgorod_crop.jpg",
    },
  },
  // "Reggelirigók", morning thrushes, Ödönke, public domain (Wikimedia Commons).
  {
    id: "birds",
    labelKey: "ambience.birds",
    shortKey: "ambienceNew.short.birds",
    lineKey: "ambienceNew.line.birds",
    src: "/audio/ambience/birds.mp3",
    where: "bundle",
    icon: "bird",
    picture: {
      ...art("birds"),
      ground: "#887c60",
      focus: 40,
      work: "The Rooks Have Returned",
      artist: "Alexei Savrasov",
      year: "1871",
      source: "File:Aleksey Savrasov - Грачи прилетели - Google Art Project.jpg",
      license: "Public domain",
      evidenceUrl:
        "https://commons.wikimedia.org/wiki/File:Aleksey_Savrasov_-_%D0%93%D1%80%D0%B0%D1%87%D0%B8_%D0%BF%D1%80%D0%B8%D0%BB%D0%B5%D1%82%D0%B5%D0%BB%D0%B8_-_Google_Art_Project.jpg",
    },
  },
];

/** The sounds this build offers: all ten in a build for Ven's own phone, and for a reader the ones he has heard. */
export const AMBIENCE_TRACKS: readonly AmbienceTrack[] = TEST_BUILD ? ALL_SOUNDS : ALL_SOUNDS.filter((t) => !t.waits);

export function getAmbienceTrack(id: string | null): AmbienceTrack | undefined {
  if (!id) return undefined;
  return AMBIENCE_TRACKS.find((t) => t.id === id);
}

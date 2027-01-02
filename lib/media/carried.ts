import CARRIED from "./carriedCovers.json";

/**
 * The cover pictures the apps carry as well as the website (1.9, build 90
 * note 5, his "All recommendations. Start." of 2026-11-10).
 *
 * Every picture under /covers/ lives on the website and the apps ask for it
 * (lib/media/streamed.ts). A picture new since the website's last deploy is
 * one the live site cannot serve yet: build 90 talked to the live 1.8 site
 * and drew a plate for all fifteen of build 89 note 3's pictures (the four
 * councils' icons, the eight How you feel doors, three new portraits), and so
 * would any test build until the 1.9 website is deployed. These are in the
 * apps' own files as well, and a cover draws the app's own copy first: in
 * the apps their address is the bundle's, not the website's. The website
 * keeps serving them at the same address, and a picture changed after a
 * store build comes as a new versioned file, through the covers pack, from
 * the website.
 *
 * Two more groups join them on his yes of the same day ("The councils' 13
 * portraits carried in the apps (+2.1 MB) and the five Bible covers
 * (+0.9 MB): yes"): every portrait the seven Ecumenical Councils' Fathers'
 * faces ask the website for, so the councils show their faces with no
 * signal, and the five read-aloud covers new in 1.9 (David and Solomon from
 * Lagoudera, Ezra, Obadiah, Zechariah), which the 1.8 website does not have.
 *
 * And the Florilegium's starters (the arbiter's word of 2026-11-11, F4):
 * three of its four starters wear a read-aloud cover (the Prologue St
 * John's, the Beatitudes St Matthew's, Psalm 50 David's) and showed the plain
 * plate with no signal; the fourth, the Magnificat, wears the Theotokos's
 * icon, which the apps carry already. Their three covers are carried as the
 * JPEG alone, as the player draws them (components/player/CoverArt.tsx),
 * +0.51 MB; John's Gospel, Matthew's and the Psalms read aloud show their
 * covers with no signal too.
 *
 * The list is carriedCovers.json, read here and by the native build, which
 * copies each cover's AVIF into the export (scripts/native-build.mjs,
 * carryCovers). From 2.1 the AVIF alone (the owner's yes of 2026-12-09 to
 * docs/plans/v2.1/size.md, fix 3: the same cover twice was 2.7 MB of an
 * export over its ceiling), as the councils' History pictures below have been
 * since 1.9: a cover offers the bundle's AVIF first (lib/media/streamed.ts,
 * avifFor) with the website's JPEG behind it, and a picture drawn alone, with
 * no AVIF offered, asks for the bundle's AVIF itself (plainPictureUrl). Every
 * phone that draws an AVIF (Android's WebView, an iPhone from iOS 16.4) sees
 * what it saw; an older iPhone draws the website's JPEG, or with no signal the
 * picture's fallback. The five read-aloud covers are
 * its "jpegOnly": the player draws a read-aloud cover as a plain JPEG
 * (components/player/CoverArt.tsx) and offers no AVIF first, so the apps
 * carry their JPEG alone, 0.52 MB lighter (the arbiter's yes of 2026-11-10:
 * "Five Bible covers JPEG-only: yes"). lib/media/__tests__/carried.test.ts
 * holds the files, the list and the readers together. Server-safe: no module
 * here asks the device, so lib/reading/coverArt.ts and lib/saints/heroes.ts,
 * which decide the address at build time, read it too.
 */
export const CARRIED_COVERS: readonly string[] = [...CARRIED.covers, ...CARRIED.jpegOnly];

/**
 * History's pictures of the seven Ecumenical Councils, carried as the AVIF
 * alone (the arbiter's word of 2026-11-11: the councils index is a front
 * door, and he wants photos over words, offline too, since the apps are
 * local-first; about 0.82 MB). The apps draw them first from their own files
 * and keep the website's JPEG behind them, for a phone that cannot draw an
 * AVIF (components/ui/BandPicture.tsx, components/history/EventPlate.tsx): in
 * the apps the AVIF's address is the bundle's (lib/history/media.ts,
 * historyMediaSrc), the JPEG's still the website's.
 */
export const CARRIED_HISTORY: readonly string[] = CARRIED.historyAvif;

/** The carried covers that come as the JPEG alone: the read-aloud covers, which the player draws with no AVIF. */
export const JPEG_ONLY_COVERS: readonly string[] = CARRIED.jpegOnly;

const CARRIED_SET = new Set<string>([...CARRIED.covers.map((jpg) => jpg.replace(/\.jpg$/, ".avif")), ...CARRIED.jpegOnly, ...CARRIED.historyAvif]);

/**
 * In a build for Ven's own phone (lib/build/testBuild.ts) also every file the live website does not have yet: the
 * build writes their addresses here and copies them in (scripts/native-build.mjs). Empty in every other build.
 */
const CARRIED_TOO = new Set<string>((process.env.NEXT_PUBLIC_CARRIED_TOO ?? "").split(" ").filter(Boolean));

/** Whether the apps carry this file (a cover's AVIF, a read-aloud cover's JPEG, or a council's AVIF); a cover's JPEG is the website's. */
export function isCarried(path: string): boolean {
  return CARRIED_SET.has(path) || CARRIED_TOO.has(path);
}

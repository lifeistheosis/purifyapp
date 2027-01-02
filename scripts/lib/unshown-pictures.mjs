// Pictures no screen of the app shows: an app leaves their files out (2.1.1, the app's weight). They stay in public/ and
// on the website at the same addresses, where an app a reader has had for a while may still ask for one.
//
// Before a file goes, everything written in the export is read for its name, and so is what the phones' own code draws
// (the widgets read pictures out of the app's files). One that is named somewhere stops the build: it is shown again, so
// it comes off this list. lib/media/__tests__/unshownPictures.test.ts holds it.

import fs from "node:fs";
import path from "node:path";

export const UNSHOWN = [
  // Discover's and Reading's own plates: no page has a masthead now (lib/media/sectionsKept.ts).
  "/sections/discover.jpg",
  "/sections/reading.jpg",
  // Discover's older tiles: its doors wear the drawings in public/art. The other tiles are still drawn elsewhere.
  "/discover/tiles/shop.v2.webp",
  "/discover/tiles/start.v2.webp",
  "/discover/tiles/parishes.v2.webp",
  "/discover/tiles/chants.webp",
  "/discover/tiles/walkthroughs.webp",
];

const WRITTEN = /\.(?:js|css|txt|json|html|webmanifest|swift|java|kt|xml|plist)$/;

function* written(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const at = path.join(dir, entry.name);
    // "public" is where an earlier export lies inside the phones' own folders.
    if (entry.isDirectory()) { if (entry.name !== "public" && entry.name !== "build") yield* written(at); }
    else if (WRITTEN.test(entry.name)) yield at;
  }
}

/** Where each picture is named, in the folders given: ["/sections/discover.jpg in _next/static/chunks/x.js"]. */
export function namedIn(folders, pictures = UNSHOWN) {
  const found = [];
  for (const folder of folders.filter((f) => fs.existsSync(f)))
    for (const file of written(folder)) {
      const words = fs.readFileSync(file, "utf8");
      for (const picture of pictures) if (words.includes(picture.slice(1))) found.push(`${picture} in ${path.relative(folder, file)}`);
    }
  return found;
}

/** Takes them out of an export. Returns how many files went, and their weight; throws when one is asked for. */
export function leaveOutUnshown(out, phones = [], pictures = UNSHOWN) {
  const asked = namedIn([out, ...phones], pictures);
  if (asked.length) throw new Error(`a picture the app was to leave out is asked for: ${asked.slice(0, 5).join("; ")} (scripts/lib/unshown-pictures.mjs)`);
  let files = 0;
  let bytes = 0;
  for (const picture of pictures) {
    const file = path.join(out, picture);
    if (!fs.existsSync(file)) continue;
    bytes += fs.statSync(file).size;
    fs.rmSync(file);
    files += 1;
  }
  return { files, bytes };
}

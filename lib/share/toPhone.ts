// Files handed from the app to the phone: into its cache, from where the share sheet takes them, and into its gallery.
// What the app says to the phone goes across as text, so a video goes in pieces (N85); a picture is one.

import { nativePlatform } from "@/lib/platform/native";

const PIECE = 768 * 1024;

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error ?? new Error("could not read the picture"));
    reader.onload = () => {
      const url = String(reader.result ?? "");
      resolve(url.slice(url.indexOf(",") + 1));
    };
    reader.readAsDataURL(blob);
  });
}

/** What is there already, and under which name: who shares a film and then saves it waits for it once. */
let last: { blob: Blob; name: string; uri: Promise<string> } | null = null;

/** The file in the app's own cache. Returns its address on the phone. */
export function toCache(blob: Blob, name: string): Promise<string> {
  if (last?.blob === blob && last.name === name) return last.uri;
  const uri = (async () => {
    const { Filesystem, Directory } = await import("@capacitor/filesystem");
    const at = { path: name, directory: Directory.Cache };
    const written = await Filesystem.writeFile({ ...at, data: await toBase64(blob.slice(0, PIECE)) });
    for (let from = PIECE; from < blob.size; from += PIECE) await Filesystem.appendFile({ ...at, data: await toBase64(blob.slice(from, from + PIECE)) });
    return written.uri;
  })();
  last = { blob, name, uri };
  uri.catch(() => (last = null));
  return uri;
}

/**
 * The file in the phone's own gallery, in an album called Purify. From version 11 on an Android phone lets an app put a
 * picture or a video of its own there without asking. An older one does not, and an iPhone has "Save Video" in its share
 * sheet: there it returns false.
 */
export async function toGallery(blob: Blob, name: string, type: string): Promise<boolean> {
  if (nativePlatform() !== "android") return false;
  try {
    await toCache(blob, name);
    const { Filesystem, Directory } = await import("@capacitor/filesystem");
    const album = `${type.startsWith("video/") ? "Movies" : "Pictures"}/Purify`;
    await Filesystem.mkdir({ path: album, directory: Directory.ExternalStorage, recursive: true }).catch(() => {});
    const dot = name.lastIndexOf(".");
    // One of this name may be there from before the app was installed anew, and then it is not ours to write over.
    for (const own of [name, `${name.slice(0, dot)}-${Date.now()}${name.slice(dot)}`]) {
      const path = `${album}/${own}`;
      const there = await Filesystem.copy({ from: name, directory: Directory.Cache, to: path, toDirectory: Directory.ExternalStorage }).then(
        // Nothing more is written: with it the gallery hears of the file.
        () => Filesystem.appendFile({ path, directory: Directory.ExternalStorage, data: "" }).then(() => true),
        () => false,
      );
      if (there) return true;
    }
  } catch {
    /* no plugin behind the bridge, or no room: the share sheet says so better */
  }
  return false;
}

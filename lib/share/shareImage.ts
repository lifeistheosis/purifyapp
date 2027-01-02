"use client";

// Hand a picture to the phone's own share sheet, or save it where there is
// none.
//
// Three ways, tried in this order:
//   1. Inside the apps, the Capacitor Share plugin. The WebView has no Web
//      Share API of its own, so `navigator.share` is not there to ask. The
//      plugin shares a FILE, so the picture is written to the app's cache
//      first.
//   2. In a browser that can share files (phones, mostly), the Web Share API.
//   3. Anywhere else, a download, which on a computer is what a reader wants
//      anyway. Never inside the apps: their web view writes no download, and a
//      reader was told "Saved" of a file that was nowhere (a phone with no
//      room left, the check of Android 128).
// A reader who closes the share sheet has not hit an error, and is told
// nothing.

import { isNativeClient } from "@/lib/platform/native";
import { noRoom, toCache, toGallery } from "@/lib/share/toPhone";
import { downloadFile } from "@/lib/ui/downloadFile";

/** "full": this device has no room for the file. */
export type ShareOutcome = "shared" | "saved" | "dismissed" | "full" | "failed";

/** A share sheet closed without choosing anything is not a failure. */
function wasDismissed(e: unknown): boolean {
  const name = (e as { name?: string } | null)?.name ?? "";
  const message = (e as { message?: string } | null)?.message ?? "";
  return name === "AbortError" || /cancel/i.test(message);
}

const download = downloadFile;

/** Whether a picture given to `shareImage` here reaches a share sheet. On most computers it is saved instead, and a link says more. */
export function sharesPictures(): boolean {
  if (isNativeClient()) return true;
  try {
    return typeof navigator.canShare === "function" && navigator.canShare({ files: [new File([], "picture.png", { type: "image/png" })] });
  } catch {
    return false;
  }
}

export async function shareImage(blob: Blob, fileName: string, text: string): Promise<ShareOutcome> {
  return shareFile(blob, fileName, text, "image/png");
}

/**
 * Any file, the same three ways (1.9: Export your library, whose downloads
 * the apps' WebView does not save; a file handed to the share sheet can be
 * kept in Files, sent, or saved to a drive). Without words where `text` is
 * empty: an app that is handed a video with a line of text may take the line.
 */
export async function shareFile(blob: Blob, fileName: string, text: string, type: string): Promise<ShareOutcome> {
  const native = isNativeClient();
  let full = false;
  if (native) {
    try {
      const [uri, { Share }] = await Promise.all([toCache(blob, fileName), import("@capacitor/share")]);
      await Share.share({ files: [uri], ...(text ? { text } : {}) });
      return "shared";
    } catch (e) {
      if (wasDismissed(e)) return "dismissed";
      full = noRoom(e);
      // No plugin behind the bridge, or it refused: try what a browser can do.
    }
  }

  try {
    const file = new File([blob], fileName, { type });
    if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], ...(text ? { text } : {}) });
      return "shared";
    }
  } catch (e) {
    if (wasDismissed(e)) return "dismissed";
  }

  if (native) return full ? "full" : "failed";
  return download(blob, fileName) ? "saved" : "failed";
}

/**
 * Keep a picture on this device (1.8, Save in the verse picture's sheet). In
 * a browser, a download. The apps carry no plugin that writes into the
 * phone's photos, so there Save opens the phone's own share sheet, where its
 * "Save image" is (the iOS app already asks leave to add to the photos for
 * exactly that, in Info.plist).
 */
export async function saveImage(blob: Blob, fileName: string, text: string): Promise<ShareOutcome> {
  if (isNativeClient()) return shareImage(blob, fileName, text);
  return download(blob, fileName) ? "saved" : "failed";
}

/**
 * Keep a video or a picture on this phone (N85): at once in the gallery where
 * the phone lets an app put it there, otherwise by the share sheet, which has
 * its own "Save". In a browser, a download.
 */
export async function saveFile(blob: Blob, fileName: string, type: string): Promise<ShareOutcome> {
  try {
    if (await toGallery(blob, fileName, type)) return "saved";
  } catch (e) {
    if (noRoom(e)) return "full";
    // No plugin behind the bridge, or the gallery did not hear of it: the share sheet.
  }
  if (isNativeClient()) return shareFile(blob, fileName, "", type);
  return download(blob, fileName) ? "saved" : "failed";
}

/**
 * Words, to the share sheet (1.9: a florilegium handed on as text, s5-05; a
 * verse from its strip, with its address). In the apps the Share plugin; in
 * a browser that can share, the Web Share API. Says whether it reached one,
 * so a page can offer something else.
 */
export async function shareText(title: string, text: string, url?: string): Promise<ShareOutcome> {
  if (isNativeClient()) {
    try {
      const { Share } = await import("@capacitor/share");
      await Share.share({ title, text, ...(url ? { url } : {}), dialogTitle: title });
      return "shared";
    } catch (e) {
      if (wasDismissed(e)) return "dismissed";
    }
  }
  try {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      await navigator.share({ title, text, ...(url ? { url } : {}) });
      return "shared";
    }
  } catch (e) {
    if (wasDismissed(e)) return "dismissed";
  }
  return "failed";
}

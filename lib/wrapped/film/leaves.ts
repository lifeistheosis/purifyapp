// Which icons may leave the phone in a reader's film (N85). On the phone's own screen the app shows all of them; a film
// goes wherever its reader sends it, so it takes those whose source and licence are on record as free, and none of what is
// held in Greece or Italy (lib/marketing/heritagePictures.ts). For the day's saint and the patron it takes the icon the
// app carries, never a cover, whose record is another.
//
// The record is long and stays on the server: the page asks here, and hands the names over.

import "server-only";

import { ICON_RIGHTS } from "@/lib/saints/iconRights";
import { NEVER_SENT } from "@/lib/saints/sentPictures";
import { staysInTheApp } from "@/lib/share/cardFace";

const FREE: readonly string[] = ["Public domain", "CC0"];

/** The files under /saints/icons/ that may, by their bare names. */
export const iconsThatLeave = (): string[] =>
  Object.entries(ICON_RIGHTS).flatMap(([file, row]) =>
    row.status === "verified" && FREE.includes(row.license) && !row.waits && !staysInTheApp(file) && !NEVER_SENT.includes(file.replace(/\.[a-z]+$/, "")) ? [file] : [],
  );

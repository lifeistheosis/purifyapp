import "server-only";

import fs from "node:fs/promises";
import path from "node:path";
import { gzipSync } from "node:zlib";

import { WINDOWS_DOWNLOAD } from "@/lib/desktop/download";

import { tar } from "./tar";

/**
 * What purifyapp.net/api/download/<name> hands over (his word, 2026-12-24, on
 * the code's repository: "yes, we should make our GitHub private"). Two things
 * were fetched from that repository by people who are not on the team, and a
 * private one would refuse them:
 *
 *   windows                   the Windows app's installer
 *   pt-almeida-1911           the Portuguese Bible as Purify converted it, with
 *                             the licence that asks us to share it (lib/credits/gpl.ts)
 *                             and the list of what Purify changed in it
 *   pt-almeida-1911-scripts   the scripts that made it
 *
 * The two archives are made from the folders themselves when they are asked
 * for, so they can never fall behind them. Nothing here is in the phone apps:
 * app/api is the website's alone, and data/ is only read on the server.
 */
export type Download = { filename: string; type: string; body: Buffer };

// Each path below is told to the builder as one it need not follow (turbopackIgnore): it cannot know which folder is meant,
// so it would read the whole repository for this one route, and Render's builder has little memory to spare.
const ROOT = process.cwd();

/** Each folder that is handed over, and what goes in beside its files. */
const FOLDERS = new Map<string, { from: string; also: { name: string; from: string }[] }>([
  ["pt-almeida-1911", { from: "public/bibles/pt-almeida-1911", also: [{ name: "COPYING", from: "data/licenses/gpl-3.0.txt" }, { name: "CHANGES.json", from: "scripts/bibles/mends/pt-almeida-1911.json" }] }],
  ["pt-almeida-1911-scripts", { from: "scripts/bibles", also: [] }],
]);

async function filesUnder(dir: string): Promise<string[]> {
  const found = await fs.readdir(/*turbopackIgnore: true*/ dir, { withFileTypes: true });
  const inside = await Promise.all(
    found.map((e) => (e.isDirectory() ? filesUnder(path.join(/*turbopackIgnore: true*/ dir, e.name)) : Promise.resolve(e.isFile() ? [path.join(/*turbopackIgnore: true*/ dir, e.name)] : []))),
  );
  return inside.flat();
}

async function archive(name: string, folder: { from: string; also: { name: string; from: string }[] }): Promise<Download> {
  const dir = path.join(/*turbopackIgnore: true*/ ROOT, folder.from);
  const files = (await filesUnder(dir)).map((f) => ({ name: path.relative(dir, f).split(path.sep).join("/"), at: f }));
  const all = [...files, ...folder.also.map((a) => ({ name: a.name, at: path.join(/*turbopackIgnore: true*/ ROOT, a.from) }))].sort((a, b) => (a.name < b.name ? -1 : 1));
  const bodies = await Promise.all(all.map(async (f) => ({ name: `${name}/${f.name}`, body: await fs.readFile(/*turbopackIgnore: true*/ f.at) })));
  return { filename: `${name}.tar.gz`, type: "application/gzip", body: gzipSync(tar(bodies)) };
}

/** Kept once made: the files change only with a new version of the site. */
const made = new Map<string, Promise<Download>>();

export function download(name: string): Promise<Download> | null {
  const folder = FOLDERS.get(name);
  if (!folder && name !== "windows") return null;
  const kept = made.get(name);
  if (kept) return kept;
  const making = folder
    ? archive(name, folder)
    : fs.readFile(path.join(/*turbopackIgnore: true*/ ROOT, "data", "desktop", WINDOWS_DOWNLOAD.file)).then((body) => ({
        filename: WINDOWS_DOWNLOAD.file,
        type: "application/vnd.microsoft.portable-executable",
        body,
      }));
  // A reading that failed is not kept: the next one tries again.
  making.catch(() => made.delete(name));
  made.set(name, making);
  return making;
}

// Packs the texts of the iPhone's bundle, after `npx cap sync ios` and before the archive.
//
// An iPhone keeps every file of an app open on its disk (Android keeps them packed inside the APK), and most of this
// app is text: Scripture, the Fathers, the pages. So the texts ship packed here, and one function of ours opens each
// as it is asked for: ios/App/App/PackedRouter.swift. No page of the app knows of it, and a bundle that was never
// packed works through the same function as it always did (docs/plans/v2.1/with-everything.md, "The size").
//
// A packed file is `<name>.br`: four bytes with the open size, the small end first, then Brotli at its highest level.
// Each is opened again here and compared before the plain one is taken away. What stays plain: what Capacitor or a
// build phase reads by itself (STAYS, and Cordova's `plugins`), every picture, sound and font, and any text that does
// not get smaller.
//
//   node scripts/ios-pack.mjs [bundle folder]       (ios/App/App/public)
//
// The switch is the workflow's: ios-release.yml, input `pack`. `scripts/ios-pack-proof.sh` proves a packed bundle
// against its plain copy with the app's own Swift.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompress, brotliDecompressSync, constants } from "node:zlib";
import { promisify } from "node:util";

const TEXTS = new Set([".json", ".txt", ".js", ".css", ".svg"]);
/** Read from the bundle by Capacitor (JSExport.swift) or by a build phase, never through the router. */
const STAYS = new Set(["index.html", "cordova.js", "cordova_plugins.js", "widget-day-table.json"]);
const HEAD = 4;

export function isPacked(rel) {
  return TEXTS.has(path.extname(rel)) && !STAYS.has(rel) && !rel.startsWith("plugins/");
}

/** The packed form of a text, or null when it would not be smaller. */
export async function pack(text) {
  const body = await promisify(brotliCompress)(text, {
    params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_SIZE_HINT]: text.length },
  });
  if (body.length + HEAD >= text.length) return null;
  const head = Buffer.alloc(HEAD);
  head.writeUInt32LE(text.length);
  return Buffer.concat([head, body]);
}

export function open(packed) {
  const text = brotliDecompressSync(packed.subarray(HEAD));
  if (text.length !== packed.readUInt32LE(0)) throw new Error("the open size does not match its first four bytes");
  return text;
}

export function filesOf(dir, at = "") {
  return fs.readdirSync(path.join(dir, at), { withFileTypes: true }).flatMap((e) => {
    const rel = at ? `${at}/${e.name}` : e.name;
    return e.isDirectory() ? filesOf(dir, rel) : [rel];
  });
}

const blocks = (n) => Math.ceil(n / 4096) * 4096;

export async function packFolder(dir) {
  const all = filesOf(dir);
  const taken = all.find((rel) => rel.endsWith(".br"));
  if (taken) throw new Error(`${taken} is there already: this bundle was packed before, sync it again first`);
  const sum = { files: all.length, packed: 0, before: 0, after: 0, blocksBefore: 0, blocksAfter: 0 };
  const queue = [...all];
  const worker = async () => {
    for (let rel = queue.shift(); rel !== undefined; rel = queue.shift()) {
      const file = path.join(dir, rel);
      const size = fs.statSync(file).size;
      let now = size;
      if (isPacked(rel)) {
        const text = fs.readFileSync(file);
        const packed = await pack(text);
        if (packed) {
          fs.writeFileSync(`${file}.br`, packed);
          if (!open(fs.readFileSync(`${file}.br`)).equals(text)) throw new Error(`${rel} does not open to what it was`);
          fs.rmSync(file);
          sum.packed += 1;
          now = packed.length;
        }
      }
      sum.before += size;
      sum.after += now;
      sum.blocksBefore += blocks(size);
      sum.blocksAfter += blocks(now);
    }
  };
  await Promise.all([1, 2, 3, 4].map(worker));
  return sum;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = path.resolve(process.argv[2] ?? "ios/App/App/public");
  if (!fs.existsSync(path.join(dir, "index.html"))) {
    console.error(`✗ no bundle at ${dir}: run npm run build:ios, then npx cap sync ios with CAP_LOCAL=1`);
    process.exit(2);
  }
  const s = await packFolder(dir);
  const mb = (n) => `${(n / 1e6).toFixed(1)} MB`;
  console.log(`Packed ${s.packed} of ${s.files} files, each opened again and the same as it was.`);
  console.log(`${mb(s.before)} of files are ${mb(s.after)} now; in a phone's blocks of 4 KB, ${mb(s.blocksBefore)} are ${mb(s.blocksAfter)}.`);
}

// Cuts the small pictures of Orthodox History's ages from the events' own (2.2, N16).
//
//   node scripts/history-tiles.mjs
//
// An event's picture is whole on its own page, about 1,200 pixels. On an age's page a row shows it 72px wide, and on the
// front it stands for its whole age at 190px: drawn from the whole picture, ten of them were asked of the phone at once to
// show ten small squares. So each has a cut of its own, a tenth of the weight and made by eye, the faces in it:
//
//   public/history/media/small/<event>.v1.avif|webp   216 by 216, a row of an age's page
//   public/history/media/front/<event>.v1.avif|webp   540 by 648, the age it stands for, on the front
//
// and each one's preview, a few pixels wide, into lib/history/tilePreviews.ts.
//
// They are in the events' pictures' own folder, so the apps ask the website for them as they do for the whole ones
// (lib/media/streamed.ts). A cut that exists is left alone: a changed one gets a new number, as every History picture does
// (lib/history/media.ts). The credit stands under the whole picture, on the event's page.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const MEDIA = path.join(ROOT, "public", "history", "media");

const registry = fs.readFileSync(path.join(ROOT, "lib", "history", "events.ts"), "utf8");
const events = registry
  .split(/\n {2}\{\n/)
  .flatMap((block) => {
    const slug = /\n? {4}slug: "([^"]+)"/.exec(block)?.[1];
    const hero = /hero: "\/history\/media\/([^"]+\.jpg)"/.exec(block)?.[1];
    return slug && hero ? [{ slug, hero }] : [];
  });

/** Where a cut is not the square at the top of its picture: left, top and side, in the picture's own pixels. */
const SMALL = {
  "missions-of-apostle-paul": [0, 20, 742],
  "council-of-jerusalem": [70, 190, 700],
  "martyrdom-of-polycarp": [10, 120, 340],
  "anthony-and-the-desert": [130, 130, 660],
  "great-persecution": [170, 0, 675],
  "chrysostom-at-constantinople": [300, 20, 600],
  "council-of-ephesus": [230, 230, 560],
  "non-chalcedonian-estrangement": [449, 0, 751],
  "first-iconoclasm": [30, 386, 400],
  "second-iconoclasm": [330, 130, 440],
  "mission-of-cyril-and-methodius": [60, 130, 750],
  "great-schism-1054": [330, 60, 560],
  "hesychast-councils": [150, 180, 620],
  "philokalia-published": [200, 70, 560],
  "bolshevik-persecution": [300, 60, 560],
};
/** The cuts of the front, 5 by 6, for the event that opens each age (lib/history/ages.ts). Three are older than this script. */
const FRONT = {
  "martyrdom-of-ignatius": [470, 130, 558, 670],
  "edict-of-milan": [20, 90, 750, 900],
  "council-of-ephesus": [200, 200, 620, 744],
  "first-iconoclasm": [78, 404, 318, 382],
  "mission-of-cyril-and-methodius": [60, 60, 756, 907],
  "hesychast-councils": [84, 130, 740, 888],
  "moscow-patriarchate-established": [165, 0, 420, 505],
};

const write = async (cut, to) => {
  for (const [kind, options] of [
    ["avif", { quality: 52, effort: 6 }],
    ["webp", { quality: 78 }],
  ]) {
    const file = `${to}.${kind}`;
    if (!fs.existsSync(file)) await cut.clone()[kind](options).toFile(file);
  }
};

/** Each cut a few pixels wide, as an address: what its frame shows until it comes (components/history/AgePieces.tsx). */
const previews = {};
const preview = async (name, width) => {
  const tiny = await sharp(path.join(MEDIA, `${/\.v\d+$/.test(name) ? name : `${name}.v1`}.webp`)).resize({ width }).webp({ quality: 40 }).toBuffer();
  previews[name] = `data:image/webp;base64,${tiny.toString("base64")}`;
};

let weight = 0;
for (const { slug, hero } of events) {
  const from = path.join(MEDIA, hero);
  const { width, height } = await sharp(from).metadata();
  const side = Math.min(width, height);
  const [left, top, size] = SMALL[slug] ?? [Math.round((width - side) / 2), Math.round((height - side) * (height > width ? 0.2 : 0.5)), side];
  await write(sharp(from).extract({ left, top, width: size, height: size }).resize(216, 216), path.join(MEDIA, "small", `${slug}.v1`));
  await preview(`small/${slug}`, 12);
  weight += fs.statSync(path.join(MEDIA, "small", `${slug}.v1.avif`)).size;
  const front = FRONT[slug];
  if (front) await write(sharp(from).extract({ left: front[0], top: front[1], width: front[2], height: front[3] }).resize(540, 648), path.join(MEDIA, "front", `${slug}.v1`));
}
// The front's, and those of the lines of bishops, which were cut by hand (docs/licensing/HISTORY_MEDIA.md, "From Christ to today").
for (const folder of ["front", "line", "churches"])
  for (const file of fs.readdirSync(path.join(MEDIA, folder)).filter((f) => f.endsWith(".webp") && !f.includes("-s.v"))) await preview(`${folder}/${file.replace(/\.webp$/, "").replace(/\.v1$/, "")}`, 16);

fs.writeFileSync(
  path.join(ROOT, "lib", "history", "tilePreviews.ts"),
  `// Written by scripts/history-tiles.mjs: run it again rather than editing this.\n\n` +
    `/** Each small cut of an event's picture, a few pixels wide, shown in its frame until the cut comes (components/history/AgePieces.tsx). */\n` +
    `export const TILE_PREVIEW: Readonly<Record<string, string>> = {\n${Object.entries(previews)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `  ${JSON.stringify(k)}:\n    ${JSON.stringify(v)},`)
      .join("\n")}\n};\n`,
);
console.log(`${events.length} rows' pictures, ${Math.round(weight / 1024)} KB as AVIF`);

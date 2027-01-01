// app/looks.css, written from lib/looks/roles.json: every look as eleven colors, each with one job, and its sign.
//
//   node scripts/looks-css.mjs           write app/looks.css
//   node scripts/looks-css.mjs --check   say whether the file is what this script writes (ends with 1 if it is not)
//
// A color is written in roles.json and nowhere else, and app/looks.css is never edited by hand: change the values there
// and run this. What each role is for: docs/plans/update-notes/system/system.md. The test: lib/looks/__tests__/looks.test.ts.
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ROLES = new URL("../lib/looks/roles.json", import.meta.url);
const OUT = new URL("../app/looks.css", import.meta.url);

/** The ten names a screen may say, in their order. */
export const NAMES = ["page", "card", "fill", "line", "ink", "quiet", "accent", "on", "red", "green"];
/** The looks that are a palette of their own (data-reading-mode). The rest are worn over Dark or Light (data-look). */
const PALETTES = ["black", "candlelight", "monastery", "councils", "cappadocian", "parchment"];
/** The looks without a hue: they show a drawing's own file, every other look its print. */
const GREY = ["default", "black", "candlelight"];

// The same block answers for the look on <html> and for the look's own tile in Settings ([data-tile]), so a tile cannot
// show other colors than the look has. A piece that stays dark on a light page (.dark-island) wears Dark's block there, and
// keeps the look's own night in a dark look; a member's card in their own two colors (.theme-island) wears it everywhere.
const where = (id) => {
  if (id === "default") return ':root,\nhtml[data-reading-mode="parchment"] .dark-island,\n.theme-island,\n[data-tile="default"]';
  return `html[${PALETTES.includes(id) ? "data-reading-mode" : "data-look"}="${id}"],\n[data-tile="${id}"]`;
};

const file = (f) => `url("/${f.includes("/") ? f : `themes/${f}`}")`;
const flower = (name) => file(`share/flowers/${name}.webp`);
// A plate stands free, in the middle; a foot grows from the edge under it, at the page's full width.
const plate = (f, tile = 88, end = "100%") => ({ tile: `${file(f)} center / auto ${tile}% no-repeat`, end: `${file(f)} center / auto ${end} no-repeat`, h: 132, gap: 32 });
const foot = (f, tile, h, end = "center bottom / 100% auto no-repeat") => ({ tile: `${file(f)} ${tile} no-repeat`, end: `${file(f)} ${end}`, h, gap: 0 });
const DAWN = "linear-gradient(to top, #fbe6d8 0%, #efcfc6 14%, #b79bb4 34%, #655a8c 56%, rgb(37 35 82 / 0.6) 76%, transparent 100%)";

/**
 * A look's sign. tile: how it stands in the look's own tile in Settings. end: how it stands at the end of a page, `h` high
 * with `gap` under it. melt: where its own ground goes into the page. paper: the flowers are the quote pictures' own plates
 * (public/share/flowers), whole, on white paper: multiplied into the page, the paper is gone and no second file is carried.
 */
const SIGN = {
  rose: {
    tile: `${flower("rose-centifolia")} calc(50% - 25px) center / auto 92% no-repeat, ${flower("rose-regalis")} calc(50% + 25px) center / auto 92% no-repeat`,
    end: `${flower("rose-centifolia")} calc(50% - 56px) center / auto 100% no-repeat, ${flower("rose-regalis")} calc(50% + 56px) center / auto 100% no-repeat`,
    h: 140, gap: 32, paper: true,
  },
  lavender: { tile: `${flower("lavender")} center / auto 96% no-repeat`, end: `${flower("lavender")} center / auto 100% no-repeat`, h: 168, gap: 32, paper: true },
  olive: { tile: `${flower("olive")} center / auto 92% no-repeat`, end: `${flower("olive")} center / auto 100% no-repeat`, h: 140, gap: 32, paper: true },
  linen: { ...plate("linen-head.svg", 62, "52px"), h: 52 },
  forest: { ...plate("forest-cone.webp", 94), h: 150 },
  christmas2026: foot("christmas-2026.webp", "center bottom / 104% auto", "50vw"),
  mosaic: foot("mosaic.svg", "center bottom / 150px auto", "39vw"),
  damask: foot("damask.svg", "center bottom / 200px auto", "64vw"),
  stone: foot("stone.svg", "center bottom / 190px auto", "52vw"),
  dawn: { tile: DAWN, end: DAWN, h: 220, gap: 0 },
  incense: { tile: `${file("incense.svg")} calc(50% - 28px) bottom / auto 150% no-repeat`, end: `${file("incense.svg")} calc(50% - 54px) bottom / auto 200px no-repeat`, h: 200, gap: 0 },
  athos: {
    tile: `${file("athos.webp")} 50% 64% / auto 175% no-repeat`, end: `${file("athos.webp")} 50% 66% / 100% auto no-repeat`, h: 220, gap: 0,
    melt: "radial-gradient(ellipse 58% 52% at 50% 50%, #000 34%, rgb(0 0 0 / 0.55) 62%, transparent 100%)",
  },
  nightsky: { tile: `${file("nightsky-horizon.svg")} center / 150% auto no-repeat`, end: "none", h: 0, gap: 0 },
};

function block(id, r) {
  const grey = GREY.includes(id);
  // Every look writes every name, also where it has nothing: a tile stands inside another look's page and would take that one's.
  const g = SIGN[id] ?? { tile: "none", end: "none", h: 0, gap: 0 };
  const lines = [
    NAMES.map((k) => `--${k}: ${r[k]};`).join(" "),
    `--shade: ${r.shade}; --scrim: rgb(0 0 0 / ${r.family === "light" ? 0.4 : 0.6}); --print: ${grey ? "none" : "block"}; --file: ${grey ? "visible" : "hidden"};`,
    `--sign: ${g.tile};`,
    `--end: ${g.end};`,
    `--end-h: ${typeof g.h === "number" ? `${g.h}px` : g.h}; --end-gap: ${g.gap}px; --end-melt: ${g.melt ?? "none"}; --end-paper: ${g.paper ? "var(--page)" : "transparent"}; --end-blend: ${g.paper ? "multiply" : "normal"};`,
  ];
  return `/* ${r.name} */\n${where(id)} {\n${lines.map((l) => ` ${l}`).join("\n")}\n}`;
}

/** The whole file. */
export function looksCss(roles = JSON.parse(fs.readFileSync(ROLES, "utf8"))) {
  // Light stands before the looks: a light look wears data-reading-mode="parchment" too, and its own block answers after it.
  const order = ["default", "parchment", ...Object.keys(roles).filter((i) => i !== "default" && i !== "parchment")];
  return [
    "/* Every look as eleven colors, each with one job, and its sign. Written by scripts/looks-css.mjs from",
    "   lib/looks/roles.json: change a value there and run it, never here. What each name is for:",
    "   docs/plans/update-notes/system/system.md. */",
    "",
    "/* The ten names as classes: bg-page, text-quiet, border-line. A screen says one of them, never a color or a share of one. */",
    "@theme inline {",
    ...NAMES.map((n) => ` --color-${n}: var(--${n});`),
    "}",
    "",
    order.map((id) => block(id, roles[id])).join("\n\n"),
    "",
  ].join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const css = looksCss();
  if (process.argv.includes("--check")) {
    const same = fs.existsSync(OUT) && fs.readFileSync(OUT, "utf8") === css;
    console.log(same ? "app/looks.css is what the script writes." : "app/looks.css is not what the script writes: run node scripts/looks-css.mjs");
    process.exit(same ? 0 : 1);
  }
  fs.writeFileSync(OUT, css);
  console.log(`app/looks.css: ${Object.keys(JSON.parse(fs.readFileSync(ROLES, "utf8"))).length} looks`);
}

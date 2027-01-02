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

/** A prayer being prayed, line by line: how far back the lines around it stand, and its own lines not yet said. The most
    that still reads at 4.6:1 on the look's page (lib/prayers/__tests__/prayerLight.test.ts does the sums). */
const STEP = { default: [0.58, 0.7], black: [0.58, 0.7], candlelight: [0.68, 0.78], blush: [0.83, 0.89], dark: [0.62, 0.74], light: [0.8, 0.86] };
/** The light behind the prayers, and its breath, as shares of the ink: in the looks that have it. */
const GLOW = { default: ["6%", "3%"], black: ["6%", "3%"], candlelight: ["6%", "3%"], monastery: ["5%", "2%"], councils: ["3.5%", "1.5%"], cappadocian: ["3.5%", "1.5%"] };

const file = (f) => `url("/${f.includes("/") ? f : `themes/${f}`}")`;
const flower = (name) => file(`share/flowers/${name}.webp`);
// A plate stands free, in the middle; a foot grows from the edge under it, at the page's full width.
const plate = (f, tile = 88, end = "100%") => ({ tile: `${file(f)} center / auto ${tile}% no-repeat`, end: `${file(f)} center / auto ${end} no-repeat`, h: 132, gap: 32 });
/** A band: as wide as a phone's screen, and from 480 on it runs on, at the height it has there. `h` is its height in hundredths of that width. */
const foot = (f, tile, h) => ({ tile: `${file(f)} ${tile} no-repeat`, end: `${file(f)} center bottom / min(100%, 480px) auto repeat-x`, h: `min(${h}vw, ${Math.round(h * 4.8)}px)`, gap: 0 });
const DAWN = "linear-gradient(to top, #fbe6d8 0%, #efcfc6 14%, #b79bb4 34%, #655a8c 56%, rgb(37 35 82 / 0.6) 76%, transparent 100%)";

/**
 * A look's sign. tile: how it stands in the look's own tile in Settings. end: how it stands at the end of a page, `h` high
 * with `gap` under it. melt: where its own ground goes into the page. paper: the flowers are the quote pictures' own plates
 * (public/share/flowers), whole, on white paper: multiplied into the page, the paper is gone and no second file is carried.
 * mark: what stands under a chapter's name, [picture, width, height, room over it]; `true` is the sign at the end. A look
 * without one has the house's short line. tab: the tab bar's lit tab, where it is not the ink.
 *
 * `--light` is 1 in a light look and 0 in a dark one, and in a piece that stays dark on a light page. What has to be fainter
 * on paper than in the dark (a glow, a shadow under a card) says so with it, calc(0.5 - 0.3 * var(--light)), and no look by
 * name: a look added here is then right everywhere.
 */
const SIGN = {
  rose: {
    tile: `${flower("rose-centifolia")} calc(50% - 25px) center / auto 92% no-repeat, ${flower("rose-regalis")} calc(50% + 25px) center / auto 92% no-repeat`,
    end: `${flower("rose-centifolia")} calc(50% - 56px) center / auto 100% no-repeat, ${flower("rose-regalis")} calc(50% + 56px) center / auto 100% no-repeat`,
    h: 140, gap: 32, paper: true, mark: true,
  },
  lavender: { tile: `${flower("lavender")} center / auto 96% no-repeat`, end: `${flower("lavender")} center / auto 100% no-repeat`, h: 168, gap: 32, paper: true, mark: true },
  olive: { tile: `${flower("olive")} center / auto 92% no-repeat`, end: `${flower("olive")} center / auto 100% no-repeat`, h: 140, gap: 32, paper: true, mark: true },
  linen: { ...plate("linen-head.svg", 62, "52px"), h: 52, mark: [`${file("linen-head.svg")} center / 168px 52px no-repeat`, "168px", "52px", "14px"] },
  forest: { ...plate("forest-cone.webp", 94), h: 150 },
  christmas2026: { ...foot("christmas-2026.webp", "center bottom / 104% auto", 50), tab: "accent" },
  // The floor of a year, whole and once (lib/wrapped/floor.ts). A reader who has their own stands on theirs: --floor, set by
  // components/theme/KeepsakeSync.tsx on their phone.
  marble2026: {
    tile: `var(--floor, ${file("marble-2026.svg")}) right bottom / auto 100% no-repeat`,
    end: `var(--floor, ${file("marble-2026.svg")}) center bottom / min(100%, 640px) auto no-repeat`, h: "min(44vw, 283px)", gap: 0,
    mark: [`${file("marble-week.svg")} center / 84px 21px no-repeat`, "84px", "21px", "12px"],
  },
  mosaic: { ...foot("mosaic.svg", "center bottom / 150px auto", 39), mark: [`${file("mosaic-rule.svg")} center / 112px 10px no-repeat`, "112px", "10px", "20px"] },
  damask: foot("damask.svg", "center bottom / 200px auto", 64),
  stone: foot("stone.svg", "center bottom / 190px auto", 52),
  dawn: { tile: DAWN, end: DAWN, h: 220, gap: 0 },
  incense: { tile: `${file("incense.svg")} calc(50% - 28px) bottom / auto 150% no-repeat`, end: `${file("incense.svg")} calc(50% - 54px) bottom / auto 200px no-repeat`, h: 200, gap: 0 },
  athos: {
    tile: `${file("athos.webp")} 50% 64% / auto 175% no-repeat`, end: `${file("athos.webp")} 50% 66% / min(100%, 560px) auto no-repeat`, h: 220, gap: 0,
    melt: "radial-gradient(ellipse 50% 52% at 50% 50%, #000 34%, rgb(0 0 0 / 0.55) 62%, transparent 100%) center / min(116%, 560px) 100% no-repeat",
  },
  nightsky: { tile: `${file("nightsky-horizon.svg")} center / 150% auto no-repeat`, end: "none", h: 0, gap: 0, mark: [`${file("nightsky-horizon.svg")} center / 100% 100% no-repeat`, "min(300px, 88%)", "64px", "2px"] },
};
/** The house's short line, where a look has no mark. */
const LINE = ["none", "28px", "1px", "20px"];

function block(id, r) {
  const grey = GREY.includes(id);
  // Every look writes every name, also where it has nothing: a tile stands inside another look's page and would take that one's.
  const g = SIGN[id] ?? { tile: "none", end: "none", h: 0, gap: 0 };
  const [mark, w, h, over] = g.mark === true ? [g.end, "min(348px, 100%)", "132px", "6px"] : (g.mark ?? LINE);
  const ground = g.mark === true ? "var(--page)" : g.mark ? "transparent" : "color-mix(in srgb, var(--ink) 25%, transparent)";
  const light = r.family === "light";
  const [rest, unlit] = STEP[id] ?? STEP[r.family];
  const [pool, breath] = GLOW[id] ?? [];
  const lines = [
    NAMES.map((k) => `--${k}: ${r[k]};`).join(" "),
    `--sheet-on: var(--${grey ? "page" : "card"}); --sheet-edge: ${grey ? "var(--line)" : "transparent"}; --shade: ${r.shade}; --scrim: rgb(0 0 0 / ${r.family === "light" ? 0.4 : 0.6}); --print: ${grey ? "none" : "block"}; --file: ${grey ? "visible" : "hidden"};`,
    `--light: ${r.family === "light" ? 1 : 0}; --tab: var(--${g.tab ?? "ink"});`,
    // A drawing is printed in two inks: its dark half and its light half. On paper the ink is the dark one, and the light one
    // is the card it lies on, or the page it melts into. --stage is the ground of a screen that is dark by design.
    `--print-dark: var(--${light ? "ink" : "page"}); --print-light: var(--${light ? "card" : "ink"}); --print-melt: var(--${light ? "page" : "ink"}); --stage: ${id === "default" ? "#000000" : "var(--page)"};`,
    `--prayer-rest: ${rest}; --prayer-unlit: ${unlit}; --prayer-glow: ${pool ? "block" : "none"}; --prayer-pool: ${pool ?? "0%"}; --prayer-breath: ${breath ?? "0%"};`,
    `--sign: ${g.tile};`,
    `--end: ${g.end};`,
    `--end-h: ${typeof g.h === "number" ? `${g.h}px` : g.h}; --end-gap: ${g.gap}px; --end-melt: ${g.melt ?? "none"}; --end-paper: ${g.paper ? "var(--page)" : "transparent"}; --end-blend: ${g.paper ? "multiply" : "normal"};`,
    `--mark: ${mark};`,
    `--mark-w: ${w}; --mark-h: ${h}; --mark-gap: ${over}; --mark-paper: ${ground};`,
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

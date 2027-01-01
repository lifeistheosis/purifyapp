// roles-css.mjs > looks.css : the roles of roles.json as the app holds them, one block for each look. The same block answers for the look's own tile in Settings ([data-tile]), so a tile can never show other colors than the look has. --print and --file: a grey look shows a drawing's own file, every other look its print.
import fs from "node:fs";
const R = JSON.parse(fs.readFileSync(new URL("../roles.json", import.meta.url)));
const mode = (id) => ["black", "candlelight", "monastery", "councils", "cappadocian", "parchment"].includes(id);
// A piece that stays dark on a light page (.dark-island) wears Dark's block there, and keeps the look's own night in a dark look, as today; a member's card in their own two colors (.theme-island) wears it everywhere.
const at = (id) => (id === "default" ? ':root,\nhtml[data-reading-mode="parchment"] .dark-island,\n.theme-island,\n[data-tile="default"]' : mode(id) ? `html[data-reading-mode="${id}"],\n[data-tile="${id}"]` : `html[data-look="${id}"],\n[data-tile="${id}"]`);
const row = (r) => ["page", "card", "fill", "line", "ink", "quiet", "accent", "on", "red", "green"].map((k) => `--${k}: ${r[k]};`).join(" ");
// Light stands before the looks: a light look wears data-reading-mode="parchment" too, and its own block answers after it.
const ids = Object.keys(R); const order = ["default", "parchment", ...ids.filter((i) => i !== "default" && i !== "parchment")];
// A look's sign. tile: how it stands in the look's own tile in Settings. end: how it stands at the end of a tab's page. A plate stands free; a foot grows from the edge under it, at the page's full width. melt: where its own ground goes into the page.
// The flowers are the quote pictures' own plates (public/share/flowers), whole, on white paper: multiplied into the page, the paper is gone and no second file is carried.
const u = (f) => `url("/${f.includes("/") ? f : `themes/${f}`}")`; const F = (n) => u(`share/flowers/${n}.webp`); const plate = (f, t = 88, e = 100) => ({ tile: `${u(f)} center / auto ${t}% no-repeat`, end: `${u(f)} center / auto ${e}% no-repeat`, h: 132, gap: 32 });
const foot = (f, tile, h, end = "center bottom / 100% auto no-repeat") => ({ tile: `${u(f)} ${tile} no-repeat`, end: `${u(f)} ${end}`, h, gap: 0 });
const DAWN = "linear-gradient(to top, #fbe6d8 0%, #efcfc6 14%, #b79bb4 34%, #655a8c 56%, rgb(37 35 82 / 0.6) 76%, transparent 100%)";
const SIGN = {
  rose: { tile: `${F("rose-centifolia")} calc(50% - 25px) center / auto 92% no-repeat, ${F("rose-regalis")} calc(50% + 25px) center / auto 92% no-repeat`, end: `${F("rose-centifolia")} calc(50% - 56px) center / auto 100% no-repeat, ${F("rose-regalis")} calc(50% + 56px) center / auto 100% no-repeat`, h: 140, gap: 32, paper: true },
  lavender: { tile: `${F("lavender")} center / auto 96% no-repeat`, end: `${F("lavender")} center / auto 100% no-repeat`, h: 168, gap: 32, paper: true }, olive: { tile: `${F("olive")} center / auto 92% no-repeat`, end: `${F("olive")} center / auto 100% no-repeat`, h: 140, gap: 32, paper: true }, linen: { ...plate("linen-head.svg", 62), end: `${u("linen-head.svg")} center / auto 52px no-repeat`, h: 52 },
  christmas2026: foot("christmas-2026.webp", "center bottom / 104% auto", "50vw"), forest: { ...plate("forest-cone.webp", 94), h: 150 }, mosaic: foot("mosaic.svg", "center bottom / 150px auto", "39vw"), damask: foot("damask.svg", "center bottom / 200px auto", "64vw"), stone: foot("stone.svg", "center bottom / 190px auto", "52vw"),
  dawn: { tile: DAWN, end: DAWN, h: 220, gap: 0 }, incense: { tile: `${u("incense.svg")} calc(50% - 28px) bottom / auto 150% no-repeat`, end: `${u("incense.svg")} calc(50% - 54px) bottom / auto 200px no-repeat`, h: 200, gap: 0 },
  athos: { tile: `${u("athos.webp")} 50% 64% / auto 175% no-repeat`, end: `${u("athos.webp")} 50% 66% / 100% auto no-repeat`, h: 220, gap: 0, melt: "radial-gradient(ellipse 58% 52% at 50% 50%, #000 34%, rgb(0 0 0 / 0.55) 62%, transparent 100%)" },
  nightsky: { tile: `${u("nightsky-horizon.svg")} center / 150% auto no-repeat`, end: "none", h: 0, gap: 0 },
};
// Every look writes every name, also where it has nothing: a tile stands inside another look's page and would take that one's.
const sign = (id) => { const g = SIGN[id] ?? { tile: "none", end: "none", h: 0, gap: 0 }; return `--sign: ${g.tile}; --end: ${g.end}; --end-h: ${typeof g.h === "number" ? `${g.h}px` : g.h}; --end-gap: ${g.gap}px; --melt: ${g.melt ?? "none"}; --paper: ${g.paper ? "var(--page)" : "transparent"}; --blend: ${g.paper ? "multiply" : "normal"};`; };
console.log(order.map((id) => { const r = R[id], light = r.family === "light"; return `/* ${r.name} */\n${at(id)} {\n ${row(r)}\n --shade: ${r.shade}; --print: ${["default", "black", "candlelight"].includes(id) ? "none" : "block"}; --file: ${["default", "black", "candlelight"].includes(id) ? "visible" : "hidden"}; --scrim: rgb(0 0 0 / ${light ? 0.4 : 0.6}); ${sign(id)}\n}`; }).join("\n"));

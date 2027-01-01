// roles-make.mjs : writes lib/looks/roles.json, the color roles of each look, from that look's own page, ink and hue as the app has them today.
// Grounds step by the same amount in every look; quiet and red are found, the calmest value that still passes on every ground. prove.mjs holds the result to the rule.
import fs from "node:fs"; import { lum, mix, ok, ratio, toOk } from "./color.mjs";
/** The value of a hue, C strong, that gives `need` to 1 on `ground`: lighter on a dark ground, darker on a light one. */
const find = (ground, C, H, need, dark) => { let best = null; for (let i = 0; i <= 1000; i++) { const L = dark ? i / 1000 : 1 - i / 1000; const h = ok(L, C, H); if (dark ? lum(h) <= lum(ground) : lum(h) >= lum(ground)) continue; if (ratio(h, ground) >= need) { best = h; break; } } return best; };
// id: [name, family, today's page, today's ink, what the look needs of its own]
const LOOKS = {
  default: ["Dark", "dark", "#101013", "#ffffff", { card: "#1d1d20" }],
  black: ["True black", "dark", "#000000", "#ffffff", { card: "#161616" }],
  candlelight: ["Candlelight", "dark", "#050505", "#d4d4d8", { card: "#18181b" }],
  monastery: ["Monastery", "dark", "#0d1119", "#e6ebf4", {}],
  councils: ["Councils", "dark", "#0a1020", "#efe7d3", { quietC: 0.02 }],
  cappadocian: ["Cappadocian", "dark", "#160f12", "#f1e6d2", { quietC: 0.02 }],
  nightsky: ["Night sky", "dark", "#05070d", "#edf0f6", {}],
  dawn: ["Dawn", "dark", "#080a1e", "#f2eff8", {}],
  incense: ["Incense", "dark", "#17141d", "#f1eef7", {}],
  athos: ["Holy Mountain", "dark", "#0e1420", "#edf1f8", {}],
  forest: ["Forest", "dark", "#0b1711", "#edf5ef", {}],
  mosaic: ["Mosaic", "dark", "#0d1c40", "#eef3fd", {}],
  damask: ["Damask", "dark", "#240b14", "#f9eef1", {}],
  parchment: ["Light", "light", "#f1e8d4", "#2b2317", {}],
  // His words: "Christmas themed is snowy White, Green, Red", and no to a first one that was "just green". The page is snow, a card fresh snow, what is pressed a pale fir, what is chosen his red.
  christmas2026: ["2026 Christmas", "light", "#f1f4f6", "#143a26", { card: "#ffffff", fill: ok(0.915, 0.018, 158), line: ok(0.868, 0.018, 158), accent: "#ad1b29", quietC: 0.034 }],
  jordan: ["Jordan", "light", ok(0.946, 0.014, 190), "#132e36", { accent: "#13525a" }],
  blush: ["Blush", "light", ok(0.945, 0.017, 2), "#3d202b", { accent: "#842544" }],
  rose: ["Roses", "light", ok(0.948, 0.01, 50), "#392327", { accent: "#91213e" }],
  lavender: ["Lavender", "light", ok(0.941, 0.018, 303), "#2c233c", { accent: "#523982" }],
  olive: ["Olive", "light", ok(0.945, 0.016, 112), "#24281a", { accent: "#46541f" }],
  stone: ["Stone", "light", "#e6e3dc", "#25231f", {}],
  linen: ["Linen", "light", "#f0ede6", "#1f1b1a", { accent: "#a31c29" }], // "White cloth, embroidered in red"
};
const out = {};
for (const [id, [name, family, page, ink, own]] of Object.entries(LOOKS)) {
  const [L, C, H] = toOk(page); const [, , iH] = toOk(ink); const dark = family === "dark"; const grey = C < 0.008;
  const card = own.card ?? (dark ? ok(Math.max(L + 0.058, 0.205), C * 1.12, H) : ok(Math.min(0.988, L + 0.043), Math.min(C, 0.02) * 0.45, H));
  const [cL] = toOk(card); const fill = own.fill ?? (dark ? ok(cL + 0.056, C * 1.15, H) : ok(L - 0.045, C * 1.35, H)); const [fL] = toOk(fill); const line = own.line ?? (dark ? ok(fL + 0.048, C * 1.15, H) : ok(fL - 0.048, C * 1.35, H));
  const quiet = find(fill, own.quietC ?? (grey ? 0.006 : dark ? 0.026 : 0.034), grey && !own.quietC ? 286 : dark ? H : iH, dark ? 6 : 5, dark);
  const accent = own.accent ?? ink; const on = dark ? page : card;
  const red = dark ? find(fill, 0.165, 27, 4.6, true) : find(fill, 0.17, 25, 5, false);
  // Said in green: allowed, done, verified. Never the only sign: a word or a mark stands with it, and with red.
  const green = dark ? find(fill, 0.12, 158, 6, true) : find(fill, 0.1, 155, 5, false);
  // The dark half of a printed drawing: a step under the page in a dark look, the ink in a light one.
  out[id] = { name, family, page, card, fill, line, ink, quiet, accent, on, red, green, shade: dark ? mix(page, "#000000", 0.7) : ink };
}
fs.writeFileSync(new URL("../../../../../lib/looks/roles.json", import.meta.url), JSON.stringify(out, null, 1).replace(/\{\n\s+"name"/g, '{ "name"').replace(/",\n\s+"/g, '", "').replace(/"\n\s+\}/g, '" }') + "\n");

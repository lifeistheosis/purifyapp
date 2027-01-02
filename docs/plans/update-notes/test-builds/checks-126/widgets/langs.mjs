// langs.mjs <out.json> <lang,lang,...> [letters] [today] [WxH,WxH]: every face in every named language at the sizes a launcher gives, for the probe
import { writeFileSync, readFileSync } from "node:fs";
import { handed } from "./handed.mjs";
const F = JSON.parse(readFileSync(new URL("./providers.json", import.meta.url)));
const V = { today: ["day", "week"], verse: ["minimal", "mosaic"], pray: ["default"], streak: ["number", "ring"], countdown: ["fast", "feast", "update"], mysaint: ["default"], mosaic: ["season"], remember: ["default"] };
const [out, langs, letters = "1", today = "2027-01-20", sizes = "110x110,140x190,150x230,160x160,200x250,250x110,336x160,340x340"] = process.argv.slice(2); const shots = [];
for (const locale of langs.split(",")) { const h = handed({ today, locale, count: 12, kept: false }); for (const [f, vs] of Object.entries(V)) for (const v of vs) for (const z of sizes.split(",")) { const [w, hh] = z.split("x").map(Number); shots.push({ name: `${locale}-${f}-${v}-${z}`, provider: F[f], variant: v, w, h: hh, letters: +letters, handed: h }); } }
writeFileSync(out, JSON.stringify({ screen: "w411dp-h891dp-xhdpi", shots })); console.log(shots.length);

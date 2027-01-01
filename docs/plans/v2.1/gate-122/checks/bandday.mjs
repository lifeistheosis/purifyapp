// bandday.mjs <day> <w>x<h> [look] : the whole of Today where the band stands, on a saint's own day, for the eye
import { launch, his } from "./lib.mjs";
const [day, size, look] = process.argv.slice(2); const [w, h] = size.split("x").map(Number); const b = await launch(); const a = await his(b, "/", { day: `${day}T12:10:00-05:00`, store: { "purify:chant.ask": "off" }, palette: look && look !== "null" ? look : null, w, h, wait: 5200, scale: 2 });
const m = await a.page.evaluate(async () => { const e = document.querySelector(".today-band"); if (!e) return null; e.scrollIntoView({ block: "center", behavior: "instant" }); await new Promise((r) => setTimeout(r, 1200)); return { face: e.dataset.face, text: e.innerText.replace(/\s+/g, " ").slice(0, 160) }; });
console.log(day, size, look ?? "dark", JSON.stringify(m)); await a.shot(`bandday-${day}-${look ?? "dark"}-${w}`); await b.close();

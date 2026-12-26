// Each piece of note 54, its first drawing beside its second, and the two frames large.
//
//   node rounds.mjs <first folder> <second folder> <faces.jpg> <rounds.jpg>
//
// Each folder holds incense, snow, gold, eggs, dove, paschal, jordan and candle.png as stills.mjs takes them (780 by
// 1688), and eggs-face and dove-face.png as faces.mjs does. The first round is drawn by kept/first-round.patch.
import { createRequire } from "node:module";
const sharp = createRequire(new URL("../../../../../../../package.json", import.meta.url))("sharp");
const [a, b, faces, rounds] = process.argv.slice(2);
const label = (t, w, h = 40) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><text x="0" y="${h - 13}" font-family="DejaVu Sans, sans-serif" font-size="19" fill="#e9e6df">${t}</text></svg>`);
const W = 330, H = 714, GAP = 12, PAIR = 2 * W + GAP, OUT = 36;
const P = [["incense", "Incense"], ["snow", "Snowfall"], ["gold", "Gold dust"], ["eggs", "Paschal eggs"], ["dove", "Theophany dove"], ["paschal", "Paschal light"], ["jordan", "Jordan waters"], ["candle", "Candlelight"]];
const parts = [];
for (const [i, [id, name]] of P.entries()) {
  const x = OUT + (i % 4) * (PAIR + OUT), y = OUT + Math.floor(i / 4) * (H + 40 + OUT);
  parts.push({ input: label(`${name}: first, second`, PAIR), left: x, top: y });
  for (const [k, d] of [a, b].entries()) parts.push({ input: await sharp(`${d}/${id}.png`).resize(W, H).png().toBuffer(), left: x + k * (W + GAP), top: y + 40 });
}
await sharp({ create: { width: OUT + 4 * (PAIR + OUT), height: OUT + 2 * (H + 40 + OUT), channels: 3, background: "#000" } }).composite(parts).jpeg({ quality: 84, mozjpeg: true }).toFile(rounds);
const f = [];
for (const [i, [d, id, t]] of [[a, "eggs", "Eggs, first"], [b, "eggs", "One egg, second"], [a, "dove", "Dove, first"], [b, "dove", "Dove, second"]].entries()) {
  f.push({ input: label(t, 480), left: 20 + i * 500, top: 10 });
  f.push({ input: await sharp(`${d}/${id}-face.png`).resize(480, 480, { fit: "contain", background: "#101013" }).png().toBuffer(), left: 20 + i * 500, top: 50 });
}
await sharp({ create: { width: 2020, height: 550, channels: 3, background: "#101013" } }).composite(f).jpeg({ quality: 86, mozjpeg: true }).toFile(faces);
console.log("done");

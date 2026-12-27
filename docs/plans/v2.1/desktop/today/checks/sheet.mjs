// The drawing over what is built: node sheet.mjs <phone|computer> <dir> <out> <morning> <evening> <feast>
import { createRequire } from "node:module";
const sharp = createRequire("/home/user/today-round/package.json")("sharp");
const [kind, dir, out, ...names] = process.argv.slice(2);
const D = "/home/user/purifyapp/docs/plans/v2.1/suggestions/notes/21-looks/";
const P = kind === "phone" ? { file: "looks-phone.jpg", x: [253, 667, 1081], y: 75, w: 390, h: 844 } : { file: "looks-computer.jpg", x: [252, 996, 1740], y: 75, w: 720, h: 450 };
const gap = 24, side = 150, top = 24, W = side + 3 * (P.w + gap), H = top + 2 * (P.h + gap);
const word = (t, s, y) => ({ input: Buffer.from(`<svg width="${side}" height="60"><text x="20" y="24" font-family="DM Sans, sans-serif" font-weight="600" font-size="20" fill="#fff">${t}</text><text x="20" y="46" font-family="DM Sans, sans-serif" font-size="14" fill="#cdd2d8">${s}</text></svg>`), left: 0, top: y });
const parts = [word("Drawn", "", top), word("Built", "", top + P.h + gap)];
for (let i = 0; i < 3; i++) {
  parts.push({ input: await sharp(D + P.file).extract({ left: P.x[i], top: P.y, width: P.w, height: P.h }).toBuffer(), left: side + i * (P.w + gap), top });
  parts.push({ input: await sharp(`${dir}/${names[i]}.png`).resize({ width: P.w }).extract({ left: 0, top: 0, width: P.w, height: P.h }).toBuffer(), left: side + i * (P.w + gap), top: top + P.h + gap });
}
await sharp({ create: { width: W, height: H, channels: 3, background: "#4a4f57" } }).composite(parts).jpeg({ quality: 88 }).toFile(out);
console.log(out, W, H);

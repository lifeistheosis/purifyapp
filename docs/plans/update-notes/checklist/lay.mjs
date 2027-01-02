// one sheet of many small phones, each with its name: node lay.mjs <out.jpg> <height> <columns> <files...>
import { createRequire } from "node:module"; import path from "node:path"; import { fileURLToPath } from "node:url";
const sharp = createRequire(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../package.json"))("sharp");
const [out, h, cols, ...files] = process.argv.slice(2), H = +h, C = +cols, W = Math.round(H * 434 / 964), gap = 10, head = 22;
const rows = Math.ceil(files.length / C), parts = [];
for (const [i, f] of files.entries()) {
  const left = gap + (i % C) * (W + gap), top = gap + Math.floor(i / C) * (H + head + gap);
  parts.push({ input: await sharp(f).resize({ width: W, height: H, fit: "contain", position: "top", background: "#333" }).png().toBuffer(), left, top: top + head });
  parts.push({ input: Buffer.from(`<svg width="${W}" height="${head}"><rect width="100%" height="100%" fill="#fff"/><text x="4" y="16" font-family="DM Sans, sans-serif" font-size="15">${path.basename(path.dirname(f))} ${path.basename(f, ".webp")}</text></svg>`), left, top });
}
await sharp({ create: { width: gap + C * (W + gap), height: gap + rows * (H + head + gap), channels: 3, background: "#777" } }).composite(parts).jpeg({ quality: 86 }).toFile(out);

// chalice-files.mjs <the cut, without loss> <folder> : the files a browser gets, at both widths, as the other pictures of "Learn." have them.
//   Run from a checkout with node_modules, or give it as ROOT
import { createRequire } from "node:module";
const sharp = createRequire(`${process.env.ROOT ?? process.cwd()}/package.json`)("sharp");
const [src, out] = process.argv.slice(2);
for (const [name, w] of [["chalice", 640], ["chalice-2x", 1190]]) {
  const p = sharp(await sharp(src).resize({ width: w, kernel: "lanczos3" }).png().toBuffer());
  const a = await p.clone().webp({ quality: 88, effort: 6, smartSubsample: true }).toFile(`${out}/${name}.v1.webp`), b = await p.clone().avif({ quality: 66, effort: 7, chromaSubsampling: "4:4:4" }).toFile(`${out}/${name}.v1.avif`);
  console.log(name, a.width, "x", a.height, Math.round(a.size / 1024), "KB webp,", Math.round(b.size / 1024), "KB avif");
}

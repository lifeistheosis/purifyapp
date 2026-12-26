// The drawing's five pictures, cut from what the repository holds into the folder held.patch reads.
//
//   node docs/plans/v2.1/suggestions/notes/15-front-page/kept/pictures.mjs <a copy with the patch applied>
//
// For the drawing only. At the build each is cut from its full scan (README.md, "For the build").
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = new URL("../../../../../../../", import.meta.url);
const sharp = createRequire(new URL("package.json", root))("sharp");
const out = `${process.argv[2]}/public/front-draft`;
mkdirSync(out, { recursive: true });
const from = {
  nativity: new URL("nativity.jpg", import.meta.url),
  pascha: new URL("public/shop/media/anastasis-pascha-icon.jpg", root),
  dormition: new URL("public/shop/media/dormition-of-the-theotokos-mounted.jpg", root),
  trinity: new URL("public/shop/media/holy-trinity-rublev-mounted.jpg", root),
  christ: new URL("public/sections/prayers.v4.jpg", root),
};
for (const [name, file] of Object.entries(from)) {
  const made = await sharp(fileURLToPath(file)).resize({ width: 1200, withoutEnlargement: true }).jpeg({ quality: 88 }).toFile(`${out}/${name}.jpg`);
  console.log(name, `${made.width} by ${made.height}`);
}

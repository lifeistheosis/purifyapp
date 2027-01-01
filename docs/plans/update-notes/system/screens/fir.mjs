// fir.mjs <out.webp> : Forest's sign, cut again and whole: the silver fir's cone on its own twig, from the plate the look already has
// (docs/licensing/plates/kohler-medizinal-pflanzen-54-abies-alba.jpg, public domain, docs/licensing/THEME_PICTURES.md). Today's cut runs
// through its neighbours in straight lines. This one follows the cone and the twig, and takes the paper out by what the paper is there.
// A build moves it into scripts/theme-pictures.mjs, beside plated().
import { createRequire } from "node:module"; const TREE = process.env.APP_TREE ?? new URL("../../../../../", import.meta.url).pathname; const sharp = createRequire(`${TREE}/package.json`)("sharp");
const PLATE = `${TREE}/docs/licensing/plates/kohler-medizinal-pflanzen-54-abies-alba.jpg`; const GREENS = [[38, 66, 50], [176, 214, 190]];
// The outline, on the plate at 730 wide.
const CUT = [[176, 394], [194, 377], [216, 377], [238, 392], [252, 420], [264, 462], [276, 478], [278, 560], [280, 628], [300, 632], [336, 648], [346, 688], [392, 664], [440, 664], [454, 690], [442, 724], [404, 752], [400, 802], [372, 846], [328, 852], [298, 824], [272, 826], [262, 828], [244, 836], [205, 856], [172, 872], [124, 896], [74, 912], [42, 930], [18, 914], [14, 876], [40, 862], [58, 832], [72, 796], [100, 770], [108, 744], [92, 704], [84, 690], [104, 640], [102, 600], [108, 540], [112, 500], [122, 466], [146, 426], [162, 402]];
const meta = await sharp(PLATE).metadata(); const k = meta.width / 730; const P = CUT.map(([x, y]) => [x * k, y * k]); const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
const box = { left: Math.floor(Math.min(...xs)), top: Math.floor(Math.min(...ys)) }; box.width = Math.ceil(Math.max(...xs)) - box.left; box.height = Math.ceil(Math.max(...ys)) - box.top;
const mask = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${box.width}" height="${box.height}"><polygon points="${P.map(([x, y]) => `${x - box.left},${y - box.top}`).join(" ")}" fill="#fff"/></svg>`)).blur(1.6).greyscale().raw().toBuffer();
const px = await sharp(PLATE).extract(box).removeAlpha().raw().toBuffer(); const n = box.width * box.height; const out = Buffer.alloc(n * 4);
// The paper where it is: the plate's own ground, blurred wide, so its pink edge is taken out as well as its cream middle.
const paper = await sharp(PLATE).extract(box).removeAlpha().resize(Math.round(box.width / 12), Math.round(box.height / 12)).median(9).resize(box.width, box.height).raw().toBuffer(); void paper;
const PAPER = [252, 226, 190];
for (let i = 0; i < n; i++) {
  const [r, g, b] = [px[i * 3], px[i * 3 + 1], px[i * 3 + 2]]; const L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const kept = Math.max(0, 1 - r / PAPER[0], 1 - g / PAPER[1], 1 - b / PAPER[2]); const a = Math.min(1, Math.max(0, (kept - 0.2) / 0.22)) * (mask[i] / 255);
  const t = Math.min(1, Math.max(0, (L - 0.1) / 0.58)) ** 0.85; for (let c = 0; c < 3; c++) out[i * 4 + c] = Math.round(GREENS[0][c] + t * (GREENS[1][c] - GREENS[0][c])); out[i * 4 + 3] = Math.round(255 * a);
}
const info = await sharp(out, { raw: { width: box.width, height: box.height, channels: 4 } }).resize({ height: 480 }).webp({ quality: 78, alphaQuality: 86, effort: 6 }).toFile(process.argv[2]); console.log(info.width, info.height, Math.round(info.size / 1024) + " KB");

// The drawing (held.patch and held-job.patch on round 2, served) beside the build, dot for dot, thirteen screens.
//
//   WALK='{"v":1,...}' node docs/plans/v2.1/desktop/theology-job/checks/same.mjs <port of the drawing> <port of the build>
import { createRequire } from "node:module";
import { openAt } from "../../../suggestions/notes/75-theology-computer/look.mjs";
const q = createRequire(new URL("../../../../../../package.json", import.meta.url)); const { chromium } = q("playwright"), sharp = q("sharp");
const [a, b] = process.argv.slice(2);
const S = '{"walked":["trinity"],"read":["q:the-incarnation"],"at":"christ","parts":{}}'; const W = process.env.WALK;
const jobs = [["/theology", 1440, 900, 0], ["/theology", 1440, 900, 1], ["/theology", 1280, 800, 1], ["/theology", 1024, 768, 1], ["/theology", 390, 844, 1], ["/theology", 768, 1024, 1], ["/walkthroughs/job", 360, 740, 1], ["/walkthroughs/job", 390, 844, 1], ["/walkthroughs/job", 390, 844, 0], ["/walkthroughs/job", 768, 1024, 1], ["/walkthroughs/job", 1024, 768, 1], ["/walkthroughs/job", 1440, 900, 1], ["/walkthroughs", 1440, 900, 1]];
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
for (const [path, w, h, begun] of jobs) {
  process.env.STEPS = begun ? S : ""; process.env.WALK = begun ? W : "";
  const shot = async (port) => { const { ctx, page } = await openAt(br, port, path, w, h); const f = await page.screenshot({ fullPage: true }); await ctx.close(); return sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true }); };
  const x = await shot(a), y = await shot(b); let n = 0, box = [1e9, 1e9, 0, 0];
  const H = Math.min(x.info.height, y.info.height);
  for (let i = 0; i < H * w; i++) { const j = i * 3; if (Math.abs(x.data[j] - y.data[j]) + Math.abs(x.data[j + 1] - y.data[j + 1]) + Math.abs(x.data[j + 2] - y.data[j + 2]) > 12) { n++; const c = i % w, r = (i / w) | 0; box = [Math.min(box[0], c), Math.min(box[1], r), Math.max(box[2], c), Math.max(box[3], r)]; } }
  console.log(`${path} ${w}x${h} ${begun ? "begun" : "new"}: height ${x.info.height}/${y.info.height}, ${n} dots differ${n ? ` in ${box}` : ""}`);
}
await br.close();

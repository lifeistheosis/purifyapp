// The prayer rope, Up close, in use: a short film of five taps (his ask, 2026-12-19: "let's see a small
// video of the prayer rope being used"). Three steps:
//   node film.mjs plan <plan.json> [tall | 9x16]
//       the film's frames, 30 a second: each tap slides the rope on one knot over half a second on the
//       house curve (--ease-house in app/globals.css: a firm slow-down, no overshoot, so no bounce)
//   node render-frames.mjs <plan.json> <frames dir>          (from the folder with three.js)
//   node film.mjs film <plan.json> <frames dir> <out.mp4>    (from the repo, on the native export
//       with held.patch applied): the app's own screen over each rope frame, tapped where the thumb
//       rests, a faint dot where it touches (as a phone's own "show taps"), then ffmpeg.
// Formats: "tall" is the mock's own phone (390 by 844); "9x16" (his ask, 2026-12-19: "make the video
// recorded on a 9:16 phone") is a 414 by 736 phone at 3x, filmed to 1080 by 1920. There the page is
// shorter, so the picture fills the screen below the bar (anchored to the foot, as the build note
// asks) and the camera's view widens to 43 degrees and tilts up to 51.3, keeping the crest and the
// knot in hand in sight.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { checkMock, openPhone, printMockCheck } from "../../../../../scripts/mock-check.mjs";
import { go } from "../../../../../scripts/lib/shell-server.mjs";

const [mode, planFile, framesDir, outFile] = process.argv.slice(2);
const FPS = 30, START = 12, TAPS = 5, SLIDE = 15, HOLD = 24;
const FORMATS = {
  tall: { phone: { width: 390, height: 844, scale: 2 }, rope: { w: 780, h: 1688, fov: 50 }, tap: { x: 250, y: 680 } },
  // On this shorter page Pray with and Your rope end just above the tab bar, so the knot in hand sits
  // at the bar's top edge, its light showing through the bar, and the buttons keep the dim wool.
  "9x16": { phone: { width: 414, height: 736, scale: 3 }, rope: { w: 1242, h: 2055, fov: 43, th: 51.3 }, tap: { x: 260, y: 636 }, fill: true, out: "1080:1920" },
};
const slotOf = (n) => n + Math.floor((n - 1) / 10); // as scene.html: a bead after every tenth knot
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function bezier(x1, y1, x2, y2) {
  const c = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x) => {
    let lo = 0, hi = 1;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (c(x1, x2, m) < x) lo = m; else hi = m; }
    return c(y1, y2, (lo + hi) / 2);
  };
}
const ease = bezier(0.22, 1, 0.36, 1);

if (mode === "plan") {
  const ts = [slotOf(START)], video = [];
  const hold = (k) => { for (let i = 0; i < k; i++) video.push({ rope: ts.length - 1 }); };
  hold(HOLD);
  for (let n = START; n < START + TAPS; n++) {
    const a = slotOf(n), b = slotOf(n + 1);
    for (let j = 1; j <= SLIDE; j++) { ts.push(a + (b - a) * ease(j / SLIDE)); video.push({ rope: ts.length - 1, tap: j === 1 }); }
    hold(HOLD);
  }
  hold(18);
  const format = framesDir ?? "tall";
  fs.writeFileSync(planFile, JSON.stringify({ n: START, ts, video, format, ...FORMATS[format] }));
  console.log(`${ts.length} rope frames, ${video.length} film frames (${(video.length / FPS).toFixed(1)} s)`);
} else if (mode === "film") {
  const plan = JSON.parse(fs.readFileSync(planFile, "utf8"));
  const served = path.resolve("out/rope-mock/frames");
  fs.mkdirSync(served, { recursive: true });
  for (const f of fs.readdirSync(framesDir)) fs.copyFileSync(path.join(framesDir, f), path.join(served, f));
  const shots = path.join(path.dirname(path.resolve(planFile)), "shots");
  fs.rmSync(shots, { recursive: true, force: true });
  fs.mkdirSync(shots, { recursive: true });
  const TAP_AT = plan.tap;
  const { browser, page } = await openPhone({ scale: plan.phone.scale });
  await page.setViewportSize({ width: plan.phone.width, height: plan.phone.height });
  await go(page, `/prayers/rope/?n=${plan.n}&v=e`);
  await sleep(4000);
  await page.getByRole("button", { name: "Not now" }).first().tap().catch(() => {});
  await sleep(800);
  if (plan.fill) {
    await page.evaluate(() => {
      const img = document.querySelector('img[src*="/rope-mock/"]');
      img.style.height = `${window.innerHeight - img.closest("section").getBoundingClientRect().top}px`;
    });
  }
  await page.evaluate(({ x, y }) => {
    const d = document.createElement("div");
    d.id = "film-touch";
    Object.assign(d.style, { position: "fixed", left: `${x - 22}px`, top: `${y - 22}px`, width: "44px", height: "44px", borderRadius: "50%", background: "#ffffff", opacity: "0", pointerEvents: "none", zIndex: "2147483647" });
    document.body.appendChild(d);
  }, TAP_AT);
  let lastTap = -99, lastRope = -1;
  for (let k = 0; k < plan.video.length; k++) {
    const v = plan.video[k];
    if (v.tap) { await page.touchscreen.tap(TAP_AT.x, TAP_AT.y); lastTap = k; }
    const age = k - lastTap;
    const dot = age < 8 ? 0.28 * (1 - age / 8) : 0;
    await page.evaluate(async ({ rope, dot, changed }) => {
      document.getElementById("film-touch").style.opacity = String(dot);
      if (changed) {
        const img = document.querySelector('img[src*="/rope-mock/"]');
        img.src = `/rope-mock/frames/r${String(rope).padStart(3, "0")}.png`;
        await img.decode();
      }
    }, { rope: v.rope, dot, changed: v.rope !== lastRope });
    lastRope = v.rope;
    await sleep(30);
    await page.screenshot({ path: path.join(shots, `v${String(k).padStart(4, "0")}.jpg`), type: "jpeg", quality: 92 });
  }
  const count = await page.evaluate(() => document.querySelector("span.tabular-nums")?.textContent);
  // The last frame is a state a reader sees too (the bead after the 20th has come down the rope):
  // held to checkMock like the still.
  await page.evaluate(() => document.getElementById("film-touch").remove());
  const ok = printMockCheck(await checkMock(page, "body", { pixels: true }), `film, last frame (${count})`);
  await page.screenshot({ path: outFile.replace(/\.mp4$/, "-last.jpg"), type: "jpeg", quality: 75 });
  await browser.close();
  const scale = plan.out ? ["-vf", `scale=${plan.out}:flags=lanczos`] : [];
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(shots, "v%04d.jpg"), ...scale, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "slow", "-movflags", "+faststart", outFile]);
  console.log(`filmed ${plan.video.length} frames; the count ends at ${count}`);
  process.exit(ok ? 0 : 1);
} else {
  console.log("usage: film.mjs plan <plan.json> | film <plan.json> <frames dir> <out.mp4>");
}

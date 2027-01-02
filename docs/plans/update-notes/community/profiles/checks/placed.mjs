// A photo and a banner being placed: the picture follows the finger by as many pixels, stands on the card the moment it is
// placed, from the device, and never leaves it while the website takes it in and its own copy comes. A refusal gives the old
// picture back, and says so.
//   APP_OUT=<export> node placed.mjs
import fs from "node:fs";

import { launch, openApp, PROFILE, sleep, TREE } from "../../../system/checks/lib.mjs";

const EDIT = "/account/profile/edit/", TAKES = 2500, b = await launch();
let bad = 0;
const say = (what, ok, more = "") => { if (!ok) bad++; console.log(`${ok ? "ok " : "BAD"} ${what}${more ? `: ${more}` : ""}`); };
const ways = {
  photo: { nth: 0, file: "church.v1.webp", on: ".pe-card .pf-disc img", door: "/api/community/avatar", taken: (url) => ({ url }) },
  banner: { nth: 1, file: "church-wide.v1.webp", on: ".pe-card .pf-picture", door: "/api/profile/banner", taken: (url) => ({ profile: { ...PROFILE, saved: { ...PROFILE.saved, bannerUrl: url }, cosmetics: { ...PROFILE.cosmetics, bannerUrl: url } } }) },
};
for (const [name, way] of Object.entries(ways)) for (const refused of [false, true]) {
  const picture = fs.readFileSync(`${TREE}/public/front/${way.file}`), url = `https://madeup.supabase.co/storage/v1/object/public/made/${name}.webp`;
  const answers = { [way.door]: async () => { await sleep(TAKES); return refused ? { __status: 500, error: "The made-up website is down." } : way.taken(url); } };
  const { page, cdp, ctx } = await openApp(b, EDIT, { look: "default", answers });
  // The website's own copy takes its time too.
  await ctx.route(url, async (r) => { await sleep(600); return r.fulfill({ status: 200, contentType: "image/webp", body: picture }); });
  await page.locator("main input[type=file]").nth(way.nth).setInputFiles({ name: "mine.webp", mimeType: "image/webp", buffer: picture });
  await page.waitForSelector("[data-crop-frame] img"); await sleep(900);

  // A finger moves it: it goes where the finger goes.
  const frame = await page.locator("[data-crop-frame]").boundingBox(), at = { x: frame.x + frame.width / 2, y: frame.y + frame.height / 3 };
  const lies = () => page.locator("[data-crop-frame] img").evaluate((e) => { const m = new DOMMatrix(getComputedStyle(e).transform); return [m.e, m.f, e.getBoundingClientRect().width]; });
  const touch = (type, p) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [p] : [] });
  await page.getByRole("button", { name: "Zoom in" }).evaluate((e) => { e.click(); e.click(); }); await sleep(200);
  const from = await lies();
  await touch("touchStart", at); for (let i = 1; i <= 10; i++) { await touch("touchMove", { x: at.x - 4 * i, y: at.y - 2 * i }); await sleep(16); } await touch("touchEnd"); await sleep(200);
  const to = await lies();
  say(`${name}: follows the finger`, Math.abs(to[0] - from[0] + 40) < 1.5 && Math.abs(to[1] - from[1] + 20) < 1.5, `40 and 20 px, went ${(from[0] - to[0]).toFixed(1)} and ${(from[1] - to[1]).toFixed(1)}`);

  // Each picture the screen shows, from the tap on: what stands in the picture's place.
  await page.evaluate((on) => {
    const t0 = performance.now(); window.__seen = [];
    const look = () => {
      const e = document.querySelector(on), src = e?.currentSrc || e?.src || "";
      const kind = !e || !e.complete || !e.naturalWidth || Number(getComputedStyle(e).opacity) < 0.99 ? "none" : src.startsWith("blob:") ? "device" : src.includes("/made/") ? "website" : "old";
      const last = window.__seen.at(-1); if (last?.[0] !== kind) window.__seen.push([kind, Math.round(performance.now() - t0)]);
      if (performance.now() - t0 < 8000) requestAnimationFrame(look);
    };
    look();
  }, way.on);
  await page.locator("[role=dialog] .ui-full").evaluate((e) => e.click());
  await sleep(5000);
  const seen = await page.evaluate(() => window.__seen), kinds = seen.map(([k]) => k), words = seen.map(([k, t]) => `${k} ${t}`).join(", ");
  const first = seen.find(([k]) => k === "device")?.[1] ?? Infinity, after = kinds.slice(kinds.indexOf("device"));
  say(`${name}${refused ? ", refused" : ""}: on the card at once`, first < 700, words);
  if (!refused) say(`${name}: never off it again`, after.join() === "device,website" , after.join(" then "));
  else {
    const was = name === "photo" ? "old" : "none";
    say(`${name}, refused: the old one is back`, after.at(-1) === was, after.join(" then "));
    say(`${name}, refused: it is said`, /made-up website is down/.test(await page.evaluate(() => document.body.innerText)));
  }
  await ctx.close();
}
await b.close();
console.log(bad ? `${bad} faults` : "Every picture stands where it was placed.");
process.exit(bad ? 1 : 0);

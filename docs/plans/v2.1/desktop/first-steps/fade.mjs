#!/usr/bin/env node
// Is the fade from the night to the face calm on a slow computer? The tap on "Open Purify", with the processor slowed.
//
//   node docs/plans/v2.1/desktop/first-steps/fade.mjs <port>
import { launch, still, visitor } from "./open.mjs";

const b = await launch();
for (const [slower, less] of [[1, false], [6, false], [6, true]]) {
  const v = await visitor(b, { port: process.argv[2], still: less, clock: false });
  await v.page.goto(v.site, { waitUntil: "load" });
  await still(v.page, 3500);
  const cdp = await v.ctx.newCDPSession(v.page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: slower });
  const r = await v.page.evaluate(() => new Promise((done) => {
    const seen = [];
    const t0 = performance.now();
    let up = 0;
    [...document.querySelectorAll("a")].find((a) => /Open Purify/.test(a.textContent) && a.getClientRects().length).click();
    const look = () => {
      const d = document.querySelector("[data-first-steps]");
      const now = performance.now() - t0;
      const g = d?.querySelector(".fs-ground, .fs-picture");
      if (d && !up) up = now;
      const img = d?.querySelector("img");
      seen.push({ now, o: d ? +getComputedStyle(d).opacity : null, g: g ? +getComputedStyle(g).opacity : null, img: !!img?.complete && img.naturalWidth > 0 });
      if (now < 3000) requestAnimationFrame(look);
      else {
        const on = seen.filter((s) => s.o !== null && s.now < up + 1000);
        done({ up: Math.round(up), full: Math.round(seen.find((s) => s.o === 1)?.now ?? -1), pictureHere: Math.round(seen.find((s) => s.img)?.now ?? -1), pictureFull: Math.round(seen.find((s) => s.img && s.g === 1)?.now ?? -1), frames: on.length, longest: Math.round(Math.max(...on.slice(1).map((s, i) => s.now - on[i].now))) });
      }
    };
    requestAnimationFrame(look);
  }));
  console.log(`${slower}x slower${less ? ", less motion" : ""}:`, JSON.stringify(r));
  await v.ctx.close();
}
await b.close();

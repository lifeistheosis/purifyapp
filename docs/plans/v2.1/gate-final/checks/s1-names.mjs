// What a new reader who chose no name meets, by touch: You, their profile, Community, a post of theirs, the bell. 360 and 390.
import { launch, openApp, go, touch, sheet } from "./app.mjs"; import { faults, run } from "./faults.mjs";
const b = await launch(); const pics = []; const P = "/home/user/my/pics/s1";
await Promise.all([360, 390].map(async (w) => {
  const { ctx, page, cdp, said, net } = await openApp(b, { reader: "noname", w });
  const say = (s) => console.log(`${w}: ${s}`);
  const shot = async (n) => { const f = `${P}/names-${w}-${n}.png`; await page.screenshot({ path: f }); pics.push([`${n} ${w}`, f]); const x = await faults(page); if (x.length) say(`  ${n}: ${x.slice(0, 6).join(" | ")}`); };
  await go(page, "/"); await page.waitForTimeout(2500);
  await touch(page, cdp, 'nav a[href^="/account"]:has([data-tab-label])', { wait: 2500 }); say(`You: ${new URL(page.url()).pathname}`); await shot("1you");
  say(`  the name: ${await page.locator("[data-reader-name]").allTextContents()}`);
  await touch(page, cdp, '[data-reader-name]', { wait: 2500 }); say(`after a touch on the name: ${new URL(page.url()).pathname}`); await shot("2profile");
  say(`  the name there: ${await page.locator("[data-reader-name]").allTextContents()}`);
  await go(page, "/community/"); await page.waitForTimeout(3000); await shot("3community");
  const names = await page.evaluate(() => [...document.querySelectorAll("article, [data-post], li")].map((e) => e.innerText.split("\n").slice(0, 3).join(" / ")).filter((x) => /reader|week here/i.test(x)).slice(0, 4)); say(`  rows with "reader": ${JSON.stringify(names)}`);
  say(`  thrown: ${said.filter((x) => x.startsWith("THROWN") && !x.includes("plugin is not implemented")).length}; answered 4xx or 5xx: ${[...new Set(net)].join(", ") || "none"}`);
  await ctx.close();
}));
pics.sort((a, c) => a[0].split(" ")[1] - c[0].split(" ")[1] || a[0].localeCompare(c[0]));
await sheet(b, pics, `${P}/names-sheet.png`, { cols: 6, w: 300, cap: 720 }); await b.close();

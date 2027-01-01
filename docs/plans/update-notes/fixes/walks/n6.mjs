import { launch, reader, stills, TAG, FX, sleep } from "./lib.mjs"; import { sheet } from "/home/user/checks/app.mjs";
const b = await launch(); const a = await reader(b, "/account/", { wait: 2500 });
const link = a.page.locator('a[href^="/account/profile"]').filter({ visible: true }).first(); console.log(await link.count(), await a.page.evaluate(() => location.pathname));
const q = await link.boundingBox(); console.log(q);
const f = await stills(a, async () => { await a.t.down(q.x + q.width / 2, q.y + q.height / 2); await sleep(50); await a.t.up(0); }, [0, 60, 120, 180, 240, 310], `${TAG}-n6`);
await sleep(900); await a.page.screenshot({ path: `${FX}/${TAG}-n6-rest.png`, scale: "css" }); f.push(["rest", `${FX}/${TAG}-n6-rest.png`]);
console.log(await a.page.evaluate(() => ({ h: document.documentElement.scrollHeight, v: innerHeight, last: document.querySelector("[data-profile-account]")?.getBoundingClientRect().bottom, sec: [...document.querySelectorAll("main, main section")].map((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return [e.tagName, e.className.slice(0, 60), Math.round(r.top), Math.round(r.bottom), c.minHeight, c.paddingBottom]; }) })));
await sheet(b, f, `${FX}/${TAG}-n6-sheet.png`, { cols: 7, w: 260 }); await b.close();

const a = S.a; const res = {};
const order = () => a.page.evaluate(() => [...document.querySelectorAll("[data-door-tiles] > [data-door]")].map((e) => `${e.dataset.door}:${e.dataset.place}`).join(" "));
const list = () => a.page.evaluate(() => [...document.querySelectorAll("main li")].map((e) => (e.innerText || "").replace(/\n/g, " ").slice(0, 22)).join(" | "));
res.list0 = await list(); res.words = await a.page.evaluate(() => document.querySelector("main").innerText.replace(/\n+/g, " | ").slice(0, 200));
// hold Theology and carry it over Saints
await a.t.down(200, 693); await L.sleep(620); await a.shot("disc3/2-held"); for (let y = 693; y >= 215; y -= 16) { await a.cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 200, y, id: 1 }] }); await L.sleep(16); } await L.sleep(300); await a.shot("disc3/3-carried"); await a.cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await L.sleep(700); await a.shot("disc3/4-set"); res.list1 = await list();
await a.tap(/^Done/, { wait: 1300 }); await a.shot("disc3/5-wall"); res.after = await order(); res.kept = await a.page.evaluate(() => Object.entries(localStorage).filter(([k]) => /discover|door/.test(k)).map(([k, v]) => `${k}=${v}`.slice(0, 260)));
await L.go(a.page, "/"); await L.sleep(1500); await L.go(a.page, "/discover/"); await L.sleep(1800); res.again = await order(); await a.shot("disc3/6-again");
await a.page.reload(); await L.sleep(4200); await L.go(a.page, "/discover/"); await L.sleep(1800); res.fresh = await order(); await a.shot("disc3/7-fresh"); res.err = S.err(a); return res;

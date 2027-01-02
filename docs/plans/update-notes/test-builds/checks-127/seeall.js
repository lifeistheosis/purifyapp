const a = S.a; const out = []; const at = () => a.page.evaluate(() => { const bar = document.querySelector(".topbar-safe"); const tab = document.querySelector("nav[aria-label=Primary]"); const r = (e) => e ? [Math.round(e.getBoundingClientRect().top), Math.round(e.getBoundingClientRect().bottom), getComputedStyle(e).opacity, getComputedStyle(e).transform] : null; return { url: location.pathname + location.search, y: Math.round(scrollY), h: document.documentElement.scrollHeight, bars: [...document.querySelectorAll(".topbar-safe")].map(r), tab: r(tab), h1: [...document.querySelectorAll("h1,h2")].filter((e) => e.checkVisibility()).slice(0, 3).map((e) => `${e.innerText} @${Math.round(e.getBoundingClientRect().top)}`) }; });
await L.go(a.page, "/reading/"); await L.sleep(1600); out.push(await at());
// a slow drag up, as a reader goes down the page
const see = async () => a.page.evaluate(() => { const e = [...document.querySelectorAll("a")].find((x) => /^See all/.test(x.innerText.trim())); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, href: e.getAttribute("href") }; });
await a.t.draw(217, 700, 217, 250, 420, 0); await L.sleep(1200); let m = await see(); out.push(["see all", m, await at()]); if (m.y > 850) { await a.t.draw(217, 700, 217, 500, 420, 0); await L.sleep(1200); m = await see(); out.push(["see all", m]); } await a.shot("n7/all-0");
await S.press(a, m, 60, 1500); await a.shot("n7/all-1"); out.push(await at());
await a.back(1300); await a.shot("n7/all-2"); out.push(await at());
return out;

const out = {}; await S.a.ctx.close().catch(() => {}); const a = await L.open(b, "/", { reader: null, look: "default", init: S.PLUGS, day: "2027-01-02T08:10:00-05:00", wait: 3200, store: { "purify:bookmarks": JSON.stringify([{ kind: "bible-verse", id: "v1", book: "john", chapter: 1, verse: 5, label: "John 1:5", addedAt: 1767350000000 }]) } }); S.a = a; await L.sleep(4200);
const see = () => a.page.evaluate(() => { const w = window.__widgets; return { look: JSON.parse(w.look ?? "{}").page, remember: w.remember?.slice(0, 1500), pushes: window.__handed.length }; });
out.first = await see();
await L.go(a.page, "/settings/"); await L.sleep(2000);
out.look = await a.page.evaluate(() => { const e = [...document.querySelectorAll("button, [role=radio], label")].filter((e) => /^(Light|Dark|True black)$/i.test((e.innerText || e.getAttribute("aria-label") || "").trim())); return e.map((x) => (x.innerText || x.getAttribute("aria-label")).trim() + "@" + Math.round(x.getBoundingClientRect().top)); });
const t = await a.tap("^Light$", { wait: 1500 }).catch((e) => String(e)); out.tapped = t; await L.sleep(800); out.after = await see(); out.root = await a.page.evaluate(() => [document.documentElement.dataset.readingMode, document.documentElement.dataset.look]);
// the taps
const urls = ["today", "calendar", "whats-new", "patron", "pray/morning", "pray/midday", "pray/evening", "verse/matthew/3/2", "saint/nicholas-the-wonderworker", "verse/matthew/99/1", "nothing"]; out.taps = {};
for (const u of urls) { const n = await a.page.evaluate((u) => window.__say("appUrlOpen", { url: "net.purifyapp.purify://widget/" + u }), u); await L.sleep(1900); out.taps[u] = [n, await a.page.evaluate(() => location.pathname + location.hash + " y" + Math.round(scrollY) + " | " + ((document.querySelector("main h1, [data-page] h1, h1") ?? {}).innerText ?? "").slice(0, 50))]; }
out.err = S.err(a); return out;

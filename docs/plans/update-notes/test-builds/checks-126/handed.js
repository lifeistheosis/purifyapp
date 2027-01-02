// What the app really hands to the phone's widgets, and what a tap on each opens (reader plus, the made-up house).
const out = {}; const a = await L.open(b, "/", { reader: "plus", look: "default", init: S.PLUGS, day: "2027-01-02T08:10:00-05:00", wait: 3200, store: { "purify:bookmarks": JSON.stringify([{ key: "john/1/5", book: "john", chapter: 1, verse: 5, label: "John 1:5", addedAt: 1 }]) } });
S.a = a; await L.sleep(4200);
const see = () => a.page.evaluate(() => { const w = window.__widgets; const cut = (v) => typeof v === "string" ? v.slice(0, 420) : v; return { keys: Object.keys(w), look: cut(w.look), cal: cut(w.calendarStyle), streak: cut(w.streak), prayed: cut(w.prayed), patron: cut(w.patron), update: cut(w.update), remember: cut(w.remember), labels: w.labels ? Object.keys(JSON.parse(w.labels)).length : 0, pushes: window.__handed }; });
out.first = await see();
// another look put on
await a.page.evaluate(() => { document.documentElement.scrollTop = 0; }); await L.go(a.page, "/account/settings/appearance/"); await L.sleep(1500); out.at = await a.page.evaluate(() => [location.pathname, [...document.querySelectorAll("button, [role=radio]")].map((e) => e.innerText.trim() || e.getAttribute("aria-label")).filter(Boolean).slice(0, 40)]);
return out;

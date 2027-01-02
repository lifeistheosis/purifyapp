const a = S.a; const out = []; const P = (n) => a.shot(`n7/li-${n}`); await L.go(a.page, "/reading/"); await L.sleep(1500);
const head = async (re) => { await a.page.evaluate((re) => { const e = [...document.querySelectorAll("h1,h2,h3")].filter((x) => x.checkVisibility()).find((x) => new RegExp(re, "i").test(x.innerText)); e?.scrollIntoView({ block: "start", behavior: "instant" }); scrollBy(0, -130); }, re); await L.sleep(700); await L.still(a.page); };
const sec = (re) => a.page.evaluate((re) => { const e = [...document.querySelectorAll("h1,h2,h3")].filter((x) => x.checkVisibility()).find((x) => new RegExp(re, "i").test(x.innerText)); const s = e?.closest("section"); return s ? { words: s.innerText.replace(/\s*\n\s*/g, " | ").slice(0, 420), buttons: [...s.querySelectorAll("button, a")].map((b) => `${(b.getAttribute("aria-label") || b.innerText).replace(/\s+/g, " ").slice(0, 40)}${b.getAttribute("aria-pressed") ? ` ${b.getAttribute("aria-pressed")}` : ""}${b.getAttribute("href") ? ` -> ${b.getAttribute("href").slice(0, 60)}` : ""}`).slice(0, 24) } : null; }, re);
out.push(await a.page.evaluate(() => [...document.querySelectorAll("main h2, main h3")].filter((e) => e.checkVisibility()).map((e) => `${e.tagName} ${e.innerText.replace(/\n/g, " ")}`).slice(0, 40)));
await head("How long do you have"); await P("t0"); out.push(await sec("How long do you have"));
await head("How you feel"); await P("f0"); out.push(await sec("How you feel"));
await head("The Nativity|^Nativity|Theophany"); await P("s0"); out.push(await sec("The Nativity|^Nativity|Theophany"));
await head("^The Fathers|Fathers"); await P("a0"); out.push(await sec("^The Fathers|Fathers"));
return out;

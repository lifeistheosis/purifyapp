const a = S.a; const out = []; const P = (n) => a.shot(`n7/li-${n}`); await L.go(a.page, "/reading/"); await L.sleep(1300); await a.page.evaluate(() => scrollTo(0, 0)); await L.sleep(300);
const at = () => a.page.evaluate(() => ({ url: location.pathname + location.search, y: Math.round(scrollY), typed: document.querySelector("input[type=search], main input")?.value, focus: document.activeElement?.tagName }));
const f = await a.page.evaluate(() => { const q = [...document.querySelectorAll("main input")].find((e) => e.checkVisibility()).getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; }); await S.press(a, f, 60, 1100); out.push(["field", await at(), (await S.words(a.page)).slice(0, 320)]); await P("q0");
await a.page.keyboard.type("prayer", { delay: 60 }); await L.sleep(1100); out.push(["prayer", await at(), (await S.words(a.page)).slice(0, 420)]); await P("q1");
await a.page.keyboard.type("zzz", { delay: 50 }); await L.sleep(1100); out.push(["nothing found", await at(), (await S.words(a.page)).slice(0, 320)]); await P("q2");
await a.back(1100); out.push(["Back", await at(), (await S.words(a.page)).slice(0, 80)]);
await S.press(a, f, 60, 1000); await a.page.keyboard.type("grace", { delay: 50 }); await L.sleep(900); const r = await a.tap("^Cancel$", { wait: 1100 }); out.push(["Cancel", await at(), (await S.words(a.page)).slice(0, 80)]);
// a chip of the search, a work of it, and Back into the search
await S.press(a, f, 60, 1000); const chips = (await a.find(".")).filter((x) => x.y > 150 && x.y < 760).map((x) => x.words.slice(0, 40)); out.push(["open search", chips.slice(0, 24)]); return out;

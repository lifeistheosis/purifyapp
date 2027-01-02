const a = S.a; const out = [];
await L.go(a.page, "/bible/hebrews/11/"); await L.sleep(1800);
out.push(await a.tap("^Pick a chapter", { wait: 1300 })); await a.shot("n7/pick-0");
out.push((await S.words(a.page)).slice(0, 400));
await a.tap("^Ephesians", { wait: 900 }); await a.shot("n7/pick-1"); out.push((await S.words(a.page)).slice(0, 260));
// scroll the books' side by finger to its start
await a.t.draw(90, 500, 90, 800, 220, 0); await L.sleep(900); await a.shot("n7/pick-2");
await a.tap(".", { sel: ".bp-find input", wait: 900 }); await a.shot("n7/pick-3"); out.push((await S.words(a.page)).slice(0, 400));
await a.page.keyboard.type("john 3", { delay: 60 }); await L.sleep(700); await a.shot("n7/pick-4"); out.push((await S.words(a.page)).slice(0, 400));
return out;

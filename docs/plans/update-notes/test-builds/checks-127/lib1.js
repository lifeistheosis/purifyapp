// The Library's open book under a thumb
const a = S.a; const out = []; const P = (n) => a.shot(`n7/li-${n}`); await L.go(a.page, "/reading/"); await L.sleep(1800); await a.page.evaluate(() => scrollTo(0, 0)); await L.sleep(300);
const st = () => a.page.evaluate(() => { const r = document.querySelector("[data-open-book]"); const n = [...r.querySelectorAll("button[aria-label]")]; return { book: r.dataset.openBook, name: r.querySelector("#open-book")?.innerText, cur: n.findIndex((e) => e.getAttribute("aria-current") === "true"), of: n.length, read: [...r.querySelectorAll("a")].map((e) => `${e.innerText} ${e.getAttribute("href")}`).filter((x) => x[0] !== " "), moved: r.querySelectorAll("[data-moved]").length, y: Math.round(scrollY), at: location.pathname }; });
out.push(["first", await st()]); await P("0");
const bk = await a.page.evaluate(() => { const r = document.querySelector("[data-half=picture]").parentElement.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; }); const X = (f) => bk.l + bk.w * f, Y = bk.t + bk.h * 0.5;
// half a turn, held, and a picture of it
await a.t.down(X(0.85), Y); for (let i = 1; i <= 10; i++) { await a.t.to(X(0.85 - 0.045 * i), Y + i * 0.5); await L.sleep(16); } await P("1"); out.push(["held half over", await st()]); for (let i = 1; i <= 8; i++) { await a.t.to(X(0.4 - 0.03 * i), Y + 5); await L.sleep(16); } await a.t.up(4); await L.sleep(900); out.push(["let go past the half", await st()]); await P("2");
// back again with a flick to the right; then a small pull that falls back; then past the first
await a.t.draw(X(0.2), Y, X(0.85), Y + 4, 150, 4); await L.sleep(900); out.push(["a flick back", await st()]);
await a.t.draw(X(0.7), Y, X(0.62), Y + 2, 260, 3); await L.sleep(900); out.push(["a small pull", await st()]);
await a.t.draw(X(0.2), Y, X(0.85), Y + 4, 150, 4); await L.sleep(900); out.push(["before the first", await st()]);
// up and down over the book scrolls the page
await a.t.draw(X(0.6), Y + 60, X(0.6) + 6, Y - 120, 200, 4); await L.sleep(1200); out.push(["a finger up over the book", await st()]); await a.page.evaluate(() => scrollTo(0, 0)); await L.sleep(400);
return out;

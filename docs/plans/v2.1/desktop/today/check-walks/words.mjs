// Every word and link of Today on both trees, one day: what is lost, what is new.
process.env.TREE = "/home/user/check/r3d";
const { launch, open } = await import("/home/user/house/walk/lib.mjs");
const day = process.env.DAY ?? "2027-03-25T14:00:00Z", path = process.env.PATHNAME ?? "/prayers/today";
const browser = await launch(); const got = {};
const jobs = []; for (const [reader, kind] of [[null, "p390"], [null, "d1440"], ["catherine", "p390"], ["catherine", "d1440"]]) for (const site of ["today", "round"]) jobs.push({ reader, kind, site });
const left = jobs.slice();
await Promise.all(Array.from({ length: 4 }, async () => { for (let j = left.shift(); j; j = left.shift()) {
  const o = await open(browser, { ...j, path, day, store: { "purify:secondchance.done": "1" }, wait: 2200 });
  const h = await o.page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); return document.documentElement.scrollHeight; });
  await o.page.waitForTimeout(500);
  got[`${j.reader ?? "guest"} ${j.kind} ${j.site}`] = await o.page.evaluate(() => { const m = document.querySelector("main"); return { lines: m.innerText.split("\n").map((s) => s.replace(/[\u2066-\u2069]/g, "").trim()).filter(Boolean), links: [...m.querySelectorAll("a[href],button")].filter((e) => e.getClientRects().length).map((e) => `${e.tagName === "A" ? e.getAttribute("href") : "button"} "${(e.getAttribute("aria-label") ?? e.innerText).replace(/\s+/g, " ").trim().slice(0, 50)}"`) }; });
  got[`${j.reader ?? "guest"} ${j.kind} ${j.site}`].h = h;
  await o.page.screenshot({ path: `/home/user/check/mine/out/words-${j.reader ?? "guest"}-${j.kind}-${j.site}.png`, fullPage: true }); await o.ctx.close();
} }));
for (const [reader, kind] of [["guest", "p390"], ["guest", "d1440"], ["catherine", "p390"], ["catherine", "d1440"]]) {
  const a = got[`${reader} ${kind} today`], b = got[`${reader} ${kind} round`]; const less = (x, y) => { const c = y.slice(); return x.filter((l) => { const i = c.indexOf(l); if (i >= 0) { c.splice(i, 1); return false; } return true; }); };
  console.log(`== ${reader} ${kind}: ${a.h} > ${b.h} high\n   words lost: ${less(a.lines, b.lines).join(" | ").slice(0, 900)}\n   words new:  ${less(b.lines, a.lines).join(" | ").slice(0, 700)}\n   links lost: ${less(a.links, b.links).join(" ; ").slice(0, 1100)}\n   links new:  ${less(b.links, a.links).join(" ; ").slice(0, 1100)}`);
}
await browser.close();

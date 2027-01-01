// Search, opened by touch or by click, for each of the three: the row, its picture, and the page it opens. And the saints' list with each saint's row on screen.
process.env.TREE ??= "/home/user/checker/tonight";
const { launch, open, settle, measure, pool } = await import("/home/user/checker/house/walk/lib.mjs");
const OUT = "/home/user/checker/shots/r2"; const b = await launch(); let bad = 0;
const VEN = { kind: "p430", over: { viewport: { width: 434, height: 964 }, deviceScaleFactor: 2, userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36" } };
const KINDS = { 434: VEN, 1440: { kind: "d1440" } };
await pool([["Anthony the Great", /Anthony the Great/, "anthony-the-great"], ["Malachi", /Malachi/, "prophet-malachi"], ["Xenia", /Xenia of Rome/, "xenia-of-rome"]].flatMap((q) => Object.keys(KINDS).map((w) => [...q, w])), 4, async ([q, who, slug, w]) => {
  const o = await open(b, { site: "round", ...KINDS[w], path: "/saints", wait: 900 }); const { page } = o; const touch = w !== "1440";
  const press = async (l) => { const x = await l.boundingBox(); if (touch) await page.touchscreen.tap(x.x + x.width / 2, x.y + x.height / 2); else await page.mouse.click(x.x + x.width / 2, x.y + x.height / 2); };
  const btn = page.getByRole("button", { name: /^search/i }).filter({ visible: true }).first(); await press(btn); await page.waitForTimeout(700);
  await page.keyboard.type(q, { delay: 25 }); await page.waitForTimeout(1600);
  const dlg = page.getByRole("dialog").first(); await page.screenshot({ path: `${OUT}/find-${slug}-${w}.png` });
  const row = dlg.locator("a, [role=option], button").filter({ hasText: who }).first(); const n = await row.count();
  const pics = await dlg.evaluate((d) => [...d.querySelectorAll("img")].map((i) => `${decodeURIComponent(i.currentSrc || i.src).replace(/^https?:\/\/[^/]+/, "").slice(0, 80)} ${i.naturalWidth}x${i.naturalHeight}`)).catch(() => []);
  let went = "no row"; if (n) { await press(row); await page.waitForTimeout(1800); went = `${new URL(page.url()).pathname} "${await page.locator("h1").first().innerText().catch(() => "")}"`; }
  if (!went.startsWith(`/saints/${slug}`)) bad++;
  console.log(`${w} "${q}": row ${n ? "there" : "NO"}; pictures ${pics.slice(0, 4).join(" ; ") || "none"}; opens ${went}; ${o.bad.filter((x) => !/campaigns\/open/.test(x)).join(";") || "all well"}`);
  await o.ctx.close();
});
await b.close(); console.log(bad ? `${bad} NO` : "all yes");

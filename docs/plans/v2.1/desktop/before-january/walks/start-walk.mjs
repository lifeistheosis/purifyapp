// The seven steps of Start here, where each really leads, signed out: in English and in other languages.
//   node start-walk.mjs <kind>:<lang> ...
import fs from "node:fs";
const { launch, open, settle } = await import("/home/user/checker/house/walk/lib.mjs"); const TREE = process.env.TREE;
const msg = (l) => JSON.parse(fs.readFileSync(`${TREE}/lib/i18n/messages/${l}.json`, "utf8")); const { START_STEPS } = await import(`${TREE}/lib/start/steps.ts`);
const dir = "/home/user/checker/shots/start"; fs.mkdirSync(dir, { recursive: true }); const browser = await launch(); let bad = 0; const ven = { viewport: { width: 434, height: 964 }, deviceScaleFactor: 2 };
const say = (ok, w) => { if (!ok) bad++; console.log(`  ${ok ? "yes" : "NO "} ${w}`); };
for (const arg of process.argv.slice(2)) {
  const [kind, lang] = arg.split(":"); const t = msg(lang); const K = kind === "434" ? { kind: "p430", over: ven } : kind === "390" ? { kind: "p390", scale: 2 } : { kind: "d1440" }; console.log(`== ${arg}`);
  const o = await open(browser, { site: "round", path: "/start", lang, wait: 1200, ...K }); const { page } = o; await settle(page); await page.screenshot({ path: `${dir}/${kind}-${lang}.png`, fullPage: true });
  const rows = await page.evaluate(() => [...document.querySelectorAll("main ol a[href], main ul a[href], main a[href]")].map((a) => ({ href: a.getAttribute("href"), text: a.innerText.replace(/\s*\n+\s*/g, " | ").trim() })));
  for (const s of START_STEPS) { const r = rows.find((x) => x.href === s.href); say(!!r && r.text.includes(t[s.titleKey]) && r.text.includes(t[s.bodyKey]), `${s.id}: "${r?.text}"`); }
  say(!/\b(start|onboard|creed)\.[a-z.]+\b/i.test((await page.evaluate(() => document.querySelector("main").innerText)).replace(/purifyapp\.net/g, "")), "no bare key stands on the page");
  for (const s of START_STEPS) {
    await page.goto(o.base + "/start", { waitUntil: "load" }); await page.waitForTimeout(700); const a = page.locator(`main a[href="${s.href}"]`).first(); await a.scrollIntoViewIfNeeded(); await page.waitForTimeout(200); if (K.kind.startsWith("p")) await a.tap(); else await a.click(); await page.waitForURL(`**${s.href}`, { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(1600);
    const g = await page.evaluate(() => ({ p: location.pathname, h1: [...document.querySelectorAll("h1")].map((h) => h.innerText.replace(/\s+/g, " ").trim()).filter(Boolean).join(" / "), words: document.querySelector("main")?.innerText.length ?? 0, plus: /Get Plus|Purify Plus|Start free|Upgrade/i.test(document.querySelector("main")?.innerText ?? ""), wide: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, dialog: [...document.querySelectorAll("[role=dialog]")].filter((d) => d.offsetHeight).map((d) => d.innerText.slice(0, 80)) }));
    say(g.p === s.href && g.words > 200 && !g.wide && !g.dialog.length, `${s.id} leads to ${g.p}: "${g.h1}", ${g.words} letters of text${g.plus ? ", names Plus" : ""}${g.dialog.length ? `, a window: ${JSON.stringify(g.dialog)}` : ""}`); await page.screenshot({ path: `${dir}/${kind}-${lang}-${s.id}.png` });
  }
  await page.goBack(); await page.waitForTimeout(900); say((await page.evaluate(() => location.pathname)) === "/start", "Back returns to the steps");
  const noted = [...o.said.filter((x) => !/ERR_BLOCKED|blockedbyclient|Failed to load resource|interest-cohort|was preloaded/i.test(x)), ...o.bad.filter((x) => !/404 GET .*campaigns\/open/.test(x))]; say(noted.length === 0, `nothing wrong said ${[...new Set(noted)].slice(0, 4)}`); await o.ctx.close();
}
console.log(bad ? `${bad} NO` : "all yes"); await browser.close();

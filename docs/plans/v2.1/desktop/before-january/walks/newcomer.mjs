// A true newcomer's whole way: the first visit, the first steps, and the week's card on Today.   node newcomer.mjs <434|1440> [lang]
import fs from "node:fs";
const { launch, open, settle } = await import("/home/user/checker/house/walk/lib.mjs"); const dir = "/home/user/checker/shots/newcomer"; fs.mkdirSync(dir, { recursive: true });
const [w = "434", lang = "en"] = process.argv.slice(2); const ven = { viewport: { width: 434, height: 964 }, deviceScaleFactor: 2 }; const K = w === "434" ? { kind: "p430", over: { ...ven, userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36" } } : { kind: "d1440" };
const browser = await launch(); const o = await open(browser, { site: "round", path: "/", wait: 2500, ...K, lang, day: "2027-01-01T10:00:00-05:00", quiet: false, fresh: true }); const { page } = o;
const look = () => page.evaluate(() => {
  const d = [...document.querySelectorAll("[role=dialog], [data-first-steps], [data-onboarding]")].filter((e) => e.getBoundingClientRect().height > 200 && getComputedStyle(e).visibility !== "hidden").pop(); const root = d ?? document.querySelector("main") ?? document.body;
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 20 && r.height > 20 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== "hidden" && +getComputedStyle(e).opacity > 0.3; };
  return { path: location.pathname, dialog: !!d, text: root.innerText.replace(/\s+/g, " ").slice(0, 200), buttons: [...root.querySelectorAll("button, a[href], [role=radio], [role=checkbox], label")].filter(seen).map((e) => `${e.tagName.toLowerCase()}${e.getAttribute("role") ? ":" + e.getAttribute("role") : ""}${e.getAttribute("aria-pressed") ?? e.getAttribute("aria-checked") ? "=" + (e.getAttribute("aria-pressed") ?? e.getAttribute("aria-checked")) : ""} ${(e.getAttribute("aria-label") ?? e.innerText).replace(/\s+/g, " ").slice(0, 46)}${e.disabled ? " (off)" : ""}`).slice(0, 18) };
});
const WAY = (process.env.WAY ?? "").split("|").filter(Boolean); let n = 0;
for (const press of ["", ...WAY]) {
  if (press) { const b = page.locator(`button:visible, a:visible, [role=radio]:visible, [role=checkbox]:visible, label:visible`).filter({ hasText: new RegExp(press, "i") }).last(); try { w === "434" ? await b.tap({ timeout: 4000 }) : await b.click({ timeout: 4000 }); } catch (e) { console.log(`   could not press ${press}: ${String(e).slice(0, 90)}`); } await page.waitForTimeout(1300); }
  await settle(page, 300); const l = await look(); console.log(`${n}. ${press || "the first visit"} -> ${l.path} ${l.dialog ? "[window] " : ""}${l.text}\n      ${l.buttons.join(" · ")}`); await page.screenshot({ path: `${dir}/${w}-${lang}-${String(n).padStart(2, "0")}.png` }); n++;
}
const s = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => /week|onboard|first/.test(k)))); console.log(JSON.stringify(s).slice(0, 700)); console.log("moved", await page.evaluate(() => (window.__cls ?? []).filter((m) => m.v > 0.005)).then((x) => JSON.stringify(x).slice(0, 400)));
if (process.env.KEEP) fs.writeFileSync(process.env.KEEP, JSON.stringify(await page.evaluate(() => Object.fromEntries(Object.entries(localStorage)))));
await browser.close();

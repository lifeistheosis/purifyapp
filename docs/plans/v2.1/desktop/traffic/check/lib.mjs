// What the walks of Traffic share: the owner at the admin's Traffic on a phone, a tablet or a computer, and how a figure is read off either.
import fs from "node:fs";
import { person } from "../../gift/check/lib.mjs";
import { open } from "../../gift/check/browser.mjs";
export const owner = await person("Owner Example", { email: "owner@example.com" });
export const squash = (s) => (s ?? "").replace(/\s+/g, " ").trim();
export const num = (s) => Number(String(s).replace(/[^\d.]/g, ""));

/** Traffic, open at one of its names: "traffic" (Now, or Overview), "sources", "onboarding", "screens", "in-use", "traffic-map", "traffic-live", "engagement". */
export async function at(tab, { width = 390, height, store = {}, routes, scale = 1, scheme = "dark", clock, p = owner } = {}) {
  const o = await open({ width, height: height ?? (width === 1280 ? 900 : undefined), p, gifts: [], at: "/admin", go: false, routes, scale, scheme, store });
  if (clock) await o.page.clock.setFixedTime(clock);
  await o.page.goto(`${process.env.SITE}/admin#tab=${tab}`, { waitUntil: "load" });
  o.main = o.page.locator(".adm-canvas").first(); o.touch = width < 1000;
  o.go = async (t) => { await o.page.evaluate((x) => { location.hash = `tab=${x}`; }, t); await o.page.waitForTimeout(150); await o.settled(); };
  /** Nothing on the page is still being read. */
  o.settled = async (ms = 25_000) => { await o.page.waitForFunction(() => { const t = document.querySelector(".adm-canvas")?.innerText ?? ""; return t.length > 60 && !/(^|\n)(Reading\b(?!:)[^\n]*|…|Loading…|one moment)(\n|$)/.test(t); }, null, { timeout: ms }).catch(() => o.faults.push(`still reading: ${o.page.url()}`)); await o.page.waitForTimeout(120); };
  /** A named switch's button, tapped or clicked. */
  o.pick = async (group, name) => { const b = o.page.getByRole("group", { name: group, exact: true }).locator("visible=true").getByRole("button", { name, exact: true }).first(); await o.tap(b); await o.page.waitForTimeout(80); };
  /** The words of the part whose heading begins so, line by line; its bars as [name, figure, share, what stands under]. */
  o.part = (title) => o.page.evaluate((t) => { const h = [...document.querySelectorAll(".adm-canvas h2, .adm-canvas h3")].find((x) => x.offsetParent && x.innerText.trim().startsWith(t)); const s = h?.closest("section") ?? h?.parentElement?.parentElement?.parentElement; return s ? s.innerText.split("\n").map((x) => x.trim()).filter(Boolean).join("\n") : null; }, title);
  o.bars = (title) => o.page.evaluate((t) => {
    const h = [...document.querySelectorAll(".adm-canvas h2, .adm-canvas h3")].find((x) => x.offsetParent && x.innerText.trim().startsWith(t)); const s = h?.closest("section") ?? h?.parentElement?.parentElement?.parentElement; if (!s) return null; const w = (e) => (e?.innerText ?? "").replace(/\s+/g, " ").trim();
    return [...s.querySelectorAll("ul.grid > li")].map((li) => { const [name, value] = li.children[0].children; const note = value.children[0]; return [w(name), w(value).replace(w(note), "").trim(), w(note), li.children[2] ? w(li.children[2]) : ""]; });
  }, title);
  /** What a tap saves as a file: its name and its words. */
  o.file = async (button) => { const [d] = await Promise.all([o.page.waitForEvent("download", { timeout: 8000 }), o.tap(button)]); return { name: d.suggestedFilename(), text: fs.readFileSync(await d.path(), "utf8").replace(/^\uFEFF/, "").replace(/\r/g, "") }; };
  await o.settled(); return o;
}
/** The chart's range and its lines, chosen as the page itself keeps them. */
export const chart = (o, range, lines) => o.page.evaluate(([r, l]) => { if (r) localStorage.setItem("purify:admin:traffic-chart-days", r); if (l) localStorage.setItem("purify:admin:traffic-chart-series", l); window.dispatchEvent(new Event("purify:admin:traffic-chart-days-change")); }, [range && String(range), lines]);

const LANDS = JSON.parse(fs.readFileSync(`${process.env.TREE}/lib/admin/map/world.json`, "utf8")).countries.map((c) => c.a2);
/** The country's card that is open, line by line: the sheet of a phone, the pinned card of a tablet and a computer. */
export const cardOf = (o) => o.page.evaluate(() => { const d = [...document.querySelectorAll('[role="dialog"]')].find((x) => getComputedStyle(x).display !== "none" && x.getClientRects().length); return d ? d.innerText.split("\n").map((x) => x.trim()).filter(Boolean) : null; });
/** A finger on a country's land: the point nearest its middle where the land itself is what a finger meets, or its middle where the readers' own points cover it. */
export async function tapLand(o, key, regions) {
  const spot = await o.page.evaluate((i) => {
    const svg = document.querySelector(".adm-canvas svg.adm-map"); const path = svg?.querySelectorAll("path")[i]; if (!path) return null; const b = path.getBBox(); const m = path.getScreenCTM(); let best = null, any = null;
    for (let a = 1; a < 40; a++) for (let c = 1; c < 40; c++) { const pt = svg.createSVGPoint(); pt.x = b.x + (b.width * a) / 40; pt.y = b.y + (b.height * c) / 40; if (!path.isPointInFill(pt)) continue; const s = pt.matrixTransform(m); if (s.x < 1 || s.x > innerWidth - 1) continue; const d = Math.hypot(a - 20, c - 20); if (!any || d < any.d) any = { x: s.x, y: s.y, d }; if (document.elementFromPoint(s.x, s.y) === path && (!best || d < best.d)) best = { x: s.x, y: s.y, d }; }
    return best ?? any;
  }, (regions ?? LANDS).indexOf(key));
  if (!spot) return null; if (o.touch) await o.page.touchscreen.tap(spot.x, spot.y); else await o.page.mouse.click(spot.x, spot.y); await o.page.waitForTimeout(400); return cardOf(o);
}

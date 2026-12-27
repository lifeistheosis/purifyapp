// The Hours as they come in: does the row the clock is in open after the page has begun to show? n13-hours.mjs <cpu> <HH:MM>...
import { launch, openApp } from "./app.mjs"; const [cpu = "4", ...times] = process.argv.slice(2); const b = await launch();
for (const t of times) { const { ctx, page } = await openApp(b, { w: 390, day: `2026-12-27T${t}:00Z`, tz: "UTC" }); await page.goto("https://localhost/", { waitUntil: "load" }).catch(() => {}); await page.waitForTimeout(6000);
  const cdp = await ctx.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: +cpu });
  const seen = await page.evaluate(() => new Promise((done) => { const out = []; const t0 = performance.now(); const op = (e) => { let o = 1; for (let n = e; n; n = n.parentElement) o *= +getComputedStyle(n).opacity; return +o.toFixed(2); };
    const tick = () => { const row = [...document.querySelectorAll("main span, main p")].filter((e) => /around 3 PM/.test(e.textContent) && !e.children.length)[0]; const now = [...document.querySelectorAll("main *")].find((e) => e.getAttribute("aria-current") === "time"); if (row) out.push([Math.round(performance.now() - t0), Math.round(row.getBoundingClientRect().top), op(row), now ? now.innerText.replace(/\s+/g, " ").slice(0, 34) : "-"]); if (performance.now() - t0 < 2500) requestAnimationFrame(tick); else done(out); };
    window.next.router.push("/prayers/hours/"); requestAnimationFrame(tick); }));
  let last = null; const steps = seen.filter((s) => { const k = `${s[1]}|${s[3]}`; const y = k !== last; last = k; return y; }); console.log(`${t} UTC, a processor ${cpu} times slower: ` + steps.map((s) => `${s[0]} ms: at ${s[1]} px, shown ${Math.round(s[2] * 100)}%, lit: ${s[3]}`).join(" | ")); await ctx.close(); }
await b.close();

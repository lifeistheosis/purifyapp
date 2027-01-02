// Security on a phone: an account that came by Google and has no password
const res = []; if (S.a) await S.a.ctx.close(); S.a = null; const a = S.a = await L.open(b, "/", { reader: "newday", wait: 3200, scale: 1.5 });
const sheet = () => a.page.evaluate(() => { const d = [...document.querySelectorAll('[role=dialog], [role=alertdialog]')].filter((e) => e.checkVisibility()).pop(); return d ? d.innerText.replace(/\n+/g, " | ").slice(0, 420) : "no sheet"; });
const main = () => a.page.evaluate(() => `${location.pathname} :: ${document.querySelector("main").innerText.replace(/\n+/g, " | ").slice(0, 900)}`);
await L.go(a.page, "/account/security/"); await L.sleep(2500); await a.shot("sec1/0-page"); res.push(await main()); await a.page.evaluate(() => scrollTo(0, 700)); await L.sleep(300); await a.shot("sec1/0-page2"); await a.page.evaluate(() => scrollTo(0, 0)); await L.sleep(200);
const btn = await a.page.evaluate(() => [...document.querySelectorAll("main button")].filter((e) => e.checkVisibility()).map((e) => (e.getAttribute("aria-label") || e.innerText).replace(/\s+/g, " ").slice(0, 50))); res.push(btn.join(" / "));
await a.tap(/^Set a password$/, { wait: 900 }).catch((e) => res.push("tap: " + e.message.slice(0, 80))); res.push(`set a password: ${await sheet()}`); await a.shot("sec1/1-set");
const put = async (i, v) => { const f = a.page.locator('[role=dialog] input:not([type=hidden]):not([hidden])').nth(i); const r = await f.boundingBox(); await a.t.down(r.x + 60, r.y + r.height / 2); await L.sleep(50); await a.t.up(0); await L.sleep(150); await f.fill(v); };
await put(0, "short"); await put(1, "short"); await a.tap(/^Set password$|^Save password$|^Set a password$/, { wait: 900, sel: "[role=dialog] button" }).catch((e) => res.push("tap: " + e.message.slice(0, 80))); res.push(`short: ${await sheet()}`);
await put(0, "a-long-word-1"); await put(1, "a-long-word-2"); await a.page.locator('[role=dialog] button[type=submit]').click(); await L.sleep(700); res.push(`two words: ${await sheet()}`); await a.shot("sec1/2-two");
return { res, err: S.err(a) };

// Who listens to touches on Community, and does the browser have to wait for them? Asked of the browser itself. WAY=locator: as my walks wait for the posts; WAY=page: by the page's own script alone.
import { launch, open, go } from "../open.mjs";
const b = await launch();
for (const [name, way, away] of [["as the walks do", "locator", false], ["the page alone asked", "page", false], ["the tool's taken away, asked by locator", "locator", true], ["the tool's taken away, the page alone asked", "page", true]]) {
  const a = await open(b, { reader: "catherine", reduce: false }); if (away) await a.ctx.addInitScript(() => { const add = EventTarget.prototype.addEventListener; EventTarget.prototype.addEventListener = function (kind, fn, how) { if (/^touch/.test(kind) && String(fn).includes("_hitTargetInterceptor")) return; return add.call(this, kind, fn, how); }; });
  await go(a.page, "/community/"); if (way === "locator") { await a.page.locator("article").nth(40).waitFor({ state: "attached" }); } else await a.page.waitForFunction(() => document.querySelectorAll("article").length > 40); await a.page.waitForTimeout(1500);
  const ears = []; for (const what of ["window", "document", "document.documentElement", "document.body"]) { const { result } = await a.cdp.send("Runtime.evaluate", { expression: what }); const { listeners } = await a.cdp.send("DOMDebugger.getEventListeners", { objectId: result.objectId }); for (const l of listeners) if (/^(touch|wheel)/.test(l.type)) { const src = (await a.cdp.send("Runtime.callFunctionOn", { objectId: l.handler?.objectId ?? l.originalHandler?.objectId, functionDeclaration: "function(){return String(this).slice(0,90)}", returnByValue: true }).catch(() => null))?.result?.value ?? "?"; ears.push(`${what}:${l.type}${l.passive ? " passive" : " WAITED FOR"}${l.useCapture ? " capture" : ""} ${src.replace(/\s+/g, " ").slice(0, 70)}`); } }
  console.log(`== ${name}\n   ${ears.join("\n   ") || "none"}`); await a.ctx.close();
}
await b.close();

// Taps every control of a page, each on a fresh load, and says what came of it. Run in a copy that holds the patch.
//   READER=1 node docs/plans/v2.1/desktop/profile/kept/tap.mjs <port> <desk|phone> /account/profile ...
import { createRequire } from "node:module";
const require = createRequire(new URL("../../../../../../package.json", import.meta.url)); const { chromium } = require("playwright");
const { open } = await import("../../../suggestions/notes/shoot.mjs");
const [port, kind, ...paths] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const SEL = "a[href],button,[role=button],[role=switch],[role=radio],[role=tab],input,select,textarea,summary";
const scope = () => [...document.querySelectorAll("section article *")].filter(e=>e.matches("a[href],button,[role=button],[role=switch],[role=radio],[role=tab],input,select,textarea,summary")).filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=="hidden"});
const errs=[];
async function fresh(path){
  const { ctx, page } = await open(b, port, { kind, path, day:"2027-01-29", time:"09:20" }, { deviceScaleFactor:1 });
  page.on("pageerror", e=>errs.push(path+": "+String(e).slice(0,140)));
  return { ctx, page };
}
const state = () => ({ url: location.pathname+location.search+location.hash, dialogs: document.querySelectorAll("[role=dialog],[role=alertdialog],dialog[open],[role=listbox],[role=menu]").length, text: document.body.innerText.length, aria:[...document.querySelectorAll("[aria-checked],[aria-pressed],[aria-expanded],[aria-current]")].map(e=>(e.getAttribute("aria-checked")??"")+(e.getAttribute("aria-pressed")??"")+(e.getAttribute("aria-expanded")??"")).join("|"), focus: document.activeElement?.tagName });
for (const path of paths) {
  const one = await fresh(path);
  const list = await one.page.evaluate(`(${scope})().map(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName.toLowerCase(),name:(e.getAttribute("aria-label")||e.innerText||e.placeholder||e.id||"").replace(/\\s+/g," ").slice(0,46),off:e.disabled||false,w:Math.round(r.width),h:Math.round(r.height),href:e.getAttribute("href")}})`);
  await one.ctx.close();
  console.log(`\n## ${kind} ${path}: ${list.length} controls`);
  let next=0; const out=[];
  await Promise.all([0,1,2].map(async()=>{ while(next<list.length){ const i=next++; const c=list[i];
    if(c.off){out[i]="disabled";continue}
    const {ctx,page}=await fresh(path);
    try{
      const h = await page.evaluateHandle(`(${scope})()[${i}]`); const el=h.asElement();
      const before=await page.evaluate(state);
      const popup = page.waitForEvent("popup",{timeout:1500}).catch(()=>null);
      const chooser = page.waitForEvent("filechooser",{timeout:1500}).catch(()=>null);
      const asked=[]; page.on("request",r=>{const u=new URL(r.url()); if(r.method()!=="GET"&&!u.pathname.includes("analytics")) asked.push(r.method()+" "+u.pathname)});
      kind==="desk"? await el.click({timeout:4000}) : await el.tap({timeout:4000});
      await page.waitForTimeout(1300);
      const a=await page.evaluate(state); const p=await popup; const f=await chooser; const got=[];
      if(a.url!==before.url) got.push("→ "+a.url); if(p) got.push("new tab "+p.url()); if(f) got.push("file chooser");
      if(a.dialogs>before.dialogs) got.push("sheet opens"); if(a.aria!==before.aria && a.url===before.url) got.push("state changes");
      if(asked.length) got.push(asked.join(", ").slice(0,90));
      if(!got.length && a.focus!==before.focus && /INPUT|TEXTAREA|SELECT/.test(a.focus)) got.push("focus");
      if(!got.length && a.text!==before.text) got.push("words change");
      out[i]=got.join("; ")||"NOTHING";
    }catch(e){out[i]="FAILED "+String(e).split("\n")[0].slice(0,120)}
    await ctx.close();
  }}));
  list.forEach((c,i)=>console.log(`${out[i]?.startsWith("NOTHING")||out[i]?.startsWith("FAILED")?"!!":"  "} ${c.tag} [${c.w}x${c.h}] ${c.name}${c.href?" ("+c.href+")":""} : ${out[i]}`));
}
console.log("\nerrors:", [...new Set(errs)]);
await b.close();

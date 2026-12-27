// What moves on a page while it loads, with every answer 1.2 s late, on a known device and on a first visit.
//   node docs/plans/v2.1/desktop/profile/kept/shift.mjs <port> /account/profile,/account/security 1,new,plus
import { createRequire } from "node:module";
const require = createRequire(new URL("../../../../../../package.json", import.meta.url)); const { chromium } = require("playwright");
const { KINDS } = await import("../../../suggestions/notes/shoot.mjs");
const { signIn, PROFILE } = await import("../../../suggestions/notes/reader.mjs");
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const day="2027-01-29"; const jobs=[];
const [paths,readers]=[(process.argv[3]||"/account/profile").split(","),(process.argv[4]||"1").split(",")];
for (const path of paths) for (const reader of readers) for (const first of [false,true]) for (const w of [390,800,1032,1440]) jobs.push({path,reader,first,w});
let n=0; const out=[];
await Promise.all([0,1,2].map(async()=>{while(n<jobs.length){const i=n++;const {path,reader,first,w}=jobs[i];
 const ctx=await b.newContext({colorScheme:"dark",timezoneId:"America/New_York",...(w<700?KINDS.phone:{}),viewport:{width:w,height:w<700?844:900},deviceScaleFactor:1});
 await ctx.addInitScript(()=>{localStorage.setItem("purify:onboarded","99");localStorage.setItem("purify:whatsNewSeen","99");localStorage.setItem("purify:tour",JSON.stringify({"2.0":"finished"}));
  window.__s=[];const nm=e=>e&&e.nodeType===1?(e.tagName.toLowerCase()+"."+String(e.className?.baseVal??e.className).slice(0,50)+"|"+(e.innerText||"").slice(0,24).replace(/\s+/g," ")):String(e?.nodeName);
  new PerformanceObserver(l=>{for(const e of l.getEntries())window.__s.push({t:Math.round(e.startTime),v:+e.value.toFixed(4),src:e.sources.map(s=>nm(s.node)+` ${Math.round(s.previousRect.y)}h${Math.round(s.previousRect.height)}→${Math.round(s.currentRect.y)}h${Math.round(s.currentRect.height)}`)})}).observe({type:"layout-shift",buffered:true});});
 await signIn(ctx,process.argv[2],day,reader);
 if(first) await ctx.addInitScript(()=>{for(const k of ["purify.myCard","purify.myBadges","purify.myPicture"])localStorage.removeItem(k)});
 for (const g of ["**/api/profile/me*","**/api/streak*","**/rest/v1/**","**/api/billing/**","**/api/profile/patron-saint*"]) await ctx.route(g, async r=>{await new Promise(x=>setTimeout(x,1200));await r.fallback()});
 const page=await ctx.newPage(); await page.clock.setFixedTime(new Date(`${day}T09:20:00-05:00`));
 await page.goto(`http://localhost:${process.argv[2]}${path}`,{waitUntil:"load"}); await page.waitForTimeout(4500);
 const s=await page.evaluate(()=>window.__s); out[i]=`${path} ${reader} ${first?"first visit":"known"} ${w}: ${s.length?s.map(x=>`\n    ${x.t}ms ${x.v} ${x.src.slice(0,4).join(" ;; ")}`).join(""):"still"}`; await ctx.close();}}));
console.log(out.join("\n")); await b.close();

// Every picture drawn on every kind of page, at three devices' measures.
import { createRequire } from "node:module"; import { writeFileSync, readFileSync } from "node:fs";
const R=new URL("../../../../",import.meta.url).pathname; const require=createRequire(R+"package.json"); const { chromium }=require("playwright");
const { go, NATIVE_UA, IPAD_UA, serveLikeTheShell }=await import(R+"scripts/lib/shell-server.mjs");
const [web,out,which="phone,iphone,ipad",only]=process.argv.slice(2);
const DEV={phone:{w:434,h:964,s:2.8125,top:46,foot:24,ua:NATIVE_UA,plat:"android"},iphone:{w:393,h:852,s:3,top:59,foot:34,ua:NATIVE_UA.replace("Android","iPhone"),plat:"ios"},ipad:{w:820,h:1180,s:2,top:24,foot:20,ua:IPAD_UA,plat:"ios"}};
const PAGES=(only?only.split(","):readFileSync(new URL("./pages.txt",import.meta.url),"utf8").split("\n").filter(Boolean));
const b=await chromium.launch({executablePath:"/opt/pw-browsers/chromium"}); const rows={};
const grab=()=>{const res=[];const dpr=devicePixelRatio;const push=(el,url,w,h,how,fit)=>{if(!url||url.startsWith("data:")||w<2||h<2)return;try{url=new URL(url,location.href);}catch{return;}if(url.origin!==location.origin)return;const r=el.getBoundingClientRect();res.push({f:decodeURIComponent(url.pathname),w:w*dpr,h:h*dpr,how,fit,y:Math.round(r.top+scrollY)})};
 for(const el of document.querySelectorAll("*")){const r=el.getBoundingClientRect();
  if(el.tagName==="IMG"){if(el.currentSrc&&r.width)push(el,el.currentSrc,el.offsetWidth||r.width,el.offsetHeight||r.height,"img",getComputedStyle(el).objectFit);}
  else if(el.tagName==="image")push(el,el.href?.baseVal,r.width,r.height,"svg","cover");
  for(const p of [null,"::before","::after"]){const c=getComputedStyle(el,p);if(p&&(c.content==="none"||c.content==="normal"))continue;
   for(const k of ["backgroundImage","maskImage"]){const v=c[k];if(!v||!v.includes("url("))continue;const sizes=(k==="maskImage"?c.maskSize:c.backgroundSize).split(/,\s*/);let i=0;
    for(const part of v.split(/,(?![^(]*\))/)){const m=/url\("?([^")]+)"?\)/.exec(part);if(m){const w=p?parseFloat(c.width)||r.width:r.width,h=p?parseFloat(c.height)||r.height:r.height;push(el,m[1],w,h,k==="maskImage"?"mask":"bg",sizes[i%sizes.length]);}i++;}}}}
 return res;};
for(const d of which.split(",")){const D=DEV[d];
 const c=await b.newContext({viewport:{width:D.w,height:D.h},deviceScaleFactor:D.s,isMobile:true,hasTouch:true,userAgent:D.ua,colorScheme:"dark",locale:"en-US",timezoneId:"America/New_York",reducedMotion:"reduce"});
 await serveLikeTheShell(c,web);
 await c.addInitScript(([plat])=>{try{localStorage.setItem("purify:onboarded","99");localStorage.setItem("purify:whatsNewSeen","99");}catch{}window.androidBridge={postMessage(){}};window.Capacitor={...(window.Capacitor??{}),getPlatform:()=>plat,isNativePlatform:()=>true};},[D.plat]);
 const queue=[...PAGES];
 await Promise.all(Array.from({length:3},async()=>{const p=await c.newPage();const cdp=await c.newCDPSession(p);await cdp.send("Emulation.setSafeAreaInsetsOverride",{insets:{top:D.top,topMax:D.top,bottom:D.foot,bottomMax:D.foot,left:0,leftMax:0,right:0,rightMax:0}}).catch(()=>{});
  while(queue.length){const path=queue.shift();try{await go(p,path,{timeout:12000});await p.waitForTimeout(350);
    await p.evaluate(async()=>{for(const i of document.images)i.loading="eager";const H=Math.min(document.documentElement.scrollHeight,16000);for(let y=0;y<H;y+=innerHeight){scrollTo(0,y);await new Promise(r=>setTimeout(r,40));}for(const i of document.images)i.loading="eager";});await p.waitForTimeout(350);
    for(const x of await p.evaluate(grab)){const k=d+"|"+x.f;const o=rows[k]??=[];if(o.length<60)o.push({p:path,...x});}
   }catch(e){console.error(d,path,String(e).slice(0,90));}}}));
 await c.close();}
await b.close(); writeFileSync(out,JSON.stringify(rows)); console.log(Object.keys(rows).length,"rows");

// node walk.mjs <base> <out prefix> <width>x<height> [--lang ar] [--mobile] [--dsf 1] [--steps 0.8] [--theme name] [--reduce] [--ua ...] [--cookie k=v;..] [--max n]
import { createRequire } from "node:module"; const need = createRequire(import.meta.url);
const { chromium } = need('/opt/node22/lib/node_modules/playwright');
const a=process.argv.slice(2); const flag=(n,d)=>{const i=a.indexOf(n); return i<0?d:a[i+1]}; const has=n=>a.includes(n);
const [base,out,size]=a; const [w,h]=size.split('x').map(Number);
(async()=>{
 const b=await chromium.launch(); const mobile=has('--mobile');
 const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:Number(flag('--dsf','1')),isMobile:mobile,hasTouch:mobile,reducedMotion:has('--reduce')?'reduce':'no-preference',locale:flag('--locale','en-US'),userAgent:flag('--ua',undefined)});
 const ck=[]; if(flag('--lang')) ck.push({name:'purify_locale',value:flag('--lang'),url:base});
 for(const c of (flag('--cookie','')).split(';').filter(Boolean)){const [k,v]=c.split('=');ck.push({name:k,value:v,url:base})}
 if(ck.length) await ctx.addCookies(ck);
 const ls=flag('--ls'); if(ls) await ctx.addInitScript((s)=>{for(const p of s.split(';;')){const i=p.indexOf('=');localStorage.setItem(p.slice(0,i),p.slice(i+1))}},ls);
 const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push('PAGEERR '+e.message.slice(0,200))); p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text().slice(0,200))}); p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url().slice(0,160))});
 await p.goto(base+flag('--path','/'),{waitUntil:'load',timeout:30000}).catch(e=>errs.push('goto '+e.message.slice(0,80)));
 await p.waitForTimeout(1800);
 const total=await p.evaluate(()=>document.documentElement.scrollHeight);
 const step=Math.round(h*Number(flag('--steps','0.9'))); let i=0; const max=Number(flag('--max','40'));
 await p.mouse.move(w/2,h/2);
 while(i<max){ await p.waitForTimeout(i?1500:400); await p.screenshot({path:`${out}-${String(i).padStart(2,'0')}.jpg`,type:'jpeg',quality:80}); i++; const now=await p.evaluate(()=>window.scrollY); if(now+h>=total-2) break; if(mobile){await p.evaluate(s=>window.scrollBy({top:s,behavior:'instant'}),step);} else {await p.mouse.wheel(0,step);} await p.waitForTimeout(250); const n2=await p.evaluate(()=>window.scrollY); if(n2===now) break; }
 console.log(JSON.stringify({total,shots:i,errs:[...new Set(errs)].slice(0,12)})); await b.close();
})();

#!/usr/bin/env node
// The website's Today opened from outside in a first week: the card's place is there before the page wakes, as tall as the
// card, and nobody else has one. Each case is a first visit, which keeps the words, and then the visit that is measured.
//
//   node docs/plans/v2.1/desktop/first-steps/still.mjs <port> [languages, en,ar]
//
// In Greek a title may take its second line as its typeface arrives, before the card does: that is the typeface's.
import { launch, visitor } from "./open.mjs";
const PORT=process.argv[2]??3414; const b=await launch(); let bad=0;
const T=new Date(Date.now()-5*36e5).toISOString().slice(0,10); const on=(n)=>new Date(Date.parse(T)+n*864e5).toISOString().slice(0,10);
const user={id:"00000000-0000-4000-8000-000000000031",email:"reader@example.com",aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:new Date().toISOString()};
const ses=JSON.stringify({access_token:"drawing",refresh_token:"drawing",token_type:"bearer",expires_in:3600,expires_at:1900000000,user});
const base={"purify:onboarded":"99","purify:background":"catholic","purify:level":"learning","purify:intents":'["gospels"]',"purify:intent":"gospels","purify:firststeps.eligible":"1","purify:onboarded.day":on(-1)};
const plan=["gospelJohn","fathersPath","nicaea","leo","jesusPrayer","parish","firstLiturgy"];
const w=(at,day,p)=>({"purify:week":JSON.stringify({at,day,passed:0,...(p?{plan}:{})})});
// [name, stored on the first visit, days until the next, what is stored then]
const cases=[["day, next day",{...w(1,T,true),"purify:keep":"done"},1,{}],["day, no plan",{...w(2,T),"purify:keep":"done"},1,{}],["day without a line",{...w(2,T,true),"purify:keep":"done"},1,{}],["day, reload",w(1,on(-1),true),0,{}],["account",w(1,T,true),0,{}],["reminders",{...w(1,T,true),"purify:keep":"in","sb-127-auth-token":ses},0,{}],["kept",{...w(1,T,true),"purify:keep":"done"},0,{}],["visitor",{"purify:onboarded.day":"2026-09-01"},1,{}]];
const sizes=[[1440,900],[1024,768],[800,1000],[390,844,true],[320,640,true]];
for(const l of (process.argv[3]??"en,ar").split(",")) for(const [name,x,days,more] of cases) for(const [W,H,phone] of sizes){
 const put=(x)=>{if(sessionStorage.getItem("put"))return;sessionStorage.setItem("put","1");for(const [k,y] of Object.entries(x))localStorage.setItem(k,y);};
 let v=await visitor(b,{port:PORT,w:W,h:H,phone:!!phone,day:T,l}); await v.ctx.addInitScript(put,{...base,"purify:language":l,...x}); await v.page.goto(v.site+"/prayers/today",{waitUntil:"load"}); await v.page.waitForTimeout(1200);
 const state=await v.ctx.storageState(); await v.ctx.close();
 v=await visitor(b,{port:PORT,w:W,h:H,phone:!!phone,day:on(days),l,state}); await v.ctx.addInitScript(put,more);
 await v.ctx.addInitScript(()=>{window.__s=0;window.__h=[];new PerformanceObserver(l=>{for(const e of l.getEntries())window.__s+=e.value}).observe({type:"layout-shift",buffered:true});const f=()=>{const e=document.querySelector("[data-week-slot]");if(e){const h=Math.round(e.getBoundingClientRect().height*10)/10;const card=!!e.querySelector("[data-week-on-today] > *");const L=window.__h.at(-1);if(!L||L[0]!==h||L[1]!==card)window.__h.push([h,card]);}requestAnimationFrame(f)};requestAnimationFrame(f);});
 await v.page.goto(v.site+"/prayers/today",{waitUntil:"load"}); await v.page.waitForTimeout(1800);
 const r=await v.page.evaluate(()=>({s:+window.__s.toFixed(3),h:window.__h,ask:document.querySelector("[data-week-on-today]")?.dataset.weekOnToday??null,mark:document.documentElement.hasAttribute("data-week-hold")}));
 const hs=r.h.map(x=>x[0]);while(hs.length>1&&hs[0]===0)hs.shift(); const ok=Math.max(...hs)-Math.min(...hs)<=2&&!r.mark&&v.errors.length===0; if(!ok)bad++;
 console.log(ok?"ok  ":"BAD ",l,name,W,"shift",r.s,"ask",r.ask,JSON.stringify(r.h),v.errors.join("|").slice(0,120)); await v.ctx.close();}
await b.close(); console.log(bad?`${bad} not right`:"the page stands still"); process.exitCode=bad?1:0;

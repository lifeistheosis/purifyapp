// At the very end of a chapter, a sheet over the page keeps the page, and the pull itself still turns it. In the app's own export.
//   OUT=<export> SH=<folder for pictures> node docs/plans/v2.1/desktop/chapter-end/tools/sheets.mjs [bible|work|council] [part of a case's name]
// On today's code (December 27) every sheet case but the contents of a work says BAD: that is the fault.
import { createRequire } from "node:module";
const { serveLikeTheShell, go, NATIVE_UA } = await import(new URL("../../../../../../scripts/lib/shell-server.mjs", import.meta.url).href);
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const OUT=process.env.OUT, [where="bible",only]=process.argv.slice(2), sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const b=await chromium.launch(); const W=390,H=844;
async function open(at){ const ctx=await b.newContext({viewport:{width:W,height:H},isMobile:true,hasTouch:true,colorScheme:"dark",userAgent:NATIVE_UA});
 await ctx.addInitScript(()=>{for(const [k,v] of Object.entries({"purify:onboarded":"99","purify:whatsNewSeen":"99","purify.motion.device":"ok","purify.motion.device.at":String(Date.now())})) if(localStorage.getItem(k)===null) localStorage.setItem(k,v);});
 await serveLikeTheShell(ctx,OUT,{}); const page=await ctx.newPage(); await go(page,at); await page.waitForTimeout(3500);
 const cdp=await ctx.newCDPSession(page); const touch=(type,y,x=W/2)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:y===null?[]:[{x,y:Math.round(y)}]});
 const drag=async(from,by,{rest=0,steps=10}={})=>{await touch("touchStart",from);for(let i=1;i<=steps;i++){await touch("touchMove",from+by*i/steps);await sleep(16);}await sleep(rest);await touch("touchEnd",null);};
 const end=async()=>{await page.evaluate(()=>scrollTo({top:1e6,behavior:"instant"}));await sleep(1800);}; await end();
 return {ctx,page,drag,end,touch}; }
const here=(p)=>p.evaluate(()=>location.pathname+location.hash);
const sheet=(p)=>p.evaluate(()=>{const d=document.body.dataset;return d.overlayOpen==="1"||d.sheetUp==="1"?"open":document.querySelector('[role="dialog"],[role="menu"]')?"open*":"none";});
const seen=async(r)=>{r.was=await sheet(r.page);await r.page.screenshot({path:`${process.env.SH}/open-${r.n}.png`});};
const tap=async(p,re)=>{const all=p.getByRole("button",{name:re}).filter({visible:true});let l=all.first();/* only one that is on the screen: a tap elsewhere scrolls away from the end */for(let i=0;i<await all.count();i++){const q=await all.nth(i).boundingBox();if(q&&q.y>0&&q.y+q.height<await p.evaluate(()=>innerHeight)){l=all.nth(i);break;}}const was=await p.evaluate(()=>scrollY);const q=await l.boundingBox().catch(()=>null);if(!q||q.y<0||q.y>await p.evaluate(()=>innerHeight))throw Error("no "+re+" on the screen: "+await p.evaluate(()=>[...document.querySelectorAll("button")].filter(e=>e.offsetWidth&&e.getBoundingClientRect().bottom>0&&e.getBoundingClientRect().top<innerHeight).map(e=>(e.ariaLabel||e.textContent).trim().slice(0,40)).join("|")));await l.tap({timeout:5000}).catch(async e=>{throw Error("no "+re+" in "+await p.evaluate(()=>[...document.querySelectorAll("button")].filter(e=>e.offsetWidth&&e.getBoundingClientRect().bottom>0&&e.getBoundingClientRect().top<innerHeight).map(e=>(e.ariaLabel||e.textContent).trim().slice(0,24)).join("|")))});await sleep(900);};
const AT={bible:"/bible/john/1/",work:"/saints/gregory-of-nyssa/the-great-catechism/",council:"/councils/first-nicaea/the-twenty-canons/"};
const drags=async(r)=>{ await seen(r); for(const y of [0.75,0.75,0.6]) { await r.drag(H*y,-220); await sleep(350);} await r.drag(H*0.6,150); await sleep(900); };
/** The last verse, brought to the middle of the screen: at the very end no verse stands on it. */
const last=(r)=>r.page.evaluate(()=>{const v=[...document.querySelectorAll("[data-verse]")].at(-1);v.scrollIntoView({block:"center",behavior:"instant"});const b=v.getBoundingClientRect();return {x:b.left+90,y:b.top+b.height/2};}).then(async a=>{await sleep(1200);return a;});
const PICK=where==="bible"?/Pick a chapter/:/Contents|currently|Pick/i;
const CASES={
 "books sheet, list dragged":async(r)=>{await tap(r.page,PICK);await drags(r);},
 "books sheet, held":async(r)=>{await tap(r.page,PICK);await seen(r);await r.drag(H*0.7,-200,{rest:900});},
 "books sheet, wheel":async(r)=>{await tap(r.page,PICK);await seen(r);await r.page.mouse.move(W/2,H*0.7);for(let i=0;i<4;i++){await r.page.mouse.wheel(0,120);await sleep(300);}},
 "books sheet, search typed":async(r)=>{await tap(r.page,/Pick a chapter/);await r.page.getByText("Search the Bible").filter({visible:true}).last().tap();await sleep(1200);await seen(r);const i=r.page.locator('input').filter({visible:true}).first();await i.tap({timeout:4000});await i.pressSequentially("mark",{delay:160});await sleep(900);await r.drag(H*0.5,-200);await sleep(900);},
 "three dots":async(r)=>{await tap(r.page,/More actions|More/);await drags(r);},
 "ambience":async(r)=>{await tap(r.page,/Ambience/);await drags(r);},
 "reading settings":async(r)=>{await tap(r.page,/More actions|More/);await r.page.getByText(/Reading settings|Text and layout|Reader settings|Display/).filter({visible:true}).first().tap();await sleep(900);await drags(r);},
 "a verse's tools, held":async(r)=>{const at=await last(r);await r.touch("touchStart",at.y,at.x);await sleep(800);await r.touch("touchEnd",null);await sleep(1200);r.first=await sheet(r.page);await drags(r);await drags(r);r.at0=["on the hold:",r.first];},
 "a verse's commentary":async(r)=>{await last(r);const n=r.page.locator("[data-verse]").last().locator("button,sup,a").first();await n.tap({timeout:4000});await sleep(1500);r.first=await sheet(r.page);await drags(r);await drags(r);r.at0=["on the tap:",r.first];},
};
const PULLS={
 "PULL finger, let go":(r)=>r.drag(H*0.6,-200),
 "PULL finger, held":(r)=>r.drag(H*0.6,-200,{rest:900}),
 "PULL wheel":async(r)=>{await r.page.mouse.move(W/2,H*0.4);for(let i=0;i<4;i++){await r.page.mouse.wheel(0,120);await sleep(80);}},
 "PULL key":async(r)=>{await r.page.keyboard.press("ArrowDown");},
 "PULL after the sheet is shut":async(r)=>{await tap(r.page,PICK);await r.page.keyboard.press("Escape");await sleep(1200);if((await here(r.page)).includes("/2"))throw Error("turned by Escape");await r.drag(H*0.6,-200);},
 "KEEP a pull downward":(r)=>r.drag(H*0.3,250),
 "KEEP runs out at the end":async(r)=>{await r.page.evaluate(()=>scrollBy({top:-150,behavior:"instant"}));await sleep(400);await r.drag(H*0.8,-400);},
};
let i=0; const jobs=[...Object.entries(CASES).map(([n,f])=>[n,f,false]),...Object.entries(PULLS).map(([n,f])=>[n,f,n.startsWith("PULL")])].filter(([n])=>(!only||n.includes(only))&&(where==="bible"||!/search|settings|verse/.test(n)));
await Promise.all([0,1,2].map(async()=>{while(i<jobs.length){const [n,f,turns]=jobs[i++];let r;try{r=await open(AT[where]);r.n=n.replace(/\W+/g,"-");let a=await here(r.page);await f(r);const s=await sheet(r.page);await r.page.screenshot({path:`${process.env.SH}/${n.replace(/\W+/g,"-")}.png`});await sleep(1500);const z=await here(r.page);const ok=(a!==z)===turns;console.log(ok?"ok  ":"BAD ",n.padEnd(32),z,"sheet at first:",r.was??"-","after:",s,r.at0??"");}catch(e){console.log("ERR ",n,String(e).split("\n")[0].slice(0,160));}await r?.ctx.close();}}));
await b.close();

// Four designs of the screen the prayer is prayed in, drawn over the app's own evening prayers at his phone's measure (README.md beside this).
//
//   python3 docs/plans/v2.1/prayer-screen/variants/grounds.py <out>
//   node docs/plans/v2.1/prayer-screen/variants/draw.mjs <web> <out> [A,B,C,D,Bm,A1,B1]
//
// <web>: the app's export, or a built app's assets/public. The sections, letters and dimming are the app's; the ground, the bar and the place are what is proposed.
import { launch, phone, sleep } from "../../sheet-pull/lib.mjs"; import { readFileSync } from "node:fs";
const web=process.argv[2]; const D=process.argv[3].replace(/\/?$/,"/");
const only=process.argv[4]?.split(","); const uri=(f)=>`data:image/${f.endsWith("png")?"png":"jpeg"};base64,`+readFileSync(D+f).toString("base64");
const SHOTS={
  A:{ ground:"#0a0a0c", pic:"g-icon.jpg", lit:["our-father",0], centre:618, mask:[418,486,820,930] },
  B:{ ground:"#0a0a0b", pic:"g-hour.jpg", lit:["our-father",0], centre:342, mask:[92,176,500,572] },
  C:{ ground:"#000", lit:["our-father",0], centre:478, mask:[92,210,740,930] },
  D:{ ground:"#000", pic:"g-mist.jpg", one:"our-father", centre:408 },
  Bm:{ ground:"#0a0a0b", pic:"g-dawn.jpg", lit:["our-father",0], centre:342, mask:[92,176,500,572], name:"Morning prayers" },
  A1:{ ground:"#0a0a0c", pic:"g-icon.jpg", lit:["sign-of-cross",0], centre:600, mask:[418,486,820,930] },
  B1:{ ground:"#0a0a0b", pic:"g-hour.jpg", lit:["sign-of-cross",0], centre:330, mask:[92,176,500,572] },
};
const b=await launch(); const h=await phone(b, web, { scale:2, page:"/prayers/evening/" }); const p=h.page; await sleep(900);
for (const [name,s] of Object.entries(SHOTS)) { if (only && !only.includes(name)) continue;
  await p.evaluate(({ s, pic })=>{ document.getElementById("pop")?.remove(); if (s.now) return;
    document.querySelectorAll("[data-chant-offer]").forEach(e=>e.remove());
    const pop=document.createElement("div"); pop.id="pop"; pop.style.cssText=`position:fixed;inset:0;z-index:2147483000;overflow:hidden;background:${s.ground}`;
    if (pic) { const i=new Image(); i.src=pic; i.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"; pop.append(i); }
    const reader=document.createElement("div"); reader.setAttribute("data-prayer-reader",""); if (!s.one) reader.setAttribute("data-following",""); reader.className="text-center";
    const m=s.mask; const mask=m?`linear-gradient(180deg,transparent ${m[0]}px,#000 ${m[1]}px,#000 ${m[2]}px,transparent ${m[3]}px)`:"none";
    const hold=document.createElement("div"); hold.style.cssText=`position:absolute;inset:0;overflow:hidden;-webkit-mask-image:${mask};mask-image:${mask}`; reader.style.cssText="position:absolute;left:20px;right:20px;top:0"; hold.append(reader); pop.append(hold);
    const all=[...document.querySelectorAll("section[data-step]")].filter(x=>!x.closest("#pop"));
    for (const x of all) { if (s.one && x.id!==s.one) continue; const c=x.cloneNode(true); c.removeAttribute("data-praying"); c.querySelectorAll("[data-lit]").forEach(e=>e.removeAttribute("data-lit")); reader.append(c); }
    const bar=document.createElement("div"); bar.style.cssText="position:absolute;top:50px;left:14px;right:14px;height:44px;display:flex;align-items:center;justify-content:space-between";
    const note=[...document.querySelectorAll("button")].find(x=>x.textContent.trim()==="Chant")?.querySelector("svg")?.outerHTML??"";
    bar.innerHTML=`<span class="grid h-11 w-11 place-items-center text-paper"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></span><span class="font-sans text-detail font-semibold text-paper/70">${s.name??"Evening prayers"}</span><span class="grid h-11 w-11 place-items-center text-paper" id="nt">${note}</span>`; pop.append(bar); document.body.append(pop); const st=document.createElement("style"); st.textContent="#pop [data-line]{text-shadow:none!important} #pop [data-step]>h2{font-family:var(--font-sans)!important;font-weight:600!important}"; pop.append(st);
    const nt=pop.querySelector("#nt svg"); if (nt) { nt.setAttribute("width","21"); nt.setAttribute("height","21"); nt.setAttribute("class",""); }
    if (s.one) { const c=reader.firstElementChild; c.setAttribute("data-praying",""); c.querySelectorAll("[data-line]").forEach(e=>{ e.style.fontSize="26px"; e.style.lineHeight="1.52"; e.style.textWrap="pretty"; }); c.style.paddingTop="0"; const w=c.getBoundingClientRect(); reader.style.top=(s.centre-w.height/2)+"px";
      const f=document.createElement("div"); f.style.cssText="position:absolute;left:0;right:0;bottom:46px;display:grid;place-items:center"; f.innerHTML='<span class="text-paper/60"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 14 6-6 6 6"/></svg></span>'; pop.append(f); return; }
    const sec=reader.querySelector("#"+s.lit[0]); sec.setAttribute("data-praying",""); const l=sec.querySelectorAll("[data-line]")[s.lit[1]]; l.setAttribute("data-lit",""); const r=l.getBoundingClientRect(); reader.style.top=(s.centre-(r.top+r.height/2))+"px";
  }, { s, pic:s.pic?uri(s.pic):null }); await sleep(700); await p.screenshot({ path:D+`m-${name}.png` }); }
await b.close(); console.log("drawn");

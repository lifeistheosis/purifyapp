import {readFileSync} from "node:fs"; const [sizes,...js]=process.argv.slice(2); const z=JSON.parse(readFileSync(sizes)); const agg={};
for(const j of js)for(const[k,v]of Object.entries(JSON.parse(readFileSync(j)))){const[d,f]=k.split("|");const s=z[f];if(!s){if(!/\.svg$/.test(f))(agg["?"+f]??={f:"?"+f})[d]=v[0];continue;}
 for(const x of v){if(x.how==="mask")continue;let st;const a=x.w/s.w,b=x.h/s.h;if(x.how==="bg"&&x.fit&&!/cover|contain/.test(x.fit)){const m=/^([\d.]+)(px|%)/.exec(x.fit);const dp=d==="phone"?2.8125:d==="iphone"?3:2;st=m?(m[2]==="%"?x.w*m[1]/100:m[1]*dp)/s.w:1/99;}else st=x.fit==="contain"||x.fit==="scale-down"?Math.min(a,b):x.fit==="fill"&&x.how==="img"?Math.max(a,b):Math.max(a,b);
  const g=agg[f]??={f,...s};if(!g[d]||st>g[d].st)g[d]={st,p:x.p,w:Math.round(x.w),h:Math.round(x.h),y:x.y,how:x.how};}}
const r=Object.values(agg).filter(g=>g.w);const mx=g=>g.phone?.st??g.iphone?.st??0;r.sort((a,b)=>mx(b)-mx(a));
for(const g of r){const c=d=>g[d]?g[d].st.toFixed(2):"  - ";const q=g.phone??g.iphone??g.ipad;console.log(c("phone"),c("iphone"),c("ipad"),`${g.w}x${g.h}`.padEnd(10),String(g.bpp).padEnd(5),`${q.w}x${q.h}`.padEnd(10),g.f,q.p)}
for(const g of Object.values(agg).filter(g=>!g.w))console.log(g.f);

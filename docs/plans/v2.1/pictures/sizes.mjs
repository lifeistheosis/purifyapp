import {createRequire} from "node:module"; import {readdirSync,statSync,writeFileSync} from "node:fs"; const sharp=createRequire(new URL("../../../../package.json",import.meta.url))("sharp");
const root=process.argv[2]; const fs=readdirSync(root,{recursive:true}).filter(f=>/\.(webp|jpe?g|png|avif)$/.test(f)); const o={};
await Promise.all(fs.map(async f=>{const m=await sharp(root+"/"+f).metadata();const s=statSync(root+"/"+f).size;o["/"+f]={w:m.width,h:m.height,kb:Math.round(s/102.4)/10,bpp:+(s*8/m.width/m.height).toFixed(2)}}));
writeFileSync(process.argv[3],JSON.stringify(o)); 
const d={};for(const[k,v]of Object.entries(o)){const p=k.split("/").slice(1,-1).slice(0,3).join("/")||".";(d[p]??=[]).push(v)}
for(const[k,v]of Object.entries(d).sort())console.log(k.padEnd(28),String(v.length).padStart(4),"w",Math.min(...v.map(x=>x.w)),"-",Math.max(...v.map(x=>x.w)),"bpp",Math.min(...v.map(x=>x.bpp)),"-",Math.max(...v.map(x=>x.bpp)),"KB",Math.round(v.reduce((a,x)=>a+x.kb,0)));

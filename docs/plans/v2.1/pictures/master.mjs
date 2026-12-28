// node master.mjs <old.jpg> <x4.png> <out.webp> [width] ["x,y,w,h x,y,w,h"]: the enlarged drawing brought to twice the old, its light and dark held to the old one's.
// The boxes, in the old picture's pixels, are places where the model drew something the old one does not have (a mesh on a far
// shelf, a lit side on a head): there the old picture itself is kept, only made larger, with a soft edge.
import {createRequire} from "node:module"; const sharp=createRequire(new URL("../../../../package.json",import.meta.url))("sharp");
const [old,big,out,W0="2048",boxes=""]=process.argv.slice(2);const W=+W0;
const m=await sharp(old).metadata();const H=Math.round(m.height*W/m.width);
const px=async(s)=>{const{data,info}=await s.greyscale().toColourspace("grey16").raw({depth:"ushort"}).toBuffer({resolveWithObject:true});const a=new Uint16Array(data.buffer,data.byteOffset,data.length/2);const o=new Float32Array(W*H);for(let i=0;i<o.length;i++)o[i]=a[i*info.channels]/257;return o;};
const fine=await px(sharp(big).resize(W,H,{kernel:"lanczos3"}));
if(boxes){const was=await px(sharp(old).resize(W,H,{kernel:"cubic"}));const k=W/m.width,soft=5*k;
  for(const box of boxes.split(" ")){const [x,y,w,h]=box.split(",").map((v)=>+v*k);for(let j=Math.max(0,Math.floor(y-soft));j<Math.min(H,y+h+soft);j++)for(let i=Math.max(0,Math.floor(x-soft));i<Math.min(W,x+w+soft);i++){const far=Math.hypot(Math.max(x-i,0,i-x-w),Math.max(y-j,0,j-y-h))/soft;if(far>=1)continue;const s=1-far,q=s*s*(3-2*s),n=j*W+i;fine[n]=fine[n]*(1-q)+was[n]*q;}}}
// the old picture's own light, broad: both blurred wide (12 of the old picture's pixels) and the difference given back
const low=(f)=>px(sharp(f).resize(W/8,Math.round(H/8),{fit:"fill"}).blur(8).toColourspace("b-w").resize(W,H,{kernel:"cubic",fit:"fill"}));
const [a,b]=await Promise.all([low(old),low(big)]);let worst=0,sum=0;
let seed=11;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);const g=Buffer.alloc(W*H);for(let i=0;i<g.length;i++){const d=Math.max(-4,Math.min(4,a[i]-b[i]));worst=Math.max(worst,Math.abs(d));sum+=Math.abs(d);g[i]=Math.max(0,Math.min(255,Math.round(fine[i]+d+(rnd()+rnd()-1)*1.2)));}
const r=await sharp(g,{raw:{width:W,height:H,channels:1}}).webp({quality:98}).toFile(out);console.log(out,W,H,Math.round(r.size/1024)+"KB","tone given back, mean",(sum/g.length).toFixed(2),"most",worst.toFixed(1));

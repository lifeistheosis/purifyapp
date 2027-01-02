import { buildDayTable } from "@/lib/widget/dayTable";
const t = buildDayTable(new Date(Date.UTC(2027,0,1,12)), 366);
const e = Object.entries(t.days); console.log(JSON.stringify(e.find(([k])=>k==="2027-12-25")[1].new,null,1)); console.log(JSON.stringify(e.find(([k])=>k==="2027-12-22")[1].new,null,1));
const l = e.map(([k,d])=>[k,(d.new.saint??"").length,d.new.saint]).sort((a,b)=>b[1]-a[1]);
console.log(l.slice(0,70).map(x=>x.join(" ")).join("\n")); for (const n of [30,40,50,60]) console.log(n, l.filter(x=>x[1]>n).length);

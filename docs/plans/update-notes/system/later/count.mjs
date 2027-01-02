import { execSync } from "node:child_process"; import fs from "node:fs";
const root=process.argv[2]; const files=execSync(`git -C ${root} ls-files app components`).toString().split("\n").filter(f=>/\.tsx?$/.test(f)&&!/test/.test(f)&&!/admin/i.test(f)&&fs.existsSync(`${root}/${f}`));
const re=/(?<![\w-])(?:bg|text|border(?:-[a-z]{1,2})?|ring|from|to|via|fill|stroke|outline|decoration|divide|placeholder|accent|caret)-(?:white|black|paper|night|gold|crimson|emerald|premium|sage|old|link|festal|red|rose)[a-z-]*(?:\/[0-9\[][^\s"'`]*)?(?![\w-])/g;
const by={}; let n=0; for(const f of files){const m=fs.readFileSync(`${root}/${f}`,"utf8").match(re)||[]; if(!m.length)continue; const d=f.split("/").slice(0,f.startsWith("app")?3:2).join("/"); (by[d]??=[0,0]); by[d][0]+=m.length; by[d][1]++; n+=m.length}
console.log(n); console.log(Object.entries(by).sort((a,b)=>b[1][0]-a[1][0]).map(([d,[a,b]])=>`${d} ${a} in ${b}`).join("\n"));

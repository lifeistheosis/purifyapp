import { writeFileSync } from "node:fs";
import { saintIcon, feastIcon } from "@/lib/widget/pictures";
import { FEAST_PICTURES } from "@/lib/today/firstScreen";
import { SAINTS } from "@/lib/saints/saints";
const list = new Map();
for (const s of SAINTS) { const i = saintIcon(s.iconUrl); if (i) list.set(i, { slug: s.slug }); }
for (const k of Object.keys(FEAST_PICTURES)) { const p = feastIcon(k); if (p) list.set(p.icon, { slug: k, from: p.from ?? 0, feast: true }); }
writeFileSync("/home/user/rig/icons.json", JSON.stringify([...list].map(([icon, v]) => ({ icon, ...v }))));
console.log(list.size);

// What photo.sh photographs on a Mac: every face in Dark, a light look and Arabic, the phone's largest letters, the phone's own tint, and the scripts Apple's font sets.
import fs from "node:fs"; import { shots } from "./faces.mjs"; const when = "2027-01-17 09:30:00";
const set = (name, ...of) => shots(when, ...of).map((s) => ({ ...s, name: `${name}/${s.name}` }));
fs.writeFileSync(process.argv[2], JSON.stringify([
  ...set("dark", "all", "s,m,l"), ...set("parchment", "all", "s,m", { look: "parchment" }), ...set("arabic", "all", "s,m,l", { locale: "ar" }),
  ...set("large-letters", "all", "s,m", { letters: 1.3 }), ...set("tint", "all", "s,m", { tint: true }), ...set("russian", "all", "s,m", { locale: "ru" }),
  ...set("greek", "all", "s", { locale: "el", look: "roses" }), ...set("nepali", "all", "s,m", { locale: "ne" }), ...set("georgian", "all", "s", { locale: "ka" }),
]));

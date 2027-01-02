// What photo.sh photographs on a Mac: every face in Dark, a light look and Arabic, the phone's largest letters, the phone's own tint, and the scripts Apple's font sets.
import fs from "node:fs"; import { shots } from "./faces.mjs"; const when = "2027-01-17 09:30:00";
// A phone keeps "day-x" and "day-X" apart and a Mac's disk does not, so the sizes with a capital are named "wide" here: X of a small iPad is "x-wide", S "s-wide".
const on = (day) => (name, ...of) => shots(day, ...of).map((s) => ({ ...s, name: `${name}/${s.name.replace(/-([XSML])$/, (_, size) => `-${size.toLowerCase()}-wide`)}` })), set = on(when);
fs.writeFileSync(process.argv[2], JSON.stringify([
  ...[1, 1.3].flatMap((letters) => on("2027-01-08 12:00:00")(`letters-${letters}`, "today,verse,pray,streak,countdown,saint,remember", "x,X,l", { letters })),
  ...["nicholas-the-wonderworker", "anthony-the-great", "mary-of-egypt", "seraphim-of-sarov", "john-chrysostom", "apostle-peter"].flatMap((patron) => set(`saint-${patron}`, "saint", "x,s,m,l", { patron })),
  ...set("dark", "all", "s,m,l"), ...set("parchment", "all", "s,m", { look: "parchment" }), ...set("arabic", "all", "s,m,l", { locale: "ar" }),
  ...set("large-letters", "all", "s,m", { letters: 1.3 }), ...set("tint", "all", "s,m", { tint: true }), ...set("russian", "all", "s,m", { locale: "ru" }),
  ...set("greek", "all", "s", { locale: "el", look: "roses" }), ...set("nepali", "all", "s,m", { locale: "ne" }), ...set("georgian", "all", "s", { locale: "ka" }),
  // What was mended after Android 126 (finds 4, 5, 13, 14): days of two digits, each calendar's own date, letters that only gain, and the widest icons. No card of an iPhone is tall and narrow.
  ...["2027-12-25", "2027-01-10", "2027-09-14"].flatMap((d) => on(`${d} 09:30:00`)(`day-${d.slice(5)}`, "today:day,today:week", "x,s,m,l")),
  ...[["2027-01-06", "new"], ["2027-01-19", "old"], ["2027-08-28", "old"]].flatMap(([d, style]) => on(`${d} 09:30:00`)(`calendar-${style}-${d.slice(5)}`, "today:day,mosaic:season,countdown:fast,countdown:feast", "s,m,l", { style })),
]));

// What Wrapped tells of Purify against what the app holds
import { SAINTS } from "@/lib/saints/saints";
import { publishedEvents } from "@/lib/history/events";
import { isLocaleSelectable, LOCALES } from "@/lib/i18n/locales";
const works = SAINTS.flatMap((s) => s.works.map((w) => ({ saint: s.slug, ...w })));
console.log("saints", SAINTS.length, "works", works.length, "with works", SAINTS.filter((s) => s.works.length).length, "history", publishedEvents().length, "languages", LOCALES.filter((l) => isLocaleSelectable(l.code)).length, "of", LOCALES.length);
console.log("keys of a work:", [...new Set(works.flatMap((w) => Object.keys(w)))].join(" "));
const say = (f: (w: any) => unknown) => { const m = new Map<string, number>(); for (const w of works) { const k = String(f(w)); m.set(k, (m.get(k) ?? 0) + 1); } return [...m].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, n]) => `${k}: ${n}`).join(" | "); };
for (const k of ["status", "kind", "type", "availability", "completeness", "partial", "excerpt", "selections"]) if (works.some((w: any) => k in w)) console.log(k, say((w) => w[k]));
console.log("words of parts:", works.filter((w: any) => /select|excerpt|fragment|extract|part|from the|from his/i.test(JSON.stringify([w.title, w.subtitle, w.note, w.description]))).map((w: any) => `${w.saint}: ${w.title} ${w.subtitle ?? ""}`).join("\n  "));

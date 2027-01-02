// What the app would hand a widget, by the app's own code, for a made-up reader.
import { readFileSync } from "node:fs";
const R = `${process.cwd()}/`;
const { widgetLabels } = await import(R + "lib/widget/labels.ts");
const { widgetEntries, patronFacts, lookEntry, rememberFaces } = await import(R + "lib/widget/state.ts");
export function words(locale) {
  const en = JSON.parse(readFileSync(R + "lib/i18n/messages/en.json", "utf8"));
  const own = locale === "en" ? en : { ...en, ...JSON.parse(readFileSync(R + `lib/i18n/messages/${locale}.json`, "utf8")) };
  const fill = (w, v) => Object.entries(v ?? {}).reduce((s, [k, x]) => s.replaceAll(`{${k}}`, String(x)), w);
  const t = (k, v) => (own[k] === undefined ? k : fill(own[k], v));
  const tn = (k, n, v) => { const c = new Intl.PluralRules(locale).select(n); return fill(own[`${k}.${c}`] ?? own[`${k}.other`] ?? k, { count: n, n: "{n}", ...v }); };
  return { t, tn, locale };
}
export function handed({ today = "2027-01-02", locale = "en", look = "default", count = 12, kept = true, style = "new", patron = "nicholas-the-wonderworker", step = 1, week, prayed = {}, update = { name: "Your profile", version: "2.1", date: "2027-01-20" } } = {}) {
  const w = words(locale);
  const facts = patronFacts(patron ? { kind: "saint", slug: patron } : { kind: "none" }, today, style);
  const strip = (week ?? [1, 1, 1, 0, 1, 1, kept ? 1 : 0]).map((k) => ({ state: k ? "kept" : "missed" }));
  const verse = { key: "john/1/5", book: "john", chapter: 1, verse: 5, label: "John 1:5", addedAt: 1 };
  const entries = step > 1 ? { "john/1/5": { box: step === 2 ? 2 : 4, due: today, at: 1 } } : {};
  const remember = rememberFaces({ saved: [verse], store: { entries, texts: { "john/1/5": "And the light shineth in darkness; and the darkness comprehended it not." }, items: {} }, today, t: w.t });
  const e = widgetEntries({ today, calendarStyle: style, pascha: "orthodox", look,
    labels: widgetLabels({ ...w, streak: count, nameDayIn: facts?.daysToNameDay ?? null, calendarStyle: style, rule: null }),
    streak: { ready: true, current: count, keptToday: kept, strip }, prayed: { morning: [], midday: [], evening: [], ...prayed }, patron: facts, update, remember });
  return Object.fromEntries(Object.entries(e).filter(([, v]) => v != null));
}

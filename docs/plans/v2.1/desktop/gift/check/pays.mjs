// Who pays for Pro, asked of both trees over every field RevenueCat names of a subscription. Only where they differ is a kind printed.
//   node docs/plans/v2.1/desktop/gift/check/pays.mjs <the tree with the mend> <the tree without it>
import { pathToFileURL } from "node:url";
const [now_, was_] = await Promise.all(process.argv.slice(2, 4).map((t) => import(pathToFileURL(`${t}/lib/premium/lifetimeBilling.ts`).href)));
const NOW = new Date("2026-12-27T12:00:00Z"), H = 36e5, D = 24 * H, t = (ms) => NOW.getTime() + ms;
const one = [];
for (const store of ["rc_billing", "play_store", "app_store", "mac_app_store", "promotional", "stripe", "amazon"]) for (const entitlements of [["plus"], ["pro", "plus"], null, []]) for (const status of ["active", "trialing", "in_grace_period", "in_billing_retry", "paused", "unknown", "incomplete", "expired"]) for (const gives_access of [true, false])
  for (const [endIs, cur] of [["no end", null], ["in 5 hours", t(5 * H)], ["in 2 days", t(2 * D)], ["in 20 days", t(20 * D)], ["an hour ago", t(-H)]]) for (const [aheadIs, e] of [["the same", cur], ["not said", null], ["a month later", (cur ?? t(0)) + 30 * D], ["twelve hours later", (cur ?? t(0)) + 12 * H]]) for (const changes_product of [false, true]) for (const pending_payment of [false, true]) for (const environment of ["production", "sandbox"]) for (const ownership of ["purchased", "family_shared"])
    one.push({ what: `${entitlements?.[0] ?? "unnamed"} in ${store}, ${status}, access ${gives_access}, this period ends ${endIs}, charged to ${aheadIs}${changes_product ? ", another product next" : ""}${pending_payment ? ", payment pending" : ""}, ${environment}, ${ownership}`, aheadIs, endIs, s: { id: "s", store, entitlements, status, auto_renewal_status: aheadIs === "a month later" ? "has_already_renewed" : "will_renew", current_period_ends_at: cur, ends_at: e, gives_access, changes_product, pending_payment, environment, ownership } });
let asked = 0; const kinds = new Map(); const ask = (subs, what) => { asked += 1; const a = now_.paysForPro(subs, null, NOW), b = was_.paysForPro(subs, null, NOW); if (a !== b) { const k = `${b} -> ${a}`; const x = kinds.get(k) ?? { n: 0, all: new Set(), eg: [] }; x.n += 1; for (const w of what) x.all.add(w); if (x.eg.length < 3) x.eg.push(what.join(" + ")); kinds.set(k, x); } return a; };
for (const a of one) ask([a.s], [a.what]);
console.log(`${asked} single ones asked of both; they differ ${[...kinds.values()].reduce((n, x) => n + x.n, 0)} times`);
const only = [...kinds.values()].flatMap((x) => [...x.all]); console.log("every one that differs is charged beyond this period and gives access:", only.every((w) => /charged to (a month|twelve hours) later/.test(w) && /access true/.test(w)), "; every one that is a yes now is a named Pro of their own, in a store that sells, with nothing pending:", [...(kinds.get("no -> yes")?.all ?? [])].every((w) => /^pro in (rc_billing|play_store|app_store|mac_app_store|stripe), (active|trialing), access true/.test(w) && /production, purchased$/.test(w) && !/pending|another/.test(w)));
for (const [k, x] of kinds) { console.log(`\n${x.n}  ${k}`); for (const e of x.eg) console.log(`     ${e}`); }
// Twelve hours later is not a real one (a month is the least there is): is a day's margin still kept?
kinds.clear(); asked = 0; let s = 7; const r = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
for (let i = 0; i < 400_000; i += 1) { const pick = Array.from({ length: 2 + Math.floor(r() * 2) }, () => one[Math.floor(r() * one.length)]); ask(pick.map((x) => x.s), pick.map((x) => x.what)); }
console.log(`\n${asked} lists of two or three asked of both; they differ ${[...kinds.values()].reduce((n, x) => n + x.n, 0)} times: ${[...kinds].map(([k, x]) => `${k} ${x.n}`).join(", ")}`);
kinds.clear(); for (const a of one) ask([a.s], [a.what]);
const odd = [...(kinds.get("no -> yes")?.all ?? [])].filter((w) => !(/^pro in (rc_billing|play_store|app_store|mac_app_store|stripe), (active|trialing), access true/.test(w) && /production, purchased$/.test(w) && !/pending|another/.test(w)));
console.log("a yes now, and not one of those:", odd.length, odd.slice(0, 6));

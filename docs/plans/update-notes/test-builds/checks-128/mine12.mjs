// The rule of twelve, and the rule of one, as a reader's phone keeps them
import fs from "node:fs";
const d = "/home/user/w/h/data/prayers/rules/"; const ids = (r) => JSON.parse(fs.readFileSync(`${d}${r}.json`, "utf8")).prayers.map((p) => ({ kind: "prayer", rule: r, prayer: p.id }));
const m = ids("morning"), e = ids("evening"), all = [...m, ...ids("upon-waking"), ...ids("protection"), ...ids("thanksgiving"), ...ids("creed"), ...ids("lords-prayer")].filter((x, i, l) => l.findIndex((y) => y.rule === x.rule && y.prayer === x.prayer) === i);
export const TWELVE = JSON.stringify({ v: 1, morning: [...all.slice(0, 11), { kind: "names" }], evening: [...e.slice(0, 11), { kind: "names" }], minutes: { morning: 0, evening: 0 }, updatedAt: "2027-01-01T12:00:00.000Z" });
export const ONE = JSON.stringify({ v: 1, morning: [m[0]], evening: [e[0]], minutes: { morning: 0, evening: 0 }, updatedAt: "2027-01-01T12:00:00.000Z" });
export const NAMES = { "purify.prayers.intentions.living": null };

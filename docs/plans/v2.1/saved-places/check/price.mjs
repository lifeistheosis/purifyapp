// The price of the mend, told straight: what was taken away before it, and two readers on one phone.  It takes the mend out and puts it in itself.
import { device, reader, kept, verse, say, note, done, mend } from "./lib.mjs";
const names = (d) => d.list().map((b) => b.label).sort().join(", "); const acc = (r) => kept(r).map((k) => k.label).sort().join(", ");
const step = async (...ds) => { for (const d of ds) { for (const x of ds) x.clock.ahead += 3000; await d.open(); } };
{
  console.log("\n── 1. Taken away on the phone 40 days before the mend; the computer still has it");
  mend("off"); const r = reader("old"), phone = await device(r, { commit: "39cdaf15c", name: "phone" }), pc = await device(r, { commit: "711110531", name: "computer" });
  for (const v of [verse("john", 1, 1), verse("john", 1, 2), verse("john", 1, 3)]) phone.toggle(v); phone.verse("luke", 2, 1, { highlighted: true, note: "a private word" }); phone.verse("luke", 2, 2, { note: "another" }); await phone.settle(); await step(phone, pc, phone);
  note(`both have ${names(pc)}; the account ${acc(r)}, notes ${kept(r, "annotations").length}`);
  phone.clock.ahead += 1000; pc.clock.ahead += 1000; phone.toggle(verse("john", 1, 2)); phone.verse("luke", 2, 1, {}); await phone.settle(); await step(phone, pc, phone);
  note(`the phone takes John 1:2 and the note on Luke 2:1 away; the computer opens: the account has ${acc(r)}, notes ${kept(r, "annotations").map((n) => n.note).join(", ")}`);
  for (const d of [phone, pc]) d.clock.ahead += 40 * 86_400_000; await step(phone, pc, phone);
  note(`40 days later, still today's database: the account has ${acc(r)}; the phone ${names(phone)}; the phone's own memory of removals: ${JSON.parse(phone.store.get("purify:sync:removed") ?? "[]").length}`);
  say(!/1:2/.test(acc(r)) && !/1:2/.test(names(phone)), "today it stays away");
  mend("on"); await step(pc); const a = acc(r), n = kept(r, "annotations").map((x) => x.note).join(", "); await step(phone);
  say(!/1:2/.test(a), "after the mend, the computer opens: it is still away from the account", `the account has ${a}; notes: ${n}`);
  say(!/1:2/.test(names(phone)) && !phone.notes()["purify:bible:luke:2:1"], "and from the phone that took it away", `the phone shows ${names(phone)}; the note on Luke 2:1: ${phone.notes()["purify:bible:luke:2:1"]?.note ?? "away"}`);
}
{
  console.log("\n── 2. Taken away on the phone after the mend; the computer still has it");
  const r = reader("new"), phone = await device(r, { commit: "39cdaf15c", name: "phone" }), pc = await device(r, { commit: "711110531", name: "computer" });
  for (const v of [verse("john", 1, 1), verse("john", 1, 2)]) phone.toggle(v); await phone.settle(); await step(phone, pc); phone.toggle(verse("john", 1, 2)); await phone.settle(); await step(pc, phone);
  note(`the account has ${acc(r)}; the phone ${names(phone)}`); const fresh = await device(r, { commit: "b52827f4b", name: "a new phone" }); await step(fresh); note(`a new phone shows ${names(fresh)}`);
  for (const d of [phone, pc]) d.clock.ahead += 29 * 86_400_000; await step(phone, pc, phone); note(`29 days later the phone shows ${names(phone)}`); for (const d of [phone, pc]) d.clock.ahead += 2 * 86_400_000; await step(phone, pc, phone); note(`31 days later the phone shows ${names(phone)}`);
  const before = names(phone); phone.toggle(verse("john", 1, 2)); await phone.settle(); pc.toggle(verse("john", 1, 2)); await pc.settle(); await step(phone, pc, phone, pc); note(`taken away on both: the account has ${acc(r)}; the phone ${names(phone)}; the computer ${names(pc)}`); void before;
}
for (const how of ["off", "on"]) {
  console.log(`\n── 3. Two readers on one phone that still runs 1.9, ${how === "on" ? "with the mend" : "today"}`); mend(how);
  const a = reader("anna"), b = reader("basil"); const phone = await device(a, { commit: "6700c2e65" }); for (const v of [verse("john", 1, 1), verse("john", 1, 2)]) phone.toggle(v); phone.verse("luke", 2, 1, { note: "Anna's private word" }); phone.verse("luke", 2, 2, { note: "one more of Anna's" }); await phone.settle();
  const own = await device(b, { commit: "39cdaf15c" }); own.toggle(verse("john", 1, 1)); own.verse("luke", 2, 2, { note: "Basil's own" }); await own.settle();
  const same = await device(b, { commit: "6700c2e65" }); for (const [k, v] of phone.store) same.store.set(k, v); await step(same); await step(own);
  say(!kept(b).some((k) => k.label === "john 1:2") && !kept(b, "annotations").some((k) => /Anna/.test(k.note)), "what Anna keeps on it stays out of Basil's account when Basil signs in there", `Basil's account: ${acc(b)}; notes: ${kept(b, "annotations").map((k) => k.note).join(", ")}; Basil's own phone shows: ${Object.values(own.notes()).map((k) => k.note).join(", ")}`);
}
mend("on"); done();

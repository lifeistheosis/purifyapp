import { device, reader, kept, verse, chapter, say, done } from "./lib.mjs";
for (const commit of ["6700c2e65", "39cdaf15c", "b52827f4b", "711110531", "HEAD"]) {
  const r = reader("first"); const phone = await device(r, { commit, name: "phone" });
  phone.toggle(verse("john", 1, 5)); phone.toggle(chapter("psalms", 50)); await phone.settle();
  say(kept(r).length === 2, `${commit}: the first two reach the account`, phone.calls.map((c) => `${c.method} ${c.status}`).join(" "));
  phone.toggle(verse("john", 3, 16)); await phone.settle();
  const last = phone.calls.at(-1);
  say(kept(r).length === 3, `${commit}: the third reaches it`, `${last.method} ${last.url} prefer ${last.prefer} -> ${last.status} ${last.said}`);
}
done();

/* eslint-disable -- a walk kept as it ran */
// The Bible's front page as it is sent (no script run): every link, book, passage, id and heading, before and after.
import fs from "node:fs";
const get = async (b) => (await fetch(b + "/bible")).text();
const before = await get("http://localhost:3101"), after = await get("http://localhost:3100");
const un = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
const main = (h) => { const i = h.indexOf("<main"); return h.slice(i < 0 ? 0 : i); };
const links = (h) => [...h.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [un(m[1]), un(m[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim())]);
const A = links(before), B = links(after); const setA = new Map(A), setB = new Map(B);
const count = (L, re) => new Set(L.map((l) => l[0]).filter((h) => re.test(h))).size;
for (const [n, h, L] of [["before", before, A], ["after", after, B]]) console.log(`${n}: ${L.length} links, ${new Set(L.map((l) => l[0])).size} addresses; books /bible/<book>/1: ${count(L, /^\/bible\/[a-z0-9-]+\/1$/)}; with a verse or another chapter: ${count(L, /^\/bible\/[a-z0-9-]+\/(?!1$)/)}; ids: ${["ot", "nt", "sources", "deutero", "books"].filter((i) => new RegExp(`id="${i}"`).test(h)).join(", ")}; h1 ${JSON.stringify([...h.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => un(m[1].replace(/<[^>]+>/g, ""))))}; h2 ${JSON.stringify([...h.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => un(m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim())))}`);
const lost = [...setA.keys()].filter((h) => !setB.has(h)), neu = [...setB.keys()].filter((h) => !setA.has(h));
console.log(`addresses lost (${lost.length}): ${lost.map((h) => `${h} "${setA.get(h).slice(0, 40)}"`).join("; ").slice(0, 900) || "none"}`);
console.log(`addresses new (${neu.length}): ${neu.map((h) => `${h} "${setB.get(h).slice(0, 30)}"`).join("; ").slice(0, 2600) || "none"}`);
const books = [...setA.entries()].filter(([h]) => /^\/bible\/[a-z0-9-]+\/1$/.test(h)); const src = JSON.stringify(books.map((b) => b[0].split("/")[2]));
const text = (h) => un(main(h).replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, "\n")).split("\n").map((s) => s.trim()).filter(Boolean);
const TA = text(before), TB = new Set(text(after)); console.log(`words of the page before that are not in the page after: ${[...new Set(TA.filter((w) => !TB.has(w)))].join(" | ").slice(0, 1800)}`);
const head = (h) => ["title", 'meta name="description"', 'link rel="canonical"', 'meta property="og:title"', 'meta name="robots"'].map((t) => h.match(new RegExp(t === "title" ? "<title>([^<]*)" : `<${t}[^>]*?(?:content|href)="([^"]*)`))?.[1] ?? "-").map(un).join(" | ");
console.log("head before:", head(before)); console.log("head after: ", head(after)); console.log("alternates", [...before.matchAll(/hrefLang="([^"]*)"/gi)].length, [...after.matchAll(/hrefLang="([^"]*)"/gi)].length, "; ld+json", [...before.matchAll(/ld\+json/g)].length, [...after.matchAll(/ld\+json/g)].length);
fs.writeFileSync("/home/user/check/mine/out/bible-links.json", JSON.stringify({ A: [...setA], B: [...setB] }));

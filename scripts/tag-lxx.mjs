// Builds a normalized-Greek-word -> Strong's index from the BMT NT data
// already written under data/bible/original/{nt-slug}/*.json (which carries
// tokens with Strong's numbers + morph codes), then walks every Greek LXX
// chapter under data/bible/original/{ot-slug}/*.json and rewrites each
// verse to include a tokens[] array.
//
// LXX words that match a NT-known surface form get a Strong's number (and
// thus become clickable). LXX-only words (Hebrew names, hapax legomena,
// etc.) get a token with no Strong's, VerseRow renders them as plain text.
//
// Why this approach: there's no public-domain Strong's-tagged Septuagint
// in plain text I can find. The NT-derived index covers the overlapping
// shared Greek vocabulary, which is ~70% of LXX word occurrences. Better
// than no clickability at all.
//
// Usage: node scripts/tag-lxx.mjs          tag verses that have no tokens yet
//        node scripts/tag-lxx.mjs --fill   give a number to tokens still without one
//
// 2.0 (his question of 2026-11-29 on Psalm 46:2, "check if its logical on why
// it doesnt highlight or if its a bug"): 17.8% of the Septuagint's words had
// no number, among them thousands the NT knows under another spelling: an
// elided word written with another mark (ἐπ᾿ for the NT's ἐπ’) and a word
// with or without its movable ν (ἐποίησε for ἐποίησεν, πᾶσι for πᾶσιν). A
// word the exact form does not find is looked up again without the mark and
// with the ν added or taken away (`lookup`). Last, a noun or an adjective
// the NT has only in other cases (φοβερός, the NT's φοβερόν; ὑψίστῳ, its
// ὑψίστου) is found by its stem and a regular ending (`byStem`), where every
// form found agrees on one number whose word is that stem with a noun's or
// an adjective's ending, or the stem is a participle's: never a capitalised
// name (Σαλωμών matched Salome), never a noun in -μα (ἁγίασμα matched
// ἁγιασμός), never a stem under four letters. `--fill` does all of that for
// the tokens already written, and changes no token that had a number.

import { readFileSync } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const ORIG = path.join(ROOT, "data", "bible", "original");

// Subset of OT book slugs (everything under data/bible/original/ that isn't
// in this NT set).
const NT_SLUGS = new Set([
 "matthew", "mark", "luke", "john", "acts",
 "romans", "1-corinthians", "2-corinthians", "galatians", "ephesians",
 "philippians", "colossians", "1-thessalonians", "2-thessalonians",
 "1-timothy", "2-timothy", "titus", "philemon", "hebrews", "james",
 "1-peter", "2-peter", "1-john", "2-john", "3-john", "jude", "revelation",
]);

// Strip Greek diacritics + final sigma + lowercase.
function normalize(word) {
 return word
 .normalize("NFD")
 .replace(/\p{M}+/gu, "") // combining diacritics
 .toLowerCase()
 .replace(/[·;.,;:!?·]/g, "")
 .replace(/ς/g, "σ"); // final sigma -> medial
}

// Build a map: normalized NT surface form -> Strong's number.
// Counts occurrences; we pick the most frequent Strong's per surface form.
async function buildNtIndex() {
 const counts = new Map(); // normalized -> Map(strongs -> count)
 for (const slug of NT_SLUGS) {
 const dir = path.join(ORIG, slug);
 let files;
 try {
 files = await fs.readdir(dir);
 } catch {
 console.warn(`skip ${slug}: no folder`);
 continue;
 }
 for (const f of files) {
 if (!f.endsWith(".json")) continue;
 const data = JSON.parse(await fs.readFile(path.join(dir, f), "utf8"));
 for (const v of data.verses ?? []) {
 for (const t of v.tokens ?? []) {
 const k = normalize(t.w);
 if (!k) continue;
 if (!counts.has(k)) counts.set(k, new Map());
 const m = counts.get(k);
 m.set(t.s, (m.get(t.s) ?? 0) + 1);
 }
 }
 }
 }
 // Reduce to a flat map: normalized -> Strong's number (most common).
 const index = new Map();
 for (const [k, m] of counts) {
 let best = null;
 let bestN = 0;
 for (const [s, n] of m) {
 if (n > bestN) {
 best = s;
 bestN = n;
 }
 }
 if (best) index.set(k, best);
 }
 // The same forms without their elision marks, for `lookup` (2.0).
 const bareCounts = new Map();
 for (const [k, m] of counts) {
 const b = k.replace(ELISION, "");
 if (!b) continue;
 if (!bareCounts.has(b)) bareCounts.set(b, new Map());
 const bm = bareCounts.get(b);
 for (const [s, n] of m) bm.set(s, (bm.get(s) ?? 0) + n);
 }
 index.bare = new Map();
 for (const [b, m] of bareCounts) {
 let best = null;
 let bestN = 0;
 for (const [s, n] of m) {
 if (s && n > bestN) {
 best = s;
 bestN = n;
 }
 }
 if (best) index.bare.set(b, best);
 }
 return index;
}

// The marks an elided word ends in, as the two texts write them (2.0).
const ELISION = /[\u1FBF\u1FBD\u2019\u02BC']/g;

/**
 * A word's number: its exact form first, then (2.0) the form without its
 * elision mark, then with its movable ν added (after ε or ι) or taken away.
 */
export function lookup(core, ntIndex) {
 const k = normalize(core);
 const exact = ntIndex.get(k);
 if (exact) return exact;
 const bare = ntIndex.bare;
 if (!bare) return undefined;
 // The source sets a spacing ¨ where a capital's breathing goes (¨Υψιστος, ¨Αβραμ).
 const b = k.replace(ELISION, "").replace(/\u00A8/g, "");
 if (!b) return undefined;
 if (bare.has(b)) return bare.get(b);
 if (/[ει]$/.test(b) && bare.has(`${b}ν`)) return bare.get(`${b}ν`);
 if (/[ει]ν$/.test(b) && bare.has(b.slice(0, -1))) return bare.get(b.slice(0, -1));
 return byStem(b, core, bare);
}

// The endings of the first and second declensions, as `normalize` writes them.
const ENDINGS = ["οισ", "ουσ", "αισ", "οσ", "ου", "ον", "οι", "ων", "ησ", "ην", "αι", "ασ", "αν", "ω", "α", "ε", "η"];
const NOMINAL = /(οσ|ον|η|α|ησ|ασ)$/;
let lemmas = null;
function lemmaOf(s) {
 lemmas ??= JSON.parse(readFileSync(path.join(ROOT, "lib", "bible", "strongs-greek.json"), "utf8"));
 return normalize(lemmas[`G${s}`]?.l ?? "");
}

/** A noun's or an adjective's number by its stem and a regular ending (2.0), or undefined. */
// Titles the Septuagint capitalises that are words, not names: the Most High.
const TITLES = ["υψιστ"];

export function byStem(b, word, bare) {
 const capital = /^\p{Lu}/u.test(word.replace(/^\u00A8/, ""));
 if ((capital && !TITLES.some((t) => b.startsWith(t))) || b.endsWith("μα")) return undefined;
 for (const e of ENDINGS) {
 if (!b.endsWith(e)) continue;
 const stem = b.slice(0, -e.length);
 if ([...stem].length < 4) return undefined;
 const found = new Set();
 for (const f of ENDINGS) {
 const s = bare.get(stem + f);
 if (s) found.add(s);
 }
 if (found.size !== 1) return undefined;
 const [s] = found;
 const lemma = lemmaOf(s);
 const participle = /(μεν|ντ)$/.test(stem);
 if (participle || (lemma.startsWith(stem) && NOMINAL.test(lemma) && lemma.length - stem.length <= 2)) return s;
 return undefined;
 }
 return undefined;
}

// Tokenize an LXX verse string into { w, s? } objects.
// Splits on whitespace; strips trailing punctuation from each token; preserves
// the original accented spelling in w.
function tokenizeLxxVerse(text, ntIndex) {
 const out = [];
 const parts = text.split(/(\s+)/); // keep whitespace separators
 for (const p of parts) {
 if (/^\s+$/.test(p)) continue;
 if (!p) continue;
 // Detach trailing punctuation so it doesn't appear in `w`. We keep it
 // by emitting as a separate untagged token so display stays faithful.
 const trail = p.match(/[·;.,;:!?·]+$/);
 const core = trail ? p.slice(0, -trail[0].length) : p;
 if (core) {
 const s = lookup(core, ntIndex);
 out.push(s ? { w: core, s } : { w: core });
 }
 if (trail) {
 out.push({ w: trail[0] });
 }
 }
 return out;
}

async function buildOtTokens(ntIndex) {
 let chapters = 0;
 let tokensTotal = 0;
 let tokensTagged = 0;
 const slugs = (await fs.readdir(ORIG)).filter(
 (s) => !NT_SLUGS.has(s),
 );
 for (const slug of slugs) {
 const dir = path.join(ORIG, slug);
 const stat = await fs.stat(dir).catch(() => null);
 if (!stat?.isDirectory()) continue;
 const files = await fs.readdir(dir);
 for (const f of files) {
 if (!f.endsWith(".json")) continue;
 const full = path.join(dir, f);
 const data = JSON.parse(await fs.readFile(full, "utf8"));
 // Only rewrite if it doesn't already have NT-style tokens AND it's an
 // OT chapter (sourced from Septuagint).
 let changed = false;
 for (const v of data.verses ?? []) {
 if (v.tokens?.length) continue; // already tagged (shouldn't happen for OT)
 const toks = tokenizeLxxVerse(v.text, ntIndex);
 if (toks.length) {
 v.tokens = toks;
 changed = true;
 tokensTotal += toks.length;
 tokensTagged += toks.filter((t) => t.s).length;
 }
 }
 if (changed) {
 await fs.writeFile(full, JSON.stringify(data), "utf8");
 chapters++;
 }
 }
 }
 return { chapters, tokensTotal, tokensTagged };
}

// Give a number to every token written without one that `lookup` now finds;
// a token that had a number is never touched (2.0).
async function fillUntagged(ntIndex) {
 let filled = 0;
 let files = 0;
 const slugs = (await fs.readdir(ORIG)).filter((s) => !NT_SLUGS.has(s));
 for (const slug of slugs) {
 const dir = path.join(ORIG, slug);
 const stat = await fs.stat(dir).catch(() => null);
 if (!stat?.isDirectory()) continue;
 for (const f of await fs.readdir(dir)) {
 if (!f.endsWith(".json")) continue;
 const full = path.join(dir, f);
 const raw = await fs.readFile(full, "utf8");
 const data = JSON.parse(raw);
 let changed = 0;
 for (const v of data.verses ?? []) {
 for (const t of v.tokens ?? []) {
 if (t.s || !/\p{L}/u.test(t.w)) continue;
 const s = lookup(t.w, ntIndex);
 if (s) {
 t.s = s;
 changed++;
 }
 }
 }
 if (changed) {
 await fs.writeFile(full, JSON.stringify(data), "utf8");
 filled += changed;
 files++;
 }
 }
 }
 return { filled, files };
}

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) (async () => {
 console.log("building NT index...");
 const idx = await buildNtIndex();
 console.log(`NT surface forms: ${idx.size}`);
 if (process.argv.includes("--fill")) {
 const { filled, files } = await fillUntagged(idx);
 console.log(`filled ${filled} tokens in ${files} chapters`);
 return;
 }

 console.log("tagging LXX OT...");
 const { chapters, tokensTotal, tokensTagged } = await buildOtTokens(idx);
 const pct = tokensTotal > 0 ? Math.round((tokensTagged / tokensTotal) * 100) : 0;
 console.log(`OT chapters: ${chapters}`);
 console.log(
 `OT tokens: ${tokensTagged}/${tokensTotal} tagged (${pct}%)`,
 );
})();

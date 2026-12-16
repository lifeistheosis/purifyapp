// node scripts/fonts/google-fonts.mjs           fetch the faces below from Google and write them into the project
// node scripts/fonts/google-fonts.mjs --check   say whether the project's copies are the faces below (no network)
//
// The website's and the admin's Google faces, kept in the project. His word, 2026-12-16: "Fix the fonts", after
// Render's build failed twice in two days fetching Lora from Google Fonts (2026-12-15, `442de7cb`; 2026-12-16,
// `abe57df44`): next/font/google asked Google for each face's stylesheet and files on every build, and one failed
// answer stopped the deploy. Now the files are here, and next/font/local sets them with Google's own rules: each part
// of a face (the unicode-range of its script, its weight and style), the fallback each face is measured against while
// it loads (the sizes next/font/google wrote, from Next's own metrics), the same variables and the same files
// preloaded. A build reads them from disk and asks Google for nothing.
//
// For each set below this writes, in its folder: the .woff2 files Google serves, fonts.json (what Google said, and each
// file's sha256), index.ts (a localFont call for each part of each face) and faces.css (the fallback faces, and the
// website's variables). Run it again after a face is added, removed or changed here; --check, which
// lib/fonts/__tests__/googleFonts.test.ts runs, fails while the project's copies are not this list's, or when one of
// them was changed by hand.
import crypto from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const require = createRequire(import.meta.url);
// next/font/google's own steps, so each face is asked for exactly as its call asked (and fails loudly here, not on
// Render, if a newer Next moves them).
const NF = path.join(ROOT, "node_modules/next/dist/compiled/@next/font/dist/google");
const { validateGoogleFontFunctionCall } = require(path.join(NF, "validate-google-font-function-call.js"));
const { getFontAxes } = require(path.join(NF, "get-font-axes.js"));
const { getGoogleFontsUrl } = require(path.join(NF, "get-google-fonts-url.js"));
const { getFallbackFontOverrideMetrics } = require(path.join(NF, "get-fallback-font-override-metrics.js"));
// The browser next/font/google names itself as: Google answers it with .woff2 files.
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36";

// The website's faces, as next/font/google's calls in app/layout.tsx took them until 2026-12-16 (app/layout.tsx
// imports app/fonts/google). `subsets` names the parts that are preloaded; every part of a face gets its rule.
export const SITE = {
  dir: "app/fonts/google",
  faces: [
    { fn: "DM_Sans", options: { variable: "--font-dm-sans", subsets: ["latin", "latin-ext"], display: "swap" } },
    { fn: "DM_Serif_Display", options: { variable: "--font-dm-serif", subsets: ["latin", "latin-ext"], weight: "400", display: "swap" } },
    // A variable font: every weight from 400 to 700 in one file a script.
    { fn: "Lora", options: { variable: "--font-lora", subsets: ["latin", "latin-ext"], display: "swap" } },
    // Beta 2.3 language patch: the faces of the other scripts for the 21-locale UI (latin-ext above covers Turkish,
    // Polish, Hungarian and Romanian diacritics). Every one is preload: false on purpose: a browser fetches a script's
    // files only when a page draws that script (each part's unicode-range), so Latin-script visitors pay nothing; the
    // Android export bundles them all for offline.
    { fn: "Noto_Sans", options: { variable: "--font-noto-sans-x", subsets: ["cyrillic", "cyrillic-ext", "greek"], display: "swap", preload: false } },
    { fn: "Noto_Serif", options: { variable: "--font-noto-serif-x", subsets: ["cyrillic", "cyrillic-ext", "greek"], display: "swap", preload: false } },
    { fn: "Noto_Sans_Arabic", options: { variable: "--font-noto-sans-arabic", subsets: ["arabic"], display: "swap", preload: false } },
    // Naskh (not Nastaliq) for Arabic and Urdu prose: Nastaliq's tall line boxes break the reader layout and its files
    // are several times larger.
    { fn: "Noto_Naskh_Arabic", options: { variable: "--font-noto-naskh", subsets: ["arabic"], display: "swap", preload: false } },
    { fn: "Noto_Sans_Georgian", options: { variable: "--font-noto-sans-georgian", subsets: ["georgian"], display: "swap", preload: false } },
    { fn: "Noto_Serif_Georgian", options: { variable: "--font-noto-serif-georgian", subsets: ["georgian"], display: "swap", preload: false } },
    { fn: "Noto_Sans_Devanagari", options: { variable: "--font-noto-sans-devanagari", subsets: ["devanagari"], display: "swap", preload: false } },
    // Cardo: a serif designed for biblical scholarship, which covers polytonic Greek (U+1F00 to 1FFF) and Hebrew, used
    // only for the interlinear column. Hebrew from 1.9: the Old Testament's Hebrew stands under the Greek in the same
    // face (lib/bible/hebrewText.ts). preload: false since 1.9: preloaded, it was 9 files, 108 KB, on every page of
    // the website and every start of the apps, for a column most readers never open (the optimization audit of
    // 2026-11-10, docs/1.9-build/notes/optimization-fable.md, item 2). Its rules still stand, so its files are fetched
    // the first time Greek or Hebrew is drawn in it, and `swap` shows the fallback face until they arrive.
    { fn: "Cardo", options: { variable: "--font-greek", subsets: ["latin", "greek", "greek-ext", "hebrew"], weight: ["400", "700"], style: ["normal", "italic"], display: "swap", preload: false } },
  ],
};

// The admin's faces (app/admin/layout.tsx imports app/admin/fonts/google), kept apart so only /admin carries them: a
// reader never downloads a face the reader app does not use, and the apps never bundle one, because
// scripts/native-build.mjs stashes the whole app/admin tree. Inter, the SSM board's own face (his word, 2026-12-02:
// its design 1:1), is a variable font, one file a script for every weight the panel sets; Plex Mono, for the figures
// and handles, is not, and the panel sets it at regular and medium only. Noto Emoji is the panel's markers in one ink
// (components/admin/Mark.tsx, the .adm-mark class), preload: false since most admin screens show none.
export const ADMIN = {
  dir: "app/admin/fonts/google",
  faces: [
    { fn: "Inter", name: "sans", options: { subsets: ["latin"], display: "swap" } },
    { fn: "IBM_Plex_Mono", name: "mono", options: { subsets: ["latin"], weight: ["400", "500"], display: "swap" } },
    { fn: "Noto_Emoji", name: "emoji", options: { subsets: ["emoji"], display: "swap", preload: false } },
  ],
};

const SETS = [SITE, ADMIN];
const HEAD = "Written by scripts/fonts/google-fonts.mjs from Google Fonts' own stylesheets: run it again rather than edit this file.";

/** A face's call as next/font/google read it: its family, its stylesheet's address, what it preloads, its fallback. */
export function faceOf(face) {
  const o = validateGoogleFontFunctionCall(face.fn, face.options);
  const url = getGoogleFontsUrl(o.fontFamily, getFontAxes(o.fontFamily, o.weights, o.styles, o.selectedVariableAxes), o.display);
  const metrics = o.adjustFontFallback ? getFallbackFontOverrideMetrics(o.fontFamily) : undefined;
  return { ...face, family: o.fontFamily, url, preload: o.preload, subsets: o.subsets, variable: o.variable, fallbackFonts: o.fallback || [], metrics };
}

/** Each @font-face of a Google stylesheet, with the subset named in the comment above it (as next/font reads it). */
export function partsOf(css) {
  const parts = [];
  let subset = "";
  for (const m of css.split("body {", 1)[0].matchAll(/\/\*\s*(.+?)\s*\*\/|@font-face\s*\{([^}]*)\}/g)) {
    if (m[1] !== undefined) { subset = m[1]; continue; }
    const d = {};
    for (const line of m[2].split(";")) {
      const at = line.indexOf(":");
      if (at > 0) d[line.slice(0, at).trim()] = line.slice(at + 1).trim();
    }
    const url = (/url\(([^)]+)\)/.exec(d.src || "") || [])[1];
    if (!url) throw new Error(`a part of ${d["font-family"]} has no file`);
    parts.push({ subset, url, family: (d["font-family"] || "").replace(/^['"]|['"]$/g, ""), style: d["font-style"] || "normal", weight: d["font-weight"] || "400", display: d["font-display"] || "swap", extra: Object.entries(d).filter(([k]) => !["font-family", "font-style", "font-weight", "font-display", "src"].includes(k)) });
  }
  return parts;
}

const fileOf = (url) => url.replace(/^https:\/\/fonts\.gstatic\.com\/s\//, "").replace(/[^A-Za-z0-9._-]+/g, "-").replace(/(\.woff2)?$/, ".woff2");
const sha = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
const camel = (fn) => fn.toLowerCase().replace(/_([a-z])/g, (m, c) => c.toUpperCase());
const q = (s) => JSON.stringify(s);
const familyList = (f) => [f.family, ...(f.metrics ? [`${f.family} Fallback`] : []), ...f.fallbackFonts].map(q).join(", ");

/** index.ts: a localFont call for each part of each face, as Google's stylesheet sets it. */
export function indexOf(set, manifest) {
  let out = `// ${HEAD}\n// Each part of each face is a localFont call with Google's rules for it: the family's own name, the unicode-range of its\n// script, its weight and style, and preload for the parts its call named; faces.css holds the fallbacks${set === SITE ? " and variables" : ""}.\nimport localFont from "next/font/local";\nimport "./faces.css";\n`;
  for (const f of manifest.faces) {
    out += `\n// ${f.family}: ${f.url}\n`;
    f.parts.forEach((p, i) => {
      const decl = [{ prop: "font-family", value: p.family }, ...p.extra.map(([prop, value]) => ({ prop, value }))];
      out += `export const ${camel(f.fn)}${i} = localFont({ src: [{ path: ${q("./" + p.file)}, weight: ${q(p.weight)}, style: ${q(p.style)} }], display: ${q(p.display)}, preload: ${p.preload}, adjustFontFallback: false, declarations: [${decl.map((d) => `{ prop: ${q(d.prop)}, value: ${q(d.value)} }`).join(", ")}] });\n`;
    });
  }
  if (set === ADMIN) {
    out += "\n/** Each face's family list, as next/font/google's style.fontFamily gave it: the face, then its fallback. */\nexport const ADMIN_FACES = {\n";
    for (const f of manifest.faces) out += `  ${f.name}: ${q(f.list)},\n`;
    out += "} as const;\n";
  }
  return out;
}

/** faces.css: the fallback each face is measured against while it loads, and (for the website) each face's variable. */
export function cssOf(set, manifest) {
  let out = `/* ${HEAD}\n   The fallback each face is measured against while its file loads (the sizes next/font/google wrote, from Next's own\n   metrics)${set === SITE ? ", and each face's variable, as next/font/google set them on <html>" : ""}. */\n`;
  for (const f of manifest.faces) {
    if (!f.metrics) continue;
    const m = f.metrics;
    out += `@font-face { font-family: ${q(f.family + " Fallback")}; src: local(${q(m.fallbackFont)}); ascent-override: ${m.ascentOverride}; descent-override: ${m.descentOverride}; line-gap-override: ${m.lineGapOverride}; size-adjust: ${m.sizeAdjust}; }\n`;
  }
  if (set === SITE) {
    out += ":root {\n";
    for (const f of manifest.faces) out += `  ${f.variable}: ${f.list};\n`;
    out += "}\n";
  }
  return out;
}

async function get(url, as) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { headers: { "user-agent": UA } });
      if (!r.ok) throw new Error(`${r.status} from ${url}`);
      return as === "text" ? await r.text() : Buffer.from(await r.arrayBuffer());
    } catch (e) {
      if (i >= 4) throw e;
      await new Promise((res) => setTimeout(res, 1000 * i));
    }
  }
}

async function fetchSet(set) {
  const dir = path.join(ROOT, set.dir);
  fs.mkdirSync(dir, { recursive: true });
  const manifest = { from: "Google Fonts", fetched: new Date().toISOString().slice(0, 10), faces: [] };
  const keep = new Set();
  for (const face of set.faces) {
    const f = faceOf(face);
    const parts = partsOf(await get(f.url, "text"));
    for (const p of parts) {
      p.file = fileOf(p.url);
      const buf = await get(p.url, "buffer");
      fs.writeFileSync(path.join(dir, p.file), buf);
      p.sha256 = sha(buf);
      p.preload = !!(f.preload && f.subsets.includes(p.subset));
      keep.add(p.file);
    }
    manifest.faces.push({ fn: f.fn, ...(f.name ? { name: f.name } : {}), family: f.family, url: f.url, ...(f.variable ? { variable: f.variable } : {}), list: familyList(f), metrics: f.metrics || null, parts: parts.map(({ subset, url, file, sha256, family, style, weight, display, extra, preload }) => ({ subset, url, file, sha256, family, style, weight, display, extra, preload })) });
    console.log(`${f.family}: ${parts.length} parts`);
  }
  for (const n of fs.readdirSync(dir)) if (n.endsWith(".woff2") && !keep.has(n)) fs.rmSync(path.join(dir, n));
  fs.writeFileSync(path.join(dir, "fonts.json"), JSON.stringify(manifest, null, 1) + "\n");
  fs.writeFileSync(path.join(dir, "index.ts"), indexOf(set, manifest));
  fs.writeFileSync(path.join(dir, "faces.css"), cssOf(set, manifest));
  console.log(`${set.dir}: ${keep.size} files`);
}

/** What is wrong with the project's copies of a set, said in words; none when they are the set above. Reads no network. */
export function problemsOf(set) {
  const dir = path.join(ROOT, set.dir), out = [];
  const read = (n) => { try { return fs.readFileSync(path.join(dir, n)); } catch { return null; } };
  const json = read("fonts.json");
  if (!json) return [`${set.dir}/fonts.json is missing: run node scripts/fonts/google-fonts.mjs`];
  const manifest = JSON.parse(json.toString("utf8"));
  const want = set.faces.map(faceOf);
  if (manifest.faces.map((f) => f.url).join("\n") !== want.map((f) => f.url).join("\n")) out.push(`${set.dir} holds other faces than the list: run node scripts/fonts/google-fonts.mjs`);
  manifest.faces.forEach((f, i) => {
    const w = want[i];
    if (!w) return;
    if (f.list !== familyList(w) || JSON.stringify(f.metrics || null) !== JSON.stringify(w.metrics || null) || (f.variable || null) !== (w.variable || null) || (f.name || null) !== (w.name || null)) out.push(`${f.family}'s variable, name or fallback is not the list's: run the script again`);
    for (const p of f.parts) {
      const buf = read(p.file);
      if (!buf) out.push(`${set.dir}/${p.file} (${f.family}, ${p.subset}) is missing`);
      else if (sha(buf) !== p.sha256) out.push(`${set.dir}/${p.file} (${f.family}, ${p.subset}) is not the file Google served`);
      if (p.preload !== !!(w.preload && w.subsets.includes(p.subset))) out.push(`${f.family} ${p.subset}: preload is not the list's`);
    }
  });
  const named = new Set(manifest.faces.flatMap((f) => f.parts.map((p) => p.file)));
  for (const n of fs.readdirSync(dir)) if (n.endsWith(".woff2") && !named.has(n)) out.push(`${set.dir}/${n} is not one of its faces' files`);
  if ((read("index.ts") || "").toString("utf8") !== indexOf(set, manifest)) out.push(`${set.dir}/index.ts was changed by hand, or is older than fonts.json`);
  if ((read("faces.css") || "").toString("utf8") !== cssOf(set, manifest)) out.push(`${set.dir}/faces.css was changed by hand, or is older than fonts.json`);
  return out;
}

export const problems = () => SETS.flatMap(problemsOf);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--check")) {
    const p = problems();
    for (const x of p) console.log(`- ${x}`);
    console.log(p.length ? `${p.length} problem(s)` : "The project's Google faces are the list's.");
    process.exit(p.length ? 1 : 0);
  }
  for (const set of SETS) await fetchSet(set);
  const p = problems();
  if (p.length) { for (const x of p) console.log(`- ${x}`); process.exit(1); }
}

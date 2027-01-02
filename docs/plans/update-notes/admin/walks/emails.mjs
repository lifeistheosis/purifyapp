// Ven's own emails (N53), looked at the way a mail app draws them.
//
//   EMAIL_GALLERY=<folder> NEXT_PUBLIC_SITE_URL=https://purifyapp.net npx vitest run lib/email/__tests__/emailGallery.test.ts
//   node docs/plans/update-notes/admin/walks/emails.mjs <folder> [pictures' folder]
//
// The first line draws every email to a file; this takes his own six of them. At 320, 360, 390 and 412 wide and at 600, 768,
// 1040 and 1440: nothing runs past the edge, nothing is cut, every link is 44 high, and checkMock passes on Dark, which
// is what every email of Purify's wears (its "mirror" is passed over: these six are written to one person, in English).
// Then three mail apps that draw less: one that counts no widths (`calc`) and
// reads no media query, one that shows no pictures, and one with its letters a third larger; and words as long as a reader can write them. A picture of each is kept
// where a folder is named. Pictures come from public/; nothing is fetched and nothing is sent.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const { chromium } = createRequire(import.meta.url)("playwright");
const { checkMock } = await import(path.join(ROOT, "scripts/mock-check.mjs"));

const [, , from, pics] = process.argv;
if (!from) throw new Error("name the folder the emails were drawn to");
const HIS = { "your-morning-brief": "day", "your-morning-brief-the-week": "week", "your-morning-brief-a-quiet-day": "quiet", "goal-reached": "goal", "a-new-message": "message", "a-store-that-asks-to-open": "store" };
const files = fs.readdirSync(from).flatMap((f) => {
  const name = HIS[f.replace(/^\d+-/, "").replace(/\.html$/, "")];
  return name ? [{ name, html: fs.readFileSync(path.join(from, f), "utf8") }] : [];
});
if (files.length !== 6) throw new Error(`his six emails were looked for, ${files.length} found`);
if (pics) fs.mkdirSync(pics, { recursive: true });

// A phone's mail app has none of DM Sans and Segoe UI, and goes on to Roboto. This machine answers those two names with a
// face of its own, so the letter is given Roboto itself (docs/brand/kit/email/faces).
const FACES = [400, 600, 700]
  .map((w) => `@font-face{font-family:Roboto;font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, `docs/brand/kit/email/faces/roboto-latin-${w}-normal.woff2`)).toString("base64")}) format("woff2")}`)
  .join("");
const worn = (html) => html.replaceAll("'DM Sans','Segoe UI',Roboto", "Roboto").replace("</head>", `<style>${FACES}</style></head>`);

/** The mail apps: what each does to the letter before it is drawn. */
const APPS = [
  { app: "as sent", widths: [320, 360, 390, 412, 600, 768, 1040, 1440], make: (h) => h },
  { app: "no counted widths", widths: [360, 390, 1040], make: (h) => h.replace(/@media[^{]*\{[^}]*\}\s*\}/g, "").replace(/[a-z-]+:calc\([^;"]*\);?/g, "") },
  { app: "no pictures", widths: [390, 1040], make: (h) => h, blind: true },
  // What a reader may write or search for: a word with no end, and a link.
  { app: "endless words", widths: [320, 390, 1040], make: (h) => h.replaceAll("Wonderworker", `W${"onderworker".repeat(7)}`).replaceAll("saint phanourios", "x".repeat(70)).replaceAll("Could you look where it is?", `https://example.com/${"a".repeat(140)}`).replaceAll("All photographs are ours.", `https://example.com/${"b".repeat(140)}`) },
  { app: "larger letters", widths: [360, 412], make: (h) => h.replace(/(font-size|line-height):(\d+)px/g, (m, p, n) => (Number(n) < 9 ? m : `${p}:${Math.round(Number(n) * 1.3)}px`)) },
];

const own = "/opt/pw-browsers/chromium";
const b = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
const TYPES = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg" };
let bad = 0;
try {
  for (const { name, html } of files)
    for (const { app, widths, make, blind } of APPS)
      for (const width of widths) {
        const c = await b.newContext({ viewport: { width, height: 844 }, deviceScaleFactor: 1, isMobile: width < 500, hasTouch: width < 500, colorScheme: "dark" });
        const page = await c.newPage();
        const lost = [];
        await page.route("**/*", (r) => {
          const u = new URL(r.request().url());
          if (!/^https?:$/.test(u.protocol)) return r.continue();
          const file = path.join(ROOT, "public", decodeURIComponent(u.pathname));
          if (blind) return r.abort();
          if (!fs.existsSync(file)) return lost.push(r.request().url()), r.abort();
          return r.fulfill({ body: fs.readFileSync(file), contentType: TYPES[path.extname(file)] ?? "application/octet-stream" });
        });
        await page.setContent(worn(make(html)), { waitUntil: "load" });
        await page.evaluate(() => Promise.all(["400 16px Roboto", "600 16px Roboto"].map((f) => document.fonts.load(f))).then(() => document.fonts.ready));
        const faults = await page.evaluate((asked) => {
          const out = [];
          if (document.documentElement.scrollWidth > asked) out.push(`scrolls sideways: ${document.documentElement.scrollWidth}`);
          for (const e of document.body.querySelectorAll("p,td,a,h1,h2,span,div")) {
            const r = e.getBoundingClientRect();
            const s = getComputedStyle(e);
            if (!r.width || s.display === "none" || s.fontSize === "0px" || !e.innerText?.trim()) continue;
            if (r.right > asked + 0.5 || r.left < -0.5) out.push(`past the edge: ${e.innerText.slice(0, 40)}`);
            if (e.scrollWidth > e.clientWidth + 1 && s.display !== "inline") out.push(`cut by its box: ${e.innerText.slice(0, 40)}`);
          }
          for (const a of document.body.querySelectorAll("a")) {
            const h = a.getBoundingClientRect().height;
            // The one link inside a line is the writer's address: the full button under it is the way to answer.
            if (h < 43.5 && !a.href.startsWith("mailto:")) out.push(`${Math.round(h)} high: ${a.innerText.slice(0, 40)}`);
          }
          return [...new Set(out)];
        }, width);
        const mock = blind ? { failures: [] } : await checkMock(page, "body", { palettes: [["Dark", null, null]] });
        for (const f of mock.failures ?? []) {
          if (f.check === "mirror" || (f.check === "target" && /@/.test(f.what))) continue;
          faults.push(`${f.check}: ${f.what} ${f.detail ?? ""}`);
        }
        for (const u of new Set(lost)) faults.push(`no such picture: ${u}`);
        const columns = await page.evaluate(() => {
          const s = [...document.querySelectorAll("div")].filter((d) => d.style.display === "inline-block" && d.style.verticalAlign === "top");
          return s.length > 1 && Math.abs(s[0].getBoundingClientRect().top - s[1].getBoundingClientRect().top) < 2 ? 2 : 1;
        });
        const tall = await page.evaluate(() => document.documentElement.scrollHeight);
        console.log(`${faults.length ? "FAIL" : "ok  "} ${name.padEnd(8)} ${app.padEnd(18)} ${String(width).padStart(4)} wide, ${columns} column${columns === 1 ? " " : "s"}, ${tall} high`);
        for (const f of faults) console.log(`       ${f}`);
        bad += faults.length;
        if (pics) await page.screenshot({ path: path.join(pics, `${name}-${app.replace(/ /g, "-")}-${width}.png`), fullPage: true });
        await c.close();
      }
} finally {
  await b.close();
}
console.log(bad ? `${bad} to mend` : "nothing to mend");
process.exitCode = bad ? 1 : 0;

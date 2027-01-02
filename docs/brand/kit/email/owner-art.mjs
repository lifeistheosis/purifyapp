// The signs on the rows of Ven's own emails (lib/email/ownerKit.ts): the panel's own sign for each of its pages
// (components/admin/nav-icons.tsx), and the app's for a prayer, a saint and a chapter (components/ui/icons/). Drawn from
// those files, since Gmail shows no SVG; nothing here is made by hand twice.
//
//   node docs/brand/kit/email/owner-art.mjs     writes public/email/row-*.png
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const OUT = path.join(ROOT, "public/email");
const { chromium } = createRequire(import.meta.url)("playwright");

/** Dark's ink and its quiet (lib/email/theme.ts, OWNER_DARK). */
const INK = "#ffffff";
const QUIET = "#a8a8ac";

/** A page of the panel, by its id there. */
const PAGES = ["drop", "eikon-box", "calendar", "orders", "messages", "email", "patch-notes", "community", "content", "shop", "health", "subscriptions", "onboarding"];
/** The panel draws `onboarding` with no sign of its own, as part of Traffic: its people stand for new readers. */
const PANEL_ID = { onboarding: "users" };
const APP = { prayer: "Hands", saint: "HaloedHead", book: "Book" };

/** An SVG's inside, as SVG writes it: React's names for strokes and its bare numbers put back. */
const plain = (body) =>
  body
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/=\{([\d.]+)\}/g, '="$1"')
    .replace(/\b(stroke|fill|clip)([A-Z])/g, (_, a, b) => `${a}-${b.toLowerCase()}`);

const panel = fs.readFileSync(path.join(ROOT, "components/admin/nav-icons.tsx"), "utf8");
function page(id) {
  const key = PANEL_ID[id] ?? id;
  const at = panel.search(new RegExp(`^  (?:"${key}"|${key}): \\(`, "m"));
  const body = at < 0 ? null : panel.slice(at).match(/<svg \{\.\.\.S\}>([\s\S]*?)<\/svg>/)?.[1];
  if (!body) throw new Error(`the panel has no sign for ${id}`);
  return { body: plain(body), box: "0 0 20 20", width: 1.5 };
}
function app(name) {
  const file = fs.readFileSync(path.join(ROOT, "components/ui/icons", `${name}.tsx`), "utf8");
  const [, head, body] = file.match(/<svg([\s\S]*?)>([\s\S]*?)<\/svg>/) ?? [];
  if (!body) throw new Error(`${name} has no drawing`);
  // One weight on every row: the hands are drawn heavier for the app's small bar.
  return { body: plain(body), box: head.match(/viewBox="([^"]+)"/)[1], width: 1.7 };
}
const svg = ({ body, box, width }, color) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="${box}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" style="display:block;color:${color}">${body}</svg>`;

// The browser this machine keeps, as the kit's own check finds it (docs/brand/kit/check.mjs).
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
try {
  const sheet = await browser.newPage({ viewport: { width: 24, height: 24 }, deviceScaleFactor: 3 });
  const draw = async (name, size, mark) => {
    await sheet.setViewportSize({ width: size, height: size });
    await sheet.setContent(`<body style="margin:0;width:${size}px;height:${size}px;background:transparent">${mark}</body>`);
    await sheet.screenshot({ path: path.join(OUT, `row-${name}.png`), omitBackground: true });
  };
  for (const id of PAGES) await draw(id, 22, svg(page(id), INK));
  for (const [as, name] of Object.entries(APP)) await draw(as, 24, svg(app(name), INK));
  await draw("chevron", 16, svg({ ...app("ChevronRight"), width: 2.2 }, QUIET));
  for (const f of fs.readdirSync(OUT).filter((x) => x.startsWith("row-"))) console.log(f, fs.statSync(path.join(OUT, f)).size);
} finally {
  await browser.close();
}

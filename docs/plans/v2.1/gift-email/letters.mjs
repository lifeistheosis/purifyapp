// Runs the app's own TypeScript from a drawing's script: `@/` is the repository, and nothing is written beside it.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

export function appCode(ROOT) {
  const need = createRequire(path.join(ROOT, "package.json"));
  const ts = need("typescript");
  const done = new Map();
  const find = (base) => ["", ".ts", ".tsx", "/index.ts", ".json"].map((e) => base + e).find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
  const run = (file) => {
    if (done.has(file)) return done.get(file).exports;
    const mod = { exports: {} };
    done.set(file, mod);
    if (file.endsWith(".json")) return (mod.exports = JSON.parse(fs.readFileSync(file, "utf8")));
    const code = ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
    const ask = (name) => {
      if (name === "server-only") return {};
      const base = name.startsWith("@/") ? path.join(ROOT, name.slice(2)) : name.startsWith(".") ? path.join(path.dirname(file), name) : null;
      return base ? run(find(base)) : need(name);
    };
    new Function("exports", "require", "module", code)(mod.exports, ask, mod);
    return mod.exports;
  };
  return (file) => run(path.join(ROOT, file));
}

/** The pictures live on the main web: here they come from the folder, and nothing is asked of the network. */
export async function openLetter(browser, ROOT, html, { width, height = 844, scale = 2, scheme = "dark", plain = false }) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, colorScheme: scheme });
  await ctx.route("**/*", (route) => {
    const u = new URL(route.request().url());
    const file = path.join(ROOT, "public", u.pathname);
    if (u.hostname === "letter.test") return route.fulfill({ contentType: "text/html; charset=utf-8", body: html });
    if (/\.(png|jpg)$/.test(u.pathname) && fs.existsSync(file) && !plain) return route.fulfill({ path: file });
    return route.abort();
  });
  const page = await ctx.newPage();
  await page.goto("https://letter.test/");
  const face = (w) => `@font-face{font-family:Roboto;font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, `docs/brand/kit/email/faces/roboto-latin-${w}-normal.woff2`)).toString("base64")}) format("woff2")}`;
  // A phone's own Arabic stands beside Roboto; here it is the app's.
  const arabic = [...fs.readFileSync(path.join(ROOT, "app/fonts/google/index.ts"), "utf8").matchAll(/notoSansArabic\d = localFont\(\{ src: \[\{ path: "\.\/([^"]+)"[^\n]*?unicode-range", value: "(U\+0600[^"]+)"/g)].map(
    ([, file, range]) => `@font-face{font-family:Roboto;font-weight:100 900;unicode-range:${range};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, "app/fonts/google", file)).toString("base64")}) format("woff2")}`,
  );
  if (!arabic.length) throw new Error("the app's Arabic was not found");
  await page.addStyleTag({ content: [...[400, 600, 700].map(face), ...arabic].join("\n") });
  await page.evaluate(() => document.fonts.load("400 16px Roboto").then(() => document.fonts.load("600 16px Roboto")).then(() => document.fonts.load("700 16px Roboto")));
  return { ctx, page };
}

// Opens every link of the footer, of the menus and of the pages that lead to others, on a built website, and compares the
// words of each link with the name of the page it opens (his note 5, 2026-12-23: "pages redirect correctly, pages are
// worded correctly, pages are consistent"). The words alone, in every language, are held by a unit test
// (lib/nav/__tests__/oneName.test.ts); this one goes there: a link that opens nothing, a page that has another name on its
// bar than in its heading's place, a door on a page no menu draws.
//
//   npm run build
//   WALK_NOW=2027-01-01T06:00:00Z NODE_OPTIONS="--import $PWD/scripts/lib/signed-in-stand-in.mjs" npx next start -p 3100
//   node scripts/page-names-walk.mjs http://localhost:3100 [--only en,de]
//
// (The stand-in lets a reader who is nobody onto the pages of an account.) Every service but the website itself is
// answered here, with nothing in it. It exits 1 if a link opens nothing or a page wears another name.

import { readFileSync } from "node:fs";

import { chromium } from "playwright";

import { named } from "./lib/one-name.mjs";

const argv = process.argv.slice(2);
const at = argv.indexOf("--only");
const only = at < 0 ? null : argv.splice(at, 2)[1].split(",");
const BASE = (argv[0] ?? "http://localhost:3100").replace(/\/$/, "");
const LANGUAGES = only ?? ["en", "ar", "bg", "de", "el", "es", "fil", "fr", "hu", "id", "it", "ka", "ne", "pl", "pt", "ro", "ru", "sr", "tr", "uk", "ur"];

const PHONE = {
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36",
};
const DESK = { viewport: { width: 1280, height: 900 } };

/** The doors that are not their page's name, each with its reason, by the page they open. */
const SAID_OTHERWISE = {
  "/account": "its head is the reader's own name, or the way to sign in; the apps call it You, the name of its tab",
  "/bible": "All books: the list of the books, said as on the way back to it from a chapter (his yes of 2026-12-14)",
  "/prayers/today": "Today's prayer, its name on Prayers; on the website it is the top bar's Today",
  "/signin": "Sign in, said by what it is for",
  "/signup": "Create an account, said by what it is for",
  "/shop": "the shop's name is EIKON",
  "/pricing": "said by what it offers",
  "/support/contact": "Write to us",
};
/** Words that say what a tap does, or what a page holds, never its name: by their key, in every language. */
const SAYS_WHAT_IT_DOES = ["common.seeAll", "ui.seeAll", "common.back", "start.liturgy.card.open", "prayers.mine.build", "prayers.mine.youHint"];
/** One thing of many, named by itself on its row: a saint, a chapter, a chant. Its own page's name is its own. */
const ONE_OF_MANY = /^\/(saints|bible|chants|shop|history|reading|plans|councils|topics|heresies|apologetics|theology|prayers|catechism|fathers-on|walkthroughs|discover|community|u|account|settings|start)\/.+/;
/** Pages of the footer and the menus that stand under another's address, and are read all the same. */
const READ_TOO = /^\/(prayers\/(morning|evening|learning|hours|personal)|reading\/books|start\/first-liturgy|account\/[a-z-]+|settings\/[a-z-]+)$/;

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const HOUR = 1830000000;
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const USER = { id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", role: "authenticated", email: "reader@example.com", app_metadata: { provider: "email" }, user_metadata: { name: "Reader" }, created_at: "2026-01-01T00:00:00Z" };
const SESSION = JSON.stringify({ access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: USER.id, exp: HOUR, role: "authenticated", email: USER.email })}.walk`, refresh_token: "walk", token_type: "bearer", expires_in: 31536000, expires_at: HOUR, user: USER });

/** The website's own project, read from its scripts, for the name of the cookie that holds a session. */
async function projectOf() {
  const html = await (await fetch(`${BASE}/signin`)).text();
  for (const src of new Set([...html.matchAll(/\/_next\/static\/[^"' ]+\.js/g)].map((m) => m[0]))) {
    const ref = (await (await fetch(BASE + src)).text()).match(/https:\/\/([a-z0-9]{15,})\.supabase\.co/);
    if (ref) return ref[1];
  }
  throw new Error("no project in the website's scripts: was it built with the public address?");
}
const REF = await projectOf();

/** A page may take the session away (the one that asks for a password does): each page is opened with it there. */
const keepSignedIn = (ctx) => ctx.addCookies([{ name: `sb-${REF}-auth-token`, value: encodeURIComponent(SESSION), url: BASE }]);

async function open(locale, shape, signed) {
  const ctx = await browser.newContext({ ...shape, colorScheme: "dark", serviceWorkers: "block" });
  await ctx.addInitScript(() => {
    localStorage.setItem("purify:onboarded", "99");
    localStorage.setItem("purify:whatsNewSeen", "99");
  });
  const cookies = [];
  if (locale !== "en") cookies.push({ name: "purify_locale", value: locale, url: BASE });
  if (cookies.length) await ctx.addCookies(cookies);
  if (signed) await keepSignedIn(ctx);
  await ctx.route("**/*", (route) => {
    const u = new URL(route.request().url());
    if (u.origin === BASE) return route.continue();
    if (u.pathname.endsWith("/auth/v1/user")) return route.fulfill({ json: USER });
    if (u.hostname.endsWith("supabase.co")) return route.fulfill({ json: [] });
    return route.abort();
  });
  return { ctx, page: await ctx.newPage() };
}

/** Every link of one place, folded parts opened: where it goes, and its lines in order (a step's number is no word). */
const linksOf = (page, where) =>
  page.evaluate((sel) => {
    document.querySelectorAll("details").forEach((d) => (d.open = true));
    return [...document.querySelectorAll(sel)]
      .filter((a) => a.getAttribute("href")?.startsWith("/"))
      .map((a) => {
        const texts = [];
        const walker = document.createTreeWalker(a, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) texts.push(walker.currentNode.textContent.replace(/\s+/g, " ").trim());
        // A card has a small line over its name, or a sentence under it: the name is one of its lines. A picture alone
        // is named by its label.
        const says = texts.filter((x) => x && !/^[\p{N}\p{P}\s]+$/u.test(x));
        if (says.length === 0 && a.getAttribute("aria-label")) says.push(a.getAttribute("aria-label"));
        return { href: a.getAttribute("href").split("#")[0].split("?")[0], says };
      })
      .filter((l) => l.href && l.says.length > 0);
  }, where);

/** Every name a page gives itself: its bar's, its headings', the line over its heading, and its tab's (English alone). */
const namesOf = (page, english) =>
  page.evaluate((en) => {
    const words = (e) => (e?.textContent ?? "").replace(/\s+/g, " ").trim();
    const main = document.querySelector("main") ?? document.body;
    const h1 = [...document.querySelectorAll("h1")];
    const over = h1.map((h) => words(h.previousElementSibling)).filter((w) => w && w.length < 60);
    const out = [words(document.querySelector("[data-topbar-title]")), ...h1.map(words), ...over, words(main.querySelector("h2"))];
    if (en) out.push(document.title.replace(/ \| Purify$/, ""));
    return out.filter(Boolean);
  }, english);

let failed = 0;
for (const locale of LANGUAGES) {
  const words = JSON.parse(readFileSync(new URL(`../lib/i18n/messages/${locale}.json`, import.meta.url), "utf8"));
  const does = new Set(SAYS_WHAT_IT_DOES.map((k) => words[k]));
  /** @type {{ where: string, href: string, says: string[] }[]} */
  const links = [];
  for (const [shape, signed, places] of [
    [PHONE, false, [["the footer", "/about", "footer a"], ["Discover", "/discover", "main a"], ["Theology", "/theology", "main a"], ["Prayers", "/prayers", "main a"], ["Support Purify", "/support", "main a"], ["Settings", "/settings", "main a"]]],
    [DESK, true, [["the footer", "/about", "footer a"], ["the top bar", "/bible", "header a"], ["the account", "/account", "main a"], ["Settings", "/settings", "main a"]]],
  ]) {
    const { ctx, page } = await open(locale, shape, signed);
    for (const [where, path, sel] of places) {
      await page.goto(BASE + path, { waitUntil: "load" });
      await page.waitForTimeout(900);
      for (const l of await linksOf(page, sel)) links.push({ where: `${where}${signed ? ", signed in" : ""}`, ...l });
    }
    if (shape === PHONE) {
      await page.goto(`${BASE}/bible`, { waitUntil: "load" });
      await page.waitForTimeout(900);
      await page.locator('button[aria-haspopup="dialog"]').last().tap();
      await page.waitForTimeout(600);
      for (const l of await linksOf(page, '[role="dialog"] a')) links.push({ where: "the menu", ...l });
    }
    await ctx.close();
  }

  const { ctx, page } = await open(locale, PHONE, true);
  const wrong = [];
  let opened = 0;
  for (const href of new Set(links.map((l) => l.href))) {
    // The way out is not walked: it would sign the reader out of the pages that follow.
    if (href === "/" || href === "/signout" || (ONE_OF_MANY.test(href) && !READ_TOO.test(href))) continue;
    await keepSignedIn(ctx);
    const res = await page.goto(BASE + href, { waitUntil: "load" }).catch(() => null);
    if (!res || res.status() >= 400) {
      wrong.push(`${href} answers ${res?.status() ?? "nothing"} (from ${links.find((l) => l.href === href).where})`);
      continue;
    }
    opened += 1;
    if (SAID_OTHERWISE[href]) continue;
    await page.waitForTimeout(300);
    const names = await namesOf(page, locale === "en");
    for (const l of new Map(links.filter((x) => x.href === href && !does.has(x.says[0])).map((x) => [x.says[0], x])).values()) {
      if (!l.says.some((s) => names.some((n) => named(s, n, locale)))) wrong.push(`${l.where} says "${l.says[0]}" and ${href} says ${names.slice(0, 3).map((n) => `"${n.slice(0, 60)}"`).join(", ")}`);
    }
  }
  await ctx.close();
  failed += wrong.length;
  console.log(`${wrong.length ? "✗" : "✓"} ${locale}: ${links.length} links, ${opened} pages opened`);
  for (const w of wrong) console.log(`    ${w}`);
}
await browser.close();
console.log(failed ? `\n${failed} to put right` : "\nevery link opens a page that wears its name");
process.exit(failed ? 1 : 0);

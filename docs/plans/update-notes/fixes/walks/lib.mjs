// What the walks of the fixes share: an export opened as Ven's phone (lib.mjs of gate-122), his own reader made up, and a page switch stopped at a moment.
process.env.APP_TREE ??= "/home/user/app-old"; process.env.APP_OUT ??= "/home/user/exports/old";
export * from "/home/user/122/lib.mjs"; import { his } from "/home/user/122/lib.mjs"; import { sessionOf } from "/home/user/checks/app.mjs";
export const TAG = process.env.TAG ?? "old"; export const FX = "/home/user/fx/pics";
const cos = { bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, decoration: "laurel", effect: null, nameColor: null, bannerMotion: null };
export const mine = (over = {}) => ({ profile: { handle: "anastasia", name: "Anastasia", avatar: null, status: "Glory to God for all things", bio: null, cosmetics: { ...cos, ...over }, saved: { ...cos, ...over }, badges: [], allBadges: [], hiddenBadges: [], socialLinks: [], patronSaint: null, tier: "plus", clergy: null, subscribed: true, settings: {}, handleChangedAt: null, nextNameDay: null, clergyRequest: null, links: [] } });
/** As `his`, signed in, its card answered. */
export const reader = (b, path, o = {}) => his(b, path, { reader: "plus", reduce: false, ...o, answers: { "/api/profile/me": mine(o.cosmetics), ...(o.answers ?? {}) } });
/** Runs `act`, which starts a page switch, and stops every picture's movement at each of `at` (ms), a still of each. */
export async function stills(a, act, at, name) {
  const { page } = a;
  await page.evaluate(() => { const s = document.startViewTransition.bind(document); document.startViewTransition = (...x) => { const t = s(...x); window.__vt = t; t.ready.then(() => { window.__all = document.getAnimations().filter((q) => q.effect?.pseudoElement?.startsWith("::view-transition")); window.__all.forEach((q) => q.pause()); window.__ready = true; }, (e) => { window.__ready = String(e); }); return t; }; });
  await act(); await page.waitForFunction(() => window.__ready, null, { timeout: 8000 });
  const files = [];
  for (const t of at) { await page.evaluate((t) => { window.__all.forEach((q) => { q.currentTime = t; }); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, t); const f = `${FX}/${name}-${String(t).padStart(3, "0")}.png`; await page.screenshot({ path: f, scale: "css" }); files.push([`${name} ${t}`, f]); }
  await page.evaluate(() => { window.__all.forEach((q) => q.play()); }); return files;
}

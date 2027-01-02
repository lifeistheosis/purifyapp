// A reader's finger on the app's own export, at his phone's size, for the walks of Community's pages (feed/checks/walk.mjs,
// pray/checks/walk.mjs). The made-up people keep what is done to them (`live`: { answers, log, at }), and nothing is sent anywhere.
//   WORN=1/3 : each picture a walk would take is held to the design's own checker instead, with pixels, in that third of the 22 looks.
import { launch, openApp, sleep, PICS, TREE } from "../../system/checks/lib.mjs";

const { checkMock, EVERY } = process.env.WORN ? await import(`${TREE}/scripts/mock-check.mjs`) : {};
const [part = 1, parts = 1] = (process.env.WORN ?? "").split("/").map(Number);
const LOOKS = EVERY?.filter((_, i) => i < 2 || i % parts === part - 1);

const lines = [];
let bad = 0;
let browser;
/** One thing held or not. */
export const say = (n, ok, what, more = "") => {
  if (!ok) bad++;
  lines.push(`${ok ? "ok  " : "FAIL"} ${n}: ${what}${more ? ` (${more})` : ""}`);
};

/** A page of the app, and what a reader can do on it. `live` answers for the server; `o` is openApp's own. */
export async function open(to, live, o = {}) {
  const a = await openApp(browser, to, { time: "09:20", scale: 1, wait: 2600, ...o, answers: { ...live.answers, ...o.answers } });
  const { page, cdp } = a;
  // The day is held still by the check; its seconds go on from here.
  const run = () => page.evaluate(() => { const t = Date.now(), from = performance.now(); Date.now = () => t + performance.now() - from; });
  await run();
  /** Where something is that can be seen: the first, the one of that number, or the one that says so. */
  const at = (q, arg) => page.evaluate(([q, arg]) => {
    const seen = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden";
    const all = [...document.querySelectorAll(q)].filter(seen);
    const e = arg === undefined ? all[0] : typeof arg === "number" ? all[arg] : all.find((e) => (e.getAttribute("aria-label") ?? "").trim() === arg || (e.textContent ?? "").replace(/\s+/g, " ").trim() === arg);
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, top: r.top, bottom: r.bottom, left: r.left, w: r.width, h: r.height };
  }, [q, arg]);
  const touch = (type, p) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [{ x: p.x, y: p.y }] : [] });
  const tapAt = async (p) => { await touch("touchStart", p); await sleep(45); await touch("touchEnd"); };
  const tap = async (q, arg, wait = 700) => {
    const p = await at(q, arg);
    if (!p) throw new Error(`nothing is ${q}${arg === undefined ? "" : ` "${arg}"`}`);
    await tapAt(p);
    await sleep(wait);
    return p;
  };
  /** Brought to the middle first, as a reader scrolls to what they press. */
  const reach = async (q, arg, wait = 700) => {
    await page.evaluate(([q, arg]) => {
      const all = [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length);
      (arg === undefined ? all[0] : typeof arg === "number" ? all[arg] : all.find((e) => (e.textContent ?? "").replace(/\s+/g, " ").trim() === arg))?.scrollIntoView({ block: "center", behavior: "instant" });
    }, [q, arg]);
    await sleep(350);
    return tap(q, arg, wait);
  };
  /** A finger drawn up by `dy` pixels, as a thumb does it. */
  const drag = async (dy, ms = 260) => {
    const x = 217, y0 = dy > 0 ? 700 : 300, n = 14;
    await touch("touchStart", { x, y: y0 });
    for (let i = 1; i <= n; i++) { await touch("touchMove", { x, y: y0 - (dy * i) / n }); await sleep(ms / n); }
    await touch("touchEnd");
    await sleep(700);
  };
  const text = (q) => page.evaluate((q) => { const e = [...document.querySelectorAll(q)].find((e) => e.getClientRects().length); return e ? (e.innerText ?? e.textContent ?? "").replace(/\s+/g, " ").trim() : null; }, q);
  const all = (q) => page.evaluate((q) => [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length).map((e) => (e.innerText ?? "").replace(/\s+/g, " ").trim()), q);
  const path = () => page.evaluate(() => location.pathname + location.search + location.hash);
  const bars = () => page.evaluate(() => document.body.getAttribute("data-bars-away"));
  /** `again`: the checker turns the page round, and an open menu closes by itself then; this opens it once more. `small`: what is placed by
   *  measuring the button it opened from, which in Arabic is measured there (the gate's walk, section 49). */
  const pic = async (n, { again, small = false } = {}) => {
    if (!LOOKS) return page.screenshot({ path: `${PICS}/w-${n}.png` });
    const { failures, unmeasured } = await checkMock(page, "body", { palettes: LOOKS, pixels: true });
    for (const f of failures.filter((f) => f.check !== "mirror" || !small)) say("worn", false, `${n}, ${f.palette}: ${f.check}`, `${f.what}: ${f.detail}`);
    if (unmeasured.length && !small) say("worn", false, `${n}: not measured`, unmeasured.slice(0, 3).join("; "));
    await again?.();
  };
  return { ...a, live, run, at, tap, tapAt, reach, drag, text, all, path, bars, pic };
}

/** An iPhone's keyboard, which lies over the page: `before` for open(), and then window.__keys(336). */
export const iphoneKeys = (ctx) => ctx.addInitScript(() => {
  const v = new EventTarget();
  Object.assign(v, { width: 434, height: 964, offsetTop: 0, offsetLeft: 0, pageTop: 0, pageLeft: 0, scale: 1 });
  Object.defineProperty(window, "visualViewport", { value: v, configurable: true });
  window.__keys = (h) => { v.height = 964 - h; v.dispatchEvent(new Event("resize")); };
});

/** An Android's own Back: `before` for open(), and then window.__back(), which says how many of the app's listeners heard it. As the
 *  shell sends it (Capacitor's App plugin); where nobody listens, the web view steps back itself. */
export const androidBack = (ctx) => ctx.addInitScript(() => {
  if (window.__back) return;
  const subs = [];
  const has = (o) => {
    o.PluginHeaders = [...(o.PluginHeaders ?? []), { name: "App", methods: [{ name: "addListener" }, ...["removeListener", "getInfo", "getState", "getLaunchUrl", "exitApp"].map((name) => ({ name, rtype: "promise" }))] }];
    const call = o.nativeCallback, ask = o.nativePromise;
    o.nativeCallback = function (p, m, x, cb) { if (p !== "App") return call?.apply(this, arguments); subs.push({ id: `cb${subs.length}`, ev: x?.eventName, cb, live: true }); return subs.at(-1).id; };
    o.nativePromise = async function (p, m, x) {
      if (p !== "App") { if (ask) return ask.apply(this, arguments); throw new Error("plugin is not implemented"); }
      if (m === "removeListener") { const s = subs.find((q) => q.id === x?.callbackId); if (s) s.live = false; }
      return m === "getState" ? { isActive: true } : m === "getInfo" ? { version: "2.1", build: "1" } : undefined;
    };
    return o;
  };
  window.Capacitor = has(window.Capacitor ?? {});
  window.__back = () => { const heard = subs.filter((s) => s.live && s.ev === "backButton"); heard.forEach((s) => s.cb({ canGoBack: navigation.canGoBack })); if (!heard.length && navigation.canGoBack) history.back(); return heard.length; };
});

/** Does the parts, four at once, and says what it found. Each gives back the page it ended on. */
export async function walk(PARTS, only = process.argv[2]?.split(",")) {
  browser = await launch();
  const queue = Object.keys(PARTS).filter((n) => !only || only.includes(n));
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const n = queue.shift();
      let w;
      try {
        w = await PARTS[n](n);
        const errs = w.said.filter((s) => !/ERR_|Failed to load|404|net::|plugin is not implemented/.test(s));
        say(n, errs.length === 0, "nothing thrown", errs.slice(0, 2).join(" | "));
      } catch (e) {
        say(n, false, "the walk stopped", String(e.message ?? e).split("\n")[0]);
      } finally {
        await w?.ctx.close().catch(() => {});
      }
    }
  }));
  await browser.close();
  console.log(lines.join("\n"));
  console.log(bad ? `${bad} to look at` : "all of it holds");
  process.exitCode = bad ? 1 : 0;
}

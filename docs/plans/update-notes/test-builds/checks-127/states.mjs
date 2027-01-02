// The new pages of Android 127, each in every state a thumb can bring it to. do: what is pressed to get there.
import fs from "node:fs"; import * as L from "../lib.mjs";
export const FLOR = fs.readFileSync("/home/user/chk/n7/flor.json", "utf8"); const tap = (re, o = {}) => async (a) => { const r = await a.tap(re, { wait: 1100, ...o }); if (!r) throw new Error(`no ${re}`); };
const into = (sel) => async (a) => { const m = await a.page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => x.checkVisibility?.({ visibilityProperty: true }) !== false && x.getBoundingClientRect().height > 2); if (!e) return null; e.scrollIntoView({ block: "center", behavior: "instant" }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel); if (!m) throw new Error(`no ${sel}`); await L.sleep(250); await a.t.down(m.x, m.y); await L.sleep(60); await a.t.up(0); await L.sleep(1100); };
const type = (w) => async (a) => { await a.page.keyboard.type(w, { delay: 40 }); await L.sleep(900); };
const flor = { store: { "purify:florilegia": FLOR }, reader: "plus" };
export const STATES = {
  prayers: { at: "/prayers/" }, lord: { at: "/prayers/lords-prayer/" },
  chants: { at: "/chants/" }, "chants-lang": { at: "/chants/", do: [into("button[aria-haspopup], .ch-langs button, button[aria-expanded]")] },
  library: { at: "/reading/" }, "library-find": { at: "/reading/", do: [into("main input, input[type=search]"), type("mercy")] }, "library-all": { at: "/reading/", do: [tap("^See all")] }, themes: { at: "/reading/themes/" }, traditions: { at: "/reading/traditions/" },
  picker: { at: "/bible/hebrews/11/", do: [tap("^Pick a chapter|^.*\\b11$", { sel: "[aria-haspopup], button" })] }, "picker-find": { at: "/bible/hebrews/11/", do: [into("button[aria-label*='11'], [data-book-picker], h1 button"), into(".bp-find input"), type("john 3")] }, "picker-versions": { at: "/bible/hebrews/11/", do: [into("button[aria-label*='11'], [data-book-picker], h1 button"), into("[data-books-version]")] },
  flor: { at: "/florilegium/", ...flor }, "flor-none": { at: "/florilegium/", reader: "plus" }, "flor-new": { at: "/florilegium/", ...flor, do: [into("[data-florilegium-begin]")] }, gathering: { at: "/florilegium/gathering/?g=g-mercy", ...flor }, "gathering-more": { at: "/florilegium/gathering/?g=g-mercy", ...flor, do: [into("[data-gathering-more]")] },
  profile: { at: "/account/profile/", reader: "catherine" }, edit: { at: "/account/profile/edit/", reader: "catherine" },
};

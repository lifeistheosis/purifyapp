// The ruler: every space of a front page, measured as the eye sees it, against one scale.
//
//   node docs/plans/v2.1/suggestions/notes/15-front-page/kept/ruler.mjs <port> [design ...]      all four, or the ones named
//
// A thing with an edge of its own (a picture, a button, a card) is measured to that edge. A line of type is measured
// to its letters: from the top of the capitals to the line they stand on. Each space between two neighbours, down a
// column or along a row, and each space inside a card, must be one of SCALE, in the site's own rem (17px).
// Every section that is not centred must begin on the top bar's own edge.
// Left out: the site's bar and foot, which are not this drawing's; what is inside a drawn phone or a button; and a
// space that is whatever room is left (pushed to an end, or centred beside something taller).
import { createRequire } from "node:module";

import { open } from "../../shoot.mjs";

const require = createRequire(new URL("../../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const SCALE = [0.5, 1, 1.5, 2, 3, 4, 6];
const [port, ...named] = process.argv.slice(2);
const designs = named.length ? named : ["a", "b", "c", "d"];
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });

async function measure(design, kind) {
  const { ctx, page } = await open(browser, port, { kind, path: `/?front=${design}`, day: "2027-01-25", time: "09:20" }, { deviceScaleFactor: 1 });
  const found = await page.evaluate(() => {
    const canvas = document.createElement("canvas").getContext("2d");
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const whole = (el) => el.hasAttribute("data-mock-allow") || el.getAttribute("role") === "img" || el.tagName === "BUTTON" || (el.tagName === "A" && edged(el));
    const seen = (el) => {
      const s = getComputedStyle(el);
      return s.display !== "none" && s.visibility !== "hidden" && !["absolute", "fixed"].includes(s.position) && !el.classList.contains("sr-only") && el.getClientRects().length > 0;
    };
    const edged = (el) => {
      const s = getComputedStyle(el);
      return ["IMG", "SVG", "svg", "VIDEO"].includes(el.tagName) || s.backgroundColor !== "rgba(0, 0, 0, 0)" || (parseFloat(s.borderTopWidth) > 0 && parseFloat(s.borderBottomWidth) > 0);
    };
    const join = (a, b) => (!a ? b : !b ? a : { l: Math.min(a.l, b.l), t: Math.min(a.t, b.t), r: Math.max(a.r, b.r), b: Math.max(a.b, b.b) });
    const letters = (node) => {
      const s = getComputedStyle(node.parentElement);
      canvas.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const m = canvas.measureText("H");
      const range = document.createRange();
      range.selectNodeContents(node);
      let box = null;
      for (const r of range.getClientRects()) {
        if (r.width < 1) continue;
        const line = r.top + (r.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
        box = join(box, { l: r.left, r: r.right, t: line - m.actualBoundingBoxAscent, b: line });
      }
      return box;
    };
    /** The box the eye sees. */
    const eye = (el) => {
      if (!seen(el)) return null;
      const r = el.getBoundingClientRect();
      if (edged(el) || whole(el)) return { l: r.left, t: r.top, r: r.right, b: r.bottom };
      let box = null;
      for (const n of el.childNodes) box = join(box, n.nodeType === 3 && n.data.trim() ? letters(n) : n.nodeType === 1 ? eye(n) : null);
      // A line drawn on one side only is an edge on that side.
      const s = getComputedStyle(el);
      if (box && parseFloat(s.borderTopWidth) > 0) box = { ...box, t: r.top };
      if (box && parseFloat(s.borderBottomWidth) > 0) box = { ...box, b: r.bottom };
      return box;
    };
    const say = (el) => {
      const words = (el.innerText || el.getAttribute("alt") || el.querySelector("img")?.alt || el.tagName.toLowerCase()).replace(/\s+/g, " ").trim();
      return words.length > 30 ? `${words.slice(0, 29)}…` : words;
    };
    const spaces = [];
    const walk = (el, section) => {
      if (!seen(el) || whole(el) || el.tagName === "svg") return;
      const s = getComputedStyle(el);
      const kids = [...el.children].filter((k) => seen(k) && !["inline", "contents"].includes(getComputedStyle(k).display)).map((k) => ({ k, box: eye(k), s: getComputedStyle(k) })).filter((k) => k.box);
      const free = s.justifyContent === "space-between";
      // Inside a card, or from a drawn line to what stands under it.
      const r = el.getBoundingClientRect();
      const inner = kids.map((k) => k.box).reduce(join, null);
      if (inner && el !== section && el.tagName !== "UL") {
        const line = (side) => parseFloat(s[`border${side}Width`]) > 0;
        if (line("Top")) spaces.push({ section, way: "inside, over", from: "its edge", to: say(el), gap: inner.t - r.top - parseFloat(s.borderTopWidth) });
        if (line("Bottom")) spaces.push({ section, way: "inside, under", from: say(el), to: "its edge", gap: r.bottom - parseFloat(s.borderBottomWidth) - inner.b });
        if (line("Left")) spaces.push({ section, way: "inside, beside", from: "its edge", to: say(el), gap: inner.l - r.left - parseFloat(s.borderLeftWidth) });
      }
      for (let i = 1; i < kids.length; i++) {
        // The nearest one above in the same column, else the nearest before in the same row.
        const me = kids[i];
        const above = kids.slice(0, i).filter((o) => o.box.b <= me.box.t + 0.5 && o.box.l < me.box.r && o.box.r > me.box.l).sort((x, y) => y.box.b - x.box.b)[0];
        const beside = kids.filter((o) => o !== me && o.box.r <= me.box.l + 0.5 && o.box.t < me.box.b && o.box.b > me.box.t).sort((x, y) => y.box.r - x.box.r)[0];
        if (above) {
          const over = kids.filter((o) => o !== me && o !== above && o.box.t >= above.box.b - 0.5 && o.box.b <= me.box.t + 0.5 && o.box.l < me.box.r && o.box.r > me.box.l);
          const left = free && s.flexDirection === "column";
          const foot = me.s.alignSelf.endsWith("end") || me.k.classList.contains("mt-auto");
          if (!over.length) spaces.push({ section, way: "down", from: say(above.k), to: say(me.k), gap: me.box.t - above.box.b, free: left || foot });
        }
        if (beside) {
          // Two blocks of a grid or a row part at their boxes, not at the end of a ragged line.
          const a = beside.k.getBoundingClientRect(), b = me.k.getBoundingClientRect();
          const ends = !edged(beside.k) && a.right > beside.box.r + 0.5 ? a.right : beside.box.r;
          const starts = !edged(me.k) && b.left < me.box.l - 0.5 ? b.left : me.box.l;
          spaces.push({ section, way: "along", from: say(beside.k), to: say(me.k), gap: starts - ends, free: free && s.flexDirection !== "column" });
        }
      }
      for (const { k } of kids) walk(k, section);
    };
    const margins = [];
    const edge = [...document.querySelectorAll("header a")].find(seen).getBoundingClientRect().left;
    for (const section of document.querySelectorAll("main section")) {
      if (!seen(section)) continue;
      const name = say(section.querySelector("h1, h2") ?? section);
      const box = [...section.children].map(eye).filter(Boolean).reduce(join, null);
      if (!box) continue;
      const r = section.getBoundingClientRect();
      const first = section.querySelector("h1, h2");
      margins.push({ section: name, centred: getComputedStyle(first ?? section).textAlign === "center" || !first, left: box.l, over: box.t - r.top, under: r.bottom - box.b });
      walk(section, name);
    }
    return { rem, edge, spaces, margins };
  });
  await ctx.close();
  return { design, kind, ...found };
}

const all = await Promise.all(designs.flatMap((d) => [measure(d, "desk"), measure(d, "phone")]));
await browser.close();
let bad = 0;
for (const one of all) {
  const step = (gap) => SCALE.find((s) => Math.abs(s * one.rem - gap) <= 1);
  const on = (gap) => gap < 1 || step(gap) !== undefined;
  const off = one.spaces.filter((s) => !s.free && !on(s.gap));
  bad += off.length;
  const count = {};
  for (const s of one.spaces) if (!s.free && s.gap >= 1 && on(s.gap)) count[step(s.gap)] = (count[step(s.gap)] ?? 0) + 1;
  console.log(`\n${one.design.toUpperCase()} on a ${one.kind === "desk" ? "computer" : "phone"}: ${one.spaces.filter((s) => !s.free).length} spaces, ${off.length} off the scale   ${Object.entries(count).map(([k, v]) => `${k} rem: ${v}`).join(", ")}`);
  for (const line of new Set(off.map((s) => `   off  ${s.gap.toFixed(1)}  ${s.way}  "${s.from}" > "${s.to}"   (${s.section})`))) console.log(line);
  if (process.env.ALL) for (const s of one.spaces) console.log(`        ${s.gap.toFixed(1)}${s.free ? " free" : ""}  ${s.way}  "${s.from}" > "${s.to}"`);
  const astray = one.margins.filter((m) => !m.centred && Math.abs(m.left - one.edge) > 0.6);
  bad += astray.length;
  console.log(`   the bar's edge is ${one.edge.toFixed(0)}: ${astray.length ? astray.map((m) => `"${m.section}" begins at ${m.left.toFixed(1)}`).join(", ") : "every section begins on it"}`);
  if (process.env.ALL) for (const m of one.margins) console.log(`        "${m.section}": ${(m.over / one.rem).toFixed(1)} rem over, ${(m.under / one.rem).toFixed(1)} rem under`);
}
console.log(bad ? `\n${bad} off` : "\nevery space is on the scale, and every section begins on one edge");
process.exitCode = bad ? 1 : 0;

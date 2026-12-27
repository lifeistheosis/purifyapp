// The ruler: every space of the front page's first screen, measured as the eye sees it, against the shop's one scale.
//
//   node docs/plans/v2.1/suggestions/notes/15-front-page/ruler.mjs <port> [<day> ...]
//
// The scale is 8, 12, 16, 24, 40, 64 (his yes to it for the shop, 2026-12-26), in the site's own unit: its page is set
// at 17 to the 16. A thing with an edge (the picture, a button, a face) is measured to its edge; a line of type from
// the top of its capitals to the line it stands on. Everything begins on the top bar's own edge. Beside the church the
// line and its button are not measured from the bar: their middle is the church's own, from its cross to its foot. On a
// phone and a tablet the church itself stands in the middle.
import { createRequire } from "node:module";

import { open } from "../shoot.mjs";

const { chromium } = createRequire(new URL("../../../../../../package.json", import.meta.url))("playwright");
const SCALE = [8, 12, 16, 24, 40, 64];
const [port, ...asked] = process.argv.slice(2);
const days = asked.length ? asked : ["2027-01-18"];
const SIZES = [[360, 640], [390, 844], [412, 915], [768, 1024], [1024, 768], [1366, 650], [1440, 900], [1920, 1080]];
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });

async function measure(day, [width, height]) {
  const kind = width < 600 ? "phone" : "desk";
  const { ctx, page } = await open(browser, port, { kind, path: "/", day, time: "09:20" }, { viewport: { width, height }, deviceScaleFactor: 1 });
  const found = await page.evaluate(() => {
    const canvas = document.createElement("canvas").getContext("2d");
    const seen = (el) => el && getComputedStyle(el).display !== "none" && el.getClientRects().length > 0;
    /** The letters of a line: its capitals' top, the line they stand on, and its two ends. */
    const type = (el) => {
      const s = getComputedStyle(el);
      canvas.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const m = canvas.measureText("H");
      const range = document.createRange();
      range.selectNodeContents(el);
      const lines = [...range.getClientRects()].filter((r) => r.width > 1);
      const foot = (r) => r.top + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
      // DM Sans draws its capitals 0.7 of its size (the canvas would give the same in whole pixels, up to one too many).
      return { t: Math.min(...lines.map(foot)) - 0.7 * parseFloat(s.fontSize), b: Math.max(...lines.map(foot)), l: Math.min(...lines.map((r) => r.left)), r: el.getBoundingClientRect().right, lines };
    };
    const box = (el) => { const r = el.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right }; };
    const beside = matchMedia("(min-width: 1024px)").matches;
    const bar = [...document.querySelectorAll("header")].find(seen);
    const edge = [...bar.querySelectorAll("a")].find(seen).getBoundingClientRect().left;
    const picture = box(document.querySelector(".mist-hero-picture"));
    const stage = box(document.querySelector(".mist-hero-stage"));
    const title = type(document.querySelector("#front-title"));
    const button = box([...document.querySelectorAll(".mist-hero-words a")].find(seen));
    const row = [...document.querySelectorAll("[data-front-day]")].find(seen);
    const [saint, ...rest] = row.querySelectorAll("a");
    const face = saint.querySelector("span.rounded-full");
    const [date, name] = [...saint.querySelectorAll("span")].filter((s) => s.children.length === 0 && s.textContent.trim()).map(type);
    const kinds = [...new Set(rest.map((a) => a.parentElement.parentElement))].map((pair) => ({ box: box(pair), label: type(pair.firstElementChild), line: type(pair.querySelector("a > span")) }));
    const first = face ? box(face) : date;
    const under = Math.max(face ? box(face).b : 0, name?.b ?? date.b);
    // The church in the picture, in this window's pixels: its cross at 271 of his picture, its foot at 1497.
    const art = document.querySelector(".mist-hero-art");
    const a = art.getBoundingClientRect();
    const px = a.height / 1912;
    const church = { t: a.top + (271 + 56) * px, b: a.top + (1497 + 56) * px, middle: a.left + Number(getComputedStyle(art).getPropertyValue("--before")) * px };
    const spaces = [
      ["the bar to the cross", church.t - box(bar).b],
      !beside && ["the picture to the title", title.t - picture.b],
      ["the title to the button", button.t - title.b],
      beside ? ["the picture to the day", first.t - stage.b] : ["the button to the day", first.t - button.b],
      name && ["the date to the name", name.t - date.b],
      face && ["the face to its words", date.l - box(face).r],
      ...kinds.flatMap((k, i) => [
        [`reading ${i + 1}: its kind to its place`, k.line.t - k.label.b],
        !beside && k.box.t < kinds[0].box.t + 2 && [`the saint to reading ${i + 1}`, k.label.t - under],
        i > 0 && Math.abs(k.label.t - kinds[i - 1].label.t) < 1 && [`reading ${i} to reading ${i + 1}`, k.box.l - kinds[i - 1].box.r],
      ]),
      beside && kinds[0] && ["the saint to the readings", kinds[0].box.l - box(saint).r],
    ].filter(Boolean);
    const level = beside && kinds[0] ? [["the date and the kinds stand on one line", kinds.map((k) => k.label.b - date.b)], ["the name and the places stand on one line", kinds.map((k) => k.line.lines[0].bottom - (name ? name.lines[0].bottom : k.line.lines[0].bottom))]] : [];
    level.push(beside ? ["the words' middle is the church's", [(title.t + button.b) / 2 - (church.t + church.b) / 2]] : ["the church stands in the middle", [church.middle - innerWidth / 2]]);
    const lefts = { title: title.l, button: button.l, day: first.l, ...(beside || !kinds[0] ? {} : { readings: kinds[0].label.l }) };
    return { unit: parseFloat(getComputedStyle(document.documentElement).fontSize) / 16, edge, spaces, level, lefts };
  });
  await ctx.close();
  return found;
}

let bad = 0;
for (const day of days) {
  const all = await Promise.all(SIZES.map((s) => measure(day, s)));
  for (const [i, one] of all.entries()) {
    const step = (gap) => SCALE.find((s) => Math.abs(s * one.unit - gap) <= 1);
    const off = one.spaces.filter(([, gap]) => step(gap) === undefined);
    const crooked = one.level.filter(([, by]) => by.some((n) => Math.abs(n) > 0.7));
    // A letter's own side bearing is a pixel or two at the title's size, never at a line's.
    const astray = Object.entries(one.lefts).filter(([what, x]) => Math.abs(x - one.edge) > (what === "title" ? 3 : 1));
    bad += off.length + crooked.length + astray.length;
    console.log(`${day}  ${SIZES[i].join(" by ")}: ${one.spaces.length} spaces, ${off.length} off   ${one.spaces.map(([, g]) => step(g) ?? g.toFixed(1)).join(" ")}   begins at ${one.edge.toFixed(0)}${astray.length ? `, but ${astray.map(([w, x]) => `${w} at ${x.toFixed(1)}`).join(", ")}` : ""}${crooked.length ? `   not level: ${crooked.map(([w, by]) => `${w} (${by.map((n) => n.toFixed(1)).join(", ")})`).join("; ")}` : ""}`);
    for (const [what, gap] of off) console.log(`      off  ${gap.toFixed(1)}  ${what}`);
  }
}
await browser.close();
console.log(bad ? `\n${bad} off` : "\nevery space is on the scale, every line level, and everything begins on the bar's edge");
process.exitCode = bad ? 1 : 0;

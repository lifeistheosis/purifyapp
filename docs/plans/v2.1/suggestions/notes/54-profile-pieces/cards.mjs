// The ten pieces, each on a card of its own for his page: the four frames as stills, the six effects moving.
//
//   node cards.mjs <port> <folder> [piece …]     every piece, or the ones named
//   node cards.mjs <port> ruler                  the spaces about the picture, as the eye sees them
//
// It needs the patch and its `app/draft/pieces/` on the server. The movements are held and set to each moment by hand,
// so no picture of a film is late. Each closes on itself: the lamp in 7 seconds, the smoke and the river in 12, the gold
// leaf and the snow in 24. The candles are lit once on a profile; here they breathe, go out together and are lit again,
// so the lighting is seen. The ground stays exact wherever the effect is not: nothing leaves a trail or a box behind it.
import { createRequire } from "node:module";

import { open } from "../shoot.mjs";
import { Film, changed, cut, encodeExact, encodeSeen, mix } from "../webp-film.mjs";

const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const sharp = require("sharp");

const [port, out, ...asked] = process.argv.slice(2);
const FRAMES = { eggs: "pascha-eggs", star: "nativity-star", dove: "theophany-dove", lilies: "dormition-lilies" };
/** `bare`: no verse on the card, so what stands at its foot is seen whole. `moves`: what is not part of the still ground. */
const EFFECTS = {
  "paschal-light": { fx: "paschal-embers", bare: true, rate: 20, quality: 90, from: 2.7, breathe: 4.5, out: 0.5, dark: 0.5, light: 2.5 },
  // The seven rows' own blues stay what they are; only the lines of the waves are in steps.
  "jordan-waters": { fx: "theophany-drops", bare: true, seconds: 12, rate: 20, steps: 8, tones: ["2b6d88", "235f7a", "1c526c", "16465e", "113a50", "0c2f43", "082536"] },
  incense: { fx: "incense", seconds: 12, rate: 15, quality: 95, halves: true },
  "gold-dust": { fx: "gold-dust", seconds: 24, rate: 25, steps: 8 },
  candlelight: { fx: "candlelight", seconds: 7, rate: 20, quality: 90 },
  // White over its ground, in sixteen steps of how much is seen; the snow lying at the foot is part of the ground.
  snowfall: { fx: "snowfall", bare: true, seconds: 24, rate: 25, steps: 16, white: true, moves: ".pfx-p:not(.pfx-foot)" },
};

const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });

async function profile(query, { screen = "viewer", height, dpr = 2, still = false }) {
  const own = {
    newContext: async (o) => {
      const ctx = await browser.newContext({ ...o, reducedMotion: still ? "reduce" : "no-preference" });
      await ctx.addInitScript(() => localStorage.setItem("purify.motion.notice", "1"));
      return ctx;
    },
  };
  const { page, ctx } = await open(own, port, { kind: "phone", path: `/draft/pieces?s=${screen}&${query}`, day: "2026-12-26", time: "09:20" }, { viewport: { width: 390, height }, deviceScaleFactor: dpr });
  if (screen === "viewer") await page.locator("[data-profile-card]").first().waitFor({ timeout: 60_000 });
  await page.getByText(/bare=1/.test(query) ? "Philip" : "And the light shineth").first().waitFor({ timeout: 40_000 });
  await page.waitForTimeout(1500);
  return { page, ctx };
}

/** A frame at four times its size: its ring, the picture in it and the name under it. */
async function frame(name) {
  const { page, ctx } = await profile(`frame=${FRAMES[name]}`, { height: 660, dpr: 4, still: true });
  await page.screenshot({ path: `${out}/${name}.png`, clip: { x: 97.5, y: 72, width: 195, height: 256 } });
  await ctx.close();
  console.log(name, "still, 780 by 1024");
}

async function effect(name) {
  const f = { from: 0, moves: ".pfx", ...EFFECTS[name] };
  const step = 1000 / f.rate;
  // From the sheet's top edge down. With snow at its foot and no verse the card is shorter, so the phone is too.
  const VIEW = name === "snowfall" ? { x: 0, y: 38, width: 390, height: 587 } : { x: 0, y: 42, width: 390, height: f.bare ? 633 : 625 };
  const W = VIEW.width * 2;
  const H = VIEW.height * 2;
  const { page, ctx } = await profile(`fx=${f.fx}${f.bare ? "&bare=1" : ""}`, { height: name === "snowfall" ? 625 : 675 });
  // Everything else on the page rests; the effect begins again and is held.
  await page.evaluate(() => {
    for (const a of document.getAnimations()) {
      if (a.effect?.target?.closest?.(".pfx")) continue;
      try {
        a.finish();
      } catch {
        a.cancel();
      }
    }
    const layers = [...document.querySelectorAll(".pfx")];
    for (const el of layers) {
      el.style.display = "none";
      void el.offsetWidth;
      el.style.display = "";
    }
    window.held = layers.flatMap((el) => el.getAnimations({ subtree: true }));
    for (const a of window.held) a.pause();
  });
  const shot = async (t) => {
    await page.evaluate(async (at) => {
      for (const a of window.held) a.currentTime = at * 1000;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, t);
    return sharp(await page.screenshot({ clip: VIEW })).removeAlpha().raw().toBuffer();
  };

  const off = await page.addStyleTag({ content: `${f.moves} { visibility: hidden !important }` });
  const ground = await shot(f.from);
  await off.evaluate((e) => e.remove());
  const differ = (a, b, i) => a[i * 3] !== b[i * 3] || a[i * 3 + 1] !== b[i * 3 + 1] || a[i * 3 + 2] !== b[i * 3 + 2];

  /** Every picture of the film, in order. */
  async function* pictures() {
    if (f.seconds) {
      for (let i = 0; i < Math.round(f.seconds * f.rate); i++) yield shot(f.from + i / f.rate);
      return;
    }
    for (let i = 0; i < f.breathe * f.rate; i++) yield shot(f.from + i / f.rate);
    const lit = await shot(f.from + f.breathe);
    const none = await shot(0);
    for (let i = 1; i <= f.out * f.rate; i++) {
      const u = i / (f.out * f.rate);
      yield mix(lit, none, u * u * (3 - 2 * u));
    }
    for (let i = 0; i < f.dark * f.rate; i++) yield none;
    for (let i = 1; i < f.light * f.rate; i++) yield shot(f.from - f.light + i / f.rate);
  }

  /** What moves in steps of a few levels, never the ground. */
  const tones = (f.tones ?? []).map((t) => [0, 2, 4].map((at) => parseInt(t.slice(at, at + 2), 16)));
  const RGB = [0, 1, 2];
  function stepped(raw) {
    if (!f.steps) return raw;
    for (let i = 0; i < W * H; i++) {
      if (!differ(raw, ground, i)) continue;
      const c = i * 3;
      if (f.white && RGB.every((n) => ground[c + n] < 60)) {
        const share = RGB.reduce((s, n) => s + (raw[c + n] - ground[c + n]) / (255 - ground[c + n]), 0) / 3;
        const seen = Math.max(1, Math.round(share * f.steps)) / f.steps;
        for (const n of RGB) raw[c + n] = Math.round(ground[c + n] + (255 - ground[c + n]) * seen);
        continue;
      }
      const tone = tones.find((t) => RGB.every((n) => Math.abs(raw[c + n] - t[n]) < 3));
      for (const n of RGB) raw[c + n] = tone ? tone[n] : Math.min(255, Math.round(raw[c + n] / f.steps) * f.steps);
    }
    return raw;
  }

  const film = new Film(W, H);
  let [shown, last, held, count] = [null, null, null, 0];
  const put = () => {
    if (held) film.add(held.data, held.box, held.ms, held.over);
    held = null;
  };
  /** Sends what changed inside `area`, on whole blocks of sixteen so that the picture's own grid never moves. */
  async function send(raw, area, ms) {
    const box = changed(cut(shown, W, area), cut(raw, W, area), area.w, area.h, 0);
    if (!box) return false;
    put();
    const x = area.x + (box.x & ~15);
    const y = area.y + (box.y & ~15);
    const part = { x, y, w: Math.min(area.x + area.w, area.x + ((box.x + box.w + 15) & ~15)) - x, h: Math.min(area.y + area.h, area.y + ((box.y + box.h + 15) & ~15)) - y };
    const [now, was, bare] = [raw, shown, ground].map((all) => cut(all, W, part));
    // Exact: what changed. Lossy: wherever the effect is or has just been, since every picture of it is a little different.
    const mask = Uint8Array.from({ length: part.w * part.h }, (_, i) => (f.steps ? differ(now, was, i) : differ(now, bare, i) || differ(was, bare, i)) ? 1 : 0);
    held = { data: f.steps ? await encodeExact(now, part.w, part.h, mask) : await encodeSeen(now, mask, part.w, part.h, f.quality), box: part, ms, over: true };
    return true;
  }

  for await (const picture of pictures()) {
    const raw = stepped(picture);
    count++;
    if (!shown) {
      held = { data: await encodeExact(raw, W, H, null, 6), box: { x: 0, y: 0, w: W, h: H }, ms: step, over: false };
      shown = Buffer.from(raw);
      continue;
    }
    if (f.halves) {
      // Two threads far apart: each is sent alone, the second half a picture after the first.
      for (const x of [0, W / 2]) if (!(await send(raw, { x, y: 0, w: W / 2, h: H }, step / 2))) held.ms += step / 2;
    } else if (last && raw.equals(last)) {
      // A picture that changes nothing only lengthens the one before it. The dark between two lightings is first sent
      // once more, exact, so that nothing of the flames stays in it.
      if (f.steps || held.exact) held.ms += step;
      else {
        const area = held.box;
        put();
        held = { data: await encodeExact(cut(raw, W, area), area.w, area.h), box: area, ms: step, over: false, exact: true };
      }
    } else if (!(await send(raw, { x: 0, y: 0, w: W, h: H }, step))) held.ms += step;
    last = Buffer.from(raw);
    raw.copy(shown);
  }
  put();
  const bytes = film.save(`${out}/${name}.webp`);
  let seam = "lit again";
  if (f.seconds) {
    const [first, end] = [await shot(f.from), await shot(f.from + f.seconds)];
    let most = 0;
    for (let i = 0; i < first.length; i++) most = Math.max(most, Math.abs(first[i] - end[i]));
    seam = `closes within ${most} of 255 levels`;
  }
  console.log(name, `${(count / f.rate).toFixed(1)} s, ${count} pictures, ${W} by ${H}, ${(bytes / 1e6).toFixed(2)} MB, ${seam}`);
  await ctx.close();
}

/** From the handle to the frame and to the picture, from the picture to the name's capitals, and from the frame to them. */
async function ruler(name) {
  for (const screen of ["viewer", "editor"]) {
    const { page, ctx } = await profile(`frame=${FRAMES[name]}&bare=1`, { screen, height: screen === "viewer" ? 660 : 844, dpr: 1, still: true });
    const said = await page.evaluate(() => {
      const picture = [...document.images].map((i) => i.getBoundingClientRect()).find((r) => r.width >= 60);
      const piece = [...document.querySelectorAll("svg")].find((s) => s.viewBox?.baseVal?.width === 120);
      const drawn = [...piece.querySelectorAll("path,circle,ellipse,use")].map((p) => p.getBoundingClientRect()).filter((r) => r.width && r.width < 200);
      const [top, foot] = [Math.min(...drawn.map((r) => r.top)), Math.max(...drawn.map((r) => r.bottom))];
      const span = [...document.querySelectorAll("h2,[role=heading]")].find((e) => e.textContent.trim() === "Philip").querySelector("span");
      const type = getComputedStyle(span);
      const pen = document.createElement("canvas").getContext("2d");
      pen.font = `${type.fontWeight} ${type.fontSize} ${type.fontFamily}`;
      const m = pen.measureText("P");
      const range = document.createRange();
      range.selectNodeContents(span);
      const line = range.getBoundingClientRect();
      const capitals = line.top + (line.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent;
      const handle = [...document.querySelectorAll("[role=dialog] *")].map((e) => e.getBoundingClientRect()).find((r) => r.height > 2 && r.height < 8 && r.width > 30 && r.width < 60);
      const px = (v) => +v.toFixed(1);
      return { ...(handle ? { handleToFrame: px(top - handle.bottom), handleToPicture: px(picture.top - handle.bottom) } : {}), pictureToName: px(capitals - picture.bottom), frameToName: px(capitals - foot) };
    });
    console.log(name.padEnd(7), screen.padEnd(7), JSON.stringify(said));
    await ctx.close();
  }
}

if (out === "ruler") for (const name of Object.keys(FRAMES)) await ruler(name);
else for (const name of asked.length ? asked : [...Object.keys(FRAMES), ...Object.keys(EFFECTS)]) await (name in FRAMES ? frame(name) : effect(name));
await browser.close();

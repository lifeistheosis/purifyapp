// The ruler for the shop's front page (docs/plans/shop/front-page.md, "The scale"): every space on it, down and across,
// measured from what the eye sees and in the app's own unit. The app's root is 17px, so its "12" is 12.75px on a screen.
//
// A line of words counts from the top of its capitals to its feet, never from the empty air of its line-height; a plate, a
// tray and a button by their edges; what stands in a tray from inside its hairline; the first icon by its own ink. A block
// (a heading, a tray, the delivery note) counts from the lowest thing over it in the whole width. mock.mjs --ruler reads
// it on every width.

/** The page's one scale of spaces. */
export const SCALE = [8, 12, 16, 24, 40, 64];
/** A space may miss its step by this much: half a pixel of rounding at each end. */
const NEAR = 1.05;

/** Every space on the page as it stands. The page is at its top, its photographs in. */
export const rule = (page) =>
  page.evaluate(() => {
    const main = document.querySelector("main");
    const unit = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
    const rtl = document.documentElement.dir === "rtl";
    const TRAY = "[class*='bg-night-soft/50'], .shop-feature";
    const Y = scrollY;
    const styled = (e) => getComputedStyle(e);
    const seen = (e) => {
      for (let x = e; x && x !== main; x = x.parentElement) {
        const s = styled(x);
        if (s.display === "none" || s.visibility === "hidden" || s.position === "fixed" || Number(s.opacity) === 0) return false;
      }
      return !e.closest(".sr-only, [role=dialog]");
    };

    // ── What stands on the page ──
    const things = [];
    for (const e of main.querySelectorAll("h1, h2, h3, p, .shop-ink")) {
      if (!seen(e) || !e.textContent.trim() || e.parentElement.closest("h1, h2, h3, p, .shop-ink") || e.closest(".shop-vitrine")) continue;
      if (e.closest("a, button") && !e.classList.contains("shop-ink")) continue;
      const ink = { top: Infinity, foot: -Infinity, x0: Infinity, x1: -Infinity };
      const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const node = walk.currentNode;
        if (!node.textContent.trim()) continue;
        const size = parseFloat(styled(node.parentElement).fontSize);
        const range = document.createRange();
        range.selectNodeContents(node);
        // DM Sans: 0.992em over the line's feet, 0.310 under them, its capitals 0.700 tall.
        for (const q of range.getClientRects()) {
          if (q.width < 1) continue;
          const feet = q.top + (q.height - 1.302 * size) / 2 + 0.992 * size;
          Object.assign(ink, { top: Math.min(ink.top, feet - 0.7 * size), foot: Math.max(ink.foot, feet), x0: Math.min(ink.x0, q.left), x1: Math.max(ink.x1, q.right) });
        }
      }
      if (ink.top >= ink.foot) continue;
      const kind = e.closest("h1") ? "title" : e.closest("h2") && !e.closest("#shop-delivery") ? "heading" : "words";
      const inTray = Boolean(e.closest(TRAY));
      const box = e.parentElement.getBoundingClientRect();
      // A heading has the whole width of its block, so what stands under its far end is counted from it.
      if (kind === "heading" && !inTray) Object.assign(ink, { x0: Math.min(ink.x0, box.left), x1: Math.max(ink.x1, box.right) });
      things.push({ kind, say: e.textContent.trim().replace(/\s+/g, " ").slice(0, 32), top: ink.top + Y, foot: ink.foot + Y, x0: ink.x0, x1: ink.x1, inTray });
    }
    for (const e of main.querySelectorAll("*")) {
      const r = e.getBoundingClientRect();
      if (r.width < 24 || r.height < 24 || !seen(e)) continue;
      const s = styled(e);
      const round = parseFloat(s.borderTopLeftRadius);
      const at = { top: r.top + Y, foot: r.bottom + Y, x0: r.left, x1: r.right, inTray: Boolean(e.parentElement.closest(TRAY)) };
      if (e.classList.contains("shop-vitrine")) things.push({ kind: "plate", say: "a plate", ...at });
      else if (e.matches(TRAY)) things.push({ kind: "tray", say: "a tray", ...at });
      else if (e.matches("a, button") && round > 60 && !e.closest(".shop-vitrine")) things.push({ kind: "button", say: e.textContent.trim().slice(0, 24), ...at });
      else if (e.classList.contains("shop-way") && getComputedStyle(e, "::before").content !== "none") things.push({ kind: "line", say: "a hairline", ...at, foot: at.top });
    }
    const icon = main.querySelector("section[aria-labelledby=shop-lead] img");
    if (icon) {
      const pen = Object.assign(document.createElement("canvas"), { width: 240, height: 240 }).getContext("2d");
      pen.drawImage(icon, 0, 0, 240, 240);
      const { data } = pen.getImageData(0, 0, 240, 240);
      let [left, top, right, foot] = [240, 240, 0, 0];
      for (let i = 0; i < 240 * 240; i++) {
        if (data[i * 4 + 3] <= 40) continue;
        const [x, y] = [i % 240, Math.floor(i / 240)];
        [left, top, right, foot] = [Math.min(left, x), Math.min(top, y), Math.max(right, x + 1), Math.max(foot, y + 1)];
      }
      const r = icon.parentElement.getBoundingClientRect();
      things.push({ kind: "icon", say: "the icon", inTray: false, x0: r.left + (left / 240) * r.width, x1: r.left + (right / 240) * r.width, top: r.top + Y + (top / 240) * r.height, foot: r.top + Y + (foot / 240) * r.height });
    }
    const bars = [...document.querySelectorAll("[data-screen-edge=top], [data-shop-tabs], header, nav")].map((e) => e.getBoundingClientRect());
    const bar = Math.max(0, ...bars.filter((r) => r.width > innerWidth * 0.6 && r.top < 110 && r.bottom < 200 && r.height > 20).map((r) => r.bottom));
    const all = things.filter((t) => t.foot > bar + Y + 1);

    // ── Down: from the lowest thing over each ──
    const rows = [];
    const flat = all.filter((t) => t.kind !== "tray");
    const trays = all.filter((t) => t.kind === "tray");
    const crosses = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 6;
    const lowest = (list) => list.reduce((low, t) => (!low || t.foot > low.foot ? t : low), null);
    const trayOf = (t) => trays.find((a) => a !== t && a.top <= t.top && a.foot >= t.foot - 1 && a.x0 <= t.x0 && a.x1 >= t.x1 - 1);
    for (const to of all) {
      const tray = trayOf(to);
      const across = !tray && (to.kind === "heading" || to.kind === "tray" || to.say.startsWith("Christmas"));
      const over = flat.filter((a) => a !== to && a.foot <= to.top + 1.2 && (across || crosses(a, to)) && (!tray || trayOf(a) === tray));
      const from = lowest([...over, ...trays.filter((a) => a !== to && a !== tray && a.foot <= to.top + 1)]);
      if (tray && (!from || from.foot < tray.top + 1)) {
        const edge = tray.top + 1;
        // Beside the plates of a wide tray the words, the button and the plates stand in its middle: as much over as under.
        const column = flat.filter((a) => a.top >= tray.top && a.foot <= tray.foot && crosses(a, to));
        const middle = Math.abs(tray.foot - 1 - lowest(column).foot - (to.top - edge)) <= 1.5;
        rows.push({ from: "the tray's edge", to, gap: to.top - edge, middle });
      } else if (to.kind === "line") rows.push({ from: "the words over it", to, gap: to.top - lowest(flat.filter((a) => a.kind !== "line" && a.inTray && a.foot <= to.top)).foot });
      else rows.push({ from: from ? from.say : "the bar over the page", fromKind: from?.kind, to, gap: to.top - (from ? from.foot : bar + Y) });
    }
    for (const t of trays) {
      const last = lowest(flat.filter((a) => a.top > t.top && a.foot < t.foot && a.x0 >= t.x0 && a.x1 <= t.x1));
      if (last) rows.push({ from: last.say, to: { ...t, kind: "edge", say: "the tray's foot", top: t.foot, x0: last.x0 }, gap: t.foot - 1 - last.foot });
    }

    // ── Across: from plate to plate, and what stands on a plate ──
    const plates = all.filter((t) => t.kind === "plate");
    for (const p of plates) {
      const beside = plates.filter((q) => q !== p && Math.min(q.foot, p.foot) - Math.max(q.top, p.top) > 20);
      const before = beside.filter((q) => q.x1 <= p.x0 + 1).sort((m, n) => n.x1 - m.x1)[0];
      if (before) rows.push({ from: "a plate", to: p, gap: p.x0 - before.x1 });
      const tray = p.inTray ? trayOf(p) : null;
      if (tray && !(rtl ? beside.some((q) => q.x0 >= p.x1 - 1) : before)) rows.push({ from: "the tray's edge", to: p, gap: (rtl ? tray.x1 - p.x1 : p.x0 - tray.x0) - 1 });
    }
    for (const plate of main.querySelectorAll(".shop-vitrine")) {
      const r = plate.getBoundingClientRect();
      for (const b of plate.querySelectorAll("button")) {
        const q = b.getBoundingClientRect();
        rows.push({ from: b.getAttribute("aria-pressed") === null ? "the cart" : "the heart's place", to: { kind: "edge", say: "the plate's edge", x0: q.left, top: q.top + Y }, gap: rtl ? q.left - r.left : r.right - q.right });
      }
    }
    return { unit, rows };
  });

/** Each space in the app's unit and the step it stands on; the ones off the scale; the one that is left open. */
export function read({ unit, rows }) {
  const said = rows.map((row) => {
    const size = row.gap / unit;
    // The lead's two columns begin and end level, so what is over between the title and the button stays between them.
    const open = row.to.kind === "button" && row.fromKind === "title";
    return { ...row, size, step: open ? "open" : (SCALE.find((s) => Math.abs(size - s) <= NEAR) ?? (row.middle ? "middle" : "off")) };
  });
  return { all: said, off: said.filter((r) => r.step === "off"), open: said.find((r) => r.step === "open")?.size ?? null, steps: SCALE.filter((s) => said.some((r) => r.step === s)) };
}

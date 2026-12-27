// Promo edit 9: the stage, in the page film.mjs opens. wear(t) puts on everything the picture shows at one moment of the
// film, and knows nothing but the time, so a still and the render cannot differ.
//
// One phone, one shot, no cut: it stands in front, turns to one side and the other as its page changes, comes near for the
// prayer, and turns round at the end. Its pages are the app's own (screens.mjs), moved by their own parts. What the film
// adds is its words, a round finger mark, four corner brackets on the part that is meant, the ring, and the phone's back.
//
// Every movement runs on the app's house curve and comes to rest once, at its end.

(() => {
  const [W, H] = [1080, 1920]; // the film
  const [PW, PH] = [412, 846]; // the phone's screen, in the app's own pixels

  // ── The sound's clock ──────────────────────────────────────────────────

  const BEAT = 0.624;
  const BARS = [0.19, 2.69, 5.19, 7.68, 10.18, 12.67, 15.17, 17.67];
  const at = (bar, beat = 0) => BARS[bar] + beat * BEAT;

  const CUE = {
    mark: at(0), // the cross and the name rise
    through: at(0, 2), // the camera sets off
    inside: at(0, 3) + 0.2, // it is in Today's picture, and begins to draw back
    today: at(1), // Today's parts arrive
    scroll: at(1, 2) - 0.03, // the finger draws the page up, once
    list: at(2) - 0.2, // Settings, with its list of Churches rising
    choose: at(2, 1), // a Church is chosen
    fall: at(2, 2) - 0.2, // the list goes, and Today comes back with that Church's day
    readings: at(2, 3) - 0.12,
    calendar: at(3) - 0.2,
    days: [at(3, 1), at(3, 2), at(3, 3)],
    prayer: at(4) - 0.2,
    changes: [at(4, 1), at(4, 2), at(4, 2.5), at(4, 3), at(4, 3.5)],
    rope: at(5) - 0.2,
    knot: at(5) + 0.24,
    ring: at(5, 1) - 0.12, // the knot opens on a new saint's face
    lives: at(5, 1) + 0.06, // the list of the thirty comes behind it
    land: at(5, 2) + 0.1, // the ring goes to its own row
    flick: at(5, 3) + 0.06,
    turn: at(6) - 0.12, // the phone turns round
    now: at(7),
  };

  const WORDS = [
    { from: at(2), to: at(3), label: "Settings", big: ["Your", "Church"], line: "The day’s readings, as your Church reads them." },
    { from: at(3), to: at(4), label: "Calendar", big: ["Every", "day"], line: "Redrawn, and quick from day to day." },
    { from: at(4), to: at(5), label: "Prayers", big: ["Modern", "English"], line: "In every prayer, if you choose it." },
    { from: at(5, 1), to: at(6), label: "Discover", big: ["Thirty", "saints"], line: "join the Lives." },
  ];

  // ── Movement ───────────────────────────────────────────────────────────

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, u) => a + (b - a) * u;
  /** The house curve, cubic-bezier(0.22, 1, 0.36, 1): app/globals.css, --ease-house. */
  function house(u) {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    const bez = (s, a, b) => 3 * (1 - s) * (1 - s) * s * a + 3 * (1 - s) * s * s * b + s * s * s;
    let [lo, hi] = [0, 1];
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2;
      if (bez(mid, 0.22, 0.36) < u) lo = mid;
      else hi = mid;
    }
    return bez((lo + hi) / 2, 1, 1);
  }
  /** The same curve, entered gently, for a thing that sets off from rest. */
  const glide = (u) => house(u * u * (3 - 2 * u));
  const go = (t, from, seconds, curve = glide) => curve(clamp((t - from) / seconds));

  // ── The phone ──────────────────────────────────────────────────────────

  // A stand puts the point (fx, fy) of the app's screen at (x, y) of the film, `k` film pixels to one of the app's, turned
  // by rx, ry and rz degrees. From `t` the phone goes there for `s` seconds; while it stands it goes on, slowly and
  // evenly, by `on` a second.
  const MIDDLE = { fx: PW / 2, fy: PH / 2 };
  const STANDS = [
    { t: -9, s: 0.1, k: 4.5, fx: 170, fy: 224, x: 540, y: 960, ry: 0, rx: 0, rz: 0, on: {} },
    { t: CUE.inside, s: 1.0, k: 1.86, ...MIDDLE, x: 540, y: 960, ry: 0, rx: 0, rz: 0, on: { k: 0.012 } },
    { t: CUE.list - 0.04, s: 0.9, k: 1.74, ...MIDDLE, x: 556, y: 1396, ry: -21, rx: 6, rz: 1.4, on: { ry: 2.2 } },
    { t: CUE.calendar - 0.04, s: 0.9, k: 1.74, ...MIDDLE, x: 524, y: 1396, ry: 21, rx: 6, rz: -1.4, on: { ry: -2.2 } },
    { t: CUE.prayer - 0.04, s: 0.9, k: 2.2, fx: PW / 2, fy: 232, x: 540, y: 1168, ry: -13, rx: 9, rz: 0.8, on: { ry: 1.6 } },
    { t: CUE.rope - 0.04, s: 0.9, k: 1.74, ...MIDDLE, x: 548, y: 1396, ry: -19, rx: 6, rz: 1.2, on: { ry: 1.6 } },
    { t: CUE.turn, s: 1.95, k: 1.86, ...MIDDLE, x: 540, y: 960, ry: -180, rx: 0, rz: 0, on: {} },
  ];
  const TURNS = ["fx", "fy", "x", "y", "ry", "rx", "rz"];
  const standing = (s, t) => Object.fromEntries([...TURNS, "k"].map((key) => [key, s[key] + (s.on[key] ?? 0) * Math.max(0, t - s.t)]));
  function poseAt(t) {
    let p = standing(STANDS[0], t);
    for (const s of STANDS.slice(1)) {
      if (t <= s.t) break;
      const u = go(t, s.t, s.s);
      const q = standing(s, t);
      const next = { k: Math.exp(lerp(Math.log(p.k), Math.log(q.k), u)) };
      for (const key of TURNS) next[key] = lerp(p[key], q[key], u);
      p = next;
    }
    return p;
  }

  // ── The page's pieces ──────────────────────────────────────────────────

  const $ = (sel, root = document) => root.querySelector(sel);
  const pages = {};
  const doc = (name) => pages[name].contentDocument;
  const el = (name, sel) => doc(name).querySelector(sel) ?? fail(`${name} has no ${sel}`);
  const fail = (text) => {
    throw new Error(text);
  };
  /** Where a part of a page stands on the phone's screen, with room round it. */
  const boxOf = (node, room = 0) => {
    const r = node.getBoundingClientRect();
    return { x: r.left - room, y: r.top - room, w: r.width + 2 * room, h: r.height + 2 * room };
  };
  const R = {}; // the places the film needs, measured once

  const day = (name, d) => [...doc(name).querySelectorAll('[data-cal-section="month"] a')].find((a) => a.querySelector("span")?.textContent === String(d)) ?? fail(`${name} has no day ${d}`);

  /** A line of large words as single letters, each in the place the whole line gave it, so the pairs keep their fit. */
  function letters(line, like = null) {
    const text = line.textContent;
    const node = line.firstChild;
    const range = document.createRange();
    const base = line.getBoundingClientRect().left;
    const wide = like ? parseFloat(like[0].parentElement.style.width) : line.getBoundingClientRect().width;
    const xs = [...text].map((_, i) => {
      if (like) return parseFloat(like[i].style.left);
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      return range.getBoundingClientRect().left - base;
    });
    line.style.width = `${wide}px`;
    line.replaceChildren(
      ...[...text].map((ch, i) => {
        const s = document.createElement("span");
        s.textContent = ch;
        s.style.left = `${xs[i]}px`;
        return s;
      }),
    );
    return [...line.children];
  }

  // ── The prayer, one word giving way to the next ────────────────────────

  /**
   * The Our Father in the app's two Englishes. The old text is taken to the new one change at a time, and each step is laid
   * out by the app's own page, so a word that both have goes from its old place to its new one, and only the words that
   * differ are exchanged.
   */
  function layPrayer() {
    const line = el("prayer-old", "#our-father [data-line]");
    const old = line.textContent.trim().split(/\s+/);
    const now = el("prayer-new", "#our-father [data-line]").textContent.trim().split(/\s+/);
    const len = Array.from({ length: old.length + 1 }, () => new Array(now.length + 1).fill(0));
    for (let i = old.length - 1; i >= 0; i--) for (let j = now.length - 1; j >= 0; j--) len[i][j] = old[i] === now[j] ? len[i + 1][j + 1] + 1 : Math.max(len[i + 1][j], len[i][j + 1]);
    const parts = []; // runs of kept words, and changes
    for (let i = 0, j = 0; i < old.length || j < now.length; ) {
      if (i < old.length && j < now.length && old[i] === now[j]) {
        parts.push({ keep: old[i] });
        i++;
        j++;
        continue;
      }
      const change = { out: [], in: [] };
      while (i < old.length || j < now.length) {
        if (i < old.length && j < now.length && old[i] === now[j]) break;
        if (j >= now.length || (i < old.length && len[i + 1][j] >= len[i][j + 1])) change.out.push(old[i++]);
        else change.in.push(now[j++]);
      }
      parts.push(change);
    }
    let id = 0;
    for (const p of parts) {
      if (p.keep) p.words = [{ id: id++, text: p.keep }];
      else {
        p.out = p.out.map((text) => ({ id: id++, text }));
        p.in = p.in.map((text) => ({ id: id++, text }));
      }
    }
    // A word put in and the same word taken out a little further on are one change ("lead us not", "do not lead us").
    const changes = [];
    for (const p of parts.filter((x) => !x.keep)) {
      const last = changes.at(-1);
      if (last && !last.out.length && !p.in.length) Object.assign(last, { out: p.out, runs: [...last.runs, p] });
      else changes.push({ out: p.out, in: p.in, runs: [p] });
    }
    const size = boxOf(line);
    const steps = [];
    const range = doc("prayer-old").createRange();
    for (let n = 0; n <= changes.length; n++) {
      const words = parts.flatMap((p) => p.words ?? (changes.findIndex((c) => c.runs.includes(p)) < n ? p.in : p.out));
      line.textContent = words.map((w) => w.text).join(" ");
      let from = 0;
      const places = new Map();
      for (const w of words) {
        range.setStart(line.firstChild, from);
        range.setEnd(line.firstChild, from + w.text.length);
        const r = range.getBoundingClientRect();
        places.set(w.id, { x: r.left - size.x, y: r.top - size.y, w: r.width, h: r.height });
        from += w.text.length + 1;
      }
      steps.push(places);
    }
    // The words stand in the line's own box, in its own type.
    line.textContent = "";
    line.style.cssText += `;display:block;position:relative;width:${size.w}px;height:${size.h}px`;
    const spans = new Map();
    for (const w of parts.flatMap((p) => p.words ?? [...p.out, ...p.in])) {
      const outer = doc("prayer-old").createElement("span");
      const inner = doc("prayer-old").createElement("span");
      outer.style.cssText = "position:absolute;left:0;top:0;display:block;overflow:clip;white-space:pre";
      inner.style.cssText = "display:block";
      inner.textContent = w.text;
      outer.append(inner);
      line.append(outer);
      spans.set(w.id, { outer, inner });
    }
    R.prayer = { steps, spans, changes, at: size };
  }

  /** The prayer at one moment: `n` changes made whole, and the next one `u` of the way. */
  function wearPrayer(t) {
    const { steps, spans, changes } = R.prayer;
    const us = changes.map((_, n) => go(t, CUE.changes[n] ?? 99, 0.3));
    const n = Math.max(0, us.filter((u) => u >= 1).length);
    const u = us[n] ?? 0;
    const [a, b] = [steps[n], steps[Math.min(n + 1, steps.length - 1)]];
    for (const [id, { outer, inner }] of spans) {
      const [p, q] = [a.get(id), b.get(id)];
      outer.style.visibility = p || q ? "visible" : "hidden";
      if (!p && !q) continue;
      const [from, to] = [p ?? q, q ?? p];
      outer.style.height = inner.style.lineHeight = `${from.h}px`;
      outer.style.transform = `translate(${lerp(from.x, to.x, u).toFixed(2)}px,${lerp(from.y, to.y, u).toFixed(2)}px)`;
      const lift = p && q ? 0 : p ? -108 * u : 108 * (1 - u);
      inner.style.transform = lift ? `translateY(${lift.toFixed(2)}%)` : "";
    }
  }

  /** The words a change has just brought in, or, where it only takes words out, the ones that close over them. */
  function changed(n) {
    const { steps, changes, at: base } = R.prayer;
    const now = steps[n + 1];
    const inside = changes[n].in.map((w) => now.get(w.id));
    if (!inside.length) return null;
    const top = inside[0].y;
    const row = inside.filter((r) => Math.abs(r.y - top) < 2);
    const x = Math.min(...row.map((r) => r.x));
    return { x: base.x + x - 3.5, y: base.y + top - 2, w: Math.max(...row.map((r) => r.x + r.w)) - x + 7.5, h: row[0].h + 4 };
  }

  // ── Ready ──────────────────────────────────────────────────────────────

  let groups = [];
  let marks = [];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  async function ready() {
    await document.fonts.ready;
    for (const f of document.querySelectorAll("iframe")) {
      pages[f.dataset.page] = f;
      if (f.contentDocument?.readyState !== "complete" || f.contentWindow.location.href === "about:blank") await new Promise((r) => f.addEventListener("load", r, { once: true }));
      const d = f.contentDocument;
      await d.fonts.ready;
      await Promise.all([...d.images].map((i) => i.decode().catch(() => fail(`${f.dataset.page}: a picture did not load`))));
      d.querySelectorAll("[data-film-top]").forEach((x) => x !== d.documentElement && (x.scrollTop = Number(x.getAttribute("data-film-top"))));
      f.contentWindow.scrollTo(0, Number(d.documentElement.getAttribute("data-film-top")));
    }
    await wait(60);

    // The list of Churches stands with the chosen one second in view, the same before the tap and after it.
    for (const name of ["list", "list-chosen"]) {
      const row = el(name, "[data-church-row='georgia']");
      const scroller = [...doc(name).querySelectorAll("[data-film-top]")].find((x) => x !== doc(name).documentElement && x.contains(row)) ?? fail(`${name}: nothing scrolls`);
      const first = row.closest("li").previousElementSibling;
      scroller.scrollTop += first.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 2;
    }
    pages["today-church"].contentWindow.scrollTo(0, TOP.church);
    await wait(30);

    R.row = boxOf(el("list-chosen", "[data-church-row='georgia']"), 7);
    R.readings = boxOf(el("today-church", ".tf-readings"), 12);
    R.days = [14, 15, 16].map((d) => boxOf(day("cal-7", d)));
    R.said = [14, 15, 16].map((d) => {
      const [date, fast] = [boxOf(el(`cal-${d}`, "#cal-day")), boxOf(el(`cal-${d}`, '[data-cal-section="day"]').children[1])];
      return { x: 12, y: date.y - 9, w: PW - 24, h: fast.y + fast.h - date.y + 18 };
    });
    R.lives = pages.new.contentWindow.scrollY + el("new", 'main a[href*="/saints/prophet-moses"]').getBoundingClientRect().top - 54;
    pages.new.contentWindow.scrollTo(0, R.lives);
    await wait(30);
    R.face = boxOf(el("new", 'img[src*="prophet-moses"]'));
    R.knot = { x: 296, y: 318 };
    layPrayer();

    groups = WORDS.map((w) => {
      const g = document.createElement("div");
      g.className = "f-group";
      g.innerHTML = `<div class="f-mask"><div class="f-label">${w.label}</div></div>${w.big.map((l) => `<div class="f-big">${l}</div>`).join("")}<div class="f-mask"><div class="f-line">${w.line}</div></div>`;
      $("[data-words]").append(g);
      return { ...w, g, label: $(".f-label", g), line: $(".f-line", g), big: [...g.querySelectorAll(".f-big")].map((l) => letters(l)) };
    });
    marks = [$(".f-stage > .f-mark"), $(".f-rear > .f-mark")].map((m) => ({ m, cross: $(".f-cross > *", m), now: $(".f-now", m), nowText: $(".f-now span", m) }));
    marks[0].name = letters($(".f-name", marks[0].m));
    marks[1].name = letters($(".f-name", marks[1].m), marks[0].name); // it stands turned away, where nothing can be measured
    return { prayer: R.prayer.changes.map((c) => [c.out.map((w) => w.text).join(" "), c.in.map((w) => w.text).join(" ")]) };
  }

  const TOP = { church: 104, scroll: 236, flick: 150 };

  // ── A moment ───────────────────────────────────────────────────────────

  const px = (n) => `${n.toFixed(2)}px`;

  /** Rows or parts of a page, arriving one after another. */
  function arrive(nodes, t, from, gap = 0.07, rise = 26) {
    nodes.forEach((n, i) => {
      const u = go(t, from + i * gap, 0.6, house);
      n.style.opacity = u.toFixed(4);
      n.style.transform = u < 1 ? `translateY(${px(rise * (1 - u))})` : "";
    });
  }

  function wearPages(t) {
    const show = {}; // page -> { x: how far aside, z: which lies over, dim }
    const push = (from, seconds, out, into, side = 1) => {
      const u = go(t, from, seconds);
      if (u < 1 && out) show[out] = { x: -0.28 * u * side, z: 1, dim: 1 - 0.55 * u };
      if (u > 0) show[into] = { x: (1 - u) * side, z: 2, dim: 1 };
    };
    const c = CUE;
    const list = t < c.choose + 0.07 ? "list" : "list-chosen";
    const which = t < c.days[0] + 0.07 ? "cal-7" : t < c.days[1] + 0.07 ? "cal-14" : t < c.days[2] + 0.07 ? "cal-15" : "cal-16";
    if (t < c.list) show.today = { x: 0, z: 1, dim: 1 };
    else if (t < c.fall + 0.1) push(c.list, 0.5, "today", list);
    else if (t < c.calendar) push(c.fall + 0.1, 0.5, list, "today-church", -1);
    else if (t < c.prayer) push(c.calendar, 0.5, "today-church", which);
    else if (t < c.rope) push(c.prayer, 0.5, which, "prayer-old", -1);
    else if (t < c.lives) push(c.rope, 0.5, "prayer-old", t < c.knot + 0.1 ? "rope-0" : "rope-1");
    else push(c.lives, 0.5, "rope-1", "new", -1);
    for (const [name, f] of Object.entries(pages)) {
      const s = show[name];
      f.style.visibility = s ? "visible" : "hidden";
      if (!s) continue;
      f.style.transform = `translateX(${(s.x * 100).toFixed(3)}%)`;
      f.style.zIndex = s.z;
      f.style.opacity = s.dim.toFixed(4);
    }

    if (show.today) {
      const d = doc("today");
      const parts = [...d.querySelectorAll(".tf-line, .tf-title, .tf-act, .tf-saint, .tf-readings"), d.querySelector("[data-tab-topbar]"), d.querySelector("[data-tab-bar]")].filter(Boolean);
      arrive(parts, t, c.today - 0.02);
      pages.today.contentWindow.scrollTo(0, TOP.scroll * go(t, c.scroll + 0.08, 0.95));
    }
    if (show[list]) {
      const dialog = el(list, '[role="dialog"]');
      const [scrim, panel] = [dialog.children[0], dialog.children[dialog.children.length - 1]];
      const u = t < c.fall ? go(t, c.list + 0.08, 0.55) : 1 - go(t, c.fall, 0.42);
      panel.style.transform = `translateY(${((1 - u) * 100).toFixed(2)}%)`;
      scrim.style.opacity = u.toFixed(4);
    }
    if (show[which] && which !== "cal-7") {
      const n = ["cal-14", "cal-15", "cal-16"].indexOf(which);
      el(which, '[data-cal-section="day"]').style.opacity = lerp(0.25, 1, go(t, c.days[n] + 0.07, 0.2, house)).toFixed(4);
    }
    if (show["prayer-old"]) wearPrayer(t);
    if (show.new) {
      const rows = [...doc("new").querySelectorAll('main a[href*="/saints/"]')].filter((a) => {
        const r = a.getBoundingClientRect();
        return r.bottom > 40 && r.top < PH + 180 && r.width > 300;
      });
      R.rows ??= rows;
      arrive(R.rows, t, c.lives + 0.1, 0.04, 30);
      pages.new.contentWindow.scrollTo(0, R.lives + TOP.flick * go(t, c.flick + 0.06, 0.7));
      el("new", '[data-carry*="prophet-moses"]').style.opacity = go(t, c.land, 0.62) >= 1 ? 1 : 0;
    }
  }

  /** The finger: down, along, and off again. */
  function wearFinger(t) {
    const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2];
    const c = CUE;
    const hands = [
      { t: c.scroll, x: 374, y: 690, dy: -TOP.scroll, s: 0.95 }, // down the edge, as a thumb does, clear of the words
      { t: c.choose - 0.1, x: 268, y: mid(R.row)[1] },
      ...R.days.map((b, i) => ({ t: c.days[i] - 0.1, x: mid(b)[0], y: b.y + 18 })),
      { t: c.knot - 0.06, x: 132, y: 300 },
      { t: c.flick, x: 262, y: 560, dy: -TOP.flick, s: 0.7 },
    ];
    const f = $("[data-finger]");
    const h = hands.find((x) => t >= x.t - 0.14 && t <= x.t + (x.s ?? 0.3) + 0.24);
    f.style.visibility = h ? "visible" : "hidden";
    if (!h) return;
    const down = go(t, h.t - 0.14, 0.16, house);
    const off = go(t, h.t + (h.s ?? 0.3), 0.2, (x) => x);
    const along = h.dy ? h.dy * go(t, h.t + 0.08, h.s) : 0;
    f.style.opacity = (down * (1 - off)).toFixed(4);
    f.style.transform = `translate(${px(h.x)},${px(h.y + along)}) scale(${lerp(1.35, 1, down).toFixed(4)})`;
  }

  /** Four corners round the part that is meant. They close on it once, and go. */
  function wearCorners(t) {
    const c = CUE;
    const spans = [
      { from: c.choose + 0.02, to: c.fall - 0.02, box: () => R.row },
      { from: c.readings, to: c.calendar - 0.02, box: () => R.readings },
      ...c.days.map((x, i) => ({ from: i ? x : x + 0.1, to: i < 2 ? c.days[i + 1] : c.prayer - 0.02, box: () => R.said[i], after: i ? R.said[i - 1] : null })),
      ...R.prayer.changes.map((_, i) => ({ from: (c.changes[i] ?? 99) + (i ? 0 : 0.12), to: c.changes[i + 1] ?? c.rope - 0.02, box: () => changed(i), after: i ? changed(i - 1) : null })),
    ].map((s, i, all) => ({ ...s, last: !all[i + 1] || Math.abs(all[i + 1].from - s.to) > 0.02 }));
    const s = spans.find((x) => t >= x.from && t < x.to + (x.last ? 0.2 : 0) && x.box());
    const svg = $("[data-corners]");
    svg.style.visibility = s ? "visible" : "hidden";
    if (!s) return;
    const b = s.box();
    const u = go(t, s.from, 0.42, house);
    const from = s.after ?? { x: b.x - 16, y: b.y - 16, w: b.w + 32, h: b.h + 32 };
    const q = Object.fromEntries(["x", "y", "w", "h"].map((key) => [key, lerp(from[key], b[key], u)]));
    const arm = Math.min(18, q.w * 0.24, q.h * 0.3);
    const [l, r, a, z] = [q.x, q.x + q.w, q.y, q.y + q.h];
    $("path", svg).setAttribute("d", `M${l} ${a + arm}V${a}H${l + arm}M${r - arm} ${a}H${r}V${a + arm}M${r} ${z - arm}V${z}H${r - arm}M${l + arm} ${z}H${l}V${z - arm}`);
    svg.style.opacity = ((s.after ? 1 : u) * (s.last ? 1 - go(t, s.to, 0.18, house) : 1)).toFixed(4);
  }

  /** The knot in the hand opens on a new saint's face, whose own halo is the ring; the ring goes to his row in the list. */
  function wearRing(t) {
    const ring = $("[data-ring]");
    const c = CUE;
    const open = go(t, c.ring, 0.72);
    const land = go(t, c.land, 0.62);
    const on = open > 0 && land < 1;
    ring.style.visibility = on ? "visible" : "hidden";
    if (!on) return;
    const seen = (node, place) => {
      Object.assign(node.style, { left: px(place.x), top: px(place.y), width: px(place.w), height: px(place.h) });
      const r = node.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
    };
    const spot = $("[data-spot]");
    const knot = seen(spot, { x: R.knot.x - 1, y: R.knot.y - 1, w: 2, h: 2 });
    const whole = { x: 540, y: 1200, w: 800 + 26 * Math.max(0, t - c.ring), h: 800 + 26 * Math.max(0, t - c.ring) };
    const row = seen(spot, R.face);
    const mix = (a, b, u) => Object.fromEntries(["x", "y", "w", "h"].map((key) => [key, lerp(a[key], b[key], u)]));
    const q = land > 0 ? mix(whole, row, land) : mix({ ...knot, w: 0, h: 0 }, whole, open);
    Object.assign(ring.style, { left: px(q.x - q.w / 2), top: px(q.y - q.h / 2), width: px(q.w), height: px(q.h), borderRadius: px(lerp(q.w / 2, 13, go(land, 0.6, 0.4, (x) => x * x))) });
  }

  function wearWords(t) {
    for (const g of groups) {
      const out = go(t, g.to - 0.3, 0.26, glide);
      const on = t >= g.from - 0.02 && out < 1;
      g.g.style.visibility = on ? "visible" : "hidden";
      if (!on) continue;
      const lift = (u) => `translateY(${(108 * (1 - u) - 108 * out).toFixed(2)}%)`;
      g.label.style.transform = lift(go(t, g.from, 0.5, house));
      g.big.forEach((line, n) => line.forEach((s, i) => (s.style.transform = lift(go(t, g.from + 0.04 + n * 0.1 + i * 0.026, 0.6, house)))));
      g.line.style.transform = lift(go(t, g.from + 0.34, 0.6, house));
    }
  }

  /** The cross, Purify and 2.1: before the camera goes through them, and at the end on the phone's back. */
  function wearMark(t, p) {
    const c = CUE;
    const [first, back] = marks;
    // The camera comes on evenly and goes past the mark, close by the cross; Today's picture stands far behind it.
    const u = clamp((t - c.through) / (c.inside - c.through + 0.02));
    const near = 1 / (1 - 0.968 * u * u * (1.7 - 0.7 * u));
    const seen = t >= c.mark - 0.02 && u < 1;
    first.m.style.visibility = seen ? "visible" : "hidden";
    if (seen) {
      const [ax, ay] = [50, -178]; // the open place beside the post, between the long bar and the slanted one
      const to = 1 - glide(clamp(u * 1.25));
      first.m.style.transform = `translate(${px(W / 2 + ax * to)},${px(H / 2 + ay * to)}) scale(${near.toFixed(5)}) translate(${px(-ax)},${px(-ay)})`;
      first.m.style.opacity = (1 - go(t, c.inside - 0.16, 0.16, (x) => x)).toFixed(4);
    }
    first.cross.style.transform = `translateY(${(106 * (1 - go(t, c.mark, 0.62, house))).toFixed(2)}%)`;
    first.name.forEach((s, i) => (s.style.transform = `translateY(${(108 * (1 - go(t, c.mark + 0.1 + i * 0.03, 0.6, house))).toFixed(2)}%)`));
    first.now.style.visibility = "hidden";
    const behind = Math.abs(p.ry) > 90;
    back.m.style.visibility = behind ? "visible" : "hidden";
    back.now.style.visibility = behind && t >= c.now - 0.05 ? "visible" : "hidden";
    const now = go(t, c.now - 0.04, 0.42, house);
    back.now.style.opacity = now.toFixed(4);
    back.nowText.style.transform = `translateY(${(108 * (1 - now)).toFixed(2)}%)`;
    // Today's picture comes out of the black as the camera goes through.
    return { picture: go(t, c.through + 0.12, 0.62, (x) => x * x * (3 - 2 * x)), far: lerp(0.86, 1, clamp((t - c.through) / (c.inside - c.through))) };
  }

  /** Everything at one moment. The phone never stands quite square: at exactly square the browser leaves out pieces of its corners. */
  function wear(t) {
    const p = poseAt(t);
    const m = wearMark(t, p);
    const slab = $("[data-slab]");
    const k = p.k * (t < CUE.inside ? m.far + 0.0 : 1);
    slab.style.visibility = t < CUE.through ? "hidden" : "visible";
    $("[data-space]").style.opacity = m.picture.toFixed(4);
    slab.style.transform = `translate3d(${px(p.x)},${px(p.y)},0) rotateX(${p.rx.toFixed(3)}deg) rotateY(${(p.ry + 0.03).toFixed(3)}deg) rotateZ(${p.rz.toFixed(3)}deg) scale3d(${k.toFixed(5)},${k.toFixed(5)},${k.toFixed(5)}) translate3d(${px(PW / 2 - p.fx)},${px(PH / 2 - p.fy)},0)`;
    wearPages(t);
    wearFinger(t);
    wearCorners(t);
    wearRing(t);
    wearWords(t);
  }

  window.film = {
    ready,
    CUE,
    async wear(t) {
      wear(t);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    },
  };
})();

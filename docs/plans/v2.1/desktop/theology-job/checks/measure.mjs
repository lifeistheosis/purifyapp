// Run in the page: what a frame page's words do in their boxes. letters.mjs reads the website's page by it, app.mjs the app's.
export const measure = () => {
      const seen = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden";
      const bad = [];
      for (const e of document.querySelectorAll(".pf *")) {
        if (!seen(e) || e.closest(".sr-only")) continue;
        const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (!own) continue;
        const range = document.createRange(); range.selectNodeContents(e);
        const t = range.getBoundingClientRect();
        if (t.left < -0.5 || t.right > innerWidth + 0.5) bad.push(`OFF ${e.textContent.trim().slice(0, 30)}`);
        const box = e.closest(".pf-tile-in, .wk-go, .tw-go, .wk-chapter, .wk-part-door, .pf-words, .pf-door, .wk-words");
        if (box) { const q = box.getBoundingClientRect(); if (t.left < q.left - 1 || t.right > q.right + 1 || (box.matches(".pf-tile-in") && t.top < q.top + 4)) bad.push(`BOX ${box.className.split(" ")[0]} ${e.textContent.trim().slice(0, 30)}`); }
        // a word divided inside: more lines than its words
        const m = document.createRange();
        for (const n of e.childNodes) if (n.nodeType === 3) for (const w of n.textContent.matchAll(/[^\s\-–]{4,}/g)) { m.setStart(n, w.index); m.setEnd(n, w.index + w[0].length); const tops = new Set([...m.getClientRects()].filter((x) => x.width > 1).map((x) => Math.round(x.top))); if (tops.size > 1) bad.push(`DIVIDED ${w[0]}`); }
      }
      const go = document.querySelector(".wk-go, .tw-go"); const far = document.querySelector(".wk-far"); const h1 = [...document.querySelectorAll(".pf h1")].find(seen);
      const bar = [...document.querySelectorAll("nav")].map((n) => n.getBoundingClientRect()).filter((q) => q.height && q.top > innerHeight / 2).map((q) => Math.round(q.top))[0]; return { bar, over: document.documentElement.scrollWidth - innerWidth, h1: h1 && [getComputedStyle(h1).fontSize, Math.round(h1.getBoundingClientRect().height)], goEnds: go && Math.round(go.getBoundingClientRect().bottom), goH: go && Math.round(go.getBoundingClientRect().height), far: far && Math.round(far.getBoundingClientRect().height / parseFloat(getComputedStyle(far).lineHeight)), letters: document.documentElement.style.getPropertyValue("--letters"), tall: document.documentElement.scrollHeight, bad: [...new Set(bad)].slice(0, 9) };
    };

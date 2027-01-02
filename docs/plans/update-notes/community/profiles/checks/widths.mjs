// No page of Community's profiles is wider than its phone (the checker's find in build 127: the editor stood 401 px wide on
// every phone narrower than that). Each screen at five widths, with the longest words its fields take, in two languages.
//   APP_OUT=<export> node widths.mjs [screen,…]
import { launch, openApp, PROFILE, sleep } from "../../../system/checks/lib.mjs";
import { answers, DRESSED, member, PROFILES } from "./sample.mjs";

const WIDTHS = [320, 360, 375, 390, 434];
const LONG = {
  // One word as long as a name, a handle and a status may be: nothing in them gives a line a place to break.
  name: "Konstantinopolitanopoulos Archimandritopoulos-Papadimitriou", handle: "konstantinopolitanopouls", status: "Konstantinopolitanische-Gemeindebibliotheksverwaltung-Ost-7",
  bio: "Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbauunterbeamtengesellschaft, and then a few words more of an ordinary length so that the field is full to its end, and its counter too.",
  parish: "Our Holy Mother Anastasia the Deliverer from Potions of Constantinople, Parish 12",
  patronSaint: { slug: "anastasia-the-pharmakolytria", name: "St. Anastasia the Deliverer from Potions" },
  favoriteVerse: { ref: "1-thessalonians/5/17", label: "1 Thessalonians 5:17", href: "/bible/1-thessalonians/5/" },
};
const links = ["website", "youtube", "instagram"].map((kind) => ({ kind, label: "konstantinopolitanische-gemeindebibliotheksverwaltung.example.com", href: "https://konstantinopolitanische-gemeindebibliotheksverwaltung.example.com/" }));
const mine = { ...PROFILE, ...LONG, links, socialLinks: [{ k: "website", v: links[0].href }, { k: "instagram", v: LONG.handle }], settings: { ...PROFILE.settings, parish: LONG.parish }, cosmetics: { ...PROFILE.cosmetics, ...DRESSED }, saved: { ...PROFILE.saved, ...DRESSED } };

/** What a finger or an eye cannot reach: anything with words or to be tapped that runs past the screen's side and is in nothing that moves sideways. */
const over = (page) => page.evaluate(() => {
  const W = innerWidth, out = [], root = document.querySelector("[role=dialog] [data-profile-card]") ?? document.querySelector("main") ?? document.body;
  for (const e of [root, ...root.querySelectorAll("*")]) {
    if (e.closest("svg, [aria-hidden=true], .sr-only") || !e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })) continue;
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()), tap = e.matches("button, a[href], input, textarea, select, [role=switch], [role=radio], [role=tab]");
    if (!own && !tap && e !== root) continue;
    let moves = false; for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowX) && p.scrollWidth > p.clientWidth + 1) moves = true; }
    if (moves) continue;
    // Where the words themselves stand, not only their box; words that end in their own box with an ellipsis end there.
    const boxes = [e.getBoundingClientRect()], cut = getComputedStyle(e).textOverflow === "ellipsis" && getComputedStyle(e).overflowX !== "visible";
    if (own && !cut) { const r = document.createRange(); r.selectNodeContents(e); boxes.push(...r.getClientRects()); }
    const far = Math.max(...boxes.filter((b) => b.width > 0).map((b) => Math.max(b.right - W, -b.left)));
    if (far > 1) out.push(`${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(" ")[0]} "${(e.textContent ?? "").trim().slice(0, 24)}" by ${Math.round(far)}`);
  }
  return { page: document.scrollingElement.scrollWidth - W, out: out.slice(0, 4), many: out.length };
});

const only = process.argv[2]?.split(","), b = await launch(); let bad = 0, seen = 0;
await Promise.all([0, 1, 2].map(async (lane) => {
  const jobs = WIDTHS.flatMap((w) => ["en", "de"].flatMap((lang) => PROFILES.filter((s) => !only || only.includes(s.id)).map((s) => ({ w, lang, s })))).filter((_, i) => i % 3 === lane);
  for (const { w, lang, s } of jobs) {
    const o = { ...(s.o ?? {}), w, h: 740, lang, look: "default" };
    o.answers = { ...(o.answers ?? {}), "/api/profile/me": { state: "ok", ok: true, profile: { ...mine, ...(o.plus === false ? { subscribed: false, tier: null } : {}) } } };
    if (s.to === "/community/") o.answers = { ...o.answers, ...answers({ ...LONG, links, ...(s.id.startsWith("dressed") ? { cosmetics: DRESSED } : {}) }), "/api/community/profile": { profile: { ...member({ ...LONG, links, ...(s.id.startsWith("dressed") ? { cosmetics: DRESSED } : {}) }) } } };
    try {
      const a = await openApp(b, s.to, o);
      if (s.act) await s.act(a.page); else await sleep(600);
      const r = await over(a.page); seen++;
      if (r.page > 0 || r.many) { bad++; console.log(`${w} ${lang} ${s.id}: the page ${r.page > 0 ? `${r.page} wider` : "fits"}; ${r.many} past the side${r.out.length ? ": " + r.out.join(" | ") : ""}`); }
      await a.ctx.close();
    } catch (e) { bad++; console.log(`${w} ${lang} ${s.id}: ${String(e).slice(0, 160)}`); }
  }
}));
await b.close();
console.log(bad ? `${bad} of ${seen} screens are wider than their phone.` : `All ${seen} screens fit their phone.`);
process.exitCode = bad ? 1 : 0;

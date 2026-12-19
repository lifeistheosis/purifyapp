// Saints: the kinds as picture cards, and today's saint alone at the top (Suggestions round 2, 2A and 1A; his yes of
// 2026-12-18, "yes to all the councils items and the saints pictures"). Until then the kinds were 15 pills in a
// sideways row that hid 12 of them, and the page had two big cards, the day's saint over the Theotokos. Each card
// wears the icon of a saint of its kind, chosen so that no one stands twice on the first screens (his rule of
// 2026-11-22, "Each thing once on a screen"). Every test here fails on the code before it.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { kindFaces } from "@/components/saints/SaintsBrowser";
import { SAINT_GROUPS, groupsForSlug } from "@/lib/saints/groups";
import { SAINTS } from "@/lib/saints/saints";

const src = fs.readFileSync(path.join(process.cwd(), "components/saints/SaintsBrowser.tsx"), "utf8");
const groups = SAINT_GROUPS.filter((g) => SAINTS.some((s) => groupsForSlug(s.slug).includes(g.id))).map((g) => g.id);
const bySlug = new Map(SAINTS.map((s) => [s.slug, s]));

describe("the kinds' shelf", () => {
  const today = bySlug.get("nicholas-the-wonderworker") ?? null;
  const rest = SAINTS.filter((s) => s.slug !== today?.slug);
  const faces = kindFaces(SAINTS, rest, today, groups);

  it("gives every kind a face from a saint of that kind", () => {
    expect(faces.get("all")).toBeTruthy();
    for (const id of groups) {
      const face = faces.get(id);
      expect(face, id).toBeTruthy();
      const owner = SAINTS.find((s) => s.iconUrl === face);
      expect(owner && groupsForSlug(owner.slug).includes(id), `${id}: ${owner?.slug}`).toBe(true);
    }
  });

  it("puts no saint on two cards, nor the day's saint, the Theotokos or the first cards below on any", () => {
    const owners = [...faces.values()].map((face) => SAINTS.filter((s) => s.iconUrl === face).map((s) => s.slug));
    const firstBelow = new Set(rest.slice(0, 4).map((s) => s.slug));
    const chosen = owners.map((slugs) => slugs[0]);
    expect(new Set(chosen).size).toBe(chosen.length);
    for (const slugs of owners) {
      for (const slug of slugs) {
        expect(slug, slug).not.toBe(today?.slug);
        expect(bySlug.get(slug)?.featured, slug).toBeFalsy();
      }
      expect(slugs.some((slug) => !firstBelow.has(slug)), slugs.join(",")).toBe(true);
    }
  });

  it("wears no face of a saint the week's row above already shows (the drawing had St. Ignatius twice)", () => {
    const owner = (face: string | undefined) => SAINTS.find((s) => s.iconUrl === face)?.slug;
    const shown = [...faces.values()].map(owner).filter((slug): slug is string => !!slug);
    expect(shown.length).toBeGreaterThan(3);
    const without = kindFaces(SAINTS, rest, today, groups, [], shown);
    for (const face of without.values()) expect(shown, owner(face)).not.toContain(owner(face));
    expect(src).toContain("kindFaces(saints, rest, todays, groupPills.map((g) => g.id), newSaints, week.flatMap((d) => d.saints.map((x) => x.slug)))");
  });

  it("wears a new saint's icon on the New card, when there are new ones", () => {
    const fresh = ["theodora-the-empress", "the-twelve-apostles"].map((slug) => bySlug.get(slug)).filter((s) => !!s);
    const withNew = kindFaces(SAINTS, rest, today, groups, fresh);
    const face = withNew.get("new");
    if (fresh.some((s) => s.iconUrl)) expect(fresh.map((s) => s.iconUrl)).toContain(face);
  });

  it("is a shelf of picture cards, the New one among them, and no longer pills", () => {
    expect(src).toContain('data-kind-shelf=""');
    expect(src).toContain("function KindCard(");
    expect(src).not.toContain("<FilterPill");
    expect(src).not.toContain("<ChipScroller");
    expect(src).not.toMatch(/MOCK/);
    expect(src).toMatch(/\{newCount > 0 \? \(\s*<KindCard label=\{t\("library\.new"\)\}/);
    // The words on the card's own ground, below the picture: over gold icons they fell to 1.9:1 (the drawing's checkMock).
    const card = src.slice(src.indexOf("function KindCard("));
    expect(card.indexOf("<ArrivingImage")).toBeLessThan(card.indexOf("{label}"));
    expect(card).toContain('className="dark-island relative block h-[112px] w-full shrink-0 overflow-hidden"');
  });

  it("leads with today's saint alone: the Theotokos's card only on a day with none here", () => {
    expect(src).toContain("{todays ? null : featured.map((s) => (");
    expect(src).toContain("saints.filter((s) => (todays ? true : !s.featured) && s.slug !== todays?.slug)");
  });

  it("names its preferred faces by saints that are here", () => {
    const prefer = src.slice(src.indexOf("const PREFER"), src.indexOf("};", src.indexOf("const PREFER")));
    for (const [, slug] of prefer.matchAll(/"([a-z0-9-]+)"/g)) {
      if (groups.includes(slug as never) || slug === "all") continue;
      expect(bySlug.has(slug), slug).toBe(true);
    }
  });
});

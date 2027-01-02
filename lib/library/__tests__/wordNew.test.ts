// The word New on a new thing in its list (his word, 2026-12-26: "i like the new i just dont like how its placed and
// looks"). It was a red pill over the name. What a reader would notice if this broke: a badge that pushes the name down
// and makes the new rows taller than the rest, a small fact cut in the middle, or New still said after it was opened.

import fs from "node:fs";
import path from "node:path";

import { createElement as el, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/i18n/MessagesProvider", () => ({ useTranslate: () => ({ t: (k: string) => (k === "library.new" ? "New" : k) }) }));
vi.mock("@/lib/library/newMarks", () => ({
  NEW_RELEASE: "2.1",
  holdNew: () => () => {},
  inRelease: () => false,
  markAllSeen: () => {},
  markSeen: () => {},
  useNewMarks: () => ({ isNew: (href: string) => href === "/new" }),
}));
vi.mock("@/lib/library/seenSync", () => ({ startSeenSync: () => () => {} }));
vi.mock("@/lib/supabase/client", () => ({ createClient: () => null }));

import { NewFirst, NewUntilOpened } from "@/components/library/NewMarks";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const drawn = (node: ReactNode) => renderToStaticMarkup(el("p", null, node));
const words = (html: string) => html.replace(/<[^>]+>/g, "");

describe("New on a small line", () => {
  it("is the first of the line's facts, and is gone once the thing is opened", () => {
    expect(words(drawn(el(NewFirst, { href: "/new", children: "Feast April 25" })))).toBe("New · Feast April 25");
    // Opened: the line as it stands, with nothing round it.
    expect(drawn(el(NewFirst, { href: "/opened", children: "Feast April 25" }))).toBe("<p>Feast April 25</p>");
  });

  it("takes a line's facts apart, so that only the last gives way where there is no room", () => {
    const html = drawn(el(NewFirst, { href: "/new", facts: [el("i", { key: 1 }, "532\u2013537"), null, el("i", { key: 2 }, "Constantinople")], children: "as it stands" }));
    expect(words(html)).toBe("New · 532\u2013537 · Constantinople");
    expect(html).not.toContain("as it stands");
    // The word and each fact are the line's own children: what falls below the line is not shown.
    expect(html.match(/<span class="new-first">/g)).toHaveLength(1);
    expect(html.match(/<span> · /g)).toHaveLength(2);
  });

  it("stays one line, and never cuts a fact in the middle", () => {
    const css = read("app/globals.css");
    const rule = css.slice(css.indexOf("\n.new-first {"), css.indexOf("}", css.indexOf("\n.new-first {")));
    expect(rule).toMatch(/flex-wrap: wrap;/);
    expect(rule).toMatch(/max-height: calc\(1lh \+ 4px\);/);
    expect(rule).toMatch(/overflow: hidden;/);
    expect(css).toMatch(/\.new-first > \* \{\s*white-space: pre;\s*\}/);
  });

  it("runs on over a second line on a tile, whose words stand at its foot", () => {
    const html = drawn(el(NewFirst, { href: "/new", runsOn: true, children: "Prayer rope" }));
    expect(words(html)).toBe("New · Prayer rope");
    expect(html).not.toContain("new-first");
    expect(read("components/mobile/SoftTiles.tsx")).toMatch(/<NewFirst href=\{href\} runsOn>/);
  });
});

describe("New where the small fact has a narrow place", () => {
  it("stands in the fact's place until the thing is opened", () => {
    expect(words(drawn(el(NewUntilOpened, { href: "/new", className: "text-paper/55", children: "~8 min" })))).toBe("New");
    expect(drawn(el(NewUntilOpened, { href: "/opened", className: "text-paper/55", children: "~8 min" }))).toBe('<p><span class="text-paper/55">~8 min</span></p>');
    expect(drawn(el(NewUntilOpened, { href: "/opened", className: "text-paper/55" }))).toBe("<p></p>");
  });
});

describe("how the word looks", () => {
  it("is plain and white, never a filled badge, and is said once", () => {
    for (const node of [el(NewFirst, { href: "/new", children: "Feast April 25" }), el(NewUntilOpened, { href: "/new", className: "font-sans text-paper/55" })]) {
      const html = drawn(node);
      expect(html.match(/data-new-mark/g)).toHaveLength(1);
      expect(html).toMatch(/class="[^"]*\btext-paper\b(?!\/)[^"]*"[^>]*>New</);
      expect(html).not.toMatch(/crimson|\bbg-|rounded|sr-only|text-paper\/55/);
    }
  });

  it("is the same on the website's front page, in the release's own line, with no light behind it", () => {
    const chip = read("components/marketing/WhatsNewChip.tsx");
    expect(chip).toMatch(/<span data-new-mark="" className="font-semibold text-paper">\s*\{t\("library\.new"\)\}/);
    expect(chip.indexOf('t("library.new")')).toBeLessThan(chip.indexOf("{version} · {tagline}"));
    expect(chip).not.toMatch(/bg-premium|new-glow/);
    expect(read("app/globals.css")).not.toMatch(/new-glow/);
  });

  it("stands under the name or beside it, never over it", () => {
    for (const [file, name] of [
      ["components/saints/SaintRow.tsx", "{saint.name}"],
      ["components/chants/ChantRow.tsx", "{t(chantTitleKey(row.key))}"],
      ["components/mobile/SoftTiles.tsx", "{label}"],
      ["components/theology/StudyShelves.tsx", "{study.title}"],
      ["components/settings/LitPanel.tsx", "<Words label={label}"],
      ["components/prayers/home/PrayersHome.tsx", "{t(way.nameKey)}"],
      ["app/(app)/heresies/page.tsx", "{h.name}"],
      ["app/(app)/topics/page.tsx", "{card.title}"],
      ["app/(app)/apologetics/page.tsx", "{answer.title}"],
    ] as const) {
      const src = read(file);
      const at = src.search(/<(?:NewFirst|NewUntilOpened)\s+href=/);
      expect(src.indexOf(name), file).toBeGreaterThan(0);
      expect(at, file).toBeGreaterThan(src.indexOf(name));
    }
    // A history story's small line stands over its title for every story: the word is in that line, not over it.
    expect(read("components/history/EventRow.tsx")).toMatch(/<p className="font-sans text-caption font-semibold text-paper\/60 tabular-nums">\s*<NewFirst/);
  });
});

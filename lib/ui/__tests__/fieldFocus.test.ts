import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * No box around a tapped field (the owner's word of 2026-11-10, build 89
 * note 11): "A lot of times when you click something and you have to search,
 * it appears a white box or a red box. like outline. I don't like that."
 *
 * A field a finger has reached shows it is active the house's quiet way: its
 * own fill and a fine edge in the palette's ink, with the caret. Never a
 * thick ring, never red. The keyboard's ring stays for keyboard users.
 *
 * What would go wrong if this broke: the thick white ring back round every
 * field after a tap (it came from the keyboard's ring, kept on text fields,
 * and from rings each field drew of its own), or brought back mid-word by a
 * typed space, which used to count as reaching for the page by keyboard.
 */

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const css = read("app/globals.css");

/** Every .tsx under a folder, but the admin's (a tool of its own, with its own theme). */
function sources(dir: string): string[] {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((d) => {
    const rel = path.join(dir, d.name);
    if (d.isDirectory()) return d.name === "admin" || d.name === "__tests__" ? [] : sources(rel);
    return d.name.endsWith(".tsx") ? [rel] : [];
  });
}

/** Each text field's own attributes: from its tag to the first unbraced ">". */
function fields(src: string): string[] {
  const out: string[] = [];
  for (const m of src.matchAll(/<(input|textarea|select)\b/g)) {
    let depth = 0;
    let j = m.index! + m[0].length;
    for (; j < src.length; j++) {
      const c = src[j];
      if (c === "{") depth++;
      else if (c === "}") depth--;
      else if (c === ">" && depth === 0) break;
    }
    const attrs = src.slice(m.index!, j);
    if (/type=["'](checkbox|radio|range|button|submit|reset|file|hidden|color)["']/.test(attrs)) continue;
    out.push(attrs);
  }
  return out;
}

describe("a tapped field", () => {
  it("shows a fine edge in the palette's ink, not the keyboard's ring", () => {
    const rule = css.slice(css.indexOf(':where(html[data-input="pointer"]) :where(input:not('));
    expect(rule.length).toBeGreaterThan(0);
    const body = rule.slice(rule.indexOf("{"), rule.indexOf("}"));
    expect(body).toContain("outline: 1px solid color-mix(in srgb, var(--color-paper) 32%, transparent);");
    expect(body).toContain("outline-offset: -1px;");
    // At the weight of :focus-visible alone, so a field's own way wins.
    expect(rule.slice(0, rule.indexOf("{"))).not.toMatch(/(^|[^(])\b(html|input|textarea)\[/);
    // A field inside a box that lights as a whole draws nothing of its own.
    expect(css).toMatch(/:where\(\[class\*="focus-within:"\]\) :where\(input, textarea, select\):focus-visible \{\s*outline: none;/);
  });

  it("keeps only its own quiet focus where it has one, in the palette's ink", () => {
    // The arbiter's ruling of 2026-11-10: a field that lights its own fill or
    // edge as it is reached keeps only that, not the fine edge as well. The one field (.ui-field) does.
    expect(css).toMatch(
      /:where\(html\[data-input="pointer"\]\) :where\(input, textarea, select, \[contenteditable="true"\]\):where\(\.ui-field, \[class\*="focus:bg-"\], \[class\*="focus:border-"\], \[class\*="focus-visible:bg-"\], \[class\*="focus-visible:border-"\]\):focus-visible \{\s*outline: none;/,
    );
    // After the fine edge, so it wins it at the same weight.
    expect(css.indexOf('[class*="focus:bg-"]')).toBeGreaterThan(css.indexOf(':where(html[data-input="pointer"]) :where(input:not('));
    // Each such field's own way is a fill or an edge in the palette's ink, never clear, gold or red.
    const files = [...sources("app"), ...sources("components")];
    const own = files.flatMap((f) => fields(read(f)).flatMap((attrs) => [...attrs.matchAll(/\b(?:focus|focus-visible):(?:bg|border)-[^\s"`}]+/g)].map((m) => `${f}: ${m[0]}`)));
    // The one field (app/pieces.css, .ui-field) has neither: these are the few that stand in a box of their own, and fewer as
    // each page comes onto it. The reading finds them at all.
    expect(own.length).toBeGreaterThan(0);
    expect(own.filter((o) => !/:(?:bg|border)-(?:paper\/(?:\[0\.\d+\]|\d+)|quiet|ink)$/.test(o))).toEqual([]);
  });

  it("fades its edge in from clear, never flashing the text's colour first", () => {
    // transition-colors moves outline-color too: at rest a field's edge is clear.
    expect(css).toMatch(/@layer base \{\s*:where\(input, textarea, select, \[contenteditable="true"\]\) \{\s*outline-color: transparent;/);
  });

  it("keeps the keyboard's ring for keyboard users", () => {
    expect(css).toMatch(/\*:focus-visible \{[^}]*outline: 2px solid color-mix\(in srgb, var\(--color-paper\) 70%, transparent\);/);
    expect(css).toContain('html[data-input="pointer"] *:focus-visible:not(input, textarea, select, [contenteditable="true"])');
  });

  it("shows the quiet edge when the page focuses it by itself, before any touch", () => {
    // The campaigns chat's item 11: the page for a new post, opened at its own
    // address, focused its title and drew the keyboard's ring round it,
    // because pointer mode waited for the first tap. The page starts in it.
    const layout = read("app/layout.tsx");
    const html = layout.slice(layout.indexOf("<html"), layout.indexOf("<body"));
    expect(html).toContain('data-input="pointer"');
    // And the reader's first key that moves still sets keyboard mode.
    expect(read("components/ui/InputModality.tsx")).toContain('if (NAV_KEYS.has(e.key)) set("keyboard");');
  });

  it("is not counted as keyboard use when a space or Enter is typed into it", () => {
    const modality = read("components/ui/InputModality.tsx");
    expect(modality).toContain('if (e.key !== "Tab" && e.key !== "Escape" && isEditable(e.target)) return;');
    expect(modality.indexOf("isEditable(e.target)")).toBeLessThan(modality.indexOf('if (NAV_KEYS.has(e.key)) set("keyboard");'));
  });

  it("holds a field that shows it in its own way to the same quiet: the search field has no ring and no glow", () => {
    // The search pill kept a way of its own under the standard above (a 58 percent white edge, a 3px ring
    // and a 24px glow, build 80). His word names search outright, so its own way is the quiet one too.
    const at = css.indexOf(".search-field:focus-within,\n.search-door:focus-visible {");
    expect(at).toBeGreaterThan(-1);
    const body = css.slice(at, css.indexOf("}", at));
    expect(body).toContain("border-color: var(--quiet);");
    expect(body).not.toMatch(/box-shadow|outline/);
    // Every other tapped field wears a fine edge.
    expect(css).toContain("outline: 1px solid color-mix(in srgb, var(--color-paper) 32%, transparent);");
    // The keyboard keeps its ring there, as everywhere.
    expect(css).toMatch(/html\[data-input="keyboard"\] \.search-field:focus-within,\s*html\[data-input="keyboard"\] \.search-door:focus-visible \{[^}]*outline: 2px solid color-mix\(in srgb, var\(--color-paper\) 70%, transparent\);/);
  });

  it("lights a box round a field as a whole, never a second edge inside it", () => {
    // Build 103 note 2, the owner, 2026-12-05, on a link's platform after a
    // choice ("also unoptimized in UI"): "Instagram" stood in a thin white box
    // inside its pill. The chooser drew the tapped field's fine edge round
    // itself, inside the pill that held it. A box round a field lights as a
    // whole (a focus-within: utility on the box), and the field inside it then
    // draws nothing (the rule above). Held for every box with a full border
    // round one field, in app/ and components/.
    const loose: string[] = [];
    for (const f of [...sources("app"), ...sources("components")]) {
      const src = read(f);
      for (const m of src.matchAll(/<(label|div|span)\b/g)) {
        let depth = 0;
        let j = m.index! + m[0].length;
        for (; j < src.length; j++) {
          const c = src[j];
          if (c === "{") depth++;
          else if (c === "}") depth--;
          else if (c === ">" && depth === 0) break;
        }
        const attrs = src.slice(m.index!, j);
        // A full border (not a one-sided divider), on a box that does not light as a whole.
        if (attrs.endsWith("/") || !/className="(?:[^"]*\s)?border[\s"]/.test(attrs) || attrs.includes("focus-within:")) continue;
        const close = src.indexOf(`</${m[1]}>`, j);
        const body = src.slice(j + 1, close === -1 ? j + 1 : close);
        // A box round one field is short; a whole form is not a box round a field.
        if (body.length > 1500 || new RegExp(`<${m[1]}\\b`).test(body)) continue;
        if (fields(body).length > 0) loose.push(`${f}:${src.slice(0, m.index).split("\n").length}`);
      }
    }
    expect(loose).toEqual([]);
    // The links' platform, where he saw it. From build 103 note 4 (his yes to the
    // drawing, 2026-12-05) it is a button that opens the house's sheet: one box,
    // with no field inside it to draw a second edge.
    const editor = read("components/community/profile/ProfileEditor.tsx");
    expect(editor).not.toMatch(/<select\b/);
    const choosers = read("components/community/profile/ProfileChoosers.tsx");
    const platform = choosers.slice(choosers.indexOf("export function PlatformChooser"));
    const pill = platform.slice(platform.indexOf("<button"), platform.indexOf("</button>"));
    expect(pill).toMatch(/className="[^"]*\bui-(?:quiet|field|row)\b/);
    expect(fields(pill)).toEqual([]);
  });

  it("draws no ring of its own, and nothing gold or red, anywhere a reader types", () => {
    const files = [...sources("app"), ...sources("components")];
    const found = files.flatMap((f) => fields(read(f)).map((attrs) => ({ f, attrs })));
    // The sweep found 136 fields in 2026-11; far fewer means the scan broke.
    expect(found.length).toBeGreaterThan(100);
    const bad = found
      .filter(({ attrs }) => /\b(?:focus|focus-visible|focus-within):(?:ring\b|ring-|outline-(?!none)|border-(?:gold|crimson|red)|ring-(?:gold|crimson|red))/.test(attrs))
      .map(({ f, attrs }) => `${f}: ${attrs.slice(0, 80).replace(/\s+/g, " ")}`);
    expect(bad).toEqual([]);
  });

  // The admin's own ring outweighed the site's rule, so its fields wore the box until 2026-12-23.
  it("draws no box round a tapped field in the admin either, and a search shows one cross", () => {
    const admin = read("app/admin/admin-theme.css");
    const ring = admin.indexOf(".adm input:focus-visible,");
    const tapped = admin.indexOf('html[data-input="pointer"] .adm :is(input:not(');
    expect(ring).toBeGreaterThan(-1);
    expect(tapped).toBeGreaterThan(ring);
    const rule = admin.slice(tapped, admin.indexOf("}", tapped));
    expect(rule).toMatch(/select, textarea\):focus-visible/);
    expect(rule).toMatch(/outline: 1px solid color-mix\(in srgb, var\(--adm-accent\) 40%, transparent\);/);
    expect(rule).toMatch(/outline-offset: -1px;/);
    expect(admin).toMatch(/\.adm input\[type="search"\]::-webkit-search-cancel-button \{\s*appearance: none;/);
  });
});

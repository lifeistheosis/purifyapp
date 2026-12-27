import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// His word, 2026-12-02: "can you copy the design assets that our SSM board has and incorporate that
// same design into our admin panel? (1:1 design asset copy and incorporate into it)". The values are
// the board's own, read off its published page as it draws (its address is kept out of this public repository).

const read = (f: string) => readFileSync(join(process.cwd(), f), "utf8");
const SHELL = read("components/admin/AdminShell.tsx");
const THEME = read("app/admin/admin-theme.css");

describe("the admin in the SSM board's look", () => {
  it("is set in the board's face, Inter, with Plex Mono for figures", () => {
    const layout = read("app/admin/layout.tsx");
    // The faces kept in the project since 2026-12-16 (his word: "Fix the fonts"), set by next/font/local.
    expect(layout).toContain('import { ADMIN_FACES } from "./fonts/google";');
    expect(layout).toContain("`--adm-font-sans:${ADMIN_FACES.sans};`");
    const faces = read("app/admin/fonts/google/index.ts");
    expect(faces).toContain('sans: "\\"Inter\\", \\"Inter Fallback\\""');
    expect(faces).toContain('mono: "\\"IBM Plex Mono\\", \\"IBM Plex Mono Fallback\\""');
  });

  it("has the board's rail: 252px, a shade off the ground, the open page on a quiet fill", () => {
    expect(THEME).toContain("--adm-rail-w: 252px;");
    expect(THEME).toContain("--adm-rail: rgb(14 14 14 / 0.5);");
    expect(THEME).toContain("--adm-nav-on: rgb(255 255 255 / 0.08);");
    expect(THEME).toContain("--adm-search: rgb(255 255 255 / 0.045);");
    expect(THEME).toContain("--adm-content-max: 1176px;");
  });

  it("opens with the house's cross on its plate and the half of the panel you are in, then Jump to", () => {
    expect(SHELL).toContain("<Workspace isOwner={isOwner} mode={mode} onChange={switchMode} />");
    expect(SHELL).toContain("<TabSearch tabs={searchable} onSelect={select} rail />");
    expect(read("components/admin/TabSearch.tsx")).toContain('placeholder={rail ? "Jump to" : "Search"}');
  });

  it("names each group in small capitals and draws every page as a row with its mark", () => {
    expect(SHELL).toContain('className="px-2.5 pb-1 pt-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.06em]"');
    expect(SHELL).toContain("{ADMIN_TAB_ICONS[page.id] ?? ADMIN_TAB_ICON_FALLBACK}");
  });

  it("sets a page's views in under it with no line down their side and no bar beside the chosen one", () => {
    expect(THEME).not.toContain(".adm-rail-views::before");
    expect(THEME).not.toContain('.adm-rail-view[aria-current="page"]::before');
  });

  it("heads a page with its name, its sentence and a hairline on a computer, and with one slim bar on a phone", () => {
    expect(SHELL).toContain('className={booted && lg ? "adm-head mb-6 border-b pb-4" : "hidden"}');
    expect(SHELL).toContain('{lg ? null : <PhoneBar title={booted ? page.label : ""} tabs={searchable} onSelect={select} />}');
  });

  // His word, 2026-12-02: "that same glassmorphism and clear design like how the ssm board has it".
  it("stands on the board's faded light, fixed behind everything, under thin glass", () => {
    expect(THEME).toMatch(/\.adm-page::before \{[^}]*position: fixed;\s*inset: -120px;\s*z-index: -1;[^}]*background: var\(--adm-amb\) center \/ cover no-repeat;\s*opacity: 0\.85;/);
    expect(THEME).toMatch(/--adm-amb-ops: url\("data:image\/jpeg;base64,/);
    expect(SHELL).toMatch(/<div\s+className="adm adm-page min-h-\[100dvh\]"[^>]*data-adm-side=\{mode\}\s*>/);
    expect(THEME).toContain("--adm-panel: rgb(18 18 18 / 0.55);");
    // A menu or a list of results was smoked glass here until his word of 2026-12-04 ("another thing
    // see through"): what opens over the page now stands on the solid sheet (floatingSolid.test.ts).
    expect(THEME).toMatch(/\.adm :is\(\[role="menu"\], \[role="listbox"\]\),\s*\.adm\.adm-glass \{[^}]*background: var\(--adm-sheet\) !important;/);
  });
});

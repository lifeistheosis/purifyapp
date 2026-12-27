import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * The bell on the computer's top bar (2.1; his word, 2026-12-11: "add a
 * notification ... at the top right next to support. So on the left of
 * support, there's like a little notification. But this notification is only
 * created when the user makes an account and they're logged into the account").
 *
 * What would go wrong if this broke: a reader on a computer never sees a reply,
 * Purify's notice or an order's news, as the bar had no bell; or a reader with
 * no account is shown a bell for an inbox they cannot have; or the bell opens a
 * sheet that is hidden on a wide screen.
 */

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

describe("the computer's top bar", () => {
  const nav = read("components/nav/AppNav.tsx");

  it("draws the bell left of the reader's picture, for a reader signed in alone", () => {
    // Left of Support, his word; Support went into the picture's menu (2.1, his yes,
    // docs/plans/v2.1/topbar-revamp/), so the bell stands where Support began.
    const bell = nav.indexOf("{signedIn ? <NotificationsButton desktop /> : null}");
    const picture = nav.indexOf("<AccountMenu");
    expect(bell).toBeGreaterThan(0);
    expect(picture).toBeGreaterThan(bell);
    // After the section's "i" or its kept place, so that place stays first in the group.
    expect(nav.indexOf('data-section-info-place=""')).toBeLessThan(bell);
  });

  it("opens the phone's own sheet where the room is narrow", () => {
    expect(read("components/nav/NotificationsButton.tsx")).toContain("desktop={desktop}");
    expect(read("components/nav/NotificationsSheet.tsx")).toContain('bodyClassName="pt-1" desktop={desktop}>');
  });
});

/**
 * From 768 wide the website's bell opens a panel that hangs from it (note 67; his word, 2026-12-26: "Make the
 * notifications on desktop horizontal with its own optimized design rather than vertical", and his "Yes" to the
 * drawing on 2026-12-27).
 *
 * What would go wrong if this broke: the panel shows in the apps, which keep their sheet; the bell opens it and cannot
 * close it; the page is darkened behind it; or a keyboard is left nowhere when it closes or a row goes.
 */
describe("the bell's panel on a wide screen", () => {
  const sheet = read("components/nav/NotificationsSheet.tsx");
  const panel = read("components/nav/bell/BellPanel.tsx");

  it("is the website's alone, from 768 wide; a phone and the apps keep the sheet", () => {
    expect(sheet).toContain("const wide = useComputerWide() && desktop && !native;");
    expect(sheet).toContain("if (!wide) {");
    expect(panel).toContain('const WIDE = "(min-width: 768px)";');
  });

  it("is closed by the bell, Escape, a click beside it, another page and a keyboard that walks out", () => {
    expect(read("components/nav/NotificationsButton.tsx")).toContain("onClick={open ? close : openSheet}");
    expect(panel).toContain("useEscape(open, onClose);");
    expect(panel).toContain("return pressBeside(() => ref.current, onClose);");
    expect(panel).toMatch(/openedOn\.current = pathname;\s*if \(open\) onClose\(\);/);
    expect(panel).toContain('if (menus.some((el) => el.getAttribute("aria-expanded") === "true")) onClose();');
    expect(panel).toContain("if (open && walkedOut(to, e.currentTarget)) onClose();");
  });

  it("gives the focus back to the bell, and to the next row when one is removed", () => {
    expect(panel).toMatch(/querySelector<HTMLElement>\(BELL\)\?\.focus/);
    expect(panel).toContain("onRemove={() => removeRow(item)}");
  });

  it("darkens nothing behind it and holds no light: no scrim, no blur, no glow", () => {
    expect(panel).not.toMatch(/backdrop|blur|radial-gradient|bg-night\/60|shadow-\[0_0/);
    expect(panel).toContain("motion-reduce:transition-none");
  });

  it("cuts a long reply at its own end, whichever way it is written", () => {
    expect(panel).toContain('dir="auto"');
    expect(panel).toContain("[overflow-wrap:anywhere]");
  });
});

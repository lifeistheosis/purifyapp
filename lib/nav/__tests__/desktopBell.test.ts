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

  it("opens the phone's own sheet, shown on a wide screen", () => {
    expect(read("components/nav/NotificationsButton.tsx")).toContain("desktop={desktop}");
    expect(read("components/nav/NotificationsSheet.tsx")).toContain('bodyClassName="pt-1" desktop={desktop}>');
  });
});

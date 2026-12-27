// Whose name day the first screen says it is. What a reader would notice if this broke: they sign out on their name day
// and the next person to open Today is told it is theirs.
import { afterEach, describe, expect, it, vi } from "vitest";

import { TODAY_PATRON_KEY } from "@/lib/profile/patronEvent";
import { readNameDayToday } from "@/lib/profile/useNameDayToday";
import { todayKey } from "@/lib/rhythm/dayKey";

/** This device, with a session's reader or none, and what Today kept. */
function device(reader: string | null, kept: object) {
  const cookie = reader ? `sb-x-auth-token=base64-${Buffer.from(JSON.stringify({ user: { id: reader } })).toString("base64url")}` : "";
  const localStorage = { length: 0, key: () => null, getItem: (k: string) => (k === TODAY_PATRON_KEY ? JSON.stringify(kept) : null) };
  vi.stubGlobal("document", { cookie });
  vi.stubGlobal("localStorage", localStorage);
  vi.stubGlobal("window", { localStorage });
}

afterEach(() => vi.unstubAllGlobals());

describe("the name day at the head of Today", () => {
  const kept = { day: todayKey(), who: "one", slug: "basil", on: true };

  it("is said to the reader it was found for", () => {
    device("one", kept);
    expect(readNameDayToday()).toBe(true);
  });

  it("is not said to a guest after they sign out, nor to the next reader", () => {
    for (const reader of [null, "two"]) {
      device(reader, kept);
      expect(readNameDayToday(), String(reader)).toBe(false);
    }
    device(null, { ...kept, who: undefined });
    expect(readNameDayToday()).toBe(false);
  });
});

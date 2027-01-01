// A reader's own file, taken away (lib/share/takeAway.ts). In the apps Export on the page Data saved no file and said
// "Exported 12 entries": the WebView saves no downloads, and the page never asked (the fixes, January 2027).
import { readFileSync } from "node:fs";

import { beforeEach, describe, expect, it, vi } from "vitest";

const phone = vi.hoisted(() => ({ native: true, went: "shared", shared: [] as string[], downloaded: [] as string[], saves: true }));
vi.mock("@/lib/platform/native", () => ({ isNativeClient: () => phone.native }));
vi.mock("@/lib/share/shareImage", () => ({
  shareFile: async (_blob: Blob, name: string) => (phone.shared.push(name), phone.went),
}));
vi.mock("@/lib/ui/downloadFile", () => ({ downloadFile: (_blob: Blob, name: string) => (phone.downloaded.push(name), phone.saves) }));

import { takenAlong } from "@/components/profile/ProfileData";
import { takeAway } from "@/lib/share/takeAway";

const take = () => takeAway("mine.json", "{}", "application/json");

beforeEach(() => Object.assign(phone, { native: true, went: "shared", shared: [], downloaded: [], saves: true }));

describe("a file taken away", () => {
  it("goes through the phone's share sheet in the apps, and is taken only when it was", async () => {
    expect(await take()).toBe("taken");
    expect(phone).toMatchObject({ shared: ["mine.json"], downloaded: [] });
    phone.went = "dismissed";
    expect(await take()).toBe("dismissed");
    // No share sheet: what the WebView says of a download is no file.
    for (const went of ["saved", "failed"]) {
      phone.went = went;
      expect(await take(), went).toBe("failed");
    }
  });

  it("is a download in a browser", async () => {
    phone.native = false;
    expect(await take()).toBe("taken");
    phone.saves = false;
    expect(await take()).toBe("failed");
    expect(phone).toMatchObject({ shared: [], downloaded: ["mine.json", "mine.json"] });
  });

  it("is how both pages that give one do it, and Data says so only once it was taken", () => {
    const data = readFileSync("components/profile/ProfileData.tsx", "utf8");
    const library = readFileSync("components/account/ExportLibrary.tsx", "utf8");
    for (const page of [data, library]) {
      expect(page).toContain("takeAway(`purify-");
      expect(page).not.toContain("downloadFile(");
    }
    expect(data).toMatch(/if \(went === "taken"\) setMsg\(tn\("ui\.exportedEntries"/);
  });
});

it("a phone's own notifications go into no file, and no file brings another phone's", () => {
  expect(takenAlong("purify:journal")).toBe(true);
  expect(takenAlong("purify:push.native-token")).toBe(false);
  expect(takenAlong("sb-session")).toBe(false);
  expect(readFileSync("components/profile/ProfileData.tsx", "utf8").match(/if \(!takenAlong\(k\)\) continue;/g)).toHaveLength(2);
});

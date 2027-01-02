// What the users' Vault promises a reader (the update notes' N86; docs/plans/update-notes/community/account/README.md, 6):
// it is theirs alone, it says no zero and nothing that is missing, and never which prayer they said. And its one door is where
// they look for it.
//
// This reads the source. How it is drawn and moves in the built app: docs/plans/update-notes/own/checks/vault-reader.mjs opens
// it as a made-up reader, and section 100 of scripts/export-walk.mjs walks it.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { getMessages } from "@/lib/i18n";
import { activityFor } from "@/lib/desktop/activity";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8").replace(/\r\n/g, "\n");
/** The code without its notes. */
const code = (rel: string) => read(rel).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
const DIR = "components/usersVault";
const PARTS = fs.readdirSync(path.join(process.cwd(), DIR)).filter((f) => /\.tsx?$/.test(f)).map((f) => `${DIR}/${f}`);

describe("the users' Vault", () => {
  it("is the reader's alone: no search engine, no other reader and no other service is told of it", () => {
    expect(read("app/(app)/vault/page.tsx")).toContain("robots: { index: false, follow: false }");
    // What a computer's Discord may show of a reader's reading (lib/desktop/activity.ts) never names it.
    for (const level of ["off", "app", "reading"] as const) expect(JSON.stringify(activityFor("/vault", level, "Your Vault | Purify"))).not.toMatch(/vault/i);
    // Nothing of it is sent anywhere: the store reads, and writes to this phone alone.
    const store = code("lib/usersVault/store.ts");
    expect(store).not.toMatch(/\)\s*\.(insert|upsert|update|delete)\(|\.rpc\(|apiFetch|method: "(POST|PUT|PATCH|DELETE)"/);
    for (const key of store.matchAll(/_KEY = "([^"]+)"/g)) expect(key[1]).toMatch(/^purify:vault\./);
  });

  it("asks the account for its days and the plans read to their end, never for which prayer was said", () => {
    const store = code("lib/usersVault/store.ts");
    expect(store).toContain('own("prayed_on").gte("prayed_on", before.from || "2026-01-01")');
    expect(store).toContain('own("rule_id, prayed_on").like("rule_id", "plan:%")');
    expect([...store.matchAll(/own\("([^"]+)"\)/g)].map((m) => m[1])).toEqual(["prayed_on", "rule_id, prayed_on"]);
    expect(store).toContain('.eq("user_id", of)');
  });

  it("says no zero, no minutes, no price, no rank and nothing that is missing", () => {
    const en = getMessages("en") as Record<string, string>;
    const said = Object.entries(en).filter(([k]) => k.startsWith("vaultNew."));
    expect(said.length).toBeGreaterThan(20);
    for (const [k, v] of said) {
      expect(v, k).not.toMatch(/\b(only \d|missing|minutes?|hours?|rank|top \d|more than|better|percent|%|of \{)/i);
      expect(v, k).not.toMatch(/[—$€£]|prayed|prayers? said/i);
    }
    // Each count is drawn only when there is one.
    expect(code(`${DIR}/Figures.tsx`)).toContain("].filter((f) => f.n > 0);");
    expect(code(`${DIR}/VaultDoor.tsx`)).toContain("(n ? [tn(`vaultNew.door.${what}`, n)] : [])");
    expect(code(`${DIR}/VaultPage.tsx`)).toContain("{held ? <span");
    expect(code(`${DIR}/VaultPage.tsx`)).toContain('vault.days ? tn("vaultNew.days", vault.days) : t("vaultNew.daysNone")');
  });

  it("says once what lives on this device alone, to who has no Plus, with nothing to press", () => {
    const page = code(`${DIR}/VaultPage.tsx`);
    expect(page).toContain('{vault.of && plus === false ? <>{t("vaultNew.phone")} </> : null}');
    for (const part of PARTS) expect(code(part), part).not.toMatch(/\/pricing|\/premium|UpgradeModal|PlusLock|usePaywall/);
  });

  it("has one door on You and one on a computer's own page, and holds Purify Wrapped's", () => {
    expect(code("components/mobile/YouMobile.tsx")).toContain('<VaultDoor className="mb-6" />');
    expect(code("components/profile/YourLife.tsx")).toContain("<VaultDoor />");
    expect(code("components/mobile/YouMobile.tsx")).not.toContain("WrappedDoor");
    expect(code(`${DIR}/VaultPage.tsx`)).toContain("<WrappedDoor");
    // Its stones are laid once it is near, and never in one go: the page opens without them.
    expect(code("components/wrapped/WrappedDoor.tsx")).toMatch(/new IntersectionObserver\([\s\S]*draw\(\);/);
    expect(code("lib/wrapped/still.ts")).not.toContain("atOnce");
    // The door and the page are one arch, which grows from the one into the other (lib/ui/routeMotion.ts).
    expect(code(`${DIR}/VaultDoor.tsx`)).toContain('carry="users-vault"');
    expect(code(`${DIR}/VaultPage.tsx`)).toContain('carryInto="users-vault"');
    // The door shows the stones already seen: the new ones go in inside, before the reader's eyes.
    expect(code(`${DIR}/VaultDoor.tsx`)).toContain("<Arch days={seen} seen={seen}");
  });

  it("stands still with motion off", () => {
    const arch = code(`${DIR}/Arch.tsx`);
    expect(arch).toContain("const from = still ? days : seen;");
    expect(code(`${DIR}/VaultPage.tsx`)).toContain("if (!canMoveInPage() || !from || !was) {");
    expect(code(`${DIR}/Treasure.tsx`)).toMatch(/transition-transform duration-700[^"]*motion-reduce:transition-none/);
  });
});

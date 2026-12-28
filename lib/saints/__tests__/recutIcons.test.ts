// A letter already sent names a saint's icon by its address on the website. An icon cut again under a new name (2.1,
// docs/plans/v2.1/pictures/README.md) must still open from there.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { GET } from "@/app/(app)/saints/icons/[file]/route";
import { RECUT } from "@/lib/journal/covers";

const ask = (file: string) => GET(new Request("https://purifyapp.net/"), { params: Promise.resolve({ file }) });

describe("an icon's old address", () => {
  it.each(Object.entries(RECUT))("%s is sent on to %s, which is there", async (old, now) => {
    const res = await ask(old);
    expect(res.status).toBe(308);
    expect(res.headers.get("Location")).toBe(`/saints/icons/${now}`);
    expect(fs.existsSync(path.join(process.cwd(), "public/saints/icons", now))).toBe(true);
    expect(RECUT[now], "never sent on twice").toBeUndefined();
  });

  it("answers a true 404 for a name that never was", async () => {
    for (const file of ["nobody.jpg", "constructor"]) expect((await ask(file)).status).toBe(404);
  });
});

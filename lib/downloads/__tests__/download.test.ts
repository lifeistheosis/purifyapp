import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { gunzipSync } from "node:zlib";

import { describe, expect, it } from "vitest";

import { GET } from "@/app/api/download/[name]/route";
import { ALMEIDA_COPY } from "@/lib/credits/gpl";
import { WINDOWS_DOWNLOAD } from "@/lib/desktop/download";
import { download } from "@/lib/downloads/files.server";

// The code's repository is to be private (his word, 2026-12-24), and two things
// were fetched from it by people who are not on the team. What he would notice
// if this broke: "Download for Windows" that downloads nothing, or a Bible whose
// licence we no longer keep.
const ROOT = process.cwd();
const get = (name: string) => GET(new Request(`https://purifyapp.net/api/download/${name}`), { params: Promise.resolve({ name }) });

/** Read a tar as another program would: by its headers, checking each one's sum. */
function untar(buf: Buffer): Map<string, Buffer> {
  const out = new Map<string, Buffer>();
  for (let at = 0; buf[at] !== 0; ) {
    const h = buf.subarray(at, at + 512);
    const text = (from: number, to: number) => h.subarray(from, to).toString("utf8").replace(/\0[\s\S]*$/, "");
    const size = parseInt(text(124, 136), 8);
    const sum = h.reduce((n, byte, i) => n + (i >= 148 && i < 156 ? 32 : byte), 0);
    expect(parseInt(text(148, 156), 8)).toBe(sum);
    expect(text(257, 263)).toBe("ustar");
    out.set(text(0, 100), Buffer.from(buf.subarray(at + 512, at + 512 + size)));
    at += 512 + Math.ceil(size / 512) * 512;
  }
  return out;
}

const under = (dir: string): string[] =>
  fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? under(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));

describe("purifyapp.net/api/download", () => {
  it("hands over the Windows installer as it was built", async () => {
    const res = await get("windows");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-disposition")).toBe(`attachment; filename="${WINDOWS_DOWNLOAD.file}"`);
    const body = Buffer.from(await res.arrayBuffer());
    expect(res.headers.get("content-length")).toBe(String(body.length));
    // The very file people have downloaded since 28 September: GitHub's own fingerprint of it.
    expect(createHash("sha256").update(body).digest("hex")).toBe("7b756e6db74667dc0bb71d50cbbe0b5ee9459e88e8182d31ca91ed29aa2724e1");
  });

  it.each([
    ["pt-almeida-1911", "public/bibles/pt-almeida-1911", { COPYING: "data/licenses/gpl-3.0.txt", "CHANGES.json": "scripts/bibles/mends/pt-almeida-1911.json" }],
    ["pt-almeida-1911-scripts", "scripts/bibles", {}],
  ])("hands over %s whole, every file as it stands", async (name, folder, also) => {
    const res = await get(name);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-disposition")).toBe(`attachment; filename="${name}.tar.gz"`);
    const got = untar(gunzipSync(Buffer.from(await res.arrayBuffer())));
    const wanted = new Map([
      ...under(folder).map((f) => [`${name}/${f.slice(folder.length + 1)}`, f] as const),
      ...Object.entries(also).map(([as, f]) => [`${name}/${as}`, f] as const),
    ]);
    expect([...got.keys()].sort()).toEqual([...wanted.keys()].sort());
    expect(wanted.size).toBeGreaterThan(5);
    for (const [as, f] of wanted) expect(got.get(as)!.equals(fs.readFileSync(path.join(ROOT, f))), as).toBe(true);
  });

  it("hands over nothing else, however it is asked", async () => {
    for (const name of ["", "mac", "../package.json", "..%2Fpackage.json", "constructor", "__proto__", "windows/", "Windows"]) {
      expect(download(name), name).toBeNull();
      expect((await get(name)).status, name).toBe(404);
    }
  });

  it("is where the licence's page and the front page send people, and nothing sends them to the repository", () => {
    for (const url of [...Object.values(ALMEIDA_COPY), `https://purifyapp.net${WINDOWS_DOWNLOAD.url}`]) {
      expect(url).toMatch(/^https:\/\/purifyapp\.net\/api\/download\/[a-z0-9-]+$/);
      expect(download(url.split("/").pop()!), url).not.toBeNull();
    }
    const read = (f: string) => fs.readFileSync(path.join(ROOT, f), "utf8");
    for (const f of ["lib/credits/gpl.ts", "lib/desktop/download.ts", "app/(app)/credits/gpl/page.tsx", "components/pwa/DesktopInstallCTA.tsx"]) {
      expect(read(f), f).not.toContain("github.com/lifeistheosis");
    }
    for (const f of fs.readdirSync(path.join(ROOT, "lib/i18n/messages")).filter((n) => n.endsWith(".json"))) {
      expect(JSON.parse(read(`lib/i18n/messages/${f}`))["credits.gpl.copy"], f).not.toMatch(/repositor|репозитор|хранилищ|αποθετήριο|depozit|dépôt|tároló|المستودع|ذخیرے|भण्डार|რეპოზიტორ|спремишт|deposu/i);
    }
  });
});

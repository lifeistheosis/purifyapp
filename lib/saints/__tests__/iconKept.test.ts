// How long a saint's icon is kept: a year under a name that carries a version, a day under any other, and a name that is
// not there is answered for that moment alone. The rules are read out of next.config.ts itself and matched with the
// function Next's own server uses; what a rule says of a header stands over what a route asks (Next's sendResponse).
import fs from "node:fs";
import path from "node:path";

import { modifyRouteRegex } from "next/dist/lib/redirect-status";
import { tryToParsePath } from "next/dist/lib/try-to-parse-path";
import { getPathMatch } from "next/dist/shared/lib/router/utils/path-match";
import { beforeAll, describe, expect, it } from "vitest";

import { GET } from "@/app/(app)/saints/icons/[file]/route";
import { RECUT } from "@/lib/journal/covers";

import nextConfig from "../../../next.config";

const DAY = "public, max-age=86400";
const YEAR = "public, max-age=31536000, immutable";
const DIR = path.join(process.cwd(), "public/saints/icons");

let rules: { match: (pathname: string) => unknown; keep: string }[] = [];

beforeAll(async () => {
  const found = (await nextConfig.headers?.()) ?? [];
  rules = found.flatMap(({ source, headers }) =>
    headers
      .filter((h) => h.key.toLowerCase() === "cache-control")
      .map((h) => ({
        keep: h.value,
        match: getPathMatch(source, { strict: true, removeUnnamedParams: true, regexModifier: (r) => modifyRouteRegex(r), sensitive: false }),
      })),
  );
});

/** What the rules say of an address, the last of them that names it. */
const ruleFor = (pathname: string) => rules.filter((r) => r.match(pathname)).at(-1)?.keep;

/** What the site says of an icon's address: the file's rule where it is there, and where it is not, the route's answer under the rules. */
async function keptFor(file: string) {
  const rule = ruleFor(`/saints/icons/${file}`);
  if (fs.existsSync(path.join(DIR, file))) return { status: 200, keep: rule };
  const res = await GET(new Request("https://purifyapp.net/"), { params: Promise.resolve({ file }) });
  return { status: res.status, keep: rule ?? res.headers.get("Cache-Control") };
}

describe("how long a saint's icon is kept", () => {
  it("is kept for a year under a name with a version and for a day under any other, each one of them", async () => {
    const files = fs.readdirSync(DIR);
    expect(files.length).toBeGreaterThan(250);
    for (const file of files) {
      expect(await keptFor(file), file).toEqual({ status: 200, keep: /\.v\d+\.[a-z]+$/.test(file) ? YEAR : DAY });
    }
  });

  it.each(["nobody.v1.jpg", "nobody.jpg", "theotokos.v99.jpg", "theotokos.v99.webp", "xtheotokos.v2.jpg", "theotokos.v2.jpg.jpg", "theotokosxv2.jpg"])(
    "and %s, which is not there, is answered for that moment alone",
    async (file) => {
      expect(await keptFor(file)).toEqual({ status: 404, keep: "private, no-cache, no-store" });
    },
  );

  it("however its address is written: no rule for a picture names one that is not there", () => {
    for (const address of ["/saints/%69cons/nobody.v1.jpg", "/%73aints/icons/nobody.v1.jpg", "/saints/icons/theotokos.v2%2Ejpg", "/saints/somebody/nobody.v1.jpg"]) {
      expect(ruleFor(address), address).toBeUndefined();
    }
  });

  it("an older name leads on to the newest, and that is kept for a day", async () => {
    for (const was of Object.keys(RECUT)) expect(await keptFor(was), was).toEqual({ status: 308, keep: DAY });
  });

  it("in rules that Next takes: it refuses one longer than 4,096 letters, and the site is then not built", async () => {
    const found = (await nextConfig.headers?.()) ?? [];
    for (const { source } of found) expect(tryToParsePath(source).regexStr?.length, source.slice(0, 60)).toBeLessThan(4096);
  });

  it("and every other picture is kept as it was", () => {
    expect(ruleFor("/art/river.v2.webp")).toBe(YEAR);
    expect(ruleFor("/icon-512.png")).toBe(DAY);
    expect(ruleFor("/covers/authors/basil-the-great.v1.jpg")).toBe(DAY);
    expect(ruleFor("/saints/theotokos")).toBeUndefined();
  });
});

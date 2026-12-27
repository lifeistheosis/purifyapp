// The privacy page says "Your IP itself is not stored", and the limiter's own table held it, in each key, for about an
// hour (found 2026-12-27, docs/plans/v2.1/store-forms.md). A key now carries a scramble of the address that only the
// server can make, and another one each day.

import { execFileSync } from "node:child_process";
import fs from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ipKey } from "../ratelimit";

const ADDRESS = "203.0.113.7";
const NOON = new Date("2026-12-27T12:00:00Z");
const from = (ip: string) => new Headers({ "x-forwarded-for": ip });

beforeEach(() => vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "a-key-for-this-test"));
afterEach(() => vi.unstubAllEnvs());

describe("what a limiter's key holds of a reader's address", () => {
  it("is never the address, in any part", () => {
    const key = ipKey(from(ADDRESS), NOON);
    expect(key).toMatch(/^[\w-]{22}$/);
    for (const part of [ADDRESS, "203.0", "113.7"]) expect(key).not.toContain(part);
    expect(ipKey(new Headers({ "x-real-ip": "2001:db8::1" }), NOON)).toMatch(/^[\w-]{22}$/);
  });

  it("counts as before: one reader one key, two readers two, whichever header names them", () => {
    const key = ipKey(from(ADDRESS), NOON);
    expect(ipKey(from(`${ADDRESS}, 10.0.0.1`), NOON)).toBe(key);
    expect(ipKey(new Headers({ "x-real-ip": ` ${ADDRESS} ` }), NOON)).toBe(key);
    const many = new Set(Array.from({ length: 5000 }, (_, i) => ipKey(from(`10.0.${i >> 8}.${i & 255}`), NOON)));
    expect(many.size).toBe(5000);
  });

  it("keeps those with no address in one bucket", () => {
    for (const none of [new Headers(), from(""), from(" , 10.0.0.1")]) expect(ipKey(none, NOON)).toBe("unknown");
  });

  it("is the same all day and another the next day, so no row can be followed", () => {
    const at = (iso: string) => ipKey(from(ADDRESS), new Date(iso));
    expect(at("2026-12-27T00:00:00Z")).toBe(at("2026-12-27T23:59:59Z"));
    expect(at("2026-12-28T00:00:00Z")).not.toBe(at("2026-12-27T23:59:59Z"));
  });

  it("cannot be made without the server's key", () => {
    const key = ipKey(from(ADDRESS), NOON);
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "another-key");
    expect(ipKey(from(ADDRESS), NOON)).not.toBe(key);
  });

  it("with no key on the server, is still never the address, and holds while it runs", () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    const key = ipKey(from(ADDRESS), NOON);
    expect(key).toMatch(/^[\w-]{22}$/);
    expect(ipKey(from(ADDRESS), NOON)).toBe(key);
  });
});

const code = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "app", "lib", "proxy.ts"], { encoding: "utf8", maxBuffer: 1 << 26 })
  .split("\n")
  .filter((f) => /\.tsx?$/.test(f) && !f.includes("__tests__") && fs.existsSync(f))
  .map((f) => [f, fs.readFileSync(f, "utf8")] as const);

describe("no route writes a raw address into a limiter's key", () => {
  it("reads the address in two places alone: here, and where a visit's city is worked out", () => {
    const readers = code.filter(([, text]) => /get\(\s*["'](x-forwarded-for|x-real-ip|cf-connecting-ip|forwarded)["']/i.test(text)).map(([f]) => f);
    expect(readers).toEqual(["lib/analytics/geo.ts", "lib/security/ratelimit.ts"]);
  });

  it("and a file that limits never holds what the second of them reads", () => {
    const both = code.filter(([, text]) => /\brateLimited\(/.test(text) && /\bclientIp\b/.test(text)).map(([f]) => f);
    expect(both).toEqual([]);
  });

  it("keeps every limit's window within one day, where the daily key cannot cut it in two", () => {
    const windows = code.flatMap(([, text]) => [...text.matchAll(/\brateLimited\(\s*`[^`]*`,\s*([\d_]+)/g)].map((m) => Number(m[1].replaceAll("_", ""))));
    expect(windows.length).toBeGreaterThan(100);
    for (const w of windows) expect(86_400 % w).toBe(0);
  });
});

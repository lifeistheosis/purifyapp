// The policy's reports (app/api/csp-report) name the kind of page and no more, and zod keeps to the policy
// (instrumentation-client.ts). Held on the installed zod: its setting has a name of its own there, and a new version
// that names it otherwise fails here.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

import ts from "typescript";
import { beforeEach, describe, expect, it, vi } from "vitest";

const kept = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[], tables: [] as string[] }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (table: string) => ({
      insert: async (row: Record<string, unknown>) => {
        kept.tables.push(table);
        kept.rows.push(row);
        return { error: null };
      },
    }),
  }),
}));
vi.mock("@/lib/security/ratelimit", () => ({ rateLimited: async () => false, ipKey: () => "scrambled-address" }));

import { POST } from "@/app/api/csp-report/route";
import { forgetPolicyReports } from "@/lib/security/policyReportsEnd";

const CHROME = "Mozilla/5.0 (Linux; Android 16; A Phone Of Somebody) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.7390.55 Mobile Safari/537.36";

async function tell(report: Record<string, unknown>, host = "purifyapp.net") {
  const res = await POST(
    new Request("https://purifyapp.net/api/csp-report", {
      method: "POST",
      headers: { "content-type": "application/csp-report", host, "user-agent": CHROME, "x-forwarded-for": "203.0.113.9" },
      body: JSON.stringify({ "csp-report": report }),
    }) as never,
  );
  expect(res.status).toBe(204);
  return kept.rows.splice(0);
}

const PAGE = "https://purifyapp.net/bible/john/3?word=anger#v16";

beforeEach(() => {
  kept.rows = [];
  kept.tables = [];
});

describe("what is kept of a report", () => {
  it("the kind of page, what was not allowed, and the browser's family", async () => {
    const rows = await tell({
      "document-uri": PAGE,
      referrer: "https://purifyapp.net/search?q=anger",
      "violated-directive": "script-src 'self' 'nonce-abc'",
      "effective-directive": "script-src",
      "blocked-uri": "eval",
      "source-file": "https://purifyapp.net/_next/static/chunks/a1.js?dpl=9",
      "line-number": 1,
      "column-number": 2048,
      disposition: "report",
      "original-policy": "default-src 'self'",
      "script-sample": "new Function",
    });
    expect(kept.tables).toEqual(["csp_reports"]);
    expect(rows).toEqual([
      {
        document_uri: "bible-chapter",
        blocked_uri: "eval",
        violated_directive: "script-src",
        effective_directive: "script-src",
        source_file: "/_next/static/chunks/a1.js",
        line_number: 1,
        column_number: 2048,
        disposition: "report",
        user_agent: "Chrome",
      },
    ]);
  });

  it("never the address of a page, its question or its key, whichever field says it", async () => {
    const addresses = [
      "https://purifyapp.net/journal/shared/KEY-OF-A-PAGE?from=SOMEBODY#PLACE",
      "https://purifyapp.net/profile/SOMEBODY",
      "https://purifyapp.net/reset?token=KEY-OF-A-PAGE",
      "https://purifyapp.net/nowhere/SOMEBODY",
    ];
    for (const address of addresses) {
      const [row] = await tell({ "document-uri": address, referrer: address, "blocked-uri": address, "source-file": address, "violated-directive": address });
      expect(row, address).toBeTruthy();
      expect(JSON.stringify(row), address).not.toMatch(/SOMEBODY|KEY-OF|PLACE|token|scrambled|203\.0|Phone/);
    }
  });

  it("another site by its name alone, and what is no address by its scheme", async () => {
    const [row] = await tell({ "document-uri": PAGE, "blocked-uri": "https://pictures.example.com/a/SOMEBODY=s96?x=1", "source-file": "chrome-extension://abcdefgh/content.js" });
    expect(row).toMatchObject({ blocked_uri: "https://pictures.example.com", source_file: "chrome-extension:" });
    const [data] = await tell({ "document-uri": PAGE, "blocked-uri": "data:text/html,SOMEBODY", "source-file": "words that are no address" });
    expect(data).toMatchObject({ blocked_uri: "data:", source_file: null });
  });

  it("nothing of a page that is not ours", async () => {
    for (const page of ["https://elsewhere.example/a", "https://purifyapp.net.elsewhere.example/a", "about:blank", "data:text/html,x", "chrome-extension://abc/x", "", undefined]) {
      expect(await tell({ "document-uri": page, "blocked-uri": "eval" }), String(page)).toEqual([]);
    }
  });

  it("and the site by the name it answers to, its test web's included", async () => {
    expect(await tell({ "document-uri": "https://test.example/prayers/", "blocked-uri": "eval" }, "test.example")).toMatchObject([{ document_uri: "prayers" }]);
  });
});

describe("how long it is kept", () => {
  const asked: unknown[] = [];
  const db = (answer: object) =>
    ({ from: (table: string) => ({ delete: (how: object) => ({ lt: async (column: string, bound: string) => (asked.push([table, how, column, bound]), answer) }) }) }) as never;

  it("thirty days, by the day's own job", async () => {
    expect(await forgetPolicyReports(db({ error: null, count: 4 }), new Date("2027-01-31T12:00:00Z"))).toBe(4);
    expect(asked).toEqual([["csp_reports", { count: "exact" }, "received_at", "2027-01-01T12:00:00.000Z"]]);
    expect(readFileSync("lib/ops/maintenance.ts", "utf8")).toMatch(/every\("policyReports", 20 \* 3_600_000, now, \(\) => forgetPolicyReports\(admin, new Date\(now\)\)\)/);
  });

  it("and a delete that failed is said, not counted as none", async () => {
    await expect(forgetPolicyReports(db({ error: { message: "no answer" }, count: null }))).rejects.toThrow("no answer");
  });
});

describe("zod under the policy", () => {
  // In a program of its own each time, as a page is: zod reads its setting once, as it loads.
  const READS = `
    const real = globalThis.Function;
    let tried = 0;
    globalThis.Function = new Proxy(real, { construct(target, args) { tried += 1; return Reflect.construct(target, args); } });
    const { z } = await import("zod");
    const schema = z.object({ name: z.string().max(3), parts: z.array(z.object({ n: z.number() })).optional() }).strict();
    const read = [{ name: "abc", parts: [{ n: 1 }] }, { name: "abcd" }, { name: "a", more: 1 }].map((x) => schema.safeParse(x).success);
    console.log(JSON.stringify({ tried, read }));
  `;
  const run = (first: string) => JSON.parse(execFileSync(process.execPath, ["--input-type=module", "-e", first + READS], { encoding: "utf8" })) as { tried: number; read: boolean[] };

  it("tries nothing once the browser's first file has run, and reads the same", () => {
    const file = ts.transpileModule(readFileSync("instrumentation-client.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
    expect(run(file.outputText.replace(/export \{\};?/, ""))).toEqual({ tried: 0, read: [true, false, false] });
  });

  it("where without that file it does (the check's own check)", () => {
    const { tried, read } = run("");
    expect(read).toEqual([true, false, false]);
    expect(tried).toBeGreaterThan(0);
  });
});

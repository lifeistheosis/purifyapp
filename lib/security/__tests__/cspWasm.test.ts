import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { buildCsp } from "@/lib/security/headers";

// The free background cutter runs ONNX Runtime Web in the admin's browser (lib/shop/cutter.ts), which compiles
// WebAssembly. The admin's pages alone may ('wasm-unsafe-eval', which is not eval of script); no page a reader opens.
describe("WebAssembly, for the admin's cutter alone", () => {
  it("is allowed only when asked, and script eval never", () => {
    expect(buildCsp("n")).not.toContain("wasm-unsafe-eval");
    const admin = buildCsp("n", { wasm: true });
    expect(admin).toContain("'wasm-unsafe-eval'");
    expect(admin).not.toContain("'unsafe-eval'");
  });

  it("is asked for on the admin's pages only", () => {
    const proxy = readFileSync(path.resolve(__dirname, "..", "..", "..", "proxy.ts"), "utf8");
    expect(proxy).toContain('buildCsp(nonce, { wasm: request.nextUrl.pathname.startsWith("/admin") })');
  });
});
